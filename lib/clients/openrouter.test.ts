import { afterEach, expect, it, vi } from 'vitest';
import { MockLanguageModelV4 } from 'ai/test';
import { tool } from 'ai';
import { z } from 'zod';
import { LIMITS } from '@/lib/config/limits';
import { researchWithOpenRouter, synthesizeWithOpenRouter } from './openrouter';

vi.mock('server-only', () => ({}));
const chat = vi.hoisted(() => vi.fn());
vi.mock('@/lib/ai/models', () => ({
  createOpenRouterClient: () => ({ chat }),
  getFallbackModels: (id: string) => [id, 'openai/gpt-4o-mini'],
  resolveOpenRouterApiKey: () => 'sk-or-test',
}));
const usage = {
  inputTokens: { total: 100, noCache: 100, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 25, text: 25, reasoning: undefined },
};
const finish = { unified: 'stop' as const, raw: 'stop' };
const call = { modelId: 'test/model', system: 'Test system', prompt: 'Test prompt', onStepEnd: vi.fn() };

afterEach(() => vi.clearAllMocks());

it.each([LIMITS.MAX_AGENT_STEPS_RESEARCH, LIMITS.MAX_AGENT_STEPS_EVAL])('stops a model that keeps calling tools after %i steps', async (maxSteps) => {
  let count = 0;
  const provider = new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: 'tool-call', toolCallId: 'call-' + ++count, toolName: 'search', input: '{}' }],
      finishReason: { unified: 'tool-calls', raw: 'tool_calls' }, usage, warnings: [],
    }),
  });
  chat.mockReturnValue(provider);
  const execute = vi.fn(async () => 'result');
  await researchWithOpenRouter({
    ...call, tools: { search: tool({ inputSchema: z.object({}), execute }) }, maxSteps, exhausted: () => false,
  });
  expect(provider.doGenerateCalls).toHaveLength(maxSteps);
  expect(execute).toHaveBeenCalledTimes(maxSteps);
});

it('repairs an invalid structured response once and tracks both provider steps', async () => {
  chat.mockReturnValue(new MockLanguageModelV4({
    doGenerate: [
      { content: [{ type: 'text', text: '{"count":"bad"}' }], finishReason: finish, usage, warnings: [] },
      { content: [{ type: 'text', text: '{"count":5}' }], finishReason: finish, usage, warnings: [] },
    ],
  }));
  await expect(synthesizeWithOpenRouter({ ...call, schema: z.object({ count: z.number() }) })).resolves.toEqual({ count: 5 });
  expect(call.onStepEnd).toHaveBeenCalledTimes(2);
  expect(chat).toHaveBeenCalledWith('test/model', expect.objectContaining({
    extraBody: { models: ['test/model', 'openai/gpt-4o-mini'] },
  }));
});
