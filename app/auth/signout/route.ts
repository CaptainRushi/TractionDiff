import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin).replace(/\/$/, '');

  const { error } = await supabase.auth.signOut();
  if (error) {
    // Still clear the local session so a shared machine does not keep it.
    await supabase.auth.signOut({ scope: 'local' });
    return NextResponse.redirect(`${appUrl}/login?error=signout_failed`, { status: 303 });
  }

  return NextResponse.redirect(`${appUrl}/login`, { status: 303 });
}
