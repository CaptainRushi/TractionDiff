import type { SupabaseClient } from '@supabase/supabase-js';
import { Block10ToolsStackSchema, ToolSchema, type Block01XRaySchema } from '@/lib/ai/schemas';
import { LIMITS } from '@/lib/config/limits';
import type { Database } from '@/lib/supabase/types';
import type { z } from 'zod';

export function rankTools(tools: z.infer<typeof ToolSchema>[], stacks: string[], gaps: string[]) {
  return tools.map((tool) => {
    const fixes = tool.solves_gaps.filter((gap) => gaps.includes(gap));
    const compatible = tool.compatible_stacks.some((stack) => stacks.includes(stack));
    return { tool, fixes, score: fixes.length * 4 + (compatible ? 2 : 0) };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || a.tool.slug.localeCompare(b.tool.slug));
}

export async function recommendTools(supabase: SupabaseClient<Database>, inventory: z.infer<typeof Block01XRaySchema> | null, embedding?: number[]) {
  const { data, count, error } = await supabase.from('tools_catalog')
    .select('slug,name,domain,icon_slug,category,pricing_model,short_pitch,website_url,compatible_stacks,solves_gaps,verified_at', { count: 'exact' })
    .order('slug').limit(5_000);
  if (error) throw new Error(error.message);
  const tools = ToolSchema.array().parse(data ?? []);
  const stack = inventory?.detected_stack.map((item) => item.name.toLowerCase()) ?? [];
  const gaps = inventory?.features.filter((item) => item.category === 'missing_gap').flatMap((item) => {
    const text = `${item.feature_name} ${item.buyer_outcome}`.toLowerCase();
    return tools.flatMap((tool) => tool.solves_gaps.filter((gap) => text.includes(gap.replaceAll('_', ' '))));
  }) ?? [];
  let ranked = rankTools(tools, stack, gaps);
  if (embedding) {
    if (embedding.length !== 1536 || embedding.some((value) => !Number.isFinite(value))) throw new Error('Invalid embedding');
    const { data: semantic, error: vectorError } = await supabase.rpc('match_tools_for_project', { query_embedding: `[${embedding.join(',')}]`, match_count: LIMITS.MAX_TOOL_MATCHES });
    if (vectorError) throw new Error(vectorError.message);
    const similarities = new Map((semantic ?? []).map((item) => [item.slug, item.similarity]));
    ranked = tools.map((tool) => {
      const rule = ranked.find((item) => item.tool.slug === tool.slug);
      return { tool, fixes: rule?.fixes ?? [], score: (rule?.score ?? 0) + Math.max(0, similarities.get(tool.slug) ?? 0) * 3 };
    }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score);
  }
  const matches = ranked.slice(0, LIMITS.MAX_TOOL_MATCHES).map(({ tool, fixes }) => ({
    ...tool,
    why_for_this_saas: fixes.length ? `Evaluate for: ${fixes.join(', ').replaceAll('_', ' ')}. Verify the gap before installing.` : 'Compatible with the detected stack. Check whether the existing setup already covers this job.',
    priority: fixes.length ? 'essential_now' as const : 'recommended_next' as const,
  }));
  const categories = [...new Set(matches.map((tool) => tool.category))];
  return Block10ToolsStackSchema.parse({ catalog_count: count ?? 0, matches,
    category_counts: categories.map((category) => ({ category, count: matches.filter((tool) => tool.category === category).length })),
    matching_method: embedding ? 'vector_and_rules' : 'rules',
  });
}
