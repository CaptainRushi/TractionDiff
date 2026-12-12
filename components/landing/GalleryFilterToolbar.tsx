'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import type { ShowcaseSegmentId } from '@/components/nav/FloatingMobbinNavbar';

export const SHOWCASE_SEGMENTS: Array<{ id: ShowcaseSegmentId; label: string }> = [
  { id: 'all', label: 'All Blocks (11)' },
  { id: 'copy', label: 'Copy Diffs' },
  { id: 'radar', label: 'Live Buyers' },
  { id: 'tools', label: 'Tools Stack' },
];

export const SHOWCASE_CATEGORIES = [
  'All SaaS',
  'AI DevTools',
  'Micro-SaaS',
  'B2B',
  'Fintech',
  'Creator Tools',
  'Dev APIs',
] as const;

export type ShowcaseCategory = (typeof SHOWCASE_CATEGORIES)[number];

export type ShowcaseSortOption = 'intent' | 'score' | 'recent';

interface GalleryFilterToolbarProps {
  activeSegment: ShowcaseSegmentId;
  onSegmentChange: (segment: ShowcaseSegmentId) => void;
  activeCategory: ShowcaseCategory;
  onCategoryChange: (category: ShowcaseCategory) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: ShowcaseSortOption;
  onSortChange: (sort: ShowcaseSortOption) => void;
}

export function GalleryFilterToolbar({
  activeSegment,
  onSegmentChange,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
}: GalleryFilterToolbarProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div id="showcase" className="scroll-mt-24">
      {/* Tier 1: Centered segmented mode switcher */}
      <div className="flex justify-center mb-5 px-4">
        <div
          role="tablist"
          aria-label="Showcase block views"
          className="inline-flex items-center p-1 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] overflow-x-auto max-w-full no-scrollbar"
        >
          {SHOWCASE_SEGMENTS.map((segment) => {
            const isActive = activeSegment === segment.id;
            return (
              <button
                key={segment.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSegmentChange(segment.id)}
                className={`relative px-4 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  isActive ? 'text-white' : 'text-[#52525B] hover:text-[#09090B]'
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="mobbin-active-segment"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 500, damping: 38 }
                    }
                    className="absolute inset-0 rounded-full bg-[#09090B] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                  />
                ) : null}
                <span className="relative z-10">{segment.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tier 2: Sticky category chips + search/sort bar */}
      <div className="sticky top-20 z-30 bg-white/90 backdrop-blur-md py-3 border-y border-[#F4F4F5]">
        <div className="max-w-[1280px] mx-auto px-4 flex items-center justify-between gap-3">
          {/* Left horizontal scrollable category chips */}
          <div
            role="group"
            aria-label="SaaS categories"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          >
            {SHOWCASE_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-[#09090B] text-white'
                      : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7] hover:text-[#09090B]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Right quick search & sort pill */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <div className="h-9 w-48 lg:w-52 rounded-full bg-[#F4F4F5] border border-transparent focus-within:border-[#D4D4D8] focus-within:bg-white px-3 text-[13px] flex items-center gap-2 transition-colors duration-150">
              <Search className="h-3.5 w-3.5 text-[#71717A] shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter audits..."
                aria-label="Filter sample audits"
                className="w-full bg-transparent text-[#09090B] placeholder:text-[#A1A1AA] focus:outline-none text-[13px]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear filter"
                  className="text-[#71717A] hover:text-[#09090B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <label htmlFor="showcase-sort" className="sr-only">
              Sort sample audits
            </label>
            <select
              id="showcase-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as ShowcaseSortOption)}
              className="h-9 rounded-full border border-[#E4E4E7] bg-white px-3.5 text-[13px] font-medium text-[#09090B] hover:border-[#D4D4D8] focus:outline-none focus:border-[#09090B] cursor-pointer"
            >
              <option value="intent">Highest Intent</option>
              <option value="score">Lowest Score</option>
              <option value="recent">Most Recent</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
