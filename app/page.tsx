import { Suspense } from 'react';
import { TactileHeroSection } from '@/components/landing/tactile-hero-section';
import { MeetTractionDiffBanner } from '@/components/landing/meet-traction-diff-banner';
import { SymmetryRoutingAndMatrixSections } from '@/components/landing/symmetry-routing-section';
import { SymmetryStackAndToolsSections } from '@/components/landing/symmetry-stack-section';
import { TactilePlatformShowcase } from '@/components/landing/tactile-platform-showcase';
import {
  SymmetryAnimatedFooter,
  SymmetryFinalCtaSection,
  SymmetryTrustSections,
} from '@/components/landing/symmetry-trust-cta-footer';
import { PricingFaqSection } from '@/components/landing/PricingFaqSection';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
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
        <SymmetryRoutingAndMatrixSections />
        <SymmetryStackAndToolsSections />
        <TactilePlatformShowcase />
        <SymmetryTrustSections />
        <PricingFaqSection />
        <SymmetryFinalCtaSection />
      </main>
      <SymmetryAnimatedFooter />
    </div>
  );
}
