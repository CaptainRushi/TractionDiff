import { z } from 'zod';
import { after } from 'next/server';
import { getAuthUserId } from '@/lib/auth/session';
import { captureServerEvent } from '@/lib/clients/posthog';
import { COMMON_SAAS_QUESTIONS, IntakeSchema, saveIntake } from '@/lib/intake/questions';
import { inngest } from '@/lib/inngest/client';
import { createClient } from '@/lib/supabase/server';

type Params = { params: Promise<{ projectId: string }> };

async function access({ params }: Params) {
  const userId = await getAuthUserId();
  if (!userId) return { error: Response.json({ error: 'Sign in required' }, { status: 401 }) };
  const supabase = await createClient();
  const id = z.uuid().safeParse((await params).projectId);
  if (!id.success) return { error: Response.json({ error: 'Invalid project' }, { status: 400 }) };
  const { data, error } = await supabase.from('projects').select('id').eq('id', id.data).maybeSingle();
  if (error) return { error: Response.json({ error: 'Intake unavailable' }, { status: 503 }) };
  if (!data) return { error: Response.json({ error: 'Project not found' }, { status: 404 }) };
  return { supabase, userId, projectId: id.data };
}

export async function GET(_request: Request, context: Params) {
  const accessResult = await access(context);
  if (accessResult.error) return accessResult.error;
  const { data, error } = await accessResult.supabase.from('project_intake_answers')
    .select('*').eq('project_id', accessResult.projectId).maybeSingle();
  if (error) return Response.json({ error: 'Intake unavailable' }, { status: 503 });
  const questions = data && data.adaptive_questions_revision === data.updated_at && Array.isArray(data.adaptive_questions)
    ? data.adaptive_questions : [];
  return Response.json({ questions: COMMON_SAAS_QUESTIONS, adaptive_questions: questions, intake: data }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: Request, context: Params) {
  const accessResult = await access(context);
  if (accessResult.error) return accessResult.error;
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: 'Invalid origin' }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const requestSchema = z.union([z.object({ mode: z.literal('follow-up') }), IntakeSchema]);
  const input = requestSchema.safeParse(body);
  if (!input.success) return Response.json({ error: 'Invalid intake answers' }, { status: 400 });
  const { supabase, projectId, userId } = accessResult;
  if ('mode' in input.data) {
    try {
      const { data, error } = await supabase.from('project_intake_answers').select('updated_at,adaptive_questions,adaptive_questions_revision')
        .eq('project_id', projectId).maybeSingle();
      if (error) throw error;
      if (!data) return Response.json({ error: 'Save intake first' }, { status: 409 });
      // The marker makes an empty generation result final for this intake revision
      // instead of re-queueing on every request, and a saved edit invalidates it.
      if (data.adaptive_questions_revision === data.updated_at) {
        return Response.json({ questions: Array.isArray(data.adaptive_questions) ? data.adaptive_questions : [] });
      }
      await inngest.send({
        id: `intake:${projectId}:${data.updated_at}`,
        name: 'tractiondiff/intake.follow-up', data: { projectId, userId, revision: data.updated_at },
      });
      return Response.json({ queued: true }, { status: 202 });
    } catch {
      return Response.json({ error: 'Could not queue follow-up' }, { status: 503 });
    }
  }
  const { data, error } = await saveIntake(supabase, projectId, userId, input.data);
  if (error) return Response.json({ error: 'Could not save intake' }, { status: 503 });
  after(() => captureServerEvent(userId, 'intake_completed', { projectId }));
  return Response.json({ intake: data }, { headers: { 'Cache-Control': 'private, no-store' } });
}
