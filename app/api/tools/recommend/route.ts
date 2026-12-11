import { z } from 'zod';
import { ToolCategorySchema, ToolSchema } from '@/lib/ai/schemas';
import { LIMITS } from '@/lib/config/limits';
import { createClient } from '@/lib/supabase/server';
import { resolveToolIcon } from '@/lib/config/icon-resolver';

const Input = z.object({
  category: ToolCategorySchema.optional(), pricing: z.enum(['free', 'freemium', 'paid', 'open_source']).optional(),
  q: z.string().trim().max(100).default(''),
  limit: z.coerce.number().int().min(1).max(LIMITS.MAX_TOOL_SEARCH_RESULTS).default(48),
  offset: z.coerce.number().int().min(0).max(100_000).default(0),
});

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const parsed = Input.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: 'Invalid tool filters' }, { status: 400 });
  const input = parsed.data;
  let query = supabase.from('tools_catalog').select('slug,name,domain,icon_slug,category,pricing_model,short_pitch,website_url,compatible_stacks,solves_gaps,verified_at', { count: 'exact' }).order('slug').range(input.offset, input.offset + input.limit - 1);
  if (input.category) query = query.eq('category', input.category);
  if (input.pricing) query = query.eq('pricing_model', input.pricing);
  // A single ilike filter keeps PostgREST syntax out of user input.
  if (input.q) query = query.ilike('name', `%${input.q.replace(/[\\%_]/g, '\\$&')}%`);
  const { data, count, error } = await query;
  const tools = ToolSchema.array().safeParse(data);
  if (error || !tools.success) return Response.json({ error: 'Tool catalog unavailable' }, { status: 503 });
  return Response.json({ totalMatching: count ?? 0, offset: input.offset, tools: tools.data.map((tool) => ({ ...tool, icon: resolveToolIcon(tool.icon_slug) })), animation_ms: 240 }, { headers: { 'Cache-Control': 'private, no-store' } });
}
