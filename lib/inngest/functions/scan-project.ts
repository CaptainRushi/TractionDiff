import { z } from 'zod';
import { MODELS } from '@/lib/ai/models';
import { buildExtractPrompt, EXTRACT_SYSTEM } from '@/lib/ai/prompts/extract-features';
import {
  buildGuardrailRepairPrompt,
  buildGuardrailsPrompt,
  GUARDRAILS_SYSTEM,
} from '@/lib/ai/prompts/guardrails';
import { buildCopyPrompt, COPY_SYSTEM } from '@/lib/ai/prompts/rewrite-copy';
import { validateGuardrails } from '@/lib/ai/guardrails';
import { runStructured } from '@/lib/ai/run';
import { CopyAuditSchema, FeatureInventorySchema, GuardrailSchema, type Guardrails } from '@/lib/ai/schemas';
import { flagJargon } from '@/lib/config/jargon';
import { FirecrawlQuotaError, mapSite, scrapePages } from '@/lib/clients/firecrawl';
import { fetchRepoFiles, GitHubAuthError, listRepoTree, selectRepoFiles } from '@/lib/clients/github';
import { auditReadyEmail, sendEmail } from '@/lib/clients/resend';
import { LIMITS } from '@/lib/config/limits';
import { inngest } from '@/lib/inngest/client';
import { createAdminClient } from '@/lib/supabase/admin';
import { estimateTokens, deriveHeroCopy, redactSecrets, truncate } from '@/lib/utils/text';
import { isPublicHttpUrl, rankPages } from '@/lib/utils/url';

const ScanRequestedSchema = z.object({
  projectId: z.string().uuid(),
  userId: z.string().uuid(),
});

async function logEvent(
  projectId: string,
  step: string,
  status: 'started' | 'ok' | 'warn' | 'error',
  durationMs?: number,
  detail?: string,
) {
  await createAdminClient()
    .from('scan_events')
    .insert({
      project_id: projectId,
      step,
      status,
      duration_ms: durationMs ?? null,
      detail: detail ?? null,
    });
}

async function setProject(projectId: string, patch: Record<string, unknown>) {
  const { error } = await createAdminClient()
    .from('projects')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', projectId);
  if (error) throw new Error(error.message);
}

