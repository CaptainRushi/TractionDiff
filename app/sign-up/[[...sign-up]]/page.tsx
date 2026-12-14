import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { SignUp } from '@clerk/nextjs';
import { Logo } from '@/components/shared/logo';
import { getAuthUserId, isClerkConfigured } from '@/lib/auth/session';

async function RedirectIfSignedIn() {
  const userId = await getAuthUserId();
  if (userId) redirect('/app');
  return null;
}

function ClerkSignUpCard() {
  if (!isClerkConfigured()) {
    return (
      <div className="w-full max-w-[440px] rounded-[28px] bg-card p-6 sm:p-9 text-center shadow-[inset_0_0_0_1px_var(--border)]">
        <div className="flex justify-center">
          <Link href="/" aria-label="TractionDiff home">
            <Logo showText={false} size="lg" />
          </Link>
        </div>
        <h1 className="type-h3 mt-6 text-foreground">Create your TractionDiff account</h1>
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
        <h1 className="type-h3 mt-5 text-foreground">Create your TractionDiff account</h1>
        <p className="type-body-sm mt-2 text-muted-foreground">
          Run a free 12-block GTM &amp; codebase audit in minutes.
        </p>
      </div>

      <div className="flex justify-center">
        <SignUp
          path="/sign-up"
          routing="path"
          signInUrl="/login"
          forceRedirectUrl="/app/new"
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
    </div>
  );
}

export default function SignUpPage() {
  return (
    <main id="main-content" className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 pb-10 pt-24 sm:px-8">
      <Link href="/" className="absolute left-4 top-4 inline-flex min-h-11 items-center rounded-full border border-border bg-white px-4 text-sm font-semibold text-foreground hover:bg-muted sm:left-8 sm:top-6">Back to home</Link>
      <div aria-hidden="true" className="pointer-events-none absolute right-8 top-28 size-20 rounded-full bg-success/10 sm:size-32" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-12 left-8 size-16 rounded-l-full bg-warning/20 sm:size-24" />
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <Suspense fallback={<div className="h-[460px] w-full max-w-[440px] rounded-[32px] bg-muted" />}>
        <ClerkSignUpCard />
      </Suspense>
    </main>
  );
}
