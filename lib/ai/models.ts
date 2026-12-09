import { createAnthropic } from '@ai-sdk/anthropic';

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

export function languageModel(modelId: string) {
  return createAnthropic({ apiKey: requireEnv('AI_PROVIDER_API_KEY') })(modelId);
}

// Model aliases, not model names: swap the deployment in env, not in code.
export const MODELS = {
  extract: () => requireEnv('AI_EXTRACT_MODEL'),
  copy: () => requireEnv('AI_COPY_MODEL'),
  cheap: () => requireEnv('AI_CHEAP_MODEL'),
} as const;
