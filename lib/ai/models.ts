import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';

export const DEFAULT_EXTRACT_MODEL = 'openai/gpt-4.1-mini';
export const DEFAULT_COPY_MODEL = 'anthropic/claude-sonnet-4.6';
export const DEFAULT_CHEAP_MODEL = 'openai/gpt-4o-mini';
export const DEFAULT_EMBED_MODEL = 'openai/text-embedding-3-small';

const FALLBACK_PAIRS: Record<string, string> = {
  'anthropic/claude-3.7-sonnet': DEFAULT_COPY_MODEL,
  'google/gemini-2.5-flash': DEFAULT_CHEAP_MODEL,
  'openai/gpt-4o-mini': 'google/gemini-3.1-flash-lite',
  'openai/gpt-4o': DEFAULT_EXTRACT_MODEL,
  [DEFAULT_EXTRACT_MODEL]: DEFAULT_CHEAP_MODEL,
  [DEFAULT_COPY_MODEL]: DEFAULT_EXTRACT_MODEL,
};

export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

export function resolveAiApiKey(): string | null {
  return process.env.OPENROUTER_API_KEY?.trim() || process.env.AI_PROVIDER_API_KEY?.trim() || null;
}

export function isAiConfigured(): boolean {
  return resolveAiApiKey() !== null;
}

export function resolveOpenRouterApiKey(): string | null {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (key) return key;
  const legacy = process.env.AI_PROVIDER_API_KEY?.trim();
  return legacy?.startsWith('sk-or-') ? legacy : null;
}

export function getFallbackModels(primary: string): string[] {
  if (primary === 'openrouter/free') return ['openrouter/free'];
  if (primary.endsWith(':free')) {
    return [...new Set([primary, 'z-ai/glm-5.3:free', 'nvidia/nemotron-3.5-super-vl:free'])];
  }
  const fallback = FALLBACK_PAIRS[primary] ?? (primary === 'openai/gpt-4o' ? DEFAULT_EXTRACT_MODEL : 'openai/gpt-4o');
  return [...new Set([primary, fallback])];
}

function legacyAnthropicKey(): string | null {
  if (process.env.OPENROUTER_API_KEY?.trim()) return null;
  const legacyKey = process.env.AI_PROVIDER_API_KEY?.trim();
  return legacyKey && !legacyKey.startsWith('sk-or-') ? legacyKey : null;
}

// Anthropic model ids carry no "anthropic/" prefix; translate the app defaults.
function legacyAnthropicModelId(modelId: string): string {
  if (modelId === DEFAULT_EXTRACT_MODEL || modelId === DEFAULT_COPY_MODEL) {
    return 'claude-sonnet-4-6';
  }
  if (modelId.startsWith('anthropic/')) return modelId.slice('anthropic/'.length);
  throw new Error(
    `AI_PROVIDER_API_KEY is an Anthropic key, but ${modelId} is not an Anthropic model. Set an Anthropic AI_*_MODEL or OPENROUTER_API_KEY.`,
  );
}

export function createOpenRouterClient(apiKey?: string) {
  const resolved = apiKey ?? resolveAiApiKey();
  if (!resolved) throw new Error('Missing OPENROUTER_API_KEY');
  return createOpenRouter({
    apiKey: resolved,
    headers: {
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL?.trim() || 'https://tractiondiff.dev',
      'X-Title': 'TractionDiff',
    },
  });
}

export function languageModel(modelId: string) {
  const apiKey = resolveAiApiKey();
  if (!apiKey) throw new Error('Missing OPENROUTER_API_KEY');
  const legacyKey = legacyAnthropicKey();
  if (legacyKey) {
    return createAnthropic({ apiKey: legacyKey })(legacyAnthropicModelId(modelId));
  }
  return createOpenRouterClient(apiKey).chat(modelId, {
    usage: { include: true },
    extraBody: { models: getFallbackModels(modelId) },
  });
}

export function embeddingModel(modelId: string = MODELS.embed()) {
  return createOpenRouterClient().textEmbeddingModel(modelId);
}

// Model aliases backed by OpenRouter slugs; override per deployment in env.
export const MODELS = {
  extract: () => process.env.AI_EXTRACT_MODEL?.trim() || DEFAULT_EXTRACT_MODEL,
  copy: () => process.env.AI_COPY_MODEL?.trim() || DEFAULT_COPY_MODEL,
  cheap: () => process.env.AI_CHEAP_MODEL?.trim() || DEFAULT_CHEAP_MODEL,
  embed: () => process.env.AI_EMBED_MODEL?.trim() || DEFAULT_EMBED_MODEL,
} as const;
