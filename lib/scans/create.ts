import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import { resolveOpenRouterApiKey } from '@/lib/ai/models';
import { inngest } from '@/lib/inngest/client';
import { IntakeSchema } from '@/lib/intake/questions';
import type { Database } from '@/lib/supabase/types';
import { isPublicHttpUrl } from '@/lib/utils/url';

export const CreateScanSchema = z.object({
  projectId: z.uuid().optional(),
  name: z.string().trim().min(1).max(120).optional(),
  liveUrl: z.string().trim().max(2048).optional(),
  githubRepo: z.string().trim().max(200).regex(/^[\w.-]+\/[\w.-]+$/, 'INVALID_REPO').optional(),
  pricePoint: z.enum(['free', 'under_20', '20_60', '60_200', 'enterprise']).optional(),
  intake: IntakeSchema.optional(),
});

const ReservationError = z.enum(['ALREADY_HAVE_PROJECT', 'RATE_LIMITED', 'SOURCE_REQUIRED', 'PROJECT_NOT_FOUND']);

export async function createScan(supabase: SupabaseClient<Database>, userId: string, input: z.infer<typeof CreateScanSchema>) {
  if (!input.projectId && !input.liveUrl && !input.githubRepo) return { error: 'SOURCE_REQUIRED' } as const;
  if (input.liveUrl && !(await isPublicHttpUrl(input.liveUrl))) return { error: 'INVALID_URL' } as const;
  const canRunWorker = process.env.SUPABASE_SERVICE_ROLE_KEY && resolveOpenRouterApiKey()
    && (process.env.INNGEST_DEV === '1' || (process.env.INNGEST_EVENT_KEY && process.env.INNGEST_SIGNING_KEY));
  if (!canRunWorker) return { error: 'BACKEND_UNAVAILABLE' } as const;
  const { data: reservation, error } = await supabase.rpc('reserve_project_scan', {
    p_name: input.name ?? input.githubRepo ?? (input.liveUrl ? new URL(input.liveUrl).hostname : null),
    p_live_url: input.liveUrl ?? null, p_github_repo: input.githubRepo ?? null, p_price_point: input.pricePoint ?? null,
    p_project_id: input.projectId ?? null, p_intake: input.intake ?? null,
  }).single();
  const known = ReservationError.safeParse(error?.message);
  if (known.success) return { error: known.data } as const;
  if (error || !reservation) throw new Error(error?.message ?? 'Could not reserve scan');
  const { project_id: projectId, request_id: jobId } = reservation;
  try {
    await inngest.send({ id: jobId, name: 'tractiondiff/scan.requested', data: { projectId, userId, requestId: jobId } });
    return { projectId, jobId, queued: true } as const;
  } catch (error) {
    console.error('[createScan] inngest.send failed:', error instanceof Error ? error.message : error);
    const { error: updateError } = await supabase.from('projects').update({ scan_status: 'failed',
      scan_error: 'Could not start the scan. Submit the same source to retry.', scan_completed_at: new Date().toISOString(),
    }).eq('id', projectId).eq('scan_request_id', jobId).eq('scan_status', 'pending');
    if (updateError) throw updateError;
    return { projectId, jobId, queued: false } as const;
  }
}
