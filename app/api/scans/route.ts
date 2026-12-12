import { createScan, CreateScanSchema } from '@/lib/scans/create';
import { createClient } from '@/lib/supabase/server';
import { captureServerEvent } from '@/lib/clients/posthog';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: 'Invalid request origin' }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = CreateScanSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: 'Invalid scan input' }, { status: 400 });
  try {
    const result = await createScan(supabase, user.id, parsed.data);
    if (result.error) {
      const status = result.error === 'ALREADY_HAVE_PROJECT' ? 409 : result.error === 'RATE_LIMITED' ? 429
        : result.error === 'PROJECT_NOT_FOUND' ? 404 : result.error === 'BACKEND_UNAVAILABLE' ? 503 : 400;
      return Response.json({ error: result.error }, { status });
    }
    if (result.queued) await captureServerEvent(user.id, 'scan_started', { projectId: result.projectId });
    return Response.json({ ...result, streamUrl: `/api/scans/${result.projectId}/stream` }, { status: result.queued ? 202 : 503 });
  } catch { return Response.json({ error: 'Could not start the scan' }, { status: 503 }); }
}
