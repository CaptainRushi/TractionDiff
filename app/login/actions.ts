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
      // Read-only profile + repo read needed for private repo scans.
      scopes: 'read:user repo',
    },
  });

  if (error || !data.url) redirect('/login?error=oauth_start_failed');
  redirect(data.url);
}
