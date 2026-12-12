'use client';

import { ArrowUpRight, Bookmark, AlertTriangle } from 'lucide-react';
import { MOBBIN_CARD_STAGE, MOBBIN_INNER_FRAME } from '@/lib/design/tokens';
import type { SampleAuditItem } from './sample-audits';

interface AuditPreviewCardProps {
  item: SampleAuditItem;
  isSaved?: boolean;
  onInspect: (item: SampleAuditItem) => void;
  onToggleSave?: (id: string) => void;
}

export function AuditPreviewCard({
  item,
  isSaved = false,
  onInspect,
  onToggleSave,
}: AuditPreviewCardProps) {
  return (
    <article className="flex flex-col">
      {/* Outer Mobbin #F4F4F5 Stage */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onInspect(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onInspect(item);
          }
        }}
        aria-label={`Inspect ${item.name} sample audit`}
        className={MOBBIN_CARD_STAGE}
      >
        {/* Inner White UI Frame */}
        <div className={`${MOBBIN_INNER_FRAME} h-[250px]`}>
          {item.variant === 'audit' ? <AuditVariantFrame item={item} /> : null}
          {item.variant === 'copy' ? <CopyVariantFrame item={item} /> : null}
          {item.variant === 'radar' ? <RadarVariantFrame item={item} /> : null}
          {item.variant === 'tools' ? <ToolsVariantFrame item={item} /> : null}
        </div>

        {/* Mobbin Hover Action Overlay */}
        <div className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute inset-x-6 bottom-6 flex items-center gap-2 pointer-events-none group-hover:pointer-events-auto">
          <span className="rounded-full bg-[#09090B] text-white text-[12.5px] font-medium py-2 px-4 flex-1 text-center shadow-sm">
            Inspect 11 Blocks
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleSave) {
                onToggleSave(item.id);
              } else {
                onInspect(item);
              }
            }}
            aria-label={onToggleSave ? (isSaved ? `Unsave ${item.name}` : `Bookmark ${item.name}`) : `Open ${item.name}`}
            className="h-8 w-8 rounded-full bg-white border border-[#E4E4E7] flex items-center justify-center text-[#09090B] hover:bg-[#F4F4F5] transition-colors shrink-0 cursor-pointer"
          >
            {onToggleSave ? (
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#09090B]' : ''}`} />
            ) : (
              <ArrowUpRight className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Card Footer (outside stage) */}
      <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            style={{ backgroundColor: item.iconBg, color: item.iconText }}
            className="h-7 w-7 rounded-lg text-[10px] font-mono font-semibold flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            {item.iconGlyph}
          </span>
          <div className="min-w-0">
            <h3 className="text-[14px] font-semibold text-[#09090B] truncate leading-tight">
              {item.name}
            </h3>
            <p className="text-[12px] text-[#71717A] truncate leading-tight mt-0.5">
              {item.footerMetric}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono text-[#71717A] bg-[#F4F4F5] px-2 py-0.5 rounded-full shrink-0">
          Sample
        </span>
      </div>
    </article>
  );
}

