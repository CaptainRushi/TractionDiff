import 'server-only';
import { createHash } from 'node:crypto';
import type { GenerateTextOnStepEndCallback, PrepareStepFunction, ToolSet } from 'ai';
import { z } from 'zod';
import { MODELS } from '@/lib/ai/models';
import type { AgentToolTraceSchema, AgentName, BlockKey } from '@/lib/ai/schemas';
import { validateBlock } from '@/lib/blocks/validate';
import { BLOCKS } from '@/lib/blocks/catalog';
import { BLOCK_SYSTEM, buildBlockPrompt } from '@/lib/blocks/prompts';
import { parseUsageMetrics } from '@/lib/clients/ai';
import { researchWithOpenRouter, synthesizeWithOpenRouter } from '@/lib/clients/openrouter';
import { LIMITS } from '@/lib/config/limits';
import { emitTelemetry, type SavedContext } from '@/lib/inngest/functions/project-blocks';
import type { createAdminClient } from '@/lib/supabase/admin';
import type { Json } from '@/lib/supabase/types';
import { redactSecrets, truncate } from '@/lib/utils/text';
import { createAgentTools, ToolLimit, untrusted, type AgentToolName } from './tools';

type Research = ReturnType<typeof createAgentTools>;
type Db = ReturnType<typeof createAdminClient>;
export type AgentJob = {
  db: Db; projectId: string; requestId?: string; runKey: string;
  context: SavedContext; scanCost: number;
};

type Synthesis<S extends z.ZodType> = {
  modelId?: string; schema: S; system?: string; prompt: string;
  validate?: (output: z.infer<S>) => z.infer<S>;
};
type AgentServices = {
  research: Research;
  synthesize: <S extends z.ZodType>(args: Synthesis<S>) => Promise<z.infer<S>>;
  save: (key: BlockKey, value: Json) => Promise<void>;
  warn: (message: string) => void;
};
type Config<S extends z.ZodType, T> = {
  job: AgentJob; name: AgentName; model: () => string; critical?: boolean;
  progress: number; blocks: readonly BlockKey[]; schema: S;
  tools?: readonly AgentToolName[]; maxSteps?: number;
  toolOptions?: Omit<Parameters<typeof createAgentTools>[0], 'trace' | 'db'>;
  prepareStep?: (research: Research) => PrepareStepFunction<ToolSet>;
  researchTask?: string;
  synthesisPrompt?: (research: Research) => string;
  validate?: (output: z.infer<S>, research: Research) => z.infer<S>;
  persist: (output: z.infer<S> | null, services: AgentServices) => Promise<T>;
};

