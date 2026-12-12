'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  FileCode2,
  GitCompareArrows,
  Layers,
  ListChecks,
  Megaphone,
  Radio,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { SHOWCASE_SAMPLE_CARDS } from '@/lib/design/sample-v2';
import { TOOLS_CATALOG } from '@/lib/design/tools-catalog';
import type { BlockKey, ShowcaseSampleCard } from '@/lib/design/v2-types';
import { ShowcaseInspectorModal } from './ShowcaseInspectorModal';
import {
  GalleryToolbar,
  type GalleryCategory,
  type GallerySegment,
  type GallerySort,
} from './GalleryToolbar';

function BlockCardGlyph({ blockKey }: { blockKey: BlockKey }) {
  const iconClass = 'size-5 text-[#141414]';
  const glyph =
    blockKey === '02' ? (
      <ShieldCheck className={iconClass} aria-hidden="true" />
    ) : blockKey === '12' ? (
      <GitCompareArrows className={iconClass} aria-hidden="true" />
    ) : blockKey === '04' ? (
      <FileCode2 className={iconClass} aria-hidden="true" />
    ) : blockKey === '09' ? (
      <Radio className={iconClass} aria-hidden="true" />
    ) : blockKey === '10' ? (
      <Layers className={iconClass} aria-hidden="true" />
    ) : blockKey === '03' ? (
      <ListChecks className={iconClass} aria-hidden="true" />
    ) : blockKey === '08' ? (
      <Megaphone className={iconClass} aria-hidden="true" />
    ) : (
      <Target className={iconClass} aria-hidden="true" />
    );

  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#4040400F] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
      {glyph}
    </span>
  );
}