function AuditVariantFrame({ item }: { item: SampleAuditItem }) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.04em] text-[#71717A]">
          BLOCK 02 • AUDIT
        </span>
        <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-mono font-medium text-[#B45309] tabular-nums">
          {item.scoreBefore}/100 Leaky Bucket
        </span>
      </div>

      <div className="rounded-lg border border-[#FDE68A]/80 bg-[#FFFBEB]/60 px-2.5 py-1.5 flex items-center justify-between">
        <span className="text-[15px] font-mono font-semibold text-[#B45309] tabular-nums">
          {item.scoreBefore}/100
        </span>
        <span className="rounded border border-[#FDE68A] bg-white px-1.5 py-0.5 text-[9.5px] font-medium text-[#B45309]">
          Critical GTM Gaps
        </span>
      </div>

      <div className="space-y-1.5">
        {item.auditPillars.slice(0, 4).map((pillar) => {
          const pct = Math.max(4, Math.round((pillar.score / pillar.max) * 100));
          return (
            <div key={pillar.label} className="space-y-0.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-[#52525B] truncate">{pillar.label}</span>
                <span
                  className={`font-mono tabular-nums ${
                    pillar.critical ? 'text-[#B91C1C] font-medium' : 'text-[#71717A]'
                  }`}
                >
                  {pillar.score}/{pillar.max}
                  {pillar.critical ? ' Missing' : ''}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    pillar.critical ? 'bg-[#B91C1C]' : 'bg-[#09090B]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2 py-1.5 flex items-start gap-1.5">
        <AlertTriangle className="h-3 w-3 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-[9.5px] leading-[1.35] text-[#B91C1C] line-clamp-2">
          <span className="font-mono font-semibold">WHY IT FAILS:</span> {item.auditFailureNote}
        </p>
      </div>
    </>
  );
}

function CopyVariantFrame({ item }: { item: SampleAuditItem }) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.04em] text-[#71717A]">
          BLOCK 04 • COPY DIFF
        </span>
        <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-mono font-medium text-[#047857] tabular-nums">
          {item.scoreBefore} → {item.scoreAfter} Clarity
        </span>
      </div>

      <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1.5">
        <span className="block text-[9px] font-mono font-semibold text-[#B91C1C]">
          - BEFORE
        </span>
        <p className="mt-0.5 text-[10.5px] leading-[1.35] text-[#7F1D1D] line-through decoration-[#B91C1C]/60 line-clamp-2">
          {item.copyDiff.beforeHeadline}
        </p>
      </div>

      <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1.5">
        <span className="block text-[9px] font-mono font-semibold text-[#047857]">
          + AFTER
        </span>
        <p className="mt-0.5 text-[11px] font-medium leading-[1.35] text-[#064E3B] line-clamp-2">
          {item.copyDiff.afterHeadline}
        </p>
      </div>

      <ul className="space-y-0.5 text-[9.5px] text-[#52525B]">
        {item.copyDiff.bullets.slice(0, 2).map((bullet) => (
          <li key={bullet} className="truncate">
            • {bullet}
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between pt-0.5">
        <span className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-1 text-[10px] font-mono text-[#09090B]">
          Copy JSX Hero
        </span>
        <span className="text-[10px] font-mono text-[#71717A]">JSX Ready</span>
      </div>
    </>
  );
}

function RadarVariantFrame({ item }: { item: SampleAuditItem }) {
  const lead = item.radarLeads[0];
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.04em] text-[#71717A]">
          BLOCK 09 • BUYER RADAR
        </span>
        <span className="rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-mono font-medium text-[#09090B] tabular-nums">
          {item.activeLeadsCount} Active Leads
        </span>
      </div>

      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="rounded-full bg-[#FFF7ED] border border-[#FED7AA] px-2 py-0.5 text-[10px] font-mono font-medium text-[#C2410C] truncate">
            {lead?.community ?? 'r/SaaS'}
          </span>
          <span className="rounded-full bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 text-[10px] font-mono font-medium text-[#047857] tabular-nums">
            {lead?.intent ?? item.intentScore}/100 Intent
          </span>
        </div>
        <span className="text-[10px] font-mono text-[#A1A1AA] shrink-0">
          {lead?.age ?? '2h ago'}
        </span>
      </div>

      <div className="space-y-1">
        <p className="text-[11.5px] font-semibold leading-[1.35] text-[#09090B] line-clamp-2">
          {lead?.title}
        </p>
        <p className="text-[10px] leading-[1.4] text-[#52525B] line-clamp-3">
          &ldquo;{lead?.quote}&rdquo;
        </p>
      </div>

      <div className="flex items-center gap-1.5 pt-1">
        <span className="rounded-full bg-[#09090B] text-white px-2.5 py-1 text-[10px] font-medium">
          Copy Peer Reply
        </span>
        <span className="rounded-full border border-[#E4E4E7] bg-white text-[#52525B] px-2.5 py-1 text-[10px] font-medium">
          Copy DM
        </span>
      </div>
    </>
  );
}

function ToolsVariantFrame({ item }: { item: SampleAuditItem }) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.04em] text-[#71717A]">
          BLOCK 10 • TOOLS
        </span>
        <span className="rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-mono font-medium text-[#09090B] tabular-nums">
          {item.totalMatchedTools} Tools Matched
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 my-auto">
        {item.matchedTools.slice(0, 4).map((tool) => (
          <div
            key={tool.name}
            className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-2 flex flex-col gap-1"
          >
            <div className="flex items-center justify-between">
              <span className="h-5 w-5 rounded bg-[#09090B] text-white text-[9px] font-mono font-semibold flex items-center justify-center">
                {tool.mark}
              </span>
              <span className="text-[8.5px] font-mono text-[#71717A]">{tool.tier}</span>
            </div>
            <p className="text-[11px] font-semibold text-[#09090B] leading-tight truncate">
              {tool.name}
            </p>
            <p className="text-[9.5px] text-[#71717A] leading-tight truncate">
              {tool.category}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[#E4E4E7] bg-white py-1 text-center text-[10px] font-medium text-[#09090B]">
        View all {item.totalMatchedTools} matched tools →
      </div>
    </>
  );
}
