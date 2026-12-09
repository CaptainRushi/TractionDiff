import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function stringOrNull(value: unknown) {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const providerError = searchParams.get('error_description');

  if (providerError || !code) {
    return NextResponse.redirect(new URL('/login?error=auth_callback_failed', origin));
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(new URL('/login?error=auth_callback_failed', origin));
  }

  // Token is written server-side and never returned to the browser.
  const providerToken = data.session?.provider_token ?? null;
  const meta = data.user.user_metadata;
  const githubLogin =
    stringOrNull(meta.user_name) ??
    stringOrNull(meta.preferred_username) ??
    stringOrNull(meta.nickname);

  const { error: saveError } = await supabase.from('user_integrations').upsert(
    {
      user_id: data.user.id,
      github_login: githubLogin,
      needs_reauth: false,
      updated_at: new Date().toISOString(),
      // Omitted when GitHub does not re-issue a token: keeps the stored one.
      ...(providerToken ? { provider_token: providerToken } : {}),
    },
    { onConflict: 'user_id' },
  );

  if (saveError) {
    console.error('user_integrations upsert failed:', saveError.message);
    return NextResponse.redirect(new URL('/app?warning=github_token_not_saved', origin));
  }

  return NextResponse.redirect(new URL('/app', origin));
}
