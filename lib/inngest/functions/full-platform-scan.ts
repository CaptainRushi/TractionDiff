import { z } from 'zod';
import { getUserEmailById } from '@/lib/auth/session';
import { MODELS } from '@/lib/ai/models';
import { buildGuardrailsPrompt, GUARDRAILS_SYSTEM } from '@/lib/ai/prompts/guardrails';
import { wrapUntrusted } from '@/lib/ai/prompts/extract-features';
import { validateGuardrails } from '@/lib/ai/guardrails';
import { runStructured } from '@/lib/ai/run';
import { Block01XRaySchema, Block02Audit100Schema, Block12CompetitorMatrixSchema, GuardrailSchema, type BlockKey } from '@/lib/ai/schemas';
import { BLOCKS } from '@/lib/blocks/catalog';
import { captureServerEvent } from '@/lib/clients/posthog';
import { auditReadyEmail, sendEmail } from '@/lib/clients/resend';
import { LIMITS } from '@/lib/config/limits';
import { inngest } from '@/lib/inngest/client';
import { IntakeSchema } from '@/lib/intake/questions';
import { discoverCompetitors } from '@/lib/scans/competitors';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/lib/supabase/types';
import { deriveHeroCopy, redactSecrets, truncate } from '@/lib/utils/text';
import { emitTelemetry, generateAndSaveBlock, type SavedContext } from './project-blocks';
import { readRepository, readWebsite } from './read-sources';
import { refreshRadar } from './refresh-radar';

const ScanInput = z.object({ projectId: z.uuid(), userId: z.string().min(1), requestId: z.uuid().optional() });

async function updateProject(input: z.infer<typeof ScanInput>, data: Database['public']['Tables']['projects']['Update']) {
  const query = createAdminClient().from('projects').update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', input.projectId).eq('user_id', input.userId);
  const { error } = await (input.requestId ? query.eq('scan_request_id', input.requestId) : query.is('scan_request_id', null));
  if (error) throw error;
}

