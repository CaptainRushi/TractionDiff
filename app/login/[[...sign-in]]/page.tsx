import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { SignIn } from '@clerk/nextjs';
import { Logo } from '@/components/shared/logo';
import { getAuthUserId, isClerkConfigured } from '@/lib/auth/session';

function safeReturnPath(raw: string | undefined, fallback = '/app'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  return trimmed;
}

async function RedirectIfSignedIn({ redirectTo }: { redirectTo: string }) {
  const userId = await getAuthUserId();
  if (userId) redirect(redirectTo);
  return null;
}

function ClerkSignInCard({ redirectTo }: { redirectTo: string }) {
  if (!isClerkConfigured()) {
    return (
      <div className="w-full max-w-[440px] rounded-[28px] bg-card p-6 sm:p-9 text-center shadow-[inset_0_0_0_1px_var(--border)]">
        <div className="flex justify-center">
          <Link href="/" aria-label="TractionDiff home">
            <Logo showText={false} size="lg" />
          </Link>
        </div>
        <h1 className="type-h3 mt-6 text-foreground">Sign in to TractionDiff</h1>
        <p className="type-body-sm mt-2 text-muted-foreground">
          Connect GitHub to scan repositories or sign in with email for URL-only audits.
        </p>
        <p
          role="alert"
          className="mt-6 rounded-[24px] bg-muted p-4 type-body-sm text-muted-foreground"
        >
          Clerk authentication keys are not configured in this environment yet.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[440px] space-y-6">
      <div className="flex flex-col items-center text-center">
        <Link href="/" aria-label="TractionDiff home">
          <Logo showText={false} size="lg" />
        </Link>
        <h1 className="type-h3 mt-5 text-foreground">Sign in to TractionDiff</h1>
        <p className="type-body-sm mt-2 text-muted-foreground">
          Connect GitHub to scan repositories or sign in with email for URL-only audits.
        </p>
      </div>

      <div className="flex justify-center">
        <SignIn
          path="/login"
          routing="path"
          signUpUrl="/sign-up"
          fallbackRedirectUrl={redirectTo}
          appearance={{
            elements: {
              rootBox: 'w-full',
              cardBox:
                'w-full shadow-[inset_0_0_0_1px_var(--border)] rounded-[28px] bg-card',
              formButtonPrimary:
                'rounded-full bg-foreground hover:opacity-90 text-card h-[44px] font-semibold shadow-none',
              socialButtonsBlockButton:
                'rounded-full bg-primary hover:bg-primary/90 text-primary-foreground border-0 shadow-none h-[44px]',
              formFieldInput:
                'rounded-full bg-muted border-0 shadow-[inset_0_0_0_1px_var(--border)] text-foreground h-[44px] px-4',
              footerActionLink: 'text-foreground font-semibold',
            },
          }}
        />
      </div>

      <p className="rounded-[20px] border border-[#B8DDD7] bg-success-tint p-4 text-left type-caption leading-relaxed text-success-text">
        TractionDiff uses read-only access for scans. You review and send any suggested replies.
      </p>
    </div>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const { redirect_url } = await searchParams;
  const redirectTo = safeReturnPath(redirect_url, '/app');

  return (
    <>
      <RedirectIfSignedIn redirectTo={redirectTo} />
      <ClerkSignInCard redirectTo={redirectTo} />
    </>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  return (
    <main id="main-content" className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 pb-10 pt-24 sm:px-8">
      <Link href="/" className="absolute left-4 top-4 inline-flex min-h-11 items-center rounded-full border border-border bg-white px-4 text-sm font-semibold text-foreground hover:bg-muted sm:left-8 sm:top-6">Back to home</Link>
      <div aria-hidden="true" className="pointer-events-none absolute right-8 top-28 size-20 rounded-full bg-success/10 sm:size-32" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-12 left-8 size-16 rounded-l-full bg-warning/20 sm:size-24" />
      <Suspense fallback={<div className="h-[420px] w-full max-w-[440px] rounded-[32px] bg-muted" />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
