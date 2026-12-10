'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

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
