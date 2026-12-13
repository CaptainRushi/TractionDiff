import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { evaluatePlatform } from '@/lib/agents/evaluator-agent';
import { compareCompetitors } from '@/lib/agents/competitor-agent';
import { planStrategy } from '@/lib/agents/strategist-agent';
import { findBuyerPain } from '@/lib/agents/scraper-agent';
import { writeConversionCopy } from '@/lib/agents/copywriter-agent';
import { critiqueTools } from '@/lib/agents/tools-critic-agent';
import type { AgentJob } from '@/lib/agents/runtime';
import { getUserEmailById } from '@/lib/auth/session';
import { BLOCKS } from '@/lib/blocks/catalog';
import { captureServerEvent } from '@/lib/clients/posthog';
import { auditReadyEmail, sendEmail } from '@/lib/clients/resend';
import { LIMITS } from '@/lib/config/limits';
import { inngest } from '@/lib/inngest/client';
import { IntakeSchema } from '@/lib/intake/questions';
import { readAdditionalRepoArtifact } from '@/lib/scanners/github';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/lib/supabase/types';
import { deriveHeroCopy, redactSecrets, truncate } from '@/lib/utils/text';
import { emitTelemetry, SavedContextSchema, type SavedContext } from './project-blocks';
import { readRepository, readWebsite } from './read-sources';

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
    return { runKey: input.requestId ?? randomUUID(), project, intake: intake.success ? intake.data : null, warning: answers && !intake.success ? 'Saved intake was invalid and could not be used.' : null };
  });
  if (!loaded) return { status: 'skipped' };
  const { project, intake } = loaded;
  const warnings = loaded.warning ? [loaded.warning] : [];

  const source = await step.run('collect-platform-blackboard', async () => {
    await emitTelemetry(projectId, 'source.repo', 'code_beam', 'Reading product sources', 10);
    const [repo, web] = await Promise.all([
      readRepository(project.github_repo, userId, LIMITS.MAX_AGENT_REPO_READS),
      readWebsite(project.live_url, LIMITS.MAX_WEB_PAGES - LIMITS.MAX_COMPETITOR_SCRAPES),
    ]);
    const sourceWarnings = [...repo.warnings, ...web.warnings];
    if (!repo.text && !web.text && !web.probe?.heading && !web.probe?.title) {
      return { context: null, warnings: sourceWarnings, branch: null, scrapeBudget: 0 };
    }
    const original = deriveHeroCopy(web.text, repo.text);
    const summary = {
      product_name: project.name, price_point: project.price_point, intake, website: web.probe,
      repo_observations: repo.facts, repo_manifest: repo.manifest, detected_stack: repo.stack,
    };
    const excerpts = truncate(redactSecrets([repo.text, web.text].filter(Boolean).join('\n\n')), LIMITS.MAX_BLOCK_CONTEXT_CHARS);
    const context: SavedContext = {
      evidence: redactSecrets(JSON.stringify(summary)),
      source_refs: [...new Set([...repo.refs, ...web.refs])],
      original_hero: truncate(redactSecrets(original.hero ?? web.probe?.heading ?? web.probe?.title ?? project.name), 500),
      original_subheadline: original.subheadline ? truncate(redactSecrets(original.subheadline), 500) : null,
      source_type: web.text || web.probe ? 'landing_page' : 'readme',
      monthly_budget: intake?.monthly_marketing_budget_usd ?? null,
      tool_gaps: [...repo.gaps, ...web.gaps], detected_stack: repo.stack,
    };
    const { error } = await createAdminClient().from('project_scan_context').upsert({
      project_id: projectId,
      evidence: { ...context, repo_artifacts: repo.artifacts, repo_manifest: repo.paths, source_excerpts: excerpts },
    });
    if (error) throw error;
    await emitTelemetry(projectId, 'source.site', 'shield_pulse', 'Collected product evidence and checked public website metadata', 18);
    return { context, warnings: sourceWarnings, branch: repo.branch, scrapeBudget: LIMITS.MAX_WEB_PAGES - web.attempted };
  });
  warnings.push(...source.warnings);
  if (!source.context) {
    await step.run('no-readable-sources', async () => {
      await emitTelemetry(projectId, 'failed', 'warning', 'No readable product sources', 18);
      await updateProject(input, { scan_status: 'failed', scan_step: null, scan_error: 'Could not read either source. Check the URL or reconnect GitHub.', scan_warnings: warnings, scan_completed_at: new Date().toISOString() });
    });
    return { status: 'failed' };
  }
  const context = source.context;
  const job = (context: SavedContext, scanCost = 0): AgentJob => ({
    db: createAdminClient(), projectId, requestId: input.requestId, runKey: loaded.runKey, context, scanCost,
  });
  const loadBlackboard = async () => {
    const { data, error } = await createAdminClient().from('project_scan_context')
      .select('evidence').eq('project_id', projectId).single();
    if (error) throw error;
    return SavedContextSchema.parse(data.evidence);
  };
  const evaluator = await step.run('agent-evaluator', async () => {
    const blackboard = await loadBlackboard();
    const work = job({ ...blackboard, evidence: [
      blackboard.evidence, JSON.stringify({ original_hero: blackboard.original_hero, original_subheadline: blackboard.original_subheadline }),
      blackboard.source_excerpts,
    ].join('\n\n') });
    return evaluatePlatform(work, async (path) => {
      if (!project.github_repo || !source.branch) return null;
      return readAdditionalRepoArtifact(project.github_repo, userId, path, source.branch);
    });
  });
  warnings.push(...evaluator.warnings);
  const inventory = evaluator.data?.inventory ?? null;
  const evaluated: SavedContext = {
    ...context,
    source_refs: [...new Set([...context.source_refs, ...evaluator.data?.artifactRefs ?? []])],
    evidence: [context.evidence, truncate(JSON.stringify({ inventory, audit: evaluator.data?.audit }), 12_000)].join('\n\n'),
  };
  const [rivals, toolMatches] = await Promise.all([
    step.run('agent-competitor', () => compareCompetitors(job(evaluated, evaluator.cost), {
      ownUrl: project.live_url, known: intake?.known_competitors ?? [], scrapeBudget: source.scrapeBudget,
    })),
    step.run('agent-tools-critic', () => critiqueTools(job(evaluated, evaluator.cost), inventory)),
  ]);
  warnings.push(...rivals.warnings, ...toolMatches.warnings);
  const market: SavedContext = {
    ...evaluated,
    source_refs: [...new Set([...evaluated.source_refs, ...rivals.data?.refs ?? []])],
    competitors: rivals.data?.candidates ?? [],
    evidence: [evaluated.evidence, truncate(JSON.stringify(rivals.data?.matrix ?? null), LIMITS.MAX_COMPETITOR_EVIDENCE_CHARS)].join('\n\n'),
  };
  const waveThreeCost = evaluator.cost + rivals.cost + toolMatches.cost;
  const [strategy, buyerPain] = await Promise.all([
    step.run('agent-strategist', () => planStrategy(job(market, waveThreeCost))),
    step.run('agent-scraper', () => findBuyerPain(job(market, waveThreeCost), {
      name: project.name, url: project.live_url ?? (project.github_repo ? 'https://github.com/' + project.github_repo : 'Unavailable'),
      inventory, pain: intake?.core_problem_solved,
      rivals: rivals.data?.candidates.map(({ name }) => name) ?? [],
      searchBudget: rivals.data?.searchBudget,
    })),
  ]);
  warnings.push(...strategy.warnings, ...buyerPain.warnings);
  const copyContext: SavedContext = {
    ...market,
    source_refs: [...new Set([...market.source_refs, ...buyerPain.data?.quotes.map(({ url }) => url) ?? []])],
    evidence: [market.evidence, redactSecrets(JSON.stringify({
      original_hero: context.original_hero, original_subheadline: context.original_subheadline,
      strategy: strategy.data, verified_buyer_quotes: buyerPain.data?.quotes ?? [],
    }))].join('\n\n'),
  };
  const copy = await step.run('agent-copywriter', () => writeConversionCopy(job(copyContext, waveThreeCost + strategy.cost + buyerPain.cost)));
  warnings.push(...copy.warnings);

  const ready = [evaluator, rivals, toolMatches, strategy, buyerPain, copy].some(({ blocks }) => blocks.length > 0);
  await step.run('finish-agent-report', async () => {
    const blackboard = await loadBlackboard();
    const { error } = await createAdminClient().from('project_scan_context').upsert({
      project_id: projectId, evidence: { ...blackboard, ...copyContext },
    });
    if (error) throw error;
    await emitTelemetry(projectId, 'finish', ready ? 'complete' : 'warning', ready ? 'Report ready' : 'Product analysis failed', 100);
    await updateProject(input, {
      scan_status: ready ? 'ready' : 'failed', scan_step: null, scan_warnings: [...new Set(warnings)],
      scan_error: ready ? null : 'Product analysis could not finish. Check model configuration, then retry.', scan_completed_at: new Date().toISOString(),
    });
  });
  if (ready) await step.run('report-notifications', async () => {
    try {
      await captureServerEvent(userId, 'scan_ready', { projectId });
      const email = await getUserEmailById(userId);
      if (email) await sendEmail({ to: email, ...auditReadyEmail({
        projectName: project.name,
        projectUrl: new URL('/app/p/' + projectId, process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').href,
      }), idempotencyKey: 'audit-ready-' + loaded.runKey });
    } catch {
      // The report is committed before best-effort notifications.
    }
  });
  return { status: ready ? 'ready' : 'failed', warnings: warnings.length };
});
