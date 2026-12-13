import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';

export const DEFAULT_EXTRACT_MODEL = 'anthropic/claude-3.7-sonnet';
export const DEFAULT_COPY_MODEL = 'anthropic/claude-3.7-sonnet';
export const DEFAULT_CHEAP_MODEL = 'google/gemini-2.5-flash';
export const DEFAULT_EMBED_MODEL = 'openai/text-embedding-3-small';

const FALLBACK_PAIRS: Record<string, string> = {
  'anthropic/claude-3.7-sonnet': 'openai/gpt-4o',
  'google/gemini-2.5-flash': 'openai/gpt-4o-mini',
  'openai/gpt-4o-mini': 'google/gemini-2.5-flash',
  'openai/gpt-4o': 'anthropic/claude-3.7-sonnet',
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

export function getFallbackModels(primary: string): string[] {
  if (primary === 'openrouter/free') return ['openrouter/free'];
  const fallback = FALLBACK_PAIRS[primary] ?? (primary === 'openai/gpt-4o' ? DEFAULT_EXTRACT_MODEL : 'openai/gpt-4o');
  return [...new Set([primary, fallback])];
}

function shouldUseLegacyAnthropic(modelId: string): boolean {
  const hasOpenRouter = Boolean(process.env.OPENROUTER_API_KEY?.trim());
  const legacyKey = process.env.AI_PROVIDER_API_KEY?.trim();
  return !hasOpenRouter && Boolean(legacyKey) && !legacyKey!.startsWith('sk-or-') && !modelId.includes('/');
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
  if (shouldUseLegacyAnthropic(modelId)) {
    return createAnthropic({ apiKey })(modelId);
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
