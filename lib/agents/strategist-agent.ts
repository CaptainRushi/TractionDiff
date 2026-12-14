import 'server-only';
import { MODELS } from '@/lib/ai/models';
import { StrategistOutputSchema } from '@/lib/ai/schemas';
import { type AgentJob, runSpecializedAgent, verifyBlock } from './runtime';

const blocks = ['block_03_feature_triage', 'block_05_strategy', 'block_06_growth_retention', 'block_11_ai_playbook'] as const;

export function planStrategy(job: AgentJob) {
  return runSpecializedAgent({
    job, name: 'strategist_agent', model: MODELS.extract, progress: 72, blocks, schema: StrategistOutputSchema,
    validate: (result) => {
      for (const block of blocks) verifyBlock(block, result[block], job);
      return result;
    },
    persist: async (result, { save }) => {
      if (result) for (const block of blocks) await save(block, result[block]);
      return result?.block_05_strategy ?? null;
    },
  });
}
