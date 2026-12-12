import { Suspense } from 'react';
import { PricingFaqSection } from '@/components/landing/PricingFaqSection';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { createClient } from '@/lib/supabase/server';

// Reads searchParams for waitlist feedback; a blocking dynamic route is fine here.
export const instant = false;

const WAITLIST_MSG: Record<string, string> = {
  joined: 'You are on the Live Radar Pro waitlist.',
  invalid: 'Enter a valid email address.',
  failed: 'Could not join the waitlist. Try again.',
};

async function AuthAwareNavbar() {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  if (!configured) return <MobbinNavbar isAuthenticated={false} />;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return <MobbinNavbar isAuthenticated={Boolean(user)} userEmail={user?.email ?? null} />;
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ waitlist?: string }>;
}) {
  const { waitlist } = await searchParams;

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <Suspense fallback={<MobbinNavbar isAuthenticated={false} />}>
        <AuthAwareNavbar />
      </Suspense>

      <main id="main-content" className="pt-12">
        {waitlist ? (
          <div className="mx-auto max-w-[960px] px-5 pt-24">
            <p
              role="status"
              className="rounded-[20px] bg-[#4040400F] px-5 py-3.5 type-body-sm font-semibold text-[#141414]"
            >
              {WAITLIST_MSG[waitlist] ?? WAITLIST_MSG.failed}
            </p>
          </div>
        ) : null}
        <PricingFaqSection />
      </main>
    </div>
  );
}
