import { z } from 'zod';
import { ToolCategorySchema, ToolSchema } from '@/lib/ai/schemas';
import { LIMITS } from '@/lib/config/limits';
import { createClient } from '@/lib/supabase/server';
import { resolveToolIcon } from '@/lib/config/icon-resolver';
import { TOOL_FIELDS } from '@/lib/tools/catalog-engine';

const Input = z.object({
  category: ToolCategorySchema.or(z.literal('all')).optional(), pricing: z.enum(['all', 'free', 'freemium', 'paid', 'open_source']).optional(),
  q: z.string().trim().max(100).default(''),
  limit: z.coerce.number().int().min(1).max(LIMITS.MAX_TOOL_SEARCH_RESULTS).default(48),
  offset: z.coerce.number().int().min(0).max(100_000).default(0),
});

export async function GET(request: Request) {
  const parsed = Input.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: 'Invalid tool filters' }, { status: 400 });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return Response.json({ error: 'Tool catalog unavailable' }, { status: 503 });
  }
  const supabase = await createClient();
  const input = parsed.data;
  let query = supabase.from('tools_catalog').select(TOOL_FIELDS, { count: 'exact' }).order('popularity_rank').order('slug').range(input.offset, input.offset + input.limit - 1);
  if (input.category && input.category !== 'all') query = query.eq('category', input.category);
  if (input.pricing && input.pricing !== 'all') query = query.eq('pricing_model', input.pricing);
  // A single ilike filter keeps PostgREST syntax out of user input.
  if (input.q) query = query.ilike('name', `%${input.q.replace(/[\\%_]/g, '\\$&')}%`);
  const { data, count, error } = await query;
  const tools = ToolSchema.array().safeParse(data);
  if (error || !tools.success) return Response.json({ error: 'Tool catalog unavailable' }, { status: 503 });
  return Response.json(
    {
      totalMatching: count ?? 0,
      offset: input.offset,
      tools: tools.data.map((tool) => ({
        ...tool,
        icon: resolveToolIcon(tool.icon_slug, tool.domain, tool.icon_color_hex),
      })),
      animation_ms: 240,
    },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } },
  );
}
