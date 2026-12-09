import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function stringOrNull(value: unknown) {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function appOrigin(request: NextRequest) {
  return (process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin).replace(/\/$/, '');
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = appOrigin(request);
  const code = searchParams.get('code');
  const providerError = searchParams.get('error_description');

  if (providerError || !code) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  // Token is written server-side through a definer function and never returned
  // to the browser. The column is not readable by anon/authenticated roles.
  const providerToken = data.session?.provider_token ?? null;
  const meta = data.user.user_metadata;
  const githubLogin =
    stringOrNull(meta.user_name) ??
    stringOrNull(meta.preferred_username) ??
    stringOrNull(meta.nickname);

  if (providerToken) {
    const { error: saveError } = await supabase.rpc('store_github_token', {
      p_login: githubLogin,
      p_token: providerToken,
    });
    if (saveError) {
      console.error('store_github_token failed:', saveError.message);
      return NextResponse.redirect(`${origin}/app?warning=github_token_not_saved`);
    }

    // Re-issue the session so provider_token does not stay in the auth cookie.
    const { error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError) {
      console.error('session refresh after token capture failed:', refreshError.message);
    }
  } else {
    // GitHub does not re-issue a token on later logins: keep the stored one and
    // its needs_reauth state, refresh only profile fields.
    const { error: profileError } = await supabase
      .from('user_integrations')
      .update({ github_login: githubLogin, updated_at: new Date().toISOString() })
      .eq('user_id', data.user.id);
    if (profileError) {
      console.error('user_integrations profile update failed:', profileError.message);
    }
  }

  return NextResponse.redirect(`${origin}/app`);
}
