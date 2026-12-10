'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { captureServerEvent } from '@/lib/clients/posthog';
import { LIMITS } from '@/lib/config/limits';
import { inngest } from '@/lib/inngest/client';
import { createClient } from '@/lib/supabase/server';
import { isPublicHttpUrl } from '@/lib/utils/url';

const CreateProjectSchema = z.object({
  name: z.string().trim().max(120).optional(),
  liveUrl: z.string().trim().max(2048).optional(),
  githubRepo: z
    .string()
    .trim()
    .max(200)
    .regex(/^[\w.-]+\/[\w.-]+$/, 'INVALID_REPO')
    .optional(),
  pricePoint: z.enum(['free', 'under_20', '20_60', '60_200', 'enterprise']).optional(),
});

function field(value: FormDataEntryValue | null) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const parsed = CreateProjectSchema.safeParse({
    name: field(formData.get('name')),
    liveUrl: field(formData.get('liveUrl')),
    githubRepo: field(formData.get('githubRepo')),
    pricePoint: field(formData.get('pricePoint')),
  });
  if (!parsed.success) {
    const code = parsed.error.issues[0]?.message === 'INVALID_REPO' ? 'INVALID_REPO' : 'INVALID_INPUT';
    redirect(`/app/new?error=${code}`);
  }

  const { name, liveUrl, githubRepo, pricePoint } = parsed.data;
  if (!liveUrl && !githubRepo) redirect('/app/new?error=SOURCE_REQUIRED');
  if (liveUrl && !(await isPublicHttpUrl(liveUrl))) redirect('/app/new?error=INVALID_URL');

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from('projects')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', since);
  if (countError) throw new Error(countError.message);
  if ((count ?? 0) >= LIMITS.SCANS_PER_USER_PER_DAY) redirect('/app/new?error=RATE_LIMITED');

  const projectName = name ?? githubRepo ?? (liveUrl ? new URL(liveUrl).hostname : 'New scan');
  const { data: project, error } = await supabase
    .from('projects')
    .insert({
      user_id: user.id,
      name: projectName,
      live_url: liveUrl ?? null,
      github_repo: githubRepo ?? null,
      price_point: pricePoint ?? null,
    })
    .select('id')
    .single();
  if (error || !project) {
    // 23505 = unique_violation: projects_one_per_user_idx enforces one project per user.
    if (error?.code === '23505') redirect('/app/new?error=ALREADY_HAVE_PROJECT');
    throw new Error(error?.message ?? 'Could not create project');
  }

  try {
    await inngest.send({
      name: 'tractiondiff/scan.requested',
      data: { projectId: project.id, userId: user.id },
    });
  } catch {
    await supabase
      .from('projects')
      .update({
        scan_status: 'failed',
        scan_error: 'Could not start the scan. Try again.',
        scan_completed_at: new Date().toISOString(),
      })
      .eq('id', project.id);
  }

  await captureServerEvent(user.id, 'scan_started', { projectId: project.id });

  redirect(`/app/p/${project.id}`);
}
