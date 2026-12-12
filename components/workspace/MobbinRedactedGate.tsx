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
      className="rounded-[24px] bg-[#4040400F] p-8 sm:p-10 text-center"
    >
      <div className="mx-auto flex size-12 items-center justify-center rounded-[16px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
        <Lock className="size-5 text-[#141414]" aria-hidden="true" />
      </div>
      <h4 className="type-h4 mt-4 text-[#141414]">{blockTitle}</h4>
      <p className="type-body-sm mx-auto mt-2 max-w-[440px] text-[#707070]">
        Included in the Validation Pass. Pay once to inspect the complete output for this project.
      </p>

      <ul className="mx-auto mt-6 flex max-w-[520px] flex-wrap items-center justify-center gap-2">
        {deliverables.map((item) => (
          <li
            key={item}
            className="rounded-full bg-[#FFFFFF] px-3 py-1.5 type-caption text-[#141414] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]"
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
            className="button-primary px-6"
          >
            Unlock All 12 Blocks + Live Buyers — $29 One-Time
          </a>
        ) : (
          <Link href="/pricing" className="button-primary px-6">
            Unlock All 12 Blocks + Live Buyers — $29 One-Time
          </Link>
        )}
        <p className="type-caption text-[#707070]">
          10 Live Buyers or Full Refund · Zero subscription
        </p>
      </div>
    </div>
  );
}
