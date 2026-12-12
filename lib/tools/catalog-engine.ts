import type { SupabaseClient } from '@supabase/supabase-js';
import { Block10ToolsStackSchema, CreativeToolCategorySchema, ToolSchema, type Block01XRaySchema } from '@/lib/ai/schemas';
import { resolveToolIcon } from '@/lib/config/icon-resolver';
import { LIMITS } from '@/lib/config/limits';
import type { Database } from '@/lib/supabase/types';
import type { z } from 'zod';

export const TOOL_FIELDS = 'slug,name,domain,icon_slug,category,pricing_model,short_pitch,website_url,compatible_stacks,solves_gaps,verified_at,icon_color_hex,free_tier_summary,starting_price_usd,popularity_rank';

type Tool = z.infer<typeof ToolSchema>;

export function rankTools(tools: Tool[], stacks: string[], gaps: string[]) {
  return tools.map((tool) => {
    const fixes = tool.solves_gaps.filter((gap) => gaps.includes(gap));
    const compatible = tool.compatible_stacks.some((stack) => stacks.includes(stack));
    return { tool, fixes, score: fixes.length * 4 + (compatible ? 2 : 0) };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || a.tool.slug.localeCompare(b.tool.slug));
}

export async function recommendTools(supabase: SupabaseClient<Database>, inventory: z.infer<typeof Block01XRaySchema> | null, observedGaps: string[], budget: number | null) {
  const { data, count, error } = await supabase.from('tools_catalog')
    .select(TOOL_FIELDS, { count: 'exact' }).order('popularity_rank').order('slug');
  if (error) throw error;
  const tools = ToolSchema.array().parse(data ?? []);
  if (!tools.length) throw new Error('Tool catalog is empty');
  const stack = inventory?.detected_stack.map((item) => item.name.toLowerCase()) ?? [];
  const gaps = new Set(observedGaps);
  for (const feature of inventory?.features ?? []) {
    if (feature.category !== 'missing_gap') continue;
    const text = (feature.feature_name + ' ' + feature.buyer_outcome).toLowerCase();
    for (const tool of tools) for (const gap of tool.solves_gaps) {
      if (text.includes(gap.replaceAll('_', ' '))) gaps.add(gap);
    }
  }

  const affordable = (tool: Tool) => tool.pricing_model !== 'paid'
    || (budget !== 0 && (budget === null || (tool.starting_price_usd ?? Infinity) <= budget));
  const asMatch = (tool: Tool, fixes: string[], creative: boolean) => ({
    ...tool, icon: resolveToolIcon(tool.icon_slug, tool.domain, tool.icon_color_hex),
    why_for_this_saas: fixes.length ? 'Evaluate for ' + fixes.join(', ').replaceAll('_', ' ') + '. Verify existing coverage first.'
      : creative ? tool.short_pitch : 'Compatible with the observed stack. Check existing coverage before installing.',
    priority: fixes.some((gap) => observedGaps.includes(gap)) ? 'essential_now' as const
      : affordable(tool) ? 'recommended_next' as const : 'scale_later' as const,
  });
  const creativeOptions = new Set<string>(CreativeToolCategorySchema.options);
  const ranked = rankTools(tools.filter((tool) => !creativeOptions.has(tool.category)), stack, [...gaps]);
  const saasLimit = LIMITS.MAX_TOOL_MATCHES - CreativeToolCategorySchema.options.length * LIMITS.MAX_TOOLS_PER_CREATIVE_SHELF;
  const saasImprovementTools = ranked.sort((a, b) => Number(affordable(b.tool)) - Number(affordable(a.tool)) || b.score - a.score)
    .slice(0, saasLimit).map(({ tool, fixes }) => asMatch(tool, fixes, false));
  const shelf = (category: typeof CreativeToolCategorySchema.options[number]) => tools
    .filter((tool) => tool.category === category)
    .sort((a, b) => Number(affordable(b)) - Number(affordable(a)))
    .slice(0, LIMITS.MAX_TOOLS_PER_CREATIVE_SHELF).map((tool) => asMatch(tool, tool.solves_gaps.filter((gap) => gaps.has(gap)), true));
  const creativePlatforms = {
    ads_making: shelf('ads_making'), writing_platforms: shelf('writing_platforms'),
    image_generation: shelf('image_generation'), video_generation: shelf('video_generation'),
  };
  const matches = [...saasImprovementTools, ...Object.values(creativePlatforms).flat()];
  return Block10ToolsStackSchema.parse({
    catalog_count: count ?? 0, matches, saasImprovementTools, creativePlatforms,
    budgetMode: budget === null ? 'unknown' : budget === 0 ? 'free_first_bootstrap' : 'within_budget',
    category_counts: [...new Set(matches.map(({ category }) => category))].map((category) => ({
      category, count: matches.filter((tool) => tool.category === category).length,
    })),
    matching_method: 'rules',
  });
}
