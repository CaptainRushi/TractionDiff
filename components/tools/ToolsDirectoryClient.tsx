'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import {
  TOOL_DIRECTORY_CATEGORIES,
  TOOLS_CATALOG,
  type ToolDirectoryCategory,
  type ToolPricingTier,
} from '@/lib/design/tools-catalog';
import { cn } from '@/lib/utils';

const PRICING_FILTERS: Array<'All Pricing' | ToolPricingTier> = [
  'All Pricing',
  'Free',
  'Freemium',
  'Open Source',
  'Paid',
];

export function ToolsDirectoryClient() {
  const [category, setCategory] = useState<ToolDirectoryCategory>('All');
  const [pricing, setPricing] = useState<'All Pricing' | ToolPricingTier>('All Pricing');
  const [search, setSearch] = useState('');

  const tools = useMemo(() => {
    return TOOLS_CATALOG.filter((tool) => {
      if (category !== 'All' && tool.directoryCategory !== category) return false;
      if (pricing !== 'All Pricing' && tool.pricingTier !== pricing) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          tool.name.toLowerCase().includes(q) ||
          tool.freeTierSummary.toLowerCase().includes(q) ||
          tool.directoryCategory.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, pricing, search]);

  return (
    <div>
      {/* Compact Display Header */}
      <section className="mx-auto max-w-[1728px] px-5 pt-[132px] pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="type-h2 text-[#141414]">SaaS &amp; Creative Tools Directory</h1>
          <span className="rounded-full bg-[#4040400F] px-3.5 py-1.5 type-caption font-semibold tabular-nums text-[#141414]">
            {tools.length} of {TOOLS_CATALOG.length} tools
          </span>
        </div>
        <p className="type-body-md mt-3 max-w-2xl text-[#707070]">
          Curated free-first stack for solo SaaS founders: monitoring, analytics, ads, writing,
          image/video creation, CRM, payments, security, and legal.
        </p>

        {/* Centered Pill Search */}
        <div className="mt-7 max-w-[560px]">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-4 size-5 text-[#707070]"
              aria-hidden="true"
            />
            <label htmlFor="tools-directory-search" className="sr-only">
              Search SaaS and creative tools
            </label>
            <input
              id="tools-directory-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Sentry, PostHog, Ideogram, Screen Studio…"
              className="h-[48px] w-full rounded-full bg-[#4040400F] pl-12 pr-4 type-body-sm text-[#141414] placeholder:text-[#707070] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
            />
          </div>
        </div>
      </section>

      {/* Mobbin Sticky Filter Toolbar */}
      <div className="sticky top-[80px] z-30 bg-[#FFFFFFF5] backdrop-blur-md py-3 shadow-[inset_0_-1px_0_0_rgba(20,20,20,0.06)]">
        <div className="mx-auto max-w-[1728px] px-5 space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto py-0.5">
            {TOOL_DIRECTORY_CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={cn(
                  'h-9 shrink-0 rounded-full px-3.5 type-caption font-semibold transition duration-150 cursor-pointer',
                  category === item
                    ? 'bg-[#141414] text-[#FFFFFF]'
                    : 'bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10',
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PRICING_FILTERS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setPricing(tier)}
                className={cn(
                  'h-8 rounded-full px-3 type-caption transition duration-150 cursor-pointer',
                  pricing === tier
                    ? 'bg-[#FFFFFF] font-semibold text-[#141414] shadow-[inset_0_0_0_1.5px_#141414]'
                    : 'bg-[#4040400F] text-[#707070] hover:text-[#141414]',
                )}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4-Column Responsive Card Grid */}
      <section className="mx-auto max-w-[1728px] px-5 pt-8 pb-[160px]">
        {tools.length === 0 ? (
          <div className="rounded-[32px] bg-[#4040400F] p-12 text-center">
            <p className="type-body-md text-[#707070]">No tools matched your filters.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setPricing('All Pricing');
                setSearch('');
              }}
              className="button-tonal mt-5"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tools.map((tool) => (
              <div
                key={tool.id}
                className="rounded-[24px] bg-[#FFFFFF] p-5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] hover:bg-[#4040400F]/50 transition duration-150 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <ToolBrandIcon
                      name={tool.name}
                      primarySvgUrl={tool.icon.primarySvgUrl}
                      fallbackFaviconUrl={tool.icon.fallbackFaviconUrl}
                      size={56}
                    />
                    <span className="rounded-full bg-[#4040400F] px-2.5 py-0.5 type-caption font-semibold text-[#141414]">
                      {tool.pricingBadge}
                    </span>
                  </div>
                  <div>
                    <h2 className="type-h4 text-[#141414]">{tool.name}</h2>
                    <p className="type-caption mt-1 text-[#707070]">{tool.freeTierSummary}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#141414]/[0.06] pt-3">
                  <span className="type-caption text-[#ADADAD]">{tool.directoryCategory}</span>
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
        )}
      </section>
    </div>
  );
}
