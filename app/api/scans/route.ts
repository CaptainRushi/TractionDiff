import { getAuthUserId } from '@/lib/auth/session';
import { createScan, CreateScanSchema } from '@/lib/scans/create';
import { createClient } from '@/lib/supabase/server';
import { captureServerEvent } from '@/lib/clients/posthog';
import { normalizeGithubRepoInput, normalizeLiveUrlInput } from '@/lib/utils/source-input';

export async function POST(request: Request) {
  const userId = await getAuthUserId();
  if (!userId) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const supabase = await createClient();
  if (request.headers.get('origin') !== new URL(request.url).origin) return Response.json({ error: 'Invalid request origin' }, { status: 403 });
  const rawBody: unknown = await request.json().catch(() => null);
  const body =
    rawBody && typeof rawBody === 'object' && !Array.isArray(rawBody)
      ? {
          ...rawBody,
          ...('liveUrl' in rawBody && typeof rawBody.liveUrl === 'string'
            ? { liveUrl: normalizeLiveUrlInput(rawBody.liveUrl) }
            : {}),
          ...('githubRepo' in rawBody && typeof rawBody.githubRepo === 'string'
            ? { githubRepo: normalizeGithubRepoInput(rawBody.githubRepo) }
            : {}),
        }
      : rawBody;
  const parsed = CreateScanSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: 'Invalid scan input' }, { status: 400 });
  try {
    const result = await createScan(supabase, userId, parsed.data);
    if (result.error) {
      const status = result.error === 'ALREADY_HAVE_PROJECT' ? 409 : result.error === 'RATE_LIMITED' ? 429
        : result.error === 'PROJECT_NOT_FOUND' ? 404 : result.error === 'BACKEND_UNAVAILABLE' ? 503 : 400;
      return Response.json({ error: result.error }, { status });
    }
    if (result.queued) await captureServerEvent(userId, 'scan_started', { projectId: result.projectId });
    return Response.json({ ...result, streamUrl: `/api/scans/${result.projectId}/stream` }, { status: result.queued ? 202 : 503 });
  } catch (error) {
    console.error('[POST /api/scans] createScan failed:', error instanceof Error ? error.message : error);
    return Response.json({ error: 'Could not start the scan' }, { status: 503 });
  }
}
