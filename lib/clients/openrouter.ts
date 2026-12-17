import 'server-only';
import { generateText, NoObjectGeneratedError, Output, stepCountIs, type GenerateTextOnStepEndCallback, type PrepareStepFunction, type ToolSet } from 'ai';
import { z } from 'zod';
import { createOpenRouterClient, getFallbackModels, resolveOpenRouterApiKey } from '@/lib/ai/models';
import { LIMITS } from '@/lib/config/limits';

function model(id: string) {
  const key = resolveOpenRouterApiKey();
  if (!key) throw new Error('Missing OPENROUTER_API_KEY');
  const isFree = id === 'openrouter/free' || id.endsWith(':free');
  return createOpenRouterClient(key).chat(id, {
    parallelToolCalls: false,
    usage: { include: true },
    extraBody: { models: getFallbackModels(id) },
    ...(isFree ? { reasoning: { effort: 'minimal', exclude: true } } : {}),
  });
}

type Request = {
  modelId: string; system: string; prompt: string; onStepEnd: GenerateTextOnStepEndCallback;
};

export async function researchWithOpenRouter(config: Request & {
  tools: ToolSet; maxSteps: number; exhausted: () => boolean; prepareStep?: PrepareStepFunction<ToolSet>;
}) {
  const result = await generateText({
    model: model(config.modelId), system: config.system, prompt: config.prompt,
    output: Output.text(),
    tools: config.tools, stopWhen: [stepCountIs(config.maxSteps), config.exhausted], prepareStep: config.prepareStep,
    onStepEnd: config.onStepEnd, maxRetries: 0, maxOutputTokens: 1_200,
    abortSignal: AbortSignal.timeout(LIMITS.MODEL_CALL_TIMEOUT_MS),
  });
  return result.steps.map(({ text }) => text).filter(Boolean).join('\n');
}

export async function synthesizeWithOpenRouter<S extends z.ZodType>(config: Request & {
  schema: S; validate?: (output: z.infer<S>) => z.infer<S>;
}): Promise<z.infer<S>> {
  const call = async (prompt: string) => {
    const result = await generateText({
      model: model(config.modelId), system: config.system, prompt,
      output: Output.object({ schema: config.schema }), maxRetries: 0,
      onStepEnd: config.onStepEnd, maxOutputTokens: LIMITS.MAX_BLOCK_OUTPUT_TOKENS,
      abortSignal: AbortSignal.timeout(LIMITS.MODEL_CALL_TIMEOUT_MS),
    });
    const output = config.schema.parse(result.output);
    try { return config.validate ? config.validate(output) : output; }
    catch (err) { throw new InvalidAgentEvidence(err instanceof Error && err.message ? err.message : 'Output validation failed'); }
  };
  try { return await call(config.prompt); }
  catch (error) {
    if (!NoObjectGeneratedError.isInstance(error) && !(error instanceof z.ZodError) && !(error instanceof InvalidAgentEvidence)) throw error;
    const reason = error instanceof Error && error.message ? `\nValidation issue: ${error.message}` : '';
    return call(config.prompt + `\n\nRepair the output. Match every required field, use exact supplied evidence references and obey the copy validation rules.${reason}`);
  }
}

class InvalidAgentEvidence extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidAgentEvidence';
  }
}