function runId(key: string) {
  const hash = createHash('sha256').update(key).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

function traceTarget(target: string) {
  const safe = redactSecrets(target);
  return /^[a-zA-Z0-9 .-]{1,100}$/.test(safe) && safe === target ? safe : 'Public source';
}

export async function runSpecializedAgent<S extends z.ZodType, T>(config: Config<S, T>) {
  const { db, projectId, requestId, context, scanCost } = config.job;
  const { name, progress } = config;
  const id = runId(`${projectId}:${config.job.runKey}:${name}`);
  const title = name.replaceAll('_', ' ');
  const started = Date.now();
  const produced: BlockKey[] = [];
  const warnings = new Set<string>();
  const totals = { input_tokens: 0, output_tokens: 0, estimated_cost_usd: 0 };
  const trace: z.infer<typeof AgentToolTraceSchema>[] = [];
  let calls = 0;
  let missingUsage = false;
  let traceWrites = Promise.resolve();
  const start = await db.from('agent_runs').upsert({
    id, project_id: projectId, agent_name: name, model_id: 'unconfigured', status: 'running',
    tool_calls_count: 0, tool_trace: [], blocks_produced: [], error_message: null, completed_at: null,
  }, { onConflict: 'id' });
  if (start.error) throw start.error;
  const active = await db.from('projects').select('scan_request_id').eq('id', projectId).maybeSingle();
  if (active.error) throw active.error;
  if (!active.data || active.data.scan_request_id !== (requestId ?? null)) {
    const skipped = await db.from('agent_runs').update({ status: 'failed', error_message: 'Scan superseded.', completed_at: new Date().toISOString() }).eq('id', id);
    if (skipped.error) throw skipped.error;
    return { data: null, cost: 0, warnings: ['Scan superseded.'], blocks: [] as BlockKey[] };
  }
  const pending = await db.from('project_blocks').upsert(
    config.blocks.map((key) => ({ project_id: projectId, block_key: key, status: 'running' as const })),
    { onConflict: 'project_id,block_key' },
  );
  if (pending.error) throw pending.error;
  await emitTelemetry(projectId, name + '.started', 'code_beam', 'Running ' + title, progress, undefined, undefined, { name });

  const research = createAgentTools({
    ...config.toolOptions, db,
    trace: async (tool, target, work) => {
      if (calls >= LIMITS.MAX_AGENT_TOOL_CALLS_PER_RUN) return { unavailable: true };
      calls++;
      const begin = Date.now();
      const summary = traceTarget(target);
      await emitTelemetry(projectId, name + '.tool', 'code_beam', 'Running ' + tool, progress, summary, undefined, { name, tool });
      let status: 'ok' | 'failed' | 'limited' = 'ok';
      try { return await work(); }
      catch (error) {
        status = error instanceof ToolLimit ? 'limited' : 'failed';
        if (status === 'failed') warnings.add(`${title}: ${tool} was unavailable.`);
        return { unavailable: true };
      } finally {
        trace.push({ tool, target_summary: summary, status, duration_ms: Date.now() - begin });
        const snapshot = [...trace];
        const count = calls;
        traceWrites = traceWrites.then(async () => {
          const { error } = await db.from('agent_runs').update({ tool_calls_count: count, tool_trace: snapshot }).eq('id', id);
          if (error) throw error;
        });
        // The provider may handle a tool error internally. Check the write again before completing the run.
        await traceWrites;
      }
    },
  });

  const overBudget = () => scanCost + totals.estimated_cost_usd >= LIMITS.MAX_TOTAL_SCAN_COST_USD;
  const chooseModel = (desired: () => string) => {
    if (!config.critical && overBudget()) {
      warnings.add(`OpenRouter scan cost reached $${LIMITS.MAX_TOTAL_SCAN_COST_USD}. Remaining model calls use the cheap model.`);
      return MODELS.cheap();
    }
    return desired();
  };
  let currentModel = 'unconfigured';
  let primaryModel = currentModel;
  const onStepEnd: GenerateTextOnStepEndCallback = (step) => {
    const metrics = parseUsageMetrics(step.usage, step.providerMetadata);
    totals.input_tokens += metrics.inputTokens;
    totals.output_tokens += metrics.outputTokens;
    if (metrics.costUsd === null) missingUsage = true;
    else totals.estimated_cost_usd += metrics.costUsd;
  };
  const synthesize: AgentServices['synthesize'] = (args) => {
    currentModel = chooseModel(() => args.modelId ?? primaryModel);
    return synthesizeWithOpenRouter({ ...args, modelId: currentModel, system: args.system ?? BLOCK_SYSTEM, onStepEnd });
  };
  const save: AgentServices['save'] = async (key, value) => {
    if (!config.blocks.includes(key)) throw new Error('Block is outside agent scope');
    const { error } = await db.rpc('save_project_report_block', {
      p_project_id: projectId, p_block_key: key, p_output: value, p_model: currentModel,
      p_duration: Date.now() - started, p_source_type: context.source_type ?? 'readme', p_scan_request_id: requestId ?? null,
    });
    if (error) throw error;
    produced.push(key);
    const block = BLOCKS.find((item) => item.key === key);
    await emitTelemetry(projectId, key + '.ready', 'block_unlock', (block?.short ?? key) + ' ready', progress, undefined, key, { name });
  };
  const warn = (message: string) => { warnings.add(message); };

  let output: z.infer<S> | null = null;
  let notes = '';
  let lastDiagnostic: string | null = null;
  try {
    primaryModel = chooseModel(config.model);
    currentModel = primaryModel;
    const { error } = await db.from('agent_runs').update({ model_id: primaryModel }).eq('id', id);
    if (error) throw error;
    if (config.tools?.length) {
      const selected = Object.fromEntries(config.tools.map((tool) => [tool, research.registry[tool]]));
      try {
        notes = await researchWithOpenRouter({
          modelId: primaryModel, system: BLOCK_SYSTEM + '\nNever send private source, customer data, credentials, or founder-only details to external tools. Search with short, generic market queries.',
          prompt: `${config.researchTask ?? 'Gather evidence needed for your report.'}
${untrusted('source references and evidence', JSON.stringify({ refs: context.source_refs, evidence: context.evidence }))}`,
          tools: selected, maxSteps: config.maxSteps ?? LIMITS.MAX_AGENT_STEPS_EVAL, onStepEnd,
          exhausted: () => calls >= LIMITS.MAX_AGENT_TOOL_CALLS_PER_RUN || (!config.critical && overBudget()),
          prepareStep: config.prepareStep?.(research),
        });
      } catch (err) {
        const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
        lastDiagnostic = truncate(redactSecrets(msg), 180);
        console.error(`[agent:${name}] research error:`, msg);
        warn(title + ' research ended early. Synthesis used the evidence collected.');
      }
    }
    const evidence = config.synthesisPrompt?.(research) ?? '';
    output = await synthesize({
      schema: config.schema,
      prompt: `${config.blocks.map((key) => buildBlockPrompt(key, '')).join('\n')}
${untrusted('verified references and product evidence', JSON.stringify({ refs: context.source_refs, evidence: context.evidence }))}
${evidence}
${untrusted('research notes', truncate(notes, LIMITS.MAX_COMPETITOR_EVIDENCE_CHARS))}`,
      validate: config.validate ? (value) => config.validate!(value, research) : undefined,
    });
  } catch (err) {
    const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    lastDiagnostic = truncate(redactSecrets(msg), 180);
    console.error(`[agent:${name}] synthesis error:`, msg);
    warn(title + ' could not synthesize a validated report.');
  }
  await traceWrites;
  let data: T | null = null;
  try { data = await config.persist(output, { research, synthesize, save, warn }); }
  catch { warn(title + ' could not save all generated results.'); }
  if (missingUsage) warn('OpenRouter did not report cost for every model call.');
  for (const key of config.blocks) {
    if (produced.includes(key)) continue;
    const previous = await db.from('project_block_payloads').select('block_key').eq('project_id', projectId).eq('block_key', key).maybeSingle();
    if (previous.error) throw previous.error;
    const update = await db.from('project_blocks').update({
      status: previous.data ? 'partial' : 'failed', generation_ms: Date.now() - started, updated_at: new Date().toISOString(),
    }).eq('project_id', projectId).eq('block_key', key);
    if (update.error) throw update.error;
  }
  const status = produced.length === 0 ? 'failed' : warnings.size || produced.length < config.blocks.length ? 'partial' : 'completed';
  const errorMessage = [...warnings, ...(lastDiagnostic ? [`[${lastDiagnostic}]`] : [])].join(' ');
  const complete = await db.from('agent_runs').update({
    ...totals, status, error_message: errorMessage || null, blocks_produced: produced, completed_at: new Date().toISOString(),
  }).eq('id', id);
  if (complete.error) throw complete.error;
  await emitTelemetry(projectId, name + '.ended', status === 'completed' ? 'code_beam' : 'warning',
    status === 'completed' ? 'Finished ' + title : title + ' finished with warnings', progress, undefined, undefined, { name });
  return { data, cost: totals.estimated_cost_usd, warnings: [...warnings], blocks: produced };
}

export function verifyBlock(key: BlockKey, value: unknown, job: AgentJob, extraRefs: string[] = []) {
  return validateBlock(key, value, [...job.context.source_refs, ...extraRefs], job.context.original_hero);
}
