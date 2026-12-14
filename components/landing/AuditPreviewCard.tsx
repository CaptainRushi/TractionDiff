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
          <span className="rounded-full bg-foreground text-white text-[12.5px] font-medium py-2 px-4 flex-1 text-center shadow-sm">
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
            className="h-8 w-8 rounded-full bg-white border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors shrink-0 cursor-pointer"
          >
            {onToggleSave ? (
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-foreground' : ''}`} />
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
            <h3 className="text-[14px] font-semibold text-foreground truncate leading-tight">
              {item.name}
            </h3>
            <p className="text-[12px] text-ink-muted truncate leading-tight mt-0.5">
              {item.footerMetric}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono text-ink-muted bg-muted px-2 py-0.5 rounded-full shrink-0">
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
        <span className="text-[10px] font-mono uppercase tracking-[0.04em] text-ink-muted">
          BLOCK 02 • AUDIT
        </span>
        <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-mono font-medium text-warning-text tabular-nums">
          {item.scoreBefore}/100 Leaky Bucket
        </span>
      </div>

      <div className="rounded-lg border border-[#FDE68A]/80 bg-[#FFFBEB]/60 px-2.5 py-1.5 flex items-center justify-between">
        <span className="text-[15px] font-mono font-semibold text-warning-text tabular-nums">
          {item.scoreBefore}/100
        </span>
        <span className="rounded border border-[#FDE68A] bg-white px-1.5 py-0.5 text-[9.5px] font-medium text-warning-text">
          Critical GTM Gaps
        </span>
      </div>

      <div className="space-y-1.5">
        {item.auditPillars.slice(0, 4).map((pillar) => {
          const pct = Math.max(4, Math.round((pillar.score / pillar.max) * 100));
          return (
            <div key={pillar.label} className="space-y-0.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-muted-foreground truncate">{pillar.label}</span>
                <span
                  className={`font-mono tabular-nums ${
                    pillar.critical ? 'text-danger-text font-medium' : 'text-ink-muted'
                  }`}
                >
                  {pillar.score}/{pillar.max}
                  {pillar.critical ? ' Missing' : ''}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    pillar.critical ? 'bg-danger-text' : 'bg-foreground'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border border-[#F5C6BC] bg-danger-tint px-2 py-1.5 flex items-start gap-1.5">
        <AlertTriangle className="h-3 w-3 text-danger-text shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-[9.5px] leading-[1.35] text-danger-text line-clamp-2">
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
        <span className="text-[10px] font-mono uppercase tracking-[0.04em] text-ink-muted">
          BLOCK 04 • COPY DIFF
        </span>
        <span className="rounded-full border border-[#B8DDD7] bg-success-tint px-2 py-0.5 text-[10px] font-mono font-medium text-success-text tabular-nums">
          {item.scoreBefore} → {item.scoreAfter} Clarity
        </span>
      </div>

      <div className="rounded-lg border border-[#F5C6BC] bg-danger-tint px-2.5 py-1.5">
        <span className="block text-[9px] font-mono font-semibold text-danger-text">
          - BEFORE
        </span>
        <p className="mt-0.5 text-[10.5px] leading-[1.35] text-danger-text line-through decoration-danger-text/60 line-clamp-2">
          {item.copyDiff.beforeHeadline}
        </p>
      </div>

      <div className="rounded-lg border border-[#B8DDD7] bg-success-tint px-2.5 py-1.5">
        <span className="block text-[9px] font-mono font-semibold text-success-text">
          + AFTER
        </span>
        <p className="mt-0.5 text-[11px] font-medium leading-[1.35] text-success-text line-clamp-2">
          {item.copyDiff.afterHeadline}
        </p>
      </div>

      <ul className="space-y-0.5 text-[9.5px] text-muted-foreground">
        {item.copyDiff.bullets.slice(0, 2).map((bullet) => (
          <li key={bullet} className="truncate">
            • {bullet}
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between pt-0.5">
        <span className="rounded-md border border-border bg-background px-2 py-1 text-[10px] font-mono text-foreground">
          Copy JSX Hero
        </span>
        <span className="text-[10px] font-mono text-ink-muted">JSX Ready</span>
      </div>
    </>
  );
}

function RadarVariantFrame({ item }: { item: SampleAuditItem }) {
  const lead = item.radarLeads[0];
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.04em] text-ink-muted">
          BLOCK 09 • BUYER RADAR
        </span>
        <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-mono font-medium text-foreground tabular-nums">
          {item.activeLeadsCount} Active Leads
        </span>
      </div>

      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="rounded-full bg-[#FFF7ED] border border-[#FED7AA] px-2 py-0.5 text-[10px] font-mono font-medium text-[#C2410C] truncate">
            {lead?.community ?? 'r/SaaS'}
          </span>
          <span className="rounded-full bg-success-tint border border-[#B8DDD7] px-2 py-0.5 text-[10px] font-mono font-medium text-success-text tabular-nums">
            {lead?.intent ?? item.intentScore}/100 Intent
          </span>
        </div>
        <span className="text-[10px] font-mono text-[#A1A1AA] shrink-0">
          {lead?.age ?? '2h ago'}
        </span>
      </div>

      <div className="space-y-1">
        <p className="text-[11.5px] font-semibold leading-[1.35] text-foreground line-clamp-2">
          {lead?.title}
        </p>
        <p className="text-[10px] leading-[1.4] text-muted-foreground line-clamp-3">
          &ldquo;{lead?.quote}&rdquo;
        </p>
      </div>

      <div className="flex items-center gap-1.5 pt-1">
        <span className="rounded-full bg-foreground text-white px-2.5 py-1 text-[10px] font-medium">
          Copy Peer Reply
        </span>
        <span className="rounded-full border border-border bg-white text-muted-foreground px-2.5 py-1 text-[10px] font-medium">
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
        <span className="text-[10px] font-mono uppercase tracking-[0.04em] text-ink-muted">
          BLOCK 10 • TOOLS
        </span>
        <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-mono font-medium text-foreground tabular-nums">
          {item.totalMatchedTools} Tools Matched
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 my-auto">
        {item.matchedTools.slice(0, 4).map((tool) => (
          <div
            key={tool.name}
            className="rounded-lg border border-border bg-background p-2 flex flex-col gap-1"
          >
            <div className="flex items-center justify-between">
              <span className="h-5 w-5 rounded bg-foreground text-white text-[9px] font-mono font-semibold flex items-center justify-center">
                {tool.mark}
              </span>
              <span className="text-[8.5px] font-mono text-ink-muted">{tool.tier}</span>
            </div>
            <p className="text-[11px] font-semibold text-foreground leading-tight truncate">
              {tool.name}
            </p>
            <p className="text-[9.5px] text-ink-muted leading-tight truncate">
              {tool.category}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-white py-1 text-center text-[10px] font-medium text-foreground">
        View all {item.totalMatchedTools} matched tools →
      </div>
    </>
  );
}
