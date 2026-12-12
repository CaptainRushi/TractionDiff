'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Layers, Minus, Plus, Radio, ShieldCheck } from 'lucide-react';
import { joinWaitlist } from '@/app/pricing/actions';
import { MOBBIN_EASE } from '@/lib/design/tokens';

const FAQS = [
  {
    q: 'Does TractionDiff ever modify my GitHub repository or auto-post replies?',
    a: 'No. Repository access is strictly read-only, raw source files are never stored after extraction, and every social reply or cold DM is a draft you review and send yourself.',
  },
  {
    q: 'What if I only have a live website or only an idea right now?',
    a: 'You can attach a live URL, a GitHub repo, both, or start directly with the 10-question SaaS discovery wizard at /app/new?mode=questions.',
  },
  {
    q: 'What does the $29 one-time Validation Pass include?',
    a: 'It unlocks all 12 modular report blocks for your project—including Required vs. Waste, Hero Copy Diff with JSX export, Strategy, Growth/Retention, Ads & Cold DMs, Launch Posts, up to 24 Live Pain-Point threads, AI Playbook, and the Side-by-Side Competitor Matrix.',
  },
  {
    q: 'How does the "10 Live Buyers or Full Refund" guarantee work?',
    a: 'If your finished report fails to surface at least 10 verifiable live buyer pain threads matching your product, email support for a full refund with zero questions asked.',
  },
  {
    q: 'Can I delete my project and source findings later?',
    a: 'Yes. Account controls allow permanent one-click deletion of your project, all 12 generated blocks, signals, and account data.',
  },
] as const;

export function PricingFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="pricing" className="scroll-mt-24 py-[160px]">
      <div className="mx-auto max-w-[960px] px-5">
        <h2 className="type-h2 text-center text-[#141414]">
          One-time validation. No subscription trap.
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Free Teaser */}
          <div className="flex flex-col justify-between rounded-[32px] bg-[#4040400F] p-10">
            <div>
              <div className="mb-5 flex size-11 items-center justify-center rounded-[14px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                <Layers className="size-5 text-[#141414]" aria-hidden="true" />
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="type-h3 text-[#141414]">Free Teaser</h3>
                <span className="type-h2 tabular-nums text-[#141414]">$0</span>
              </div>
              <p className="type-body-sm mt-3 text-[#707070]">
                Run the full product scan and inspect foundational blocks before paying.
              </p>
              <ul className="mt-8 space-y-3 type-body-sm text-[#141414]">
                <li>+ 10-Question Discovery Analysis</li>
                <li>+ Block 01: Product &amp; Codebase X-Ray</li>
                <li>+ Block 02: 100-Pt Audit &amp; Failure Autopsy</li>
                <li>+ Block 10: Matched SaaS &amp; Creative Tools with Icons</li>
                <li>+ 1 Unlocked Live Buyer Thread + 2 Previews</li>
              </ul>
            </div>

            <Link
              href="/app/new"
              className="button-ghost mt-8 h-[44px] w-full bg-[#FFFFFF]"
            >
              Start free scan →
            </Link>
          </div>

          {/* Validation Pass */}
          <div className="flex flex-col justify-between rounded-[32px] bg-[#FFFFFF] p-10 shadow-[inset_0_0_0_2px_#141414]">
            <div>
              <div className="mb-5 flex size-11 items-center justify-center rounded-[14px] bg-[#141414] text-[#FFFFFF]">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="type-h3 text-[#141414]">Validation Pass</h3>
                <div className="text-right">
                  <span className="type-h2 tabular-nums text-[#141414]">$29</span>
                  <span className="type-caption ml-1.5 text-[#707070]">one-time</span>
                </div>
              </div>
              <p className="type-body-sm mt-3 text-[#707070]">
                Complete 12-block report tied to your project. Zero recurring fee.
              </p>
              <ul className="mt-8 space-y-3 type-body-sm text-[#141414]">
                <li>✓ All 12 Modular Intelligence Blocks</li>
                <li>✓ Side-by-Side Competitor Matrix &amp; Blue-Ocean Wedge</li>
                <li>✓ Required vs. Waste + Hero Copy Diff &amp; JSX Export</li>
                <li>✓ Strategy, Growth/Retention, Ads, Cold DMs &amp; Launch Posts</li>
                <li>✓ Up to 24 Live Pain-Point Buyer Threads + AI Playbook</li>
              </ul>
            </div>

            <div className="mt-8 space-y-2.5">
              <Link href="/app/new" className="button-primary h-[44px] w-full">
                Scan &amp; Unlock for $29 →
              </Link>
              <p className="type-caption text-center text-[#707070]">
                10 Live Buyers or Full Refund
              </p>
            </div>
          </div>
        </div>

        {/* Live Radar Pro Waitlist Bar */}
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[24px] bg-[#4040400F] p-5">
          <div className="flex items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
              <Radio className="size-5 text-[#141414]" aria-hidden="true" />
            </span>
            <div>
              <p className="type-label-sm text-[#141414]">Live Radar Pro — $49/mo waitlist</p>
              <p className="type-caption text-[#707070]">
                Daily automated buyer-thread alerts across Reddit, X, HN &amp; Threads.
              </p>
            </div>
          </div>

          <form action={joinWaitlist} className="flex w-full sm:w-auto items-center gap-2">
            <label htmlFor="landing-waitlist-email" className="sr-only">
              Email for Live Radar Pro waitlist
            </label>
            <input
              id="landing-waitlist-email"
              name="email"
              type="email"
              required
              placeholder="founder@yourapp.com"
              className="h-[44px] flex-1 sm:w-56 rounded-full bg-[#FFFFFF] px-4 type-body-sm text-[#141414] placeholder:text-[#707070] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none"
            />
            <button type="submit" className="button-primary h-[44px] px-4 type-caption font-semibold">
              Join waitlist
            </button>
          </form>
        </div>
      </div>

      {/* Minimalist Hairline FAQ */}
      <div className="mx-auto mt-[160px] max-w-[760px] px-5">
        <h2 className="type-h2 mb-10 text-[#141414]">Questions</h2>
        <div className="border-t border-[#141414]/[0.08]">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={faq.q} className="border-b border-[#141414]/[0.08]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-6 text-left cursor-pointer"
                >
                  <span className="type-h4 text-[#141414]">{faq.q}</span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#4040400F] text-[#141414]">
                    {isOpen ? (
                      <Minus className="size-4" aria-hidden="true" />
                    ) : (
                      <Plus className="size-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.01 }
                          : { duration: 0.3, ease: MOBBIN_EASE }
                      }
                      className="overflow-hidden"
                    >
                      <p className="type-body-md pb-6 text-[#707070]">{faq.a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
