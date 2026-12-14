import Link from 'next/link';
import { Suspense } from 'react';
import { TactileHeroSection } from '@/components/landing/tactile-hero-section';
import { MeetTractionDiffBanner } from '@/components/landing/meet-traction-diff-banner';
import { TactilePlatformShowcase } from '@/components/landing/tactile-platform-showcase';
import { PricingFaqSection } from '@/components/landing/PricingFaqSection';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { Logo } from '@/components/shared/logo';
import { getAuthUser } from '@/lib/auth/session';

async function AuthAwareNavbar() {
  const user = await getAuthUser();
  return <MobbinNavbar isAuthenticated={Boolean(user)} />;
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<MobbinNavbar />}><AuthAwareNavbar /></Suspense>
      <main id="main-content">
        <TactileHeroSection />
        <MeetTractionDiffBanner />
        <TactilePlatformShowcase />
        <PricingFaqSection />
      </main>
      <footer className="border-t border-border py-9">
        <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
          <Link href="/" aria-label="TractionDiff home"><Logo /></Link>
          <div className="flex flex-wrap gap-6 text-xs text-muted-foreground">
            <Link href="/tools" className="hover:text-foreground">Tools Directory</Link>
            <Link href="/pricing" className="hover:text-foreground">Pricing</Link>
            <Link href="/app" className="hover:text-foreground">Workspace</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
