'use client';

import { Lock } from 'lucide-react';

interface ServerRedactedGateProps {
  blockNumber: string;
  blockTitle: string;
  summary: string;
  itemCounts?: string[];
  onUnlock?: () => void;
  checkoutHref?: string;
}

export function ServerRedactedGate({
  blockNumber,
  blockTitle,
  summary,
  itemCounts = [],
  onUnlock,
  checkoutHref = '/pricing',
}: ServerRedactedGateProps) {
  return (
    <div
      aria-label={`${blockTitle} locked. Included in the Validation Pass.`}
      className="rounded-xl border border-dashed border-border bg-background p-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
    >
      <div className="space-y-2 max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-2.5 py-0.5 text-[11px] font-mono text-muted-foreground">
          <Lock className="h-3 w-3 text-ink-muted" aria-hidden="true" />
          <span>BLOCK {blockNumber} · VALIDATION PASS</span>
        </div>
        <h3 className="text-[16px] font-semibold text-foreground">{blockTitle}</h3>
        <p className="text-[13px] leading-relaxed text-muted-foreground">{summary}</p>
        {itemCounts.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {itemCounts.map((count) => (
              <span
                key={count}
                className="rounded-full bg-muted border border-border px-2.5 py-0.5 text-[11px] font-mono text-foreground"
              >
                {count}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {onUnlock ? (
        <button
          type="button"
          onClick={onUnlock}
          className="rounded-full bg-foreground text-white text-[13px] font-medium px-5 py-2.5 hover:bg-foreground/90 active:scale-[0.98] transition-[background-color,transform] whitespace-nowrap cursor-pointer shrink-0"
        >
          Get All 11 Blocks + 25 Live Buyers — $29 One-Time
        </button>
      ) : (
        <a
          href={checkoutHref}
          className="rounded-full bg-foreground text-white text-[13px] font-medium px-5 py-2.5 hover:bg-foreground/90 active:scale-[0.98] transition-[background-color,transform] whitespace-nowrap shrink-0"
        >
          Get All 11 Blocks + 25 Live Buyers — $29 One-Time
        </a>
      )}
    </div>
  );
}
