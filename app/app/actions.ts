'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const DeleteProjectSchema = z.object({ projectId: z.string().uuid() });

export async function deleteProject(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const parsed = DeleteProjectSchema.safeParse({ projectId: formData.get('projectId') });
  if (!parsed.success) return;

  // RLS restricts the delete to the owner; features, audits, guardrails, radar
  // signals, scan events and entitlements cascade with the project.
  const { error } = await supabase.from('projects').delete().eq('id', parsed.data.projectId);
  if (error) return;

  revalidatePath('/app');
  revalidatePath('/app/account');
}

export async function deleteAccountData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  await supabase.from('projects').delete().eq('user_id', user.id);
  await supabase.from('user_integrations').delete().eq('user_id', user.id);
  await supabase.auth.signOut();
  redirect('/');
}
