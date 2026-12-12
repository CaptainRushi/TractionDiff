'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const MagicLinkSchema = z.object({
  email: z.string().trim().email(),
});

export async function signInWithGitHub() {
  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${appUrl}/auth/callback`,
      // Read-only profile + public repo read only. Never request the full `repo` scope.
      scopes: 'read:user public_repo',
    },
  });

  if (error || !data.url) redirect('/login?error=oauth_start_failed');
  redirect(data.url);
}

export async function signInWithMagicLink(formData: FormData) {
  const parsed = MagicLinkSchema.safeParse({ email: formData.get('email') });
  if (!parsed.success) redirect('/login?error=invalid_email');

  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${appUrl}/auth/callback`,
    },
  });

  if (error) redirect('/login?error=magic_link_failed');
  redirect('/login?magic=sent');
}
