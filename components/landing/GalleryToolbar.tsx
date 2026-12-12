'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import { cn } from '@/lib/utils';

export const GALLERY_SEGMENTS = [
  'All 12 Blocks',
  '100-Pt Audit',
  'Competitors',
  'Copy Diff',
  'Live Buyers',
  'Tools & Posts',
] as const;

export const GALLERY_CATEGORIES = [
  'All SaaS',
  'AI DevTools',
  'Micro-SaaS',
  'B2B SaaS',
  'Creator Tools',
  'Developer APIs',
  'Marketplace',
] as const;

export type GallerySegment = (typeof GALLERY_SEGMENTS)[number];
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];
export type GallerySort = 'intent' | 'score';

export function GalleryToolbar({
  segment,
  onSegmentChange,
  category,
  onCategoryChange,
  search,
  onSearchChange,
  sort,
  onSortChange,
}: {
  segment: GallerySegment;
  onSegmentChange: (value: GallerySegment) => void;
  category: GalleryCategory;
  onCategoryChange: (value: GalleryCategory) => void;
  search: string;
  onSearchChange: (value: string) => void;
  sort: GallerySort;
  onSortChange: (value: GallerySort) => void;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div id="audits" className="scroll-mt-24">
      {/* Tier 1: Centered Segmented Pill Control */}
      <div className="mx-auto flex max-w-[1728px] justify-center px-5">
        <div
          role="tablist"
          aria-label="Report block categories"
          className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-[#4040400F] p-1"
        >
          {GALLERY_SEGMENTS.map((item) => {
            const active = segment === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSegmentChange(item)}
                className={cn(
                  'relative h-9 shrink-0 rounded-full px-4 type-caption font-semibold transition-colors duration-150 cursor-pointer',
                  active ? 'text-[#FFFFFF]' : 'text-[#707070] hover:text-[#141414]',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="mobbin-segment"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.01 }
                        : { duration: 0.25, ease: MOBBIN_EASE }
                    }
                    className="absolute inset-0 rounded-full bg-[#141414]"
                  />
                ) : null}
                <span className="relative z-10">{item}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tier 2: Sticky Horizontal Category Strip */}
      <div className="sticky top-[80px] z-30 mt-5 bg-[#FFFFFFF5] backdrop-blur-md py-3 shadow-[inset_0_-1px_0_0_rgba(20,20,20,0.06)]">
        <div className="mx-auto flex max-w-[1728px] flex-wrap items-center justify-between gap-3 px-5">
          <div className="flex flex-1 items-center gap-2 overflow-x-auto py-0.5">
            {GALLERY_CATEGORIES.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onCategoryChange(item)}
                  className={cn(
                    'h-9 shrink-0 rounded-full px-3.5 type-caption font-semibold transition duration-150 cursor-pointer',
                    active
                      ? 'bg-[#141414] text-[#FFFFFF]'
                      : 'bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10',
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 size-3.5 text-[#707070]"
                aria-hidden="true"
              />
              <label htmlFor="gallery-search" className="sr-only">
                Search sample audits
              </label>
              <input
                id="gallery-search"
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search sample audits"
                className="h-9 w-48 sm:w-56 rounded-full bg-[#4040400F] pl-8 pr-3 type-body-sm text-[#141414] placeholder:text-[#707070] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
              />
            </div>

            <button
              type="button"
              onClick={() => onSortChange(sort === 'intent' ? 'score' : 'intent')}
              className="h-9 rounded-full bg-[#4040400F] px-3.5 type-caption font-semibold text-[#141414] hover:bg-[#141414]/10 transition duration-150 cursor-pointer"
            >
              {sort === 'intent' ? 'Sort: Highest Intent' : 'Sort: Lowest Score'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
