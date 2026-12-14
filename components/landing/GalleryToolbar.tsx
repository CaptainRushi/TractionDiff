'use client';

import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export const GALLERY_SEGMENTS = [
  'All 12 Blocks', '100-Pt Audit', 'Competitors', 'Copy Diff', 'Live Buyers', 'Tools & Posts',
] as const;

export const GALLERY_CATEGORIES = [
  'All SaaS', 'AI DevTools', 'Micro-SaaS', 'B2B SaaS', 'Creator Tools', 'Developer APIs', 'Marketplace',
] as const;

export type GallerySegment = (typeof GALLERY_SEGMENTS)[number];
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];
export type GallerySort = 'intent' | 'score';

const field = 'h-11 w-full min-w-0 cursor-pointer rounded-full border border-border bg-white px-3 text-sm text-foreground';

export function GalleryToolbar({
  segment, onSegmentChange, category, onCategoryChange, search, onSearchChange, sort, onSortChange,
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
  return (
    <div id="audits" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 pt-10 sm:px-8 sm:pt-14">
      <h2 className="type-h2 text-foreground">Explore sample reports</h2>
      <div className="mt-6 grid gap-3 rounded-[24px] border border-border bg-muted p-3 sm:p-4">
        <div role="group" aria-label="Report sections" className="flex gap-1 overflow-x-auto">
          {GALLERY_SEGMENTS.map((item) => (
            <button key={item} type="button" aria-pressed={segment === item} onClick={() => onSegmentChange(item)}
              className={cn('min-h-11 shrink-0 cursor-pointer rounded-full px-3.5 text-sm font-medium transition-colors', segment === item ? 'bg-foreground text-white' : 'text-muted-foreground hover:bg-white hover:text-foreground')}>
              {item}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_12rem_12rem]">
          <label className="relative col-span-2 flex items-center md:col-span-1">
            <span className="sr-only">Search sample reports</span>
            <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search sample reports" className={cn(field, 'cursor-text pl-9')} />
          </label>
          <label className="min-w-0">
            <span className="sr-only">SaaS category</span>
            <select value={category} onChange={(event) => onCategoryChange(event.target.value as GalleryCategory)} className={field}>
              {GALLERY_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="min-w-0">
            <span className="sr-only">Sort sample reports</span>
            <select value={sort} onChange={(event) => onSortChange(event.target.value as GallerySort)} className={field}>
              <option value="intent">Highest intent</option>
              <option value="score">Lowest score</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
