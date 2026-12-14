'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';
import { track } from '@/lib/analytics/client';

export function MobbinRedactedGate({
  blockTitle,
  deliverables,
  checkoutUrl,
  projectId,
}: {
  blockTitle: string;
  deliverables: string[];
  checkoutUrl: string | null;
  projectId: string;
}) {
  return (
    <div
      aria-label={`Locked block: ${blockTitle}. Included in the Validation Pass.`}
      className="rounded-[24px] bg-muted p-8 sm:p-10 text-center"
    >
      <div className="mx-auto flex size-12 items-center justify-center rounded-[16px] bg-card shadow-[inset_0_0_0_1px_var(--border)]">
        <Lock className="size-5 text-foreground" aria-hidden="true" />
      </div>
      <h4 className="type-h4 mt-4 text-foreground">{blockTitle}</h4>
      <p className="type-body-sm mx-auto mt-2 max-w-[440px] text-muted-foreground">
        Included in the Validation Pass. Pay once to inspect the complete output for this project.
      </p>

      <ul className="mx-auto mt-6 flex max-w-[520px] flex-wrap items-center justify-center gap-2">
        {deliverables.map((item) => (
          <li
            key={item}
            className="rounded-full bg-card px-3 py-1.5 type-caption text-foreground shadow-[inset_0_0_0_1px_var(--border)]"
          >
            + {item}
          </li>
        ))}
      </ul>

      <div className="mt-7 flex flex-col items-center gap-3">
        {checkoutUrl ? (
          <a
            href={checkoutUrl}
            onClick={() => track('checkout_started', { projectId })}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-info px-6 py-3 text-sm font-semibold text-white hover:bg-info/90"
          >
            Get All 12 Blocks + Live Buyers — $29 One-Time
          </a>
        ) : (
          <Link href="/pricing" className="inline-flex min-h-11 items-center justify-center rounded-full bg-info px-6 py-3 text-sm font-semibold text-white hover:bg-info/90">
            Get All 12 Blocks + Live Buyers — $29 One-Time
          </Link>
        )}
        <p className="type-caption rounded-full bg-success-tint px-3 py-2 text-success-text">
          10 Live Buyers or Full Refund · Zero subscription
        </p>
      </div>
    </div>
  );
}
