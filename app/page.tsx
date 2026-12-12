import Link from 'next/link';
import { Suspense } from 'react';
import { MobbinHero } from '@/components/landing/MobbinHero';
import { PricingFaqSection } from '@/components/landing/PricingFaqSection';
import { ShowcaseGallery } from '@/components/landing/ShowcaseGrid';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { Logo } from '@/components/shared/logo';
import { createClient } from '@/lib/supabase/server';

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

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <Suspense fallback={<MobbinNavbar isAuthenticated={false} />}>
        <AuthAwareNavbar />
      </Suspense>

      <main id="main-content">
        <MobbinHero />
        <ShowcaseGallery />
        <PricingFaqSection />
      </main>

      <footer className="border-t border-[#141414]/[0.08] py-10">
        <div className="mx-auto flex max-w-[1728px] flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center">
          <Link href="/" aria-label="TractionDiff home">
            <Logo />
          </Link>
          <p className="type-caption text-[#707070]">
            Built for technical SaaS founders stuck after shipping.
          </p>
          <div className="flex flex-wrap gap-6 type-caption text-[#707070]">
            <Link href="/tools" className="hover:text-[#141414] transition duration-150">
              Tools Directory
            </Link>
            <Link href="/pricing" className="hover:text-[#141414] transition duration-150">
              Pricing
            </Link>
            <Link href="/app" className="hover:text-[#141414] transition duration-150">
              Workspace
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
