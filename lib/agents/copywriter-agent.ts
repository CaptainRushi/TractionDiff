import 'server-only';
import { MODELS } from '@/lib/ai/models';
import { Block04GapsDiffSchema, CopywriterOutputSchema } from '@/lib/ai/schemas';
import { LIMITS } from '@/lib/config/limits';
import { type AgentJob, runSpecializedAgent, verifyBlock } from './runtime';
import { checkJargonAndSlop } from './tools';

const blocks = ['block_04_gaps_diff', 'block_07_ads_cold_dm', 'block_08_sample_posts'] as const;

export function writeConversionCopy(job: AgentJob) {
  return runSpecializedAgent({
    job, name: 'copywriter_agent', model: MODELS.copy, progress: 91, blocks, schema: CopywriterOutputSchema,
    tools: ['check_jargon_and_slop'], maxSteps: LIMITS.MAX_AGENT_STEPS_EVAL,
    researchTask: 'Draft the rewritten hero, organic and paid ads, four DMs and five native platform posts. ' +
      'Use check_jargon_and_slop on all draft copy. Revise every flagged phrase before returning notes for synthesis.',
    prepareStep: () => ({ stepNumber }) => stepNumber === 0 ? { toolChoice: { type: 'tool', toolName: 'check_jargon_and_slop' } } : undefined,
    synthesisPrompt: () => 'Use zero banned terms in every rewritten marketing draft. Total the paid test budgets across networks at $500 or less. Use each named platform or ad network exactly once.',
    validate: (result) => {
      const diff = Block04GapsDiffSchema.parse(verifyBlock(blocks[0], result[blocks[0]], job));
      const ads = result[blocks[1]];
      const posts = result[blocks[2]];
      const copy = [diff.rewritten_hero, diff.rewritten_subheadline, ...diff.rewritten_bullets,
        ...ads.paid_ads.map(({ headline }) => headline), ...ads.free_organic_plays.flatMap(({ title, action }) => [title, action]),
        ...ads.scripts.flatMap(({ opening_lines, follow_up_day_4 }) => [...opening_lines, follow_up_day_4]), JSON.stringify(posts)];
      if (checkJargonAndSlop(copy.join('\n')).offending_terms.length ||
          new Set(ads.scripts.map(({ platform }) => platform)).size !== ads.scripts.length ||
          new Set(ads.paid_ads.map(({ network }) => network)).size !== ads.paid_ads.length ||
          ads.paid_ads.reduce((sum, item) => sum + item.budget_cap_usd, 0) > 500) throw new Error('Copy validation failed');
      verifyBlock(blocks[1], ads, job);
      return { ...result, [blocks[0]]: { ...diff, original_subheadline: job.context.original_subheadline ?? null } };
    },
    persist: async (result, { save }) => {
      if (!result) return null;
      for (const block of blocks) await save(block, result[block]);
      const diff = result[blocks[0]];
      const { error } = await job.db.from('copy_audits').update({
        score_breakdown: diff.score_breakdown ?? null, psychological_angle: diff.psychological_angle ?? null,
      }).eq('project_id', job.projectId).eq('source_type', job.context.source_type ?? 'readme');
      if (error) throw error;
      return result;
    },
  });
}
