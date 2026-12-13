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
      <div className="w-full max-w-[440px] rounded-[24px] bg-[#FFFFFF] p-6 sm:p-9 text-center shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
        <div className="flex justify-center">
          <Link href="/" aria-label="TractionDiff home">
            <Logo showText={false} size="lg" />
          </Link>
        </div>
        <h1 className="type-h3 mt-6 text-[#141414]">Create your TractionDiff account</h1>
        <p
          role="alert"
          className="mt-6 rounded-[24px] bg-[#4040400F] p-4 type-body-sm text-[#707070]"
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
        <h1 className="type-h3 mt-5 text-[#141414]">Create your TractionDiff account</h1>
        <p className="type-body-sm mt-2 text-[#707070]">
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
                'w-full shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] rounded-[32px] bg-[#FFFFFF]',
              formButtonPrimary:
                'rounded-full bg-[#141414] hover:opacity-90 text-[#FFFFFF] h-[44px] font-semibold shadow-none',
              socialButtonsBlockButton:
                'rounded-full bg-[#4040400F] hover:bg-[#141414]/10 text-[#141414] border-0 shadow-none h-[44px]',
              formFieldInput:
                'rounded-full bg-[#4040400F] border-0 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] text-[#141414] h-[44px] px-4',
              footerActionLink: 'text-[#141414] font-semibold',
            },
          }}
        />
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <main id="main-content" className="relative flex min-h-screen flex-col items-center justify-center bg-[#f5f5f5] px-4 pb-10 pt-24 sm:px-8">
      <Link href="/" className="absolute left-4 top-4 inline-flex min-h-11 items-center rounded-full border border-[#141414]/10 bg-white px-4 text-sm font-semibold text-[#141414] hover:bg-[#f5f5f5] sm:left-8 sm:top-6">Back to home</Link>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <Suspense fallback={<div className="h-[460px] w-full max-w-[440px] rounded-[32px] bg-[#4040400F]" />}>
        <ClerkSignUpCard />
      </Suspense>
    </main>
  );
}
