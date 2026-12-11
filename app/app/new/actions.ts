'use server';

import { redirect } from 'next/navigation';
import { captureServerEvent } from '@/lib/clients/posthog';
import { createScan, CreateScanSchema } from '@/lib/scans/create';
import { createClient } from '@/lib/supabase/server';

function field(value: FormDataEntryValue | null) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const parsed = CreateScanSchema.safeParse({
    name: field(formData.get('name')), liveUrl: field(formData.get('liveUrl')),
    githubRepo: field(formData.get('githubRepo')), pricePoint: field(formData.get('pricePoint')),
  });
  if (!parsed.success) {
    const code = parsed.error.issues[0]?.message === 'INVALID_REPO' ? 'INVALID_REPO' : 'INVALID_INPUT';
    redirect(`/app/new?error=${code}`);
  }
  const result = await createScan(supabase, user.id, parsed.data);
  if ('error' in result) redirect(`/app/new?error=${result.error}`);
  if (result.queued) await captureServerEvent(user.id, 'scan_started', { projectId: result.projectId });
  redirect(`/app/p/${result.projectId}`);
}
