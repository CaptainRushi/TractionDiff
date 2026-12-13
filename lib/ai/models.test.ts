import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  DEFAULT_CHEAP_MODEL,
  DEFAULT_COPY_MODEL,
  DEFAULT_EMBED_MODEL,
  DEFAULT_EXTRACT_MODEL,
  MODELS,
  embeddingModel,
  getFallbackModels,
  isAiConfigured,
  languageModel,
  resolveAiApiKey,
} from './models';
import { parseUsageMetrics } from './run';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('OpenRouter model tiers and fallbacks', () => {
  it('uses OpenRouter high-output defaults when env overrides are absent', () => {
    vi.stubEnv('AI_EXTRACT_MODEL', '');
    vi.stubEnv('AI_COPY_MODEL', '');
    vi.stubEnv('AI_CHEAP_MODEL', '');
    vi.stubEnv('AI_EMBED_MODEL', '');

    expect(MODELS.extract()).toBe(DEFAULT_EXTRACT_MODEL);
    expect(MODELS.copy()).toBe(DEFAULT_COPY_MODEL);
    expect(MODELS.cheap()).toBe(DEFAULT_CHEAP_MODEL);
    expect(MODELS.embed()).toBe(DEFAULT_EMBED_MODEL);
  });

  it('respects env overrides and computes deduplicated fallback chains', () => {
    vi.stubEnv('AI_CHEAP_MODEL', 'openai/gpt-4o-mini');
    expect(MODELS.cheap()).toBe('openai/gpt-4o-mini');
    expect(getFallbackModels('anthropic/claude-3.7-sonnet')).toEqual([
      'anthropic/claude-3.7-sonnet',
      'openai/gpt-4o',
    ]);
    expect(getFallbackModels('google/gemini-2.5-flash')).toEqual([
      'google/gemini-2.5-flash',
      'openai/gpt-4o-mini',
    ]);
    expect(getFallbackModels('openai/gpt-4o')).toEqual([
      'openai/gpt-4o',
      'anthropic/claude-3.7-sonnet',
    ]);
    expect(getFallbackModels('openrouter/free')).toEqual(['openrouter/free']);
  });

  it('prefers OPENROUTER_API_KEY over legacy AI_PROVIDER_API_KEY', () => {
    vi.stubEnv('OPENROUTER_API_KEY', 'sk-or-v1-primary');
    vi.stubEnv('AI_PROVIDER_API_KEY', 'sk-ant-legacy');
    expect(resolveAiApiKey()).toBe('sk-or-v1-primary');
    expect(isAiConfigured()).toBe(true);

    vi.stubEnv('OPENROUTER_API_KEY', '');
    expect(resolveAiApiKey()).toBe('sk-ant-legacy');
    expect(isAiConfigured()).toBe(true);
  });

  it('translates default slugs when only a legacy Anthropic key is configured', () => {
    vi.stubEnv('OPENROUTER_API_KEY', '');
    vi.stubEnv('AI_PROVIDER_API_KEY', 'sk-ant-legacy');

    expect(languageModel(DEFAULT_EXTRACT_MODEL).modelId).toBe('claude-3-7-sonnet-latest');
    expect(languageModel('anthropic/claude-3-5-haiku-latest').modelId).toBe(
      'claude-3-5-haiku-latest',
    );
    expect(() => languageModel(DEFAULT_CHEAP_MODEL)).toThrow(/not an Anthropic model/);
  });

  it('constructs OpenRouter chat and embedding models with fallback extraBody', () => {
    vi.stubEnv('OPENROUTER_API_KEY', 'sk-or-v1-test');
    const chatModel = languageModel('anthropic/claude-3.7-sonnet');
    expect(chatModel.provider).toBe('openrouter');
    expect(chatModel.modelId).toBe('anthropic/claude-3.7-sonnet');

    const embed = embeddingModel('openai/text-embedding-3-small');
    expect(embed.modelId).toBe('openai/text-embedding-3-small');
  });
});

describe('parseUsageMetrics', () => {
  it('extracts tokens and OpenRouter USD cost cleanly', () => {
    const metrics = parseUsageMetrics(
      { inputTokens: 1200, outputTokens: 450, totalTokens: 1650 },
      {
        openrouter: {
          provider: 'Anthropic',
          usage: {
            promptTokens: 1200,
            completionTokens: 450,
            totalTokens: 1650,
            cost: 0.01035,
          },
        },
      },
    );

    expect(metrics).toEqual({
      provider: 'Anthropic',
      inputTokens: 1200,
      outputTokens: 450,
      totalTokens: 1650,
      costUsd: 0.01035,
    });
  });

  it('degrades safely on empty or malformed metadata', () => {
    expect(parseUsageMetrics(undefined, { openrouter: 'invalid' })).toEqual({
      provider: null,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      costUsd: null,
    });
  });
});
