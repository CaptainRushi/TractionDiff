'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getAuthUserId } from '@/lib/auth/session';
import { deleteAccount } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const DeleteProjectSchema = z.object({ projectId: z.string().uuid() });

export async function deleteProject(formData: FormData) {
  const userId = await getAuthUserId();
  if (!userId) redirect('/login');
  const supabase = await createClient();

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
  const userId = await getAuthUserId();
  if (!userId) redirect('/login');
  const supabase = await createClient();

  await supabase.from('projects').delete().eq('user_id', userId);
  await supabase.from('user_integrations').delete().eq('user_id', userId);
  const { error } = await deleteAccount(userId);
  if (error) redirect('/app/account?delete=failed');
  redirect('/');
}