export const fullPlatformScan = inngest.createFunction({
  id: 'tractiondiff-full-platform-scan', name: 'Full product report',
  triggers: [{ event: 'tractiondiff/scan.requested' }],
  idempotency: 'has(event.data.requestId) ? event.data.requestId : event.data.projectId',
  concurrency: [{ limit: 2, key: 'event.data.userId' }, { limit: 10 }],
  retries: 2,
  onFailure: async ({ event }) => {
    const input = ScanInput.safeParse(event.data.event.data);
    if (!input.success) return;
    await updateProject(input.data, {
      scan_status: 'failed', scan_step: null,
      scan_error: 'The scan stopped. Submit the same sources to retry.',
      scan_completed_at: new Date().toISOString(),
    });
  },
}, async ({ event, step }) => {
  const input = ScanInput.parse(event.data);
  const { projectId, userId } = input;
  const loaded = await step.run('load-project-and-intake', async () => {
    const admin = createAdminClient();
    const { data: project, error } = await admin.from('projects')
      .select('id,name,github_repo,live_url,price_point,scan_request_id,scan_status')
      .eq('id', projectId).eq('user_id', userId).maybeSingle();
    if (error) throw error;
    if (!project || project.scan_request_id !== (input.requestId ?? null) || project.scan_status === 'ready') return null;
    const { data: answers, error: intakeError } = await admin.from('project_intake_answers')
      .select('*').eq('project_id', projectId).eq('user_id', userId).maybeSingle();
    if (intakeError) throw intakeError;
    const intake = IntakeSchema.safeParse(answers);
    await updateProject(input, {
      scan_status: 'scanning', scan_step: 'Reading the product', scan_error: null, scan_warnings: [],
      scan_started_at: new Date().toISOString(), scan_completed_at: null,
    });
    const { error: blocksError } = await admin.from('project_blocks').upsert(
      BLOCKS.map(({ key }) => ({ project_id: projectId, block_key: key, status: 'pending' as const })),
      { onConflict: 'project_id,block_key', ignoreDuplicates: true },
    );
    if (blocksError) throw blocksError;
    await emitTelemetry(projectId, 'intake', 'intake_sync', intake.success ? 'Loaded founder intake' : 'No founder intake provided', 5);
    return { project, intake: intake.success ? intake.data : null, warning: answers && !intake.success ? 'Saved intake was invalid and could not be used.' : null };
  });
  if (!loaded) return { status: 'skipped' };
  const { project, intake } = loaded;
  const warnings = loaded.warning ? [loaded.warning] : [];

  const source = await step.run('read-sources-and-generate-xray', async () => {
    const reserve = process.env.SERPER_API_KEY || process.env.TAVILY_API_KEY ? 2 : 0;
    await emitTelemetry(projectId, 'source.repo', 'code_beam', 'Reading product sources', 10);
    const [repo, web] = await Promise.all([readRepository(project.github_repo, userId), readWebsite(project.live_url, LIMITS.MAX_WEB_PAGES - reserve)]);
    await emitTelemetry(projectId, 'source.site', 'shield_pulse', 'Checked public website evidence', 18);
    const sourceWarnings = [...repo.warnings, ...web.warnings];
    const excerpts = truncate(redactSecrets([repo.text, web.text].filter(Boolean).join('\n\n')), LIMITS.MAX_BLOCK_CONTEXT_CHARS);
    if (!repo.text && !web.text && !web.probe?.heading && !web.probe?.title) {
      return { context: null, warning: sourceWarnings, xray: null, scrapeBudget: 0, excerpts: '' };
    }
    const original = deriveHeroCopy(web.text, repo.text);
    const base = {
      product_name: project.name,
      price_point: project.price_point,
      intake,
      website: web.probe,
      repo_observations: repo.facts,
      repo_manifest: repo.manifest,
      detected_stack: repo.stack,
      original_hero: original.hero ?? web.probe?.heading ?? web.probe?.title ?? project.name,
    };
    const context: SavedContext = {
      evidence: redactSecrets(JSON.stringify(base)), source_refs: [...new Set([...repo.refs, ...web.refs])],
      original_hero: redactSecrets(base.original_hero), original_subheadline: original.subheadline ? redactSecrets(original.subheadline) : null,
      source_type: web.text || web.probe ? 'landing_page' : 'readme',
      monthly_budget: intake?.monthly_marketing_budget_usd ?? null, tool_gaps: [...repo.gaps, ...web.gaps],
    };
    // Read and extract in one durable step so the checkpoint contains findings without raw repo or page bodies.
    const rawContext = {
      ...context,
      detected_stack: repo.stack,
      evidence: [context.evidence, truncate(repo.text, LIMITS.MAX_BLOCK_CONTEXT_CHARS / 2), truncate(web.text, LIMITS.MAX_BLOCK_CONTEXT_CHARS / 3)].join('\n\n'),
    };
    await updateProject(input, { scan_step: 'Separating real features from boilerplate' });
    const xray = await generateAndSaveBlock(projectId, 'block_01_xray', rawContext, 26, input.requestId);
    if (xray.warning) sourceWarnings.push(xray.warning);
    const parsed = Block01XRaySchema.safeParse(xray.output);
    const inventory = parsed.success ? parsed.data : null;
    return {
      context: { ...context, evidence: context.evidence + '\n\n' + truncate(JSON.stringify(inventory), 9_000) },
      warning: sourceWarnings, xray: inventory, scrapeBudget: LIMITS.MAX_WEB_PAGES - web.attempted, excerpts,
    };
  });
  warnings.push(...source.warning);
  if (!source.context) {
    await step.run('no-readable-sources', async () => {
      await emitTelemetry(projectId, 'failed', 'warning', 'No readable product sources', 18);
      await updateProject(input, { scan_status: 'failed', scan_step: null, scan_error: 'Could not read either source. Check the URL or reconnect GitHub.', scan_warnings: warnings, scan_completed_at: new Date().toISOString() });
    });
    return { status: 'failed' };
  }

  const sourceContext = source.context;
  const [audit, rivals] = await Promise.all([
    step.run('block_02_audit_100', () => generateAndSaveBlock(projectId, 'block_02_audit_100', sourceContext, 36, input.requestId)),
    step.run('discover-competitors', async () => {
      try {
        return await discoverCompetitors({
          summary: source.xray?.product_summary ?? intake?.platform_elevator_pitch ?? project.name,
          ownUrl: project.live_url,
          intake,
          scrapeBudget: source.scrapeBudget,
          projectId,
        });
      } catch { return { candidates: [], refs: [], warning: 'Competitor discovery failed. Other report sections continue.' }; }
    }),
  ]);
  if (audit.warning) warnings.push(audit.warning);
  if (rivals.warning) warnings.push(rivals.warning);
  const auditResult = Block02Audit100Schema.safeParse(audit.output);
  const marketContext: SavedContext = {
    ...sourceContext,
    source_refs: [...new Set([...sourceContext.source_refs, ...rivals.refs])],
    competitors: rivals.candidates,
    evidence: [
      sourceContext.evidence,
      auditResult.success ? truncate(JSON.stringify(auditResult.data), 4_000) : '',
      truncate(JSON.stringify(rivals.candidates), LIMITS.MAX_COMPETITOR_EVIDENCE_CHARS),
    ].join('\n\n'),
  };
  const matrix = await step.run('block_12_competitor_matrix', () => generateAndSaveBlock(projectId, 'block_12_competitor_matrix', marketContext, 48, input.requestId));
  if (matrix.warning) warnings.push(matrix.warning);
  const comparison = Block12CompetitorMatrixSchema.safeParse(matrix.output);
  const downstream = {
    ...marketContext,
    evidence: marketContext.evidence + '\n\n' + (comparison.success ? truncate(JSON.stringify(comparison.data), 4_000) : ''),
  };

  await step.run('save-regeneration-context', async () => {
    const { error } = await createAdminClient().from('project_scan_context').upsert({ project_id: projectId, evidence: { ...downstream, source_excerpts: source.excerpts } });
    if (error) throw error;
  });
  const batches: { progress: number; stage?: string; keys: BlockKey[] }[] = [
    { progress: 62, stage: 'Rewriting the landing message', keys: ['block_03_feature_triage', 'block_04_gaps_diff'] },
    { progress: 76, stage: 'Choosing channels and spend limits', keys: ['block_05_strategy', 'block_06_growth_retention', 'block_07_ads_cold_dm'] },
    { progress: 88, stage: 'Finding current buyer complaints', keys: ['block_08_sample_posts', 'block_09_radar_communities', 'block_11_ai_playbook'] },
  ];
  for (const batch of batches) {
    if (batch.stage) await step.run('stage-' + batch.progress, () => updateProject(input, { scan_step: batch.stage }));
    const results = await Promise.all(batch.keys.map((key) => step.run(key, () => generateAndSaveBlock(projectId, key, downstream, batch.progress, input.requestId))));
    for (const result of results) if (result.warning) warnings.push(result.warning);
  }

  try {
    const radar = await step.invoke('search-live-buyer-posts', {
      function: refreshRadar, data: { projectId, userId, scanRequestId: input.requestId, initial: true },
    });
    if ('warnings' in radar) warnings.push(...radar.warnings);
  } catch {
    warnings.push('Live buyer search failed. Other report sections are saved.');
  }
  await step.run('final-report-stage', () => updateProject(input, { scan_step: 'Preparing the report' }));
  const [tools, guardrails] = await Promise.all([
    step.run('block_10_tools_stack', () => generateAndSaveBlock(projectId, 'block_10_tools_stack', downstream, 96, input.requestId)),
    step.run('legacy-channel-guardrails', async () => {
      if (!source.xray) return 'Channel guardrails need the product X-ray.';
      const prompt = buildGuardrailsPrompt({
        productSummary: source.xray.product_summary, pricePoint: project.price_point ?? source.xray.price_point,
        microIcps: source.xray.micro_icps, radarKeywords: source.xray.radar_keywords,
      });
      let valid;
      try {
        valid = validateGuardrails(await runStructured({ modelId: MODELS.copy(), schema: GuardrailSchema,
          system: GUARDRAILS_SYSTEM, prompt: prompt + '\n\n' + wrapUntrusted('founder intake', redactSecrets(JSON.stringify(intake))),
          projectId, step: 'ai.legacy_guardrails',
        }));
      } catch { return 'Channel guardrails could not be generated.'; }
      const { error } = await createAdminClient().from('channel_guardrails').upsert({ project_id: projectId, ...valid.valid }, { onConflict: 'project_id' });
      if (error) throw error;
      return valid.issues.length ? 'Some channel guardrails failed validation.' : null;
    }),
  ]);
  if (tools.warning) warnings.push(tools.warning);
  if (guardrails) warnings.push(guardrails);
  const ready = !!source.xray || auditResult.success;
  await step.run('finish-report', async () => {
    await emitTelemetry(projectId, 'finish', ready ? 'complete' : 'warning', ready ? 'Report ready' : 'Product analysis failed', 100);
    await updateProject(input, { scan_status: ready ? 'ready' : 'failed', scan_step: null, scan_warnings: [...new Set(warnings)],
      scan_error: ready ? null : 'Product analysis could not finish. Check model configuration, then retry.', scan_completed_at: new Date().toISOString() });
  });

  if (ready) await step.run('report-notifications', async () => {
    try {
      await captureServerEvent(userId, 'scan_ready', { projectId });
      const email = await getUserEmailById(userId);
      if (email) await sendEmail({ to: email, ...auditReadyEmail({ projectName: project.name,
        projectUrl: new URL('/app/p/' + projectId, process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').href,
      }), idempotencyKey: 'audit-ready-' + projectId });
    } catch {
      // The report is committed before best-effort notifications.
    }
  });
  return { status: ready ? 'ready' : 'failed', warnings: warnings.length };
});