function PreviewFrame({ card }: { card: ShowcaseSampleCard }) {
  const { blockKey } = card;

  if (blockKey === '02') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#141414] text-[#FFFFFF]">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <span className="type-caption font-semibold text-[#707070]">02 · 100-Pt Audit</span>
          </div>
          <span className="rounded-full bg-[#4040400F] px-2.5 py-0.5 type-caption font-semibold text-[#141414]">
            Leaky Bucket
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[40px] font-bold leading-none tabular-nums text-[#141414]">
            62
          </span>
          <span className="type-body-sm tabular-nums text-[#ADADAD]">/ 100</span>
        </div>
        <div className="space-y-2">
          {[
            { label: 'Domain & UI', pct: 80 },
            { label: 'Security HSTS/CSP', pct: 40 },
            { label: 'Terms / Privacy (0/20)', pct: 0 },
          ].map((bar) => (
            <div key={bar.label} className="space-y-1">
              <div className="flex justify-between text-[11px] text-[#707070]">
                <span>{bar.label}</span>
                <span className="tabular-nums">{bar.pct}%</span>
              </div>
              <div className="h-1 rounded-full bg-[#4040400F]">
                <div className="h-full rounded-full bg-[#141414]" style={{ width: `${bar.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (blockKey === '12') {
    const rivalTools = TOOLS_CATALOG.filter((t) =>
      ['posthog', 'mixpanel', 'stripe'].includes(t.id),
    );
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#141414] text-[#FFFFFF]">
              <GitCompareArrows className="size-4" aria-hidden="true" />
            </span>
            <span className="type-caption font-semibold text-[#707070]">
              12 · Competitors
            </span>
          </div>
          <div className="flex -space-x-1.5">
            {rivalTools.map((t) => (
              <ToolBrandIcon
                key={t.id}
                name={t.name}
                primarySvgUrl={t.icon.primarySvgUrl}
                fallbackFaviconUrl={t.icon.fallbackFaviconUrl}
                size={28}
                className="bg-[#FFFFFF]"
              />
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-[12px] bg-[#4040400F] px-3 py-2 text-xs">
            <span className="font-semibold text-[#141414]">Your SaaS vs. 4 Rivals</span>
            <span className="text-[#707070]">Winner</span>
          </div>
          {[
            { cap: 'How Best Feature Works', win: 'You' },
            { cap: 'Missing Features', win: 'Match 2' },
            { cap: 'New Wedge', win: 'Blue Ocean' },
          ].map((row) => (
            <div
              key={row.cap}
              className="flex items-center justify-between border-b border-[#141414]/[0.06] pb-1.5 text-xs"
            >
              <span className="text-[#707070]">{row.cap}</span>
              <span className="rounded-full bg-[#141414] px-2 py-0.5 text-[10px] font-semibold text-[#FFFFFF]">
                {row.win}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (blockKey === '04') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#141414] text-[#FFFFFF]">
              <FileCode2 className="size-4" aria-hidden="true" />
            </span>
            <span className="type-caption font-semibold text-[#707070]">04 · Copy Diff</span>
          </div>
          <span className="rounded-full bg-[#141414] px-2.5 py-0.5 text-[10px] font-semibold text-[#FFFFFF]">
            Copy JSX
          </span>
        </div>
        <div className="space-y-2">
          <p className="rounded-[12px] bg-[#4040400F] p-2.5 text-xs line-through text-[#707070]">
            - BEFORE: AI-powered seamless product insights
          </p>
          <p className="rounded-[12px] bg-[#FFFFFF] p-2.5 text-xs font-semibold text-[#141414] shadow-[inset_0_0_0_1px_#141414]">
            + AFTER: Find out why trials don’t convert before churn.
          </p>
        </div>
        <span className="type-caption tabular-nums text-[#707070]">Clarity 38 → 91</span>
      </div>
    );
  }

  if (blockKey === '09') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#141414] text-[#FFFFFF]">
              <Radio className="size-4" aria-hidden="true" />
            </span>
            <span className="type-caption font-semibold text-[#707070]">09 · Pain Radar</span>
          </div>
          <span className="rounded-full bg-[#141414] px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#FFFFFF]">
            r/SaaS · 94/100
          </span>
        </div>
        <p className="type-body-sm text-[#141414]">
          “We get 45 trial signups a month and maybe 2 pay — how do I tell which setup step is broken?”
        </p>
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-[#141414] px-3 py-1 text-[11px] font-semibold text-[#FFFFFF]">
            Copy Peer Reply
          </span>
          <span className="type-caption text-[#ADADAD]">Human-only</span>
        </div>
      </div>
    );
  }

  if (blockKey === '10') {
    const sampleTools = TOOLS_CATALOG.filter((t) =>
      ['sentry', 'posthog', 'meta-ad-library', 'ideogram', 'screen-studio', 'typefully'].includes(
        t.id,
      ),
    );
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="type-caption font-semibold text-[#707070]">
            10 · SaaS &amp; Creative Tools
          </span>
          <span className="rounded-full bg-[#4040400F] px-2.5 py-0.5 text-[10px] font-semibold text-[#141414]">
            Free
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {sampleTools.map((tool) => (
            <div
              key={tool.id}
              className="flex flex-col items-center gap-1 rounded-[14px] bg-[#4040400F] p-2 text-center"
            >
              <ToolBrandIcon
                name={tool.name}
                primarySvgUrl={tool.icon.primarySvgUrl}
                fallbackFaviconUrl={tool.icon.fallbackFaviconUrl}
                size={44}
                className="bg-[#FFFFFF]"
              />
              <span className="w-full truncate text-[10px] font-semibold text-[#141414]">
                {tool.name}
              </span>
            </div>
          ))}
        </div>
        <span className="type-caption text-[#707070]">Official icons · Free-first</span>
      </div>
    );
  }

  if (blockKey === '03') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#141414] text-[#FFFFFF]">
            <ListChecks className="size-4" aria-hidden="true" />
          </span>
          <span className="type-caption font-semibold text-[#707070]">03 · Required vs. Waste</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[12px] bg-[#FFFFFF] p-2.5 shadow-[inset_0_0_0_1px_#141414] space-y-1.5">
            <span className="text-[10px] font-semibold text-[#141414]">+ Must Build</span>
            <p className="text-[11px] text-[#707070]">2-min Stripe test</p>
            <p className="text-[11px] text-[#707070]">/terms &amp; /privacy</p>
          </div>
          <div className="rounded-[12px] bg-[#4040400F] p-2.5 space-y-1.5">
            <span className="text-[10px] font-semibold text-[#707070]">- Skip Now</span>
            <p className="text-[11px] line-through text-[#707070]">SQL builder</p>
            <p className="text-[11px] font-semibold tabular-nums text-[#141414]">-40h saved</p>
          </div>
        </div>
        <span className="type-caption text-[#707070]">Revenue-first filter</span>
      </div>
    );
  }

  if (blockKey === '08') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#141414] text-[#FFFFFF]">
            <Megaphone className="size-4" aria-hidden="true" />
          </span>
          <span className="type-caption font-semibold text-[#707070]">08 · Launch Sample Posts</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {['X', 'Threads', 'Reddit', 'Show HN', 'Product Hunt'].map((ch, idx) => (
            <span
              key={ch}
              className={
                idx === 0
                  ? 'rounded-full bg-[#141414] px-2.5 py-0.5 text-[10px] font-semibold text-[#FFFFFF]'
                  : 'rounded-full bg-[#4040400F] px-2.5 py-0.5 text-[10px] text-[#707070]'
              }
            >
              {ch}
            </span>
          ))}
        </div>
        <p className="rounded-[12px] bg-[#4040400F] p-3 text-xs text-[#141414]">
          “Why 90% of SaaS trial analytics lie to solo founders — thread breakdown + mod-safe Show HN…”
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#141414] text-[#FFFFFF]">
          <Target className="size-4" aria-hidden="true" />
        </span>
        <span className="type-caption font-semibold text-[#707070]">07 · Ads &amp; Cold DMs</span>
      </div>
      <div className="space-y-2">
        <div className="rounded-[12px] bg-[#4040400F] p-2.5 text-xs text-[#141414]">
          Free Ad Plays · Paid Stop-Loss ($150/wk cap)
        </div>
        <div className="rounded-[12px] bg-[#FFFFFF] p-2.5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] text-xs text-[#707070]">
          3-Line Cold DM · Zero links in message #1
        </div>
      </div>
      <span className="type-caption text-[#707070]">4-platform outreach kit</span>
    </div>
  );
}

export function ShowcaseGallery() {
  const [segment, setSegment] = useState<GallerySegment>('All 12 Blocks');
  const [category, setCategory] = useState<GalleryCategory>('All SaaS');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<GallerySort>('intent');
  const [inspectCard, setInspectCard] = useState<ShowcaseSampleCard | null>(null);
  const [inspectBlock, setInspectBlock] = useState<BlockKey>('01');

  const cards = useMemo(() => {
    const filtered = SHOWCASE_SAMPLE_CARDS.filter((card) => {
      if (segment !== 'All 12 Blocks' && card.segment !== segment) return false;
      if (category !== 'All SaaS' && card.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          card.appName.toLowerCase().includes(q) ||
          card.blockTitle.toLowerCase().includes(q) ||
          card.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...filtered].sort((a, b) =>
      sort === 'intent' ? b.intentScore - a.intentScore : a.score - b.score,
    );
  }, [segment, category, search, sort]);

  const openCard = (card: ShowcaseSampleCard) => {
    setInspectCard(card);
    setInspectBlock(card.blockKey);
  };

  const cycleCard = (dir: -1 | 1) => {
    if (!inspectCard || cards.length === 0) return;
    const idx = cards.findIndex((c) => c.id === inspectCard.id);
    const nextIdx = (idx + dir + cards.length) % cards.length;
    const next = cards[nextIdx];
    if (next) {
      setInspectCard(next);
      setInspectBlock(next.blockKey);
    }
  };

  return (
    <>
      <GalleryToolbar
        segment={segment}
        onSegmentChange={setSegment}
        category={category}
        onCategoryChange={setCategory}
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        onSortChange={setSort}
      />

      <section className="mx-auto max-w-[1728px] px-5 pt-8 pb-[160px]">
        {cards.length === 0 ? (
          <div className="rounded-[32px] bg-[#4040400F] p-12 text-center">
            <p className="type-body-md text-[#707070]">
              No sample cards matched this filter. Reset filters to view all 8 sample blocks.
            </p>
            <button
              type="button"
              onClick={() => {
                setSegment('All 12 Blocks');
                setCategory('All SaaS');
                setSearch('');
              }}
              className="button-tonal mt-5"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {cards.map((card) => (
              <div key={card.id} className="group flex flex-col">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openCard(card)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openCard(card);
                    }
                  }}
                  aria-label={`Inspect ${card.appName} ${card.blockTitle} sample`}
                  className="relative cursor-pointer rounded-[24px] bg-[#4040400F] p-3 transition duration-150 hover:bg-[#141414]/[0.09]"
                >
                  <div className="h-[260px] overflow-hidden rounded-[20px] bg-[#FFFFFF] p-5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                    <PreviewFrame card={card} />
                  </div>

                  {/* Hover Quick-Inspect Overlay */}
                  <div className="pointer-events-none absolute inset-x-6 bottom-6 flex items-center gap-2 opacity-0 transition duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
                    <span className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-[#141414] px-4 type-label-sm text-[#FFFFFF]">
                      Inspect 12 Blocks
                    </span>
                    <span className="flex size-10 items-center justify-center rounded-full bg-[#FFFFFF] text-[#141414] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                {/* Mobbin Card Footer with Squircle Icon */}
                <div className="mt-3 flex items-center justify-between gap-2.5 px-1">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <BlockCardGlyph blockKey={card.blockKey} />
                    <div className="min-w-0">
                      <p className="type-label-sm truncate text-[#141414]">{card.appName}</p>
                      <p className="type-caption truncate text-[#707070]">
                        {card.category} · {card.score}/100
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#4040400F] px-2.5 py-0.5 type-caption text-[#707070]">
                    Sample
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <AnimatePresence>
        {inspectCard ? (
          <ShowcaseInspectorModal
            card={inspectCard}
            activeBlock={inspectBlock}
            onSelectBlock={setInspectBlock}
            onClose={() => setInspectCard(null)}
            onPrevCard={() => cycleCard(-1)}
            onNextCard={() => cycleCard(1)}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