export const scanProject = inngest.createFunction(
  {
    id: 'scan-project',
    name: 'Scan project',
    triggers: [{ event: 'proofgate/scan.requested' }],
    idempotency: 'event.data.projectId',
    concurrency: [{ limit: 3, key: 'event.data.userId' }, { limit: 10 }],
    retries: 2,
    onFailure: async ({ event }) => {
      const projectId = (event.data as { projectId?: unknown } | undefined)?.projectId;
      if (typeof projectId !== 'string') return;
      // Runs even when the run is killed at maxRuntime, so no project stays "scanning".
      await createAdminClient()
        .from('projects')
        .update({
          scan_status: 'failed',
          scan_step: null,
          scan_error: 'The scan was stopped before it finished. You were not charged.',
          scan_completed_at: new Date().toISOString(),
        })
        .eq('id', projectId);
    },
  },
  async ({ event, step }) => {
    const input = ScanRequestedSchema.parse(event.data);
    const { projectId } = input;

    const project = await step.run('load.project', async () => {
      const admin = createAdminClient();
      const { data, error } = await admin
        .from('projects')
        .select('id, user_id, name, live_url, github_repo, price_point')
        .eq('id', projectId)
        .eq('user_id', input.userId)
        .single();
      if (error || !data) throw new Error('Project not found');
      await setProject(projectId, {
        scan_status: 'scanning',
        scan_step: 'Reading the product',
        scan_error: null,
        scan_started_at: new Date().toISOString(),
        scan_warnings: [],
      });
      await logEvent(projectId, 'scan.start', 'started');
      return data;
    });

    try {
      const warnings: string[] = [];

      const repoTree = await step.run(
        'repo.tree',
        async (): Promise<{
          paths: string[];
          defaultBranch: string | null;
          warning: string | null;
          truncated: boolean;
        }> => {
        if (!project.github_repo) return { paths: [], defaultBranch: null, warning: null, truncated: false };
        const started = Date.now();
        const admin = createAdminClient();
        const { data: integration } = await admin
          .from('user_integrations')
          .select('provider_token')
          .eq('user_id', input.userId)
          .maybeSingle();
        try {
          const tree = await listRepoTree(integration?.provider_token ?? null, project.github_repo);
          await logEvent(projectId, 'repo.tree', 'ok', Date.now() - started, `${tree.paths.length} files`);
          return { ...tree, warning: null };
        } catch (error) {
          const warning =
            error instanceof GitHubAuthError
              ? 'GitHub stopped sharing repo access.'
              : 'Could not read the GitHub repo; scanned what else was available.';
          if (error instanceof GitHubAuthError) {
            await admin
              .from('user_integrations')
              .update({ needs_reauth: true })
              .eq('user_id', input.userId);
          }
          await logEvent(projectId, 'repo.tree', 'warn', Date.now() - started, warning);
          return { paths: [], defaultBranch: null, warning, truncated: false };
        }
      });
      if (repoTree.warning) warnings.push(repoTree.warning);
      if (repoTree.truncated) {
        warnings.push('GitHub returned a truncated file tree; scanned part of the repo.');
      }

      const selectedPaths = await step.run('repo.select', async () => {
        if (!project.github_repo || repoTree.paths.length === 0) return [];
        const selected = selectRepoFiles(repoTree.paths);
        await logEvent(projectId, 'repo.select', 'ok', undefined, `${selected.length} selected`);
        return selected;
      });

      const repoContext = await step.run('repo.fetch', async (): Promise<{ context: string; warning: string | null }> => {
        if (!project.github_repo || !repoTree.defaultBranch || selectedPaths.length === 0) {
          return { context: '', warning: null };
        }
        const started = Date.now();
        const admin = createAdminClient();
        const { data: integration } = await admin
          .from('user_integrations')
          .select('provider_token')
          .eq('user_id', input.userId)
          .maybeSingle();
        try {
          const { files, readme, truncated } = await fetchRepoFiles(
            integration?.provider_token ?? null,
            project.github_repo,
            selectedPaths,
            repoTree.defaultBranch,
          );
          const parts = [
            ...(readme ? [`### README\n${readme}`] : []),
            ...files.map((file) => `### ${file.path}\n${file.content}`),
          ];
          const context = truncate(
            redactSecrets(parts.join('\n\n')),
            LIMITS.MAX_REPO_CONTEXT_CHARS,
          );
          await logEvent(
            projectId,
            'repo.fetch',
            'ok',
            Date.now() - started,
            `${files.length} files${truncated ? ', truncated' : ''}, ~${estimateTokens(context)} tokens`,
          );
          return { context, warning: null };
        } catch (error) {
          const warning =
            error instanceof GitHubAuthError
              ? 'GitHub stopped sharing repo access.'
              : 'Could not fetch repo files; scanned from the site only.';
          await logEvent(projectId, 'repo.fetch', 'warn', Date.now() - started, warning);
          if (error instanceof GitHubAuthError) {
            await admin
              .from('user_integrations')
              .update({ needs_reauth: true })
              .eq('user_id', input.userId);
          }
          return { context: '', warning };
        }
      });
      if (repoContext.warning) warnings.push(repoContext.warning);
      const repoContextText = repoContext.context;

      const webMap = await step.run(
        'web.map',
        async (): Promise<{ urls: string[]; warning: string | null }> => {
        if (!project.live_url) return { urls: [], warning: null };
        if (!(await isPublicHttpUrl(project.live_url))) {
          return { urls: [], warning: 'That URL is not a public address; skipped the site.' };
        }
        const started = Date.now();
        try {
          const urls = await mapSite(project.live_url);
          const ranked = rankPages(urls, project.live_url, LIMITS.MAX_WEB_PAGES);
          const safe: string[] = [];
          for (const url of ranked) {
            if (await isPublicHttpUrl(url)) safe.push(url);
          }
          await logEvent(projectId, 'web.map', 'ok', Date.now() - started, `${urls.length} found, ${safe.length} ranked`);
          return { urls: safe, warning: null };
        } catch (error) {
          const warning =
            error instanceof FirecrawlQuotaError
              ? 'Page reader is out of credits; scanned from the repo only.'
              : 'Could not map the site; scanned from the repo only.';
          await logEvent(projectId, 'web.map', 'warn', Date.now() - started, warning);
          return { urls: [], warning };
        }
      });
      if (webMap.warning) warnings.push(webMap.warning);

      const webScrape = await step.run('web.scrape', async (): Promise<{ context: string; warning: string | null }> => {
        if (webMap.urls.length === 0) return { context: '', warning: null };
        // Re-validate right before the fetch: DNS may have changed since creation.
        const safe: string[] = [];
        for (const url of webMap.urls) {
          if (await isPublicHttpUrl(url)) safe.push(url);
        }
        if (safe.length === 0) return { context: '', warning: null };
        const started = Date.now();
        try {
          const pages = await scrapePages(safe);
          const context = truncate(
            redactSecrets(pages.map((page) => `### ${page.url}\n${page.markdown}`).join('\n\n')),
            LIMITS.MAX_WEB_CONTEXT_CHARS,
          );
          await logEvent(
            projectId,
            'web.scrape',
            'ok',
            Date.now() - started,
            `${pages.length} pages, ~${estimateTokens(context)} tokens`,
          );
          return { context, warning: null };
        } catch (error) {
          const warning =
            error instanceof FirecrawlQuotaError
              ? 'Page reader is out of credits; scanned from the repo only.'
              : 'Could not read site pages; scanned from the repo only.';
          await logEvent(projectId, 'web.scrape', 'warn', Date.now() - started, warning);
          return { context: '', warning };
        }
      });
      if (webScrape.warning) warnings.push(webScrape.warning);
      const webContext = webScrape.context;

      if (!repoContextText && !webContext) {
        await step.run('scan.fail.no-sources', async () => {
          await setProject(projectId, {
            scan_status: 'failed',
            scan_step: null,
            scan_error: 'We could not read either source. Check the URL or reconnect GitHub.',
            scan_completed_at: new Date().toISOString(),
            scan_warnings: warnings,
          });
          await logEvent(projectId, 'scan.fail', 'error', undefined, 'no readable source');
        });
        return { status: 'failed' as const };
      }

      const inventory = await step.run('ai.extract', async () => {
        const started = Date.now();
        await setProject(projectId, { scan_step: 'Separating real features from boilerplate' });
        const output = await runStructured({
          modelId: MODELS.extract(),
          schema: FeatureInventorySchema,
          system: EXTRACT_SYSTEM,
          prompt: buildExtractPrompt({
            repoName: project.github_repo,
            liveUrl: project.live_url,
            repoContext: repoContextText,
            webContext,
          }),
        });
        await logEvent(projectId, 'ai.extract', 'ok', Date.now() - started, `${output.features.length} features`);
        return output;
      });

      await step.run('persist.extract', async () => {
        const started = Date.now();
        await setProject(projectId, { scan_step: 'Preparing the report' });
        const admin = createAdminClient();
        // Idempotent on retry: replace this project's extracted rows.
        await admin.from('project_features').delete().eq('project_id', projectId);
        const { error: featuresError } = await admin.from('project_features').insert(
          inventory.features.map((feature) => ({ project_id: projectId, ...feature })),
        );
        if (featuresError) throw new Error(featuresError.message);

        const { error: projectError } = await admin
          .from('projects')
          .update({
            product_summary: inventory.product_summary,
            price_point:
              project.price_point ??
              (inventory.price_point === 'unknown' ? null : inventory.price_point),
            micro_icps: inventory.micro_icps,
            radar_keywords: inventory.radar_keywords,
            scan_warnings: warnings,
            updated_at: new Date().toISOString(),
          })
          .eq('id', projectId);
        if (projectError) throw new Error(projectError.message);
        await logEvent(projectId, 'persist.extract', 'ok', Date.now() - started, `${inventory.features.length} rows`);
      });

      const copyResult = await step.run('ai.copy', async () => {
        const started = Date.now();
        await setProject(projectId, { scan_step: 'Rewriting the landing message' });
        const original = deriveHeroCopy(webContext, repoContextText);

        let output;
        try {
          output = await runStructured({
            modelId: MODELS.copy(),
            schema: CopyAuditSchema,
            system: COPY_SYSTEM,
            prompt: buildCopyPrompt({
              productName: project.name,
              originalHero: original.hero ?? project.name,
              originalSubheadline: original.subheadline,
              differentiatorOutcomes: inventory.features
                .filter((feature) => feature.category === 'differentiator')
                .map((feature) => feature.buyer_outcome),
              topIcp: inventory.micro_icps[0]?.job_title ?? null,
            }),
          });
        } catch {
          await logEvent(
            projectId,
            'ai.copy',
            'warn',
            Date.now() - started,
            'Copy audit failed; feature report kept.',
          );
          return { warning: 'Copy audit failed; the feature report is still usable.' };
        }

        const admin = createAdminClient();
        const sourceType = webContext ? 'landing_page' : 'readme';
        const { error: copyError } = await admin.from('copy_audits').upsert(
          {
            project_id: projectId,
            source_type: sourceType,
            original_hero: output.original_hero,
            original_subheadline: output.original_subheadline,
            jargon_flags: output.jargon_flags,
            rewritten_hero: output.rewritten_hero,
            rewritten_subheadline: output.rewritten_subheadline,
            rewritten_bullets: output.rewritten_bullets,
            psychological_angle: output.psychological_angle,
            clarity_score: output.clarity_score,
            score_breakdown: output.score_breakdown,
          },
          { onConflict: 'project_id,source_type' },
        );
        if (copyError) throw new Error(copyError.message);

        const { error: scoreError } = await admin
          .from('projects')
          .update({ clarity_score: output.clarity_score })
          .eq('id', projectId);
        if (scoreError) throw new Error(scoreError.message);

        const banned = flagJargon(
          [output.rewritten_hero, output.rewritten_subheadline, ...output.rewritten_bullets].join(' '),
        );
        await logEvent(
          projectId,
          'ai.copy',
          'ok',
          Date.now() - started,
          `score ${output.clarity_score}${banned.length ? `, banned terms: ${banned.join(', ')}` : ''}`,
        );
        return {
          warning: banned.length ? `Rewrite still uses: ${banned.join(', ')}` : null,
        };
      });
      if (copyResult.warning) warnings.push(copyResult.warning);

      const guardrailResult = await step.run(
        'ai.guardrails',
        async (): Promise<{ guardrails: Guardrails | null; issues: string[] }> => {
          const started = Date.now();
          await setProject(projectId, { scan_step: 'Choosing channels and spend limits' });
          const basePrompt = buildGuardrailsPrompt({
            productSummary: inventory.product_summary,
            pricePoint:
              project.price_point ??
              (inventory.price_point === 'unknown' ? null : inventory.price_point),
            microIcps: inventory.micro_icps,
            radarKeywords: inventory.radar_keywords,
          });

          let first;
          try {
            first = await runStructured({
              // No mid-tier alias is configured yet; the copy model is the closest.
              modelId: MODELS.copy(),
              schema: GuardrailSchema,
              system: GUARDRAILS_SYSTEM,
              prompt: basePrompt,
            });
          } catch {
            await logEvent(
              projectId,
              'ai.guardrails',
              'warn',
              Date.now() - started,
              'Guardrails failed; the rest of the report is still usable.',
            );
            return {
              guardrails: null,
              issues: ['Channel guardrails failed; the rest of the report is still usable.'],
            };
          }

          let validation = validateGuardrails(first);
          let repaired = false;
          if (validation.issues.length > 0) {
            // One repair attempt, then keep the valid subset instead of failing the report.
            try {
              const second = await runStructured({
                modelId: MODELS.copy(),
                schema: GuardrailSchema,
                system: GUARDRAILS_SYSTEM,
                prompt: buildGuardrailRepairPrompt({
                  prompt: basePrompt,
                  previous: first,
                  issues: validation.issues,
                }),
              });
              validation = validateGuardrails(second);
              repaired = true;
            } catch {
              // Keep the first answer's valid subset.
            }
          }

          await logEvent(
            projectId,
            'ai.guardrails',
            validation.issues.length ? 'warn' : 'ok',
            Date.now() - started,
            `${validation.valid.high_signal_channels.length} channels, ${validation.valid.smart_spend_rules.length} spend rules${repaired ? ', repaired once' : ''}${validation.issues.length ? `, ${validation.issues.length} dropped` : ''}`,
          );
          return { guardrails: validation.valid, issues: validation.issues };
        },
      );

      if (guardrailResult.issues.length > 0) {
        const shown = guardrailResult.issues.slice(0, 3).join(' ');
        const rest = guardrailResult.issues.length - 3;
        warnings.push(rest > 0 ? `${shown} (+${rest} more)` : shown);
      }

      if (guardrailResult.guardrails) {
        await step.run('persist.guardrails', async () => {
          const started = Date.now();
          const guardrails = guardrailResult.guardrails;
          if (!guardrails) return;
          const { error } = await createAdminClient()
            .from('channel_guardrails')
            .upsert(
              {
                project_id: projectId,
                high_signal_channels: guardrails.high_signal_channels,
                dead_zone_channels: guardrails.dead_zone_channels,
                smart_spend_rules: guardrails.smart_spend_rules,
                money_traps: guardrails.money_traps,
                tool_stack: guardrails.tool_stack,
              },
              { onConflict: 'project_id' },
            );
          if (error) throw new Error(error.message);
          await logEvent(projectId, 'persist.guardrails', 'ok', Date.now() - started);
        });
      }

      await step.run('scan.finish', async () => {
        await setProject(projectId, {
          scan_status: 'ready',
          scan_step: null,
          scan_error: null,
          scan_completed_at: new Date().toISOString(),
          scan_warnings: warnings,
        });
        await logEvent(projectId, 'scan.finish', 'ok');
      });

      // Radar is a separate function: its failure never takes the report down.
      await step.run('radar.enqueue', async () => {
        try {
          await inngest.send({
            name: 'tractiondiff/radar.refresh',
            data: { projectId, userId: input.userId },
          });
        } catch {
          await logEvent(projectId, 'radar.enqueue', 'warn', undefined, 'Could not start buyer search.');
        }
      });

      await step.run('email.audit-ready', async () => {
        const admin = createAdminClient();
        const { data } = await admin.auth.admin.getUserById(input.userId);
        const email = data.user?.email;
        if (!email) return;

        const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
        const sent = await sendEmail({
          to: email,
          ...auditReadyEmail({
            projectName: project.name,
            projectUrl: `${appUrl}/app/p/${projectId}`,
          }),
          idempotencyKey: `audit-ready-${projectId}`,
        });
        await logEvent(
          projectId,
          'email.audit-ready',
          sent ? 'ok' : 'warn',
          undefined,
          sent ? undefined : 'Email not sent',
        );
      });

      return { status: 'ready' as const, features: inventory.features.length };
    } catch (error) {
      await step.run('scan.fail', async () => {
        await setProject(projectId, {
          scan_status: 'failed',
          scan_step: null,
          scan_error: 'The scan hit an unexpected error. You were not charged. Try again.',
          scan_completed_at: new Date().toISOString(),
        });
        await logEvent(
          projectId,
          'scan.fail',
          'error',
          undefined,
          error instanceof Error ? error.name : 'unknown error',
        );
      });
      throw error;
    }
  },
);
