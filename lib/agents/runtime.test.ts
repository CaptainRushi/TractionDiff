import { afterEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AgentNameSchema, type AgentName } from '@/lib/ai/schemas';
import { LIMITS } from '@/lib/config/limits';
import { emitTelemetry } from '@/lib/inngest/functions/project-blocks';
import { type AgentJob, runSpecializedAgent } from './runtime';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/inngest/functions/project-blocks', () => ({ emitTelemetry: vi.fn(async () => {}) }));
vi.mock('@/lib/clients/openrouter', () => ({
  researchWithOpenRouter: async ({ tools }: { tools: Record<string, { execute: (input: unknown) => Promise<unknown> }> }) => {
    await Promise.all(Array.from({ length: 12 }, () =>
      tools.check_jargon_and_slop.execute({ text: 'RAW_PRIVATE_SOURCE sk-or-v1-pretend-secret' })));
    return 'Private research notes';
  },
  synthesizeWithOpenRouter: async ({ modelId, onStepEnd }: {
    modelId: string; onStepEnd: (step: unknown) => void;
  }) => {
    onStepEnd({ usage: { inputTokens: 100, outputTokens: 40 }, providerMetadata: { openrouter: { usage: { cost: 0.01 } } } });
    return { modelId };
  },
}));

const key = 'block_10_tools_stack' as const;

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

function fixture() {
  const log: unknown[] = [];
  const resolved = { data: null, error: null };
  const writes = { upsert: async (data: unknown) => { log.push(data); return resolved; },
    update: (data: unknown) => ({ eq: async () => { log.push(data); return resolved; } }) };
  const db = {
    from: (table: string) => table === 'projects'
      ? { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { scan_request_id: null }, error: null }) }) }) }
      : writes,
    rpc: async () => resolved,
  } as unknown as AgentJob['db'];
  const job: AgentJob = {
    db, projectId: 'project', runKey: 'request', context: { evidence: 'RAW_PRIVATE_SOURCE', source_refs: [], original_hero: 'Product' }, scanCost: 0,
  };
  return { job, log };
}

function execute(job: AgentJob, name: AgentName) {
  return runSpecializedAgent({
    job, name, progress: 30, model: () => 'test/extract', blocks: [key], tools: ['check_jargon_and_slop'],
    schema: z.object({ modelId: z.string() }),
    persist: async (output, { save }) => { if (output) await save(key, {}); return output; },
  });
}

it.each(AgentNameSchema.options)('%s writes only capped, privacy-safe traces and tracks billed usage', async (name) => {
  const { job, log } = fixture();
  const result = await execute(job, name);
  expect(result.cost).toBe(0.01);
  expect(log[0]).toMatchObject({ status: 'running', agent_name: name });
  expect(log.at(-1)).toMatchObject({ status: 'completed', blocks_produced: [key], input_tokens: 100, output_tokens: 40 });
  const snapshot = log.filter((entry) => entry && typeof entry === 'object' && 'tool_trace' in entry).at(-1);
  expect(snapshot).toMatchObject({
    tool_calls_count: LIMITS.MAX_AGENT_TOOL_CALLS_PER_RUN,
    tool_trace: Array.from({ length: LIMITS.MAX_AGENT_TOOL_CALLS_PER_RUN }, () => ({
      tool: 'check_jargon_and_slop', target_summary: 'Draft copy', status: 'ok', duration_ms: expect.any(Number),
    })),
  });
  expect(JSON.stringify(log)).not.toMatch(/RAW_PRIVATE_SOURCE|sk-or-v1-pretend-secret/);
  expect(vi.mocked(emitTelemetry).mock.calls.filter(([, phase]) => phase.endsWith('.tool'))).toHaveLength(LIMITS.MAX_AGENT_TOOL_CALLS_PER_RUN);
});

it('switches a noncritical agent to the cheap model at the cumulative trigger', async () => {
  vi.stubEnv('AI_CHEAP_MODEL', 'test/cheap');
  const { job } = fixture();
  const result = await execute({ ...job, scanCost: LIMITS.MAX_TOTAL_SCAN_COST_USD }, 'copywriter_agent');
  expect(result.data).toEqual({ modelId: 'test/cheap' });
  expect(result.warnings.join(' ')).toContain('Remaining model calls use the cheap model');
});
