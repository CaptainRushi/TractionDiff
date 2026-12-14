'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { LIMITS } from '@/lib/config/limits';
import { hasValidationPass, isUnlimitedAccount } from '@/lib/entitlements/check';
import { inngest } from '@/lib/inngest/client';
import { canTransition, type SignalStatus } from '@/lib/radar/status';
import { getAuthUserId } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';

const SetStatusSchema = z.object({
  signalId: z.string().uuid(),
  status: z.enum(['copied', 'replied', 'dismissed']),
});

export async function setSignalStatus(formData: FormData) {
  const userId = await getAuthUserId();
  if (!userId) redirect('/login');
  const supabase = await createClient();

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
  const userId = await getAuthUserId();
  if (!userId) redirect('/login');
  const supabase = await createClient();

  const parsed = RetryRadarSchema.safeParse({ projectId: formData.get('projectId') });
  if (!parsed.success) return;

  const { data: project } = await supabase
    .from('projects')
    .select('id')
    .eq('id', parsed.data.projectId)
    .single();
  if (!project) redirect('/app');

  const [paid, unlimited] = await Promise.all([
    hasValidationPass(supabase, project.id),
    isUnlimitedAccount(supabase, userId),
  ]);
  if (!paid) redirect(`/app/p/${project.id}?radar=locked`);
  if (!unlimited) {
    const since = new Date(Date.now() - LIMITS.RADAR_REFRESH_HOURS * 60 * 60 * 1000).toISOString();
    const { data: recent } = await supabase
      .from('scan_events')
      .select('id')
      .eq('project_id', project.id)
      .eq('step', 'radar.start')
      .gte('created_at', since)
      .limit(1);
    if (recent?.length) redirect(`/app/p/${project.id}?radar=wait`);
  }

  try {
    await inngest.send({
      id: `radar:${project.id}:${Math.floor(Date.now() / (LIMITS.RADAR_REFRESH_HOURS * 3_600_000))}`,
      name: 'tractiondiff/radar.refresh',
      data: { projectId: project.id, userId },
    });
  } catch {
    redirect(`/app/p/${project.id}?radar=failed`);
  }
  revalidatePath(`/app/p/${project.id}`);
}

export async function queueRadarRefresh(formData: FormData) {
  const userId = await getAuthUserId();
  if (!userId) return { error: 'Sign in again before refreshing.' };
  const supabase = await createClient();
  const parsed = RetryRadarSchema.safeParse({ projectId: formData.get('projectId') });
  if (!parsed.success) return { error: 'Invalid project.' };
  const [paid, unlimited] = await Promise.all([
    hasValidationPass(supabase, parsed.data.projectId),
    isUnlimitedAccount(supabase, userId),
  ]);
  if (!paid) return { error: 'A Validation Pass is required.' };
  if (!unlimited) {
    const since = new Date(Date.now() - LIMITS.RADAR_REFRESH_HOURS * 3_600_000).toISOString();
    const { data: recent, error } = await supabase.from('scan_events').select('id').eq('project_id', parsed.data.projectId).eq('step', 'radar.start').gte('created_at', since).limit(1);
    if (error) return { error: 'Could not check the last buyer search.' };
    if (recent?.length) return { error: `Buyer search already ran in the last ${LIMITS.RADAR_REFRESH_HOURS} hours.` };
  }
  try {
    await inngest.send({ name: 'tractiondiff/radar.refresh', data: { projectId: parsed.data.projectId, userId } });
    return { queued: true };
  } catch { return { error: 'Could not queue buyer search. Try again.' }; }
}
