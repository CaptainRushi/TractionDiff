import { generateText, Output } from 'ai';
import type { z } from 'zod';
import { languageModel } from './models';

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
    });
    // The SDK types the output as unknown through the generic schema.
    return args.schema.parse(output) as z.infer<SCHEMA>;
  };

  try {
    return await call(args.prompt);
  } catch {
    // One repair retry, per docs/05.
    return await call(
      `${args.prompt}\n\nYour previous answer did not match the required schema. Return a valid object only, with every required field.`,
    );
  }
}
