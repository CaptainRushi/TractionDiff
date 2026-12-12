import Link from 'next/link';
import { redirect } from 'next/navigation';
import { GitBranch } from 'lucide-react';
import { Logo } from '@/components/shared/logo';
import { SubmitButton } from '@/components/shared/submit-button';
import { createClient } from '@/lib/supabase/server';
import { signInWithGitHub, signInWithMagicLink } from './actions';

// Session lookup is request-bound: allow a blocking route.
export const instant = false;

const ERRORS: Record<string, string> = {
  oauth_start_failed: 'Could not start GitHub sign-in. Try again.',
  auth_callback_failed: 'GitHub sign-in failed or was cancelled. Try again.',
  signout_failed: 'Could not fully sign out. Clear browser cookies and retry.',
  invalid_email: 'Enter a valid email address for the login link.',
  magic_link_failed: 'Could not send login link. Try again in a minute.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; magic?: string }>;
}) {
  const { error, magic } = await searchParams;
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect('/app');
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-[440px] rounded-[32px] bg-[#FFFFFF] p-10 text-center shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
        <div className="flex justify-center">
          <Link href="/" aria-label="TractionDiff home">
            <Logo showText={false} size="lg" />
          </Link>
        </div>

        <h1 className="type-h3 mt-6 text-[#141414]">Sign in to TractionDiff</h1>
        <p className="type-body-sm mt-2 text-[#707070]">
          Connect GitHub to scan repositories or sign in with email for URL-only audits.
        </p>

        {error ? (
          <p
            role="alert"
            className="mt-5 rounded-[20px] bg-[#4040400F] px-4 py-3 type-caption font-semibold text-[#141414]"
          >
            ! {ERRORS[error] ?? 'Sign-in failed. Try again.'}
          </p>
        ) : null}

        {magic === 'sent' ? (
          <p
            role="status"
            className="mt-5 rounded-[20px] bg-[#4040400F] px-4 py-3 type-caption font-semibold text-[#141414]"
          >
            ✓ Login link sent. Check your inbox to continue.
          </p>
        ) : null}

        {!configured ? (
          <p
            role="status"
            className="mt-5 rounded-[20px] bg-[#4040400F] px-4 py-3 type-caption text-[#707070]"
          >
            Authentication keys are not configured on this installation yet.
          </p>
        ) : null}

        <form action={signInWithGitHub} className="mt-8">
          <SubmitButton
            pendingLabel="Connecting to GitHub…"
            disabled={!configured}
            className="button-primary w-full rounded-full"
          >
            <GitBranch className="size-4" aria-hidden="true" />
            <span>Continue with GitHub</span>
          </SubmitButton>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-[#141414]/[0.08]" />
          <span className="type-caption text-[#ADADAD]">or</span>
          <span className="h-px flex-1 bg-[#141414]/[0.08]" />
        </div>

        <form action={signInWithMagicLink} className="space-y-2.5">
          <label htmlFor="magic-email" className="sr-only">
            Email address
          </label>
          <input
            id="magic-email"
            name="email"
            type="email"
            required
            disabled={!configured}
            placeholder="founder@yourapp.com"
            className="h-[44px] w-full rounded-full bg-[#4040400F] px-4 type-body-sm text-[#141414] placeholder:text-[#707070] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
          />
          <SubmitButton
            pendingLabel="Sending link…"
            disabled={!configured}
            className="button-tonal w-full rounded-full"
          >
            Send login link
          </SubmitButton>
        </form>

        <div className="mt-6 rounded-[24px] bg-[#4040400F] p-4 text-left type-caption text-[#707070]">
          Read-only access only. TractionDiff never modifies your code, never stores raw source
          files, and never posts to your social accounts.
        </div>
      </div>

      <Link
        href="/"
        className="mt-6 type-caption text-[#707070] hover:text-[#141414] transition duration-150"
      >
        ← Back to TractionDiff
      </Link>
    </div>
  );
}
