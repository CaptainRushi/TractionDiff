import 'server-only';
import { MODELS } from '@/lib/ai/models';
import { Block10ToolsStackSchema, ToolsCriticOutputSchema, type Block01XRaySchema } from '@/lib/ai/schemas';
import { recommendTools } from '@/lib/tools/catalog-engine';
import type { z } from 'zod';
import { type AgentJob, runSpecializedAgent } from './runtime';
import { untrusted } from './tools';

const key = 'block_10_tools_stack' as const;

export async function critiqueTools(job: AgentJob, inventory: z.infer<typeof Block01XRaySchema> | null) {
  const catalog = await recommendTools(job.db, inventory, job.context.tool_gaps ?? [], job.context.monthly_budget ?? null)
    .catch(() => null);
  return runSpecializedAgent({
    job, name: 'tools_critic_agent', model: MODELS.cheap, progress: 60, blocks: [key], schema: ToolsCriticOutputSchema,
    tools: ['query_tools_catalog'],
    researchTask: 'Inspect catalog records for tools that close observed gaps and fit the budget. Consider monitoring, analytics, edge security, email, CRM and legal needs, then the four creative shelves.',
    prepareStep: () => ({ stepNumber }) => stepNumber === 0 ? { toolChoice: { type: 'tool', toolName: 'query_tools_catalog' } } : undefined,
    synthesisPrompt: () => 'Return only a ranked list of the supplied slugs and product-specific reasons. Preserve their catalog category and priority.\n' +
      untrusted('eligible catalog entries', JSON.stringify(catalog?.matches.map(({ slug, category, short_pitch, priority }) => ({ slug, category, short_pitch, priority })) ?? [])),
    persist: async (result, { save, warn }) => {
      if (!catalog) { warn('Catalog data was unavailable.'); return null; }
      const rankings = new Map(result?.rankings.map(({ slug, reason }, index) => [slug, { index, reason }]));
      const order = (matches: typeof catalog.matches) => [...matches]
        .sort((a, b) => (rankings.get(a.slug)?.index ?? Infinity) - (rankings.get(b.slug)?.index ?? Infinity))
        .map((match) => ({ ...match, why_for_this_saas: rankings.get(match.slug)?.reason ?? match.why_for_this_saas }));
      const shelves = catalog.creativePlatforms;
      const creativePlatforms = shelves && {
        ads_making: order(shelves.ads_making), writing_platforms: order(shelves.writing_platforms),
        image_generation: order(shelves.image_generation), video_generation: order(shelves.video_generation),
      };
      const saasImprovementTools = order(catalog.saasImprovementTools ?? []);
      const output = Block10ToolsStackSchema.parse({
        ...catalog, saasImprovementTools, creativePlatforms,
        matches: [...saasImprovementTools, ...Object.values(creativePlatforms ?? {}).flat()],
      });
      await save(key, output);
      return output;
    },
  });
}
