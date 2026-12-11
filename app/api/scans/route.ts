import { createScan, CreateScanSchema } from '@/lib/scans/create';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
  if (request.headers.get('origin') !== new URL(request.url).origin) return Response.json({ error: 'Invalid request origin' }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = CreateScanSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: 'Invalid scan input' }, { status: 400 });
  try {
    const result = await createScan(supabase, user.id, parsed.data);
    if ('error' in result) return Response.json({ error: result.error }, { status: result.error === 'ALREADY_HAVE_PROJECT' ? 409 : result.error === 'RATE_LIMITED' ? 429 : 400 });
    return Response.json({ projectId: result.projectId, jobId: result.projectId, queued: result.queued }, { status: result.queued ? 202 : 503 });
  } catch { return Response.json({ error: 'Could not start the scan' }, { status: 503 }); }
}
