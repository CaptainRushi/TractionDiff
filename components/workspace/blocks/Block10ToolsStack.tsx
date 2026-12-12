'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { TOOL_SHELVES, type ToolShelf } from '@/lib/design/tools-catalog';
import type { Block10Payload } from '@/lib/design/v2-types';
import { cn } from '@/lib/utils';

export function Block10ToolsStack({ data }: { data: Block10Payload }) {
  const [shelf, setShelf] = useState<'All Matched' | ToolShelf>('All Matched');
  const [freeOnly, setFreeOnly] = useState(false);

  const filtered = data.matchedTools.filter((tool) => {
    if (shelf !== 'All Matched' && tool.shelf !== shelf) return false;
    if (freeOnly && tool.pricingTier !== 'Free' && tool.pricingTier !== 'Freemium' && tool.pricingTier !== 'Open Source') {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-[#4040400F] px-3.5 py-1.5 type-caption font-semibold text-[#141414]">
          {data.bootstrapBudgetLabel}
        </span>

        <button
          type="button"
          onClick={() => setFreeOnly((prev) => !prev)}
          className={cn(
            'h-9 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
            freeOnly
              ? 'bg-[#141414] text-[#FFFFFF]'
              : 'bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10',
          )}
        >
          {freeOnly ? '✓ Free / Freemium Only' : 'Free / Freemium Only'}
        </button>
      </div>

      {/* Segmented Shelf Switcher */}
      <div className="flex flex-wrap gap-1 rounded-full bg-[#4040400F] p-1 w-fit max-w-full overflow-x-auto">
        {TOOL_SHELVES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setShelf(item)}
            className={cn(
              'h-9 shrink-0 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
              shelf === item
                ? 'bg-[#FFFFFF] text-[#141414] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]'
                : 'text-[#707070] hover:text-[#141414]',
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {/* 4-Column Mobbin Card Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((tool) => (
          <div
            key={tool.id}
            className="rounded-[24px] bg-[#FFFFFF] p-4 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] hover:bg-[#4040400F]/60 transition duration-150 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <ToolBrandIcon
                  name={tool.name}
                  primarySvgUrl={tool.icon.primarySvgUrl}
                  fallbackFaviconUrl={tool.icon.fallbackFaviconUrl}
                  size={52}
                />
                <div className="flex flex-wrap justify-end gap-1">
                  <span className="rounded-full bg-[#4040400F] px-2.5 py-0.5 text-[11px] font-semibold text-[#141414]">
                    {tool.pricingBadge}
                  </span>
                  {tool.missingInRepo ? (
                    <span className="rounded-full bg-[#141414] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF]">
                      Missing in Repo
                    </span>
                  ) : null}
                </div>
              </div>

              <div>
                <h4 className="type-label-sm text-[#141414]">{tool.name}</h4>
                <p className="type-caption mt-1 text-[#707070]">{tool.whyForThisSaas}</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#141414]/[0.06] pt-3">
              <span className="type-caption text-[#ADADAD]">{tool.shelf}</span>
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 type-caption font-semibold text-[#141414] hover:underline"
              >
                Visit
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
