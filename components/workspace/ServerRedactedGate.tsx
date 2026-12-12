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
      className="rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
    >
      <div className="space-y-2 max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 text-[11px] font-mono text-[#52525B]">
          <Lock className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
          <span>BLOCK {blockNumber} · VALIDATION PASS</span>
        </div>
        <h3 className="text-[16px] font-semibold text-[#09090B]">{blockTitle}</h3>
        <p className="text-[13px] leading-relaxed text-[#52525B]">{summary}</p>
        {itemCounts.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {itemCounts.map((count) => (
              <span
                key={count}
                className="rounded-full bg-[#F4F4F5] border border-[#E4E4E7] px-2.5 py-0.5 text-[11px] font-mono text-[#09090B]"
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
          className="rounded-full bg-[#09090B] text-white text-[13px] font-medium px-5 py-2.5 hover:bg-[#27272A] active:scale-[0.98] transition-[background-color,transform] whitespace-nowrap cursor-pointer shrink-0"
        >
          Unlock All 11 Blocks + 25 Live Buyers — $29 One-Time
        </button>
      ) : (
        <a
          href={checkoutHref}
          className="rounded-full bg-[#09090B] text-white text-[13px] font-medium px-5 py-2.5 hover:bg-[#27272A] active:scale-[0.98] transition-[background-color,transform] whitespace-nowrap shrink-0"
        >
          Unlock All 11 Blocks + 25 Live Buyers — $29 One-Time
        </a>
      )}
    </div>
  );
}
