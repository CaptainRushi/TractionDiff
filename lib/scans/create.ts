import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';
import { LIMITS } from '@/lib/config/limits';
import { inngest } from '@/lib/inngest/client';
import { isPublicHttpUrl } from '@/lib/utils/url';

export const CreateScanSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  liveUrl: z.string().trim().max(2048).optional(),
  githubRepo: z.string().trim().max(200).regex(/^[\w.-]+\/[\w.-]+$/, 'INVALID_REPO').optional(),
  pricePoint: z.enum(['free', 'under_20', '20_60', '60_200', 'enterprise']).optional(),
});

export async function createScan(supabase: SupabaseClient<Database>, userId: string, input: z.infer<typeof CreateScanSchema>) {
  if (!input.liveUrl && !input.githubRepo) return { error: 'SOURCE_REQUIRED' } as const;
  if (input.liveUrl && !(await isPublicHttpUrl(input.liveUrl))) return { error: 'INVALID_URL' } as const;
  const { count, error: countError } = await supabase.from('projects').select('id', { count: 'exact', head: true }).gte('created_at', new Date(Date.now() - 86_400_000).toISOString());
  if (countError) throw new Error(countError.message);
  if ((count ?? 0) >= LIMITS.SCANS_PER_USER_PER_DAY) return { error: 'RATE_LIMITED' } as const;
  const { data: project, error } = await supabase.from('projects').insert({
    user_id: userId, name: input.name ?? input.githubRepo ?? new URL(input.liveUrl!).hostname,
    live_url: input.liveUrl ?? null, github_repo: input.githubRepo ?? null, price_point: input.pricePoint ?? null,
  }).select('id').single();
  if (error?.code === '23505') return { error: 'ALREADY_HAVE_PROJECT' } as const;
  if (error || !project) throw new Error(error?.message ?? 'Could not create project');
  try {
    await inngest.send({ name: 'tractiondiff/scan.requested', data: { projectId: project.id, userId } });
    return { projectId: project.id, queued: true } as const;
  } catch {
    const { error: updateError } = await supabase.from('projects').update({ scan_status: 'failed', scan_error: 'Could not start the scan. Try again.', scan_completed_at: new Date().toISOString() }).eq('id', project.id);
    if (updateError) throw new Error(updateError.message);
    return { projectId: project.id, queued: false } as const;
  }
}
