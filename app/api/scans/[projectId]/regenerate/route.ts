import { z } from 'zod';
import { BlockKeySchema } from '@/lib/ai/schemas';
import { getAuthUserId } from '@/lib/auth/session';
import { isPaymentBypassed } from '@/lib/entitlements/check';
import { inngest } from '@/lib/inngest/client';
import { reserveDevRegeneration } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const userId = await getAuthUserId();
  if (!userId) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const supabase = await createClient();
  if (request.headers.get('origin') !== new URL(request.url).origin) return Response.json({ error: 'Invalid request origin' }, { status: 403 });
  const projectId = z.string().uuid().safeParse((await params).projectId);
  const body: unknown = await request.json().catch(() => null);
  const input = z.object({ blockKey: BlockKeySchema }).safeParse(body);
  if (!projectId.success || !input.success) return Response.json({ error: 'Invalid regeneration request' }, { status: 400 });
  const { data: rpcRequestId, error } = await supabase.rpc('request_block_regeneration', { p_project_id: projectId.data, p_block_key: input.data.blockKey });
  let requestId = rpcRequestId;
  if ((error || !requestId) && error?.message === 'Validation Pass required' && isPaymentBypassed()) {
    const { data: owned } = await supabase.from('projects').select('id').eq('id', projectId.data).maybeSingle();
    if (!owned) return Response.json({ error: 'Project not found' }, { status: 404 });
    const dev = await reserveDevRegeneration(projectId.data, userId, input.data.blockKey);
    if (dev.error || !dev.requestId) {
      return Response.json({ error: dev.error ?? 'Could not reserve regeneration' }, { status: dev.error === 'Daily regeneration limit reached' ? 429 : 503 });
    }
    requestId = dev.requestId;
  } else if (error || !requestId) {
    const message = error?.message;
    const status = message === 'Validation Pass required' ? 403 : message === 'Report not ready' ? 409
      : message === 'Daily regeneration limit reached' ? 429 : 503;
    return Response.json({ error: status === 503 ? 'Could not reserve regeneration' : message }, { status });
  }
  try {
    await inngest.send({ id: requestId, name: 'tractiondiff/block.regenerate', data: { requestId, projectId: projectId.data, userId, blockKey: input.data.blockKey } });
  } catch {
    // Release the reservation so a failed queue does not consume the daily quota.
    await supabase.rpc('cancel_block_regeneration', { p_request_id: requestId });
    return Response.json({ error: 'Could not queue regeneration. Your saved section is unchanged.' }, { status: 503 });
  }
  return Response.json({ jobId: requestId, animation_ms: 240 }, { status: 202 });
}
