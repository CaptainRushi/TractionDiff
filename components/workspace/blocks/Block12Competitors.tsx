'use client';

import { useState } from 'react';
import { resolveLocalLogoPath } from '@/lib/config/icon-resolver';
import type { Block12Payload } from '@/lib/design/v2-types';
import { cn } from '@/lib/utils';

export function Block12Competitors({ data }: { data: Block12Payload }) {
  const [selectedId, setSelectedId] = useState<string>(data.competitors[0]?.id ?? '');
  const active = data.competitors.find((c) => c.id === selectedId) ?? data.competitors[0];
  const matrixRows = active ? data.matrixByCompetitorId[active.id] ?? [] : [];

  if (!active) return null;

  return (
    <div className="space-y-6">
      {/* Top Rival Switcher Pills */}
      <div className="flex flex-wrap gap-2">
        {data.competitors.map((comp) => (
          <button
            key={comp.id}
            type="button"
            onClick={() => setSelectedId(comp.id)}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
              active.id === comp.id
                ? 'bg-foreground text-card'
                : 'bg-muted text-foreground hover:bg-foreground/10',
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                resolveLocalLogoPath(null, null, comp.domain) ??
                `https://www.google.com/s2/favicons?domain=${comp.domain}&sz=128`
              }
              alt=""
              width={24}
              height={24}
              className="size-6 rounded-[7px]"
            />
            <span>{comp.name}</span>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[10px]',
                active.id === comp.id ? 'bg-[#FFFFFF14] text-card' : 'bg-card text-muted-foreground',
              )}
            >
              {comp.type}
            </span>
          </button>
        ))}
      </div>

      {/* Pricing Summary line */}
      <p className="type-body-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{active.name}</span> ({active.domain}) ·{' '}
        {active.pricingSummary}
      </p>

      {/* Side-by-Side Comparison Matrix Table */}
      <div className="overflow-x-auto rounded-[24px] bg-card shadow-[inset_0_0_0_1px_var(--border)]">
        <table className="w-full min-w-[600px] text-left">
          <thead className="bg-background/95">
            <tr className="border-b border-border type-caption text-muted-foreground">
              <th className="px-5 py-3.5 font-semibold">Capability</th>
              <th className="px-5 py-3.5 font-semibold">Your SaaS</th>
              <th className="px-5 py-3.5 font-semibold">{active.name}</th>
              <th className="px-5 py-3.5 text-right font-semibold">Winner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-foreground/[0.06]">
            {matrixRows.map((row) => (
              <tr key={row.capability}>
                <td className="px-5 py-3.5 type-label-sm text-foreground">{row.capability}</td>
                <td className="px-5 py-3.5 type-body-sm text-foreground">{row.yourSaas}</td>
                <td className="px-5 py-3.5 type-body-sm text-muted-foreground">{row.competitor}</td>
                <td className="px-5 py-3.5 text-right">
                  <span
                    className={cn(
                      'inline-flex rounded-full px-2.5 py-0.5 type-caption font-semibold',
                      row.winner === 'You'
                        ? 'bg-success-tint text-success-text'
                        : row.winner === 'Tie' ? 'bg-muted text-muted-foreground' : 'bg-danger-tint text-danger-text',
                    )}
                  >
                    {row.winner}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 3-Column Intelligence Breakdown */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-[24px] bg-muted p-5 space-y-2">
          <h4 className="type-label-sm text-foreground">What They Do Well & How It Works</h4>
          <p className="type-body-sm text-muted-foreground">{active.howBestFeatureWorks}</p>
        </div>

        <div className="rounded-[24px] bg-muted p-5 space-y-2">
          <h4 className="type-label-sm text-foreground">What They Do Poorly</h4>
          <p className="type-body-sm text-muted-foreground">{active.whatTheyDoPoorly}</p>
        </div>

        <div className="rounded-[24px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--border)] space-y-3">
          <h4 className="type-label-sm text-foreground">Features They Have That You Don’t</h4>
          <ul className="space-y-2">
            {active.missingFeatures.map((item) => (
              <li key={item.feature} className="flex items-center justify-between gap-2 type-caption">
                <span className="text-foreground">{item.feature}</span>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-2.5 py-0.5 font-semibold',
                    item.verdict === 'Must Match'
                      ? 'bg-foreground text-card'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {item.verdict}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Highlighted Charcoal Blue-Ocean Panel */}
      <div className="rounded-[24px] bg-foreground p-6 sm:p-8 text-card">
        <h4 className="type-h4 text-card">
          New Differentiated Features to Beat Every Competitor
        </h4>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {data.blueOceanFeatures.map((item) => (
            <div key={item.title} className="rounded-[20px] bg-[#FFFFFF14] p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <h5 className="type-label-sm text-card">{item.title}</h5>
                <span className="shrink-0 rounded-full bg-warning-tint px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-warning-text">
                  {item.buildDays}
                </span>
              </div>
              <p className="type-caption text-ink-muted">{item.whyNoRivalOffersIt}</p>
              <p className="type-caption mt-auto border-t border-[#FFFFFF14] pt-3 text-card">
                → {item.blueprint}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
