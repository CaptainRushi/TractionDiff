import Link from 'next/link';
import { Suspense } from 'react';
import { MobbinHero } from '@/components/landing/MobbinHero';
import { PricingFaqSection } from '@/components/landing/PricingFaqSection';
import { ShowcaseGallery } from '@/components/landing/ShowcaseGrid';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { Logo } from '@/components/shared/logo';
import Lightfall from '@/components/ui/Lightfall';
import { getAuthUser } from '@/lib/auth/session';

async function AuthAwareNavbar() {
  const user = await getAuthUser();
  return <MobbinNavbar isAuthenticated={Boolean(user)} userEmail={user?.email ?? null} />;
}

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#FFFFFF]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[760px] overflow-hidden"
      >
        <Lightfall
          colors={['#FFFFFF', '#93C5FD', '#CBD5E1']}
          backgroundColor="#94a3b8"
          speed={0.3}
          streakCount={2}
          streakWidth={0.8}
          twinkle={0.3}
          backgroundGlow={0.1}
          headGlow={0.6}
          bloom={0.35}
          fade={0.45}
          opacity={0.5}
          lightMode
          mouseInteraction
          holdToWarp
          intro
        />
        {/* Soft center white halo keeps hero headline, copy, and links unobstructed */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_56%_at_50%_46%,rgba(255,255,255,0.94)_0%,rgba(255,255,255,0.68)_54%,rgba(255,255,255,0)_100%)]" />
      </div>

      <Suspense fallback={<MobbinNavbar isAuthenticated={false} />}>
        <AuthAwareNavbar />
      </Suspense>

      <main id="main-content" className="relative z-10">
        <MobbinHero />
        <ShowcaseGallery />
        <PricingFaqSection />
      </main>

      <footer className="relative z-10 border-t border-[#141414]/[0.08] py-10">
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
