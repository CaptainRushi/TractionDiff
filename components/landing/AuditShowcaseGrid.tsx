'use client';

import { useState } from 'react';
import { SearchX } from 'lucide-react';
import { AuditPreviewCard } from './AuditPreviewCard';
import type { SampleAuditItem } from './sample-audits';

interface AuditShowcaseGridProps {
  items: SampleAuditItem[];
  onInspectItem: (item: SampleAuditItem) => void;
  onResetFilters?: () => void;
}

export function AuditShowcaseGrid({
  items,
  onInspectItem,
  onResetFilters,
}: AuditShowcaseGridProps) {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  if (items.length === 0) {
    return (
      <section className="max-w-[1280px] mx-auto px-4 py-16">
        <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] py-14 px-6 text-center max-w-md mx-auto">
          <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#52525B]">
            <SearchX className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="text-[15px] font-semibold text-[#09090B]">
            No matching sample audits
          </h3>
          <p className="mt-1.5 text-[13px] text-[#71717A]">
            Clear your search query or switch category filters to inspect all 8 sample reports.
          </p>
          {onResetFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 rounded-full bg-[#09090B] text-white text-[13px] font-medium px-4 py-2 hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Sample SaaS audit showcase" className="max-w-[1280px] mx-auto px-4 py-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8">
        {items.map((item) => (
          <AuditPreviewCard
            key={item.id}
            item={item}
            isSaved={savedIds.includes(item.id)}
            onInspect={onInspectItem}
            onToggleSave={toggleSave}
          />
        ))}
      </div>
    </section>
  );
}
