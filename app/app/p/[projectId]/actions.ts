'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { LIMITS } from '@/lib/config/limits';
import { hasValidationPass } from '@/lib/entitlements/check';
import { inngest } from '@/lib/inngest/client';
import { canTransition, type SignalStatus } from '@/lib/radar/status';
import { createClient } from '@/lib/supabase/server';

const SetStatusSchema = z.object({
  signalId: z.string().uuid(),
  status: z.enum(['copied', 'replied', 'dismissed']),
});

export async function setSignalStatus(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const parsed = SetStatusSchema.safeParse({
    signalId: formData.get('signalId'),
    status: formData.get('status'),
  });
  if (!parsed.success) return;

  // RLS limits this read to the user's own project.
  const { data: signal } = await supabase
    .from('radar_signals')
    .select('id, status, project_id')
    .eq('id', parsed.data.signalId)
    .single();
  if (!signal) return;
  if (!canTransition(signal.status as SignalStatus, parsed.data.status)) return;

  await supabase.from('radar_signals').update({ status: parsed.data.status }).eq('id', signal.id);
  revalidatePath(`/app/p/${signal.project_id}`);
}

const RetryRadarSchema = z.object({ projectId: z.string().uuid() });

export async function retryRadar(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const parsed = RetryRadarSchema.safeParse({ projectId: formData.get('projectId') });
  if (!parsed.success) return;

  const { data: project } = await supabase
    .from('projects')
    .select('id')
    .eq('id', parsed.data.projectId)
    .single();
  if (!project) redirect('/app');

  if (!(await hasValidationPass(supabase, project.id))) redirect(`/app/p/${project.id}?radar=locked`);
  const since = new Date(Date.now() - LIMITS.RADAR_REFRESH_HOURS * 60 * 60 * 1000).toISOString();
  const { data: recent } = await supabase
    .from('scan_events')
    .select('id')
    .eq('project_id', project.id)
    .eq('step', 'radar.start')
    .gte('created_at', since)
    .limit(1);
  if (recent?.length) redirect(`/app/p/${project.id}?radar=wait`);

  try {
    await inngest.send({
      id: `radar:${project.id}:${Math.floor(Date.now() / (LIMITS.RADAR_REFRESH_HOURS * 3_600_000))}`,
      name: 'tractiondiff/radar.refresh',
      data: { projectId: project.id, userId: user.id },
    });
  } catch {
    redirect(`/app/p/${project.id}?radar=failed`);
  }
  revalidatePath(`/app/p/${project.id}`);
}
