'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Block02Payload } from '@/lib/design/v2-types';
import { cn } from '@/lib/utils';

export function Block02Audit({ data }: { data: Block02Payload }) {
  const [openId, setOpenId] = useState<string | null>(data.categories[0]?.id ?? null);

  return (
    <div className="space-y-8">
      {/* Top hero split: giant score + 8 category bars */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-[24px] bg-[#4040400F] p-6 sm:p-8 lg:col-span-4 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#141414] px-3 py-1 type-caption font-semibold text-[#FFFFFF]">
              {data.verdict}
            </span>
            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-[64px] font-bold leading-none tracking-tight tabular-nums text-[#141414]">
                {data.overallScore}
              </span>
              <span className="text-2xl font-semibold tabular-nums text-[#ADADAD]">/ 100</span>
            </div>
          </div>
          <p className="type-body-sm mt-6 text-[#707070]">
            Weighted across technical trust, legal compliance, copy clarity, and distribution readiness.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-2">
          {data.categories.map((cat) => {
            const pct = Math.round((cat.score / Math.max(1, cat.max)) * 100);
            const isOpen = openId === cat.id;
            return (
              <div
                key={cat.id}
                className="rounded-[20px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] transition duration-150"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : cat.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="type-label-sm text-[#141414]">{cat.label}</span>
                      <span className="type-caption font-semibold tabular-nums text-[#141414]">
                        {cat.score} <span className="text-[#ADADAD]">/ {cat.max}</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#4040400F]">
                      <div
                        className="h-full rounded-full bg-[#141414] transition-[width] duration-300 ease-out"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 text-[#707070] transition-transform duration-150',
                      isOpen && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-[#141414]/[0.06] px-5 py-3.5 space-y-1.5">
                    <p className="type-body-sm text-[#707070]">{cat.finding}</p>
                    <p className="type-caption font-semibold text-[#141414]">
                      → Fix: {cat.fixAction}
                    </p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Why This SaaS Fails Every Time */}
      <div className="rounded-[24px] bg-[#4040400F] p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h4 className="type-h4 text-[#141414]">Why This SaaS Fails Every Time</h4>
          <span className="type-caption text-[#707070]">Failure Autopsy</span>
        </div>
        {data.failureAutopsy.length === 0 ? (
          <p className="type-body-sm text-[#707070]">No critical failure patterns detected.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.failureAutopsy.map((item) => (
              <div
                key={item.pattern}
                className="rounded-[20px] bg-[#FFFFFF] p-5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] flex flex-col gap-3"
              >
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#141414] text-[11px] font-bold text-[#FFFFFF]">
                    !
                  </span>
                  <h5 className="type-label-sm text-[#141414]">{item.pattern}</h5>
                </div>
                <p className="type-caption font-mono text-[#707070]">{item.evidence}</p>
                <p className="type-body-sm text-[#707070]">{item.consequence}</p>
                <p className="mt-auto border-t border-[#141414]/[0.06] pt-3 type-caption font-semibold text-[#141414]">
                  → {item.remedy}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
