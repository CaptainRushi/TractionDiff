'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Block02Payload } from '@/lib/design/v2-types';
import { auditTone } from '@/lib/design/theme';
import { cn } from '@/lib/utils';

export function Block02Audit({ data }: { data: Block02Payload }) {
  const [openId, setOpenId] = useState<string | null>(data.categories[0]?.id ?? null);

  return (
    <div className="space-y-8">
      {/* Top hero split: giant score + 8 category bars */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-[24px] bg-muted p-6 sm:p-8 lg:col-span-4 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center rounded-full bg-foreground px-3 py-1 type-caption font-semibold text-card">
              {data.verdict}
            </span>
            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-[64px] font-bold leading-none tracking-tight tabular-nums text-foreground">
                {data.overallScore}
              </span>
              <span className="text-2xl font-semibold tabular-nums text-ink-muted">/ 100</span>
            </div>
          </div>
          <p className="type-body-sm mt-6 text-muted-foreground">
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
                className="rounded-[20px] bg-card shadow-[inset_0_0_0_1px_var(--border)] transition duration-150"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : cat.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="type-label-sm text-foreground">{cat.label}</span>
                      <span className="type-caption font-semibold tabular-nums text-foreground">
                        {cat.score} <span className="text-ink-muted">/ {cat.max}</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn("h-full rounded-full transition-[width] duration-300 ease-out", auditTone(pct))}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 text-muted-foreground transition-transform duration-150',
                      isOpen && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-foreground/[0.06] px-5 py-3.5 space-y-1.5">
                    <p className="type-body-sm text-muted-foreground">{cat.finding}</p>
                    <p className="type-caption font-semibold text-foreground">
                      → Fix: {cat.fixAction}
                    </p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Why This SaaS Fails */}
      <div className="rounded-[24px] border border-[#F5C6BC] bg-danger-tint p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h4 className="type-h4 text-foreground">Why This SaaS Fails</h4>
          <span className="type-caption text-muted-foreground">Failure Autopsy</span>
        </div>
        {data.failureAutopsy.length === 0 ? (
          <p className="type-body-sm text-muted-foreground">No critical failure patterns detected.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.failureAutopsy.map((item) => (
              <div
                key={item.pattern}
                className="rounded-[20px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--border)] flex flex-col gap-3"
              >
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-[11px] font-bold text-card">
                    !
                  </span>
                  <h5 className="type-label-sm text-foreground">{item.pattern}</h5>
                </div>
                <p className="type-caption font-mono text-muted-foreground">{item.evidence}</p>
                <p className="type-body-sm text-muted-foreground">{item.consequence}</p>
                <p className="mt-auto border-t border-foreground/[0.06] pt-3 type-caption font-semibold text-foreground">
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
