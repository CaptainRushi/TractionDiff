import { generateText, NoObjectGeneratedError, Output } from 'ai';
import { ZodError, z } from 'zod';
import { languageModel } from '@/lib/ai/models';
import { LIMITS } from '@/lib/config/limits';
import { createAdminClient } from '@/lib/supabase/admin';
import { truncate } from '@/lib/utils/text';

const UsageSchema = z
  .object({
    inputTokens: z.number().nonnegative().optional(),
    outputTokens: z.number().nonnegative().optional(),
    totalTokens: z.number().nonnegative().optional(),
  })
  .passthrough();

const OpenRouterMetaSchema = z
  .object({
    openrouter: z
      .object({
        provider: z.string().optional(),
        usage: z
          .object({
            promptTokens: z.number().nonnegative().optional(),
            completionTokens: z.number().nonnegative().optional(),
            totalTokens: z.number().nonnegative().optional(),
            cost: z.number().nonnegative().optional(),
          })
          .passthrough()
          .optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough();

export interface AiUsageMetrics {
  provider: string | null;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costUsd: number | null;
}

export function parseUsageMetrics(
  usage: unknown,
  providerMetadata: unknown,
): AiUsageMetrics {
  const parsedUsage = UsageSchema.safeParse(usage);
  const parsedMeta = OpenRouterMetaSchema.safeParse(providerMetadata);
  const openrouter = parsedMeta.success ? parsedMeta.data.openrouter : undefined;

  const inputTokens =
    (parsedUsage.success ? parsedUsage.data.inputTokens : undefined) ??
    openrouter?.usage?.promptTokens ??
    0;
  const outputTokens =
    (parsedUsage.success ? parsedUsage.data.outputTokens : undefined) ??
    openrouter?.usage?.completionTokens ??
    0;
  const totalTokens =
    (parsedUsage.success ? parsedUsage.data.totalTokens : undefined) ??
    openrouter?.usage?.totalTokens ??
    inputTokens + outputTokens;

  return {
    provider: openrouter?.provider ?? null,
    inputTokens,
    outputTokens,
    totalTokens,
    costUsd: openrouter?.usage?.cost ?? null,
  };
}

async function recordUsageEvent(
  projectId: string | undefined,
  step: string | undefined,
  modelId: string,
  durationMs: number,
  metrics: AiUsageMetrics,
) {
  if (!projectId) return;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return;
  }
  try {
    await createAdminClient()
      .from('scan_events')
      .insert({
        project_id: projectId,
        step: step ?? 'ai.usage',
        status: 'ok',
        duration_ms: durationMs,
        detail: JSON.stringify({
          provider: metrics.provider ?? 'openrouter',
          model: modelId,
          input_tokens: metrics.inputTokens,
          output_tokens: metrics.outputTokens,
          total_tokens: metrics.totalTokens,
          cost_usd: metrics.costUsd,
        }),
      });
  } catch {
    // Telemetry failures never abort a completed model generation.
  }
}

export async function runStructured<SCHEMA extends z.ZodType>(args: {
  modelId: string;
  system: string;
  prompt: string;
  schema: SCHEMA;
  projectId?: string;
  step?: string;
}): Promise<z.infer<SCHEMA>> {
  const started = Date.now();

  const call = async (prompt: string) => {
    try {
      const result = await generateText({
        model: languageModel(args.modelId),
        system: args.system,
        prompt,
        output: Output.object({ schema: args.schema }),
        maxOutputTokens: LIMITS.MAX_BLOCK_OUTPUT_TOKENS,
        abortSignal: AbortSignal.timeout(LIMITS.MODEL_CALL_TIMEOUT_MS),
      });
      // Record before parsing: a Zod failure is still a billed attempt.
      const metrics = parseUsageMetrics(result.usage, result.providerMetadata);
      await recordUsageEvent(
        args.projectId,
        args.step,
        args.modelId,
        Date.now() - started,
        metrics,
      );
      // Validate strictly with Zod after provider structured generation.
      return args.schema.parse(result.output) as z.infer<SCHEMA>;
    } catch (error) {
      // A structured-output error still carries the attempt's usage; record it before the repair call.
      if (NoObjectGeneratedError.isInstance(error) && error.usage) {
        await recordUsageEvent(
          args.projectId,
          args.step,
          args.modelId,
          Date.now() - started,
          parseUsageMetrics(error.usage, undefined),
        );
      }
      throw error;
    }
  };

  try {
    return await call(args.prompt);
  } catch (error) {
    // One repair retry, only for a schema/output mismatch (docs/05).
    const repairable =
      NoObjectGeneratedError.isInstance(error) || error instanceof ZodError;
    if (!repairable) throw error;

    const previous =
      NoObjectGeneratedError.isInstance(error) && error.text
        ? truncate(error.text, 4_000)
        : '';
    return await call(
      `${args.prompt}\n\nYour previous answer did not match the required schema. Return a valid object only, with every required field.${previous ? `\n\nPrevious answer:\n${previous}` : ''}`,
    );
  }
}
