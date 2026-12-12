import { generateText, NoObjectGeneratedError, Output } from 'ai';
import { ZodError, type z } from 'zod';
import { truncate } from '@/lib/utils/text';
import { languageModel } from '@/lib/ai/models';
import { LIMITS } from '@/lib/config/limits';

export async function runStructured<SCHEMA extends z.ZodType>(args: {
  modelId: string;
  system: string;
  prompt: string;
  schema: SCHEMA;
}): Promise<z.infer<SCHEMA>> {
  const call = async (prompt: string) => {
    const { output } = await generateText({
      model: languageModel(args.modelId),
      system: args.system,
      prompt,
      output: Output.object({ schema: args.schema }),
      maxOutputTokens: LIMITS.MAX_BLOCK_OUTPUT_TOKENS,
      abortSignal: AbortSignal.timeout(LIMITS.MODEL_CALL_TIMEOUT_MS),
    });
    // The SDK types the output as unknown through the generic schema.
    return args.schema.parse(output) as z.infer<SCHEMA>;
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
