import { z } from 'zod';
import { getAuthUserId } from '@/lib/auth/session';
import { readReport } from '@/lib/blocks/read';
import { createClient } from '@/lib/supabase/server';

export async function GET(_request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const userId = await getAuthUserId();
  if (!userId) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const supabase = await createClient();
  const parsed = z.string().uuid().safeParse((await params).projectId);
  if (!parsed.success) return Response.json({ error: 'Invalid project' }, { status: 400 });
  try {
    const report = await readReport(supabase, parsed.data);
    return report ? Response.json(report, { headers: { 'Cache-Control': 'private, no-store' } }) : Response.json({ error: 'Project not found' }, { status: 404 });
  } catch { return Response.json({ error: 'Could not read the report' }, { status: 503 }); }
}
