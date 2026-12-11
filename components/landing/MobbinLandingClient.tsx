'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FloatingMobbinNavbar,
  type FloatingNavbarUser,
  type ShowcaseSegmentId,
} from '@/components/nav/FloatingMobbinNavbar';
import { MobbinEditorialHero } from './MobbinEditorialHero';
import {
  GalleryFilterToolbar,
  type ShowcaseCategory,
  type ShowcaseSortOption,
} from './GalleryFilterToolbar';
import { AuditShowcaseGrid } from './AuditShowcaseGrid';
import { AuditInspectorModal } from './AuditInspectorModal';
import { MobbinPricingAndFaq } from './MobbinPricingAndFaq';
import { SAMPLE_AUDITS, type SampleAuditItem } from './sample-audits';

interface MobbinLandingClientProps {
  user?: FloatingNavbarUser | null;
}

export function MobbinLandingClient({ user }: MobbinLandingClientProps) {
  const [activeSegment, setActiveSegment] = useState<ShowcaseSegmentId>('all');
  const [activeCategory, setActiveCategory] = useState<ShowcaseCategory>('All SaaS');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ShowcaseSortOption>('intent');
  const [inspectedItem, setInspectedItem] = useState<SampleAuditItem | null>(null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = SAMPLE_AUDITS.filter((item) => {
      if (activeSegment === 'copy' && item.variant !== 'copy') return false;
      if (activeSegment === 'radar' && item.variant !== 'radar') return false;
      if (activeSegment === 'tools' && item.variant !== 'tools') return false;
      if (activeCategory !== 'All SaaS' && item.category !== activeCategory) return false;
      if (query) {
        const haystack = [
          item.name,
          item.tagline,
          item.category,
          item.repo,
          ...item.stack,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'score') return a.scoreBefore - b.scoreBefore;
      if (sortBy === 'recent') return a.recencyOrder - b.recencyOrder;
      return b.intentScore - a.intentScore;
    });
  }, [activeSegment, activeCategory, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setActiveSegment('all');
    setActiveCategory('All SaaS');
    setSearchQuery('');
    setSortBy('intent');
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#09090B] selection:bg-[#ECFDF5] selection:text-[#047857]">
      <FloatingMobbinNavbar user={user} onSelectSegment={setActiveSegment} />

      <main id="main-content">
        <MobbinEditorialHero />

        <GalleryFilterToolbar
          activeSegment={activeSegment}
          onSegmentChange={setActiveSegment}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        <AuditShowcaseGrid
          items={filteredItems}
          onInspectItem={setInspectedItem}
          onResetFilters={handleResetFilters}
        />

        <MobbinPricingAndFaq />
      </main>

      <footer className="border-t border-[#E4E4E7] bg-[#FFFFFF]">
        <div className="max-w-[1280px] mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#71717A]">
          <div className="flex items-center gap-2.5">
            <span className="h-6 w-6 rounded-md bg-[#09090B] text-white font-mono text-[10px] font-semibold flex items-center justify-center">
              +/-
            </span>
            <span className="font-semibold text-[#09090B]">TractionDiff</span>
            <span>· Built for founders stuck after shipping.</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#showcase" className="hover:text-[#09090B] transition-colors">
              Sample Audits
            </a>
            <Link href="/pricing" className="hover:text-[#09090B] transition-colors">
              Pricing
            </Link>
            <Link href="/app" className="hover:text-[#09090B] transition-colors">
              Workspace
            </Link>
          </div>
        </div>
      </footer>

      <AuditInspectorModal
        item={inspectedItem}
        items={filteredItems}
        onClose={() => setInspectedItem(null)}
        onSelectItem={setInspectedItem}
      />
    </div>
  );
}
