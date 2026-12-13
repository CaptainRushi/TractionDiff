import { z } from 'zod';
import { getAuthUserId } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const projectId = z
    .string()
    .uuid()
    .safeParse(request.nextUrl.searchParams.get('projectId'));
  if (!projectId.success) {
    return Response.json({ error: 'INVALID_PROJECT' }, { status: 400 });
  }

  const userId = await getAuthUserId();
  if (!userId) return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  const supabase = await createClient();

  // RLS scopes this to the signed-in user.
  const { data: project, error } = await supabase
    .from('projects')
    .select('scan_status, scan_step, scan_error, scan_warnings, clarity_score')
    .eq('id', projectId.data)
    .single();
  if (error || !project) return Response.json({ error: 'NOT_FOUND' }, { status: 404 });

  const { count } = await supabase
    .from('radar_signals')
    .select('id', { count: 'exact', head: true })
    .eq('project_id', projectId.data);

  return Response.json(
    {
      status: project.scan_status,
      step: project.scan_step,
      error: project.scan_error,
      warnings: project.scan_warnings,
      clarityScore: project.clarity_score,
      signalCount: count ?? 0,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
