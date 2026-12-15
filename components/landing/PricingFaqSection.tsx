'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Layers, Minus, Plus, Radio, ShieldCheck } from 'lucide-react';
import { joinWaitlist } from '@/app/pricing/actions';
import { SymClipLine, SymFadeUp, SymWashButton, SymWashLink } from '@/components/landing/symmetry-motion';
import { MOBBIN_EASE } from '@/lib/design/tokens';

const FAQS = [
  {
    q: 'Does TractionDiff ever modify my GitHub repository or auto-post replies?',
    a: 'No. Repository access is strictly read-only, and scans save redacted excerpts for report refreshes. Every social reply or cold DM is a draft you review and send yourself.',
  },
  {
    q: 'What if I only have a live website or only an idea right now?',
    a: 'You can attach a live URL, a GitHub repo, both, or start directly with the 10-question SaaS discovery wizard at /app/new?mode=questions.',
  },
  {
    q: 'What does the $29 one-time Validation Pass include?',
    a: 'It includes all 12 modular report blocks for your project—including Required vs. Waste, Hero Copy Diff with JSX export, Strategy, Growth/Retention, Ads & Cold DMs, Launch Posts, qualifying buyer threads, AI Playbook, and the Side-by-Side Competitor Matrix.',
  },
  {
    q: 'How does the Live Buyer Radar score and filter threads?',
    a: 'It searches public discussions on Reddit, Hacker News, and X, scores each post from 0 to 100 on buyer urgency and pain match, and shows only threads with direct source links.',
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
    <section id="pricing" className="scroll-mt-24 border-t border-border py-14 sm:py-20">
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
        <h2 className="type-h2 text-foreground">
          <SymClipLine>One scan, two ways to use it</SymClipLine>
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Free scan */}
          <SymFadeUp delay={0.08} className="flex">
            <div className="flex w-full flex-col justify-between rounded-[24px] border border-border bg-muted p-5 sm:p-7">
              <div>
                <div className="mb-5 flex size-11 items-center justify-center rounded-[14px] bg-card shadow-[inset_0_0_0_1px_var(--border)]">
                  <Layers className="size-5 text-foreground" aria-hidden="true" />
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="type-h3 text-foreground">Free scan</h3>
                  <span className="type-h2 tabular-nums text-foreground">$0</span>
                </div>
                <p className="type-body-sm mt-3 text-muted-foreground">
                  Run the full product scan and inspect foundational blocks before paying.
                </p>
                <ul className="mt-8 space-y-3 type-body-sm text-foreground">
                  <li>+ 10-Question Discovery Analysis</li>
                  <li>+ Block 01: Product &amp; Codebase X-Ray</li>
                  <li>+ Block 02: 100-Pt Audit &amp; Failure Autopsy</li>
                  <li>+ Block 10: Matched SaaS &amp; Creative Tools with Icons</li>
                  <li>+ 1 Complete Live Buyer Thread + 2 Previews</li>
                </ul>
              </div>

              <Link
                href="/app/new"
                className="button-ghost mt-8 h-[44px] w-full bg-card"
              >
                Start free scan
              </Link>
            </div>
          </SymFadeUp>

          {/* Validation Pass */}
          <SymFadeUp delay={0.16} className="flex">
            <div className="flex w-full flex-col justify-between rounded-[24px] border-2 border-foreground bg-white p-5 sm:p-7">
              <div>
                <div className="mb-5 flex size-11 items-center justify-center rounded-[14px] bg-foreground text-card">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="type-h3 text-foreground">Validation Pass</h3>
                  <div className="text-right">
                    <span className="type-h2 tabular-nums text-foreground">$29</span>
                    <span className="type-caption ml-1.5 text-muted-foreground">one-time</span>
                  </div>
                </div>
                <p className="type-body-sm mt-3 text-muted-foreground">
                  Complete 12-block report tied to your project. Zero recurring fee.
                </p>
                <ul className="mt-8 space-y-3 type-body-sm text-foreground">
                  <li>✓ All 12 Modular Intelligence Blocks</li>
                  <li>✓ Side-by-Side Competitor Matrix &amp; Blue-Ocean Wedge</li>
                  <li>✓ Required vs. Waste + Hero Copy Diff &amp; JSX Export</li>
                  <li>✓ Strategy, Growth/Retention, Ads, Cold DMs &amp; Launch Posts</li>
                  <li>✓ Live buyer threads and the AI playbook</li>
                </ul>
              </div>

              <div className="mt-8">
                <SymWashLink href="/app/new" washClassName="bg-white/15" className="button-primary h-[44px] w-full">
                  Start a scan
                </SymWashLink>
              </div>
            </div>
          </SymFadeUp>
        </div>

        {/* Live Radar Pro Waitlist Bar */}
        <SymFadeUp delay={0.2}>
          <div className="mt-5 grid items-center gap-4 rounded-[24px] bg-muted p-5 lg:grid-cols-[1fr_auto]">
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-card shadow-[inset_0_0_0_1px_var(--border)]">
                <Radio className="size-5 text-foreground" aria-hidden="true" />
              </span>
              <div>
                <p className="type-label-sm text-foreground">Live Radar Pro — $49/mo waitlist</p>
                <p className="type-caption text-muted-foreground">
                  Daily automated buyer-thread alerts across Reddit, X, HN &amp; Threads.
                </p>
              </div>
            </div>

            <form action={joinWaitlist} className="grid w-full gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <label htmlFor="landing-waitlist-email" className="sr-only">
                Email for Live Radar Pro waitlist
              </label>
              <input
                id="landing-waitlist-email"
                name="email"
                type="email"
                required
                placeholder="founder@yourapp.com"
                className="h-11 w-full min-w-0 rounded-full bg-card px-4 type-body-sm text-foreground placeholder:text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none"
              />
              <SymWashButton type="submit" washClassName="bg-white/15" className="button-primary h-[44px] px-4 type-caption font-semibold">
                Join waitlist
              </SymWashButton>
            </form>
          </div>
        </SymFadeUp>
      </div>

      {/* Minimalist Hairline FAQ */}
      <div className="mx-auto mt-16 max-w-[820px] px-5 sm:px-8">
        <h2 className="type-h2 mb-6 text-foreground">
          <SymClipLine>Questions</SymClipLine>
        </h2>
        <div className="border-t border-border">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={faq.q} className="border-b border-border">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-6 text-left cursor-pointer"
                >
                  <span className="type-h4 text-foreground">{faq.q}</span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">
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
                      <p className="type-body-md pb-6 text-muted-foreground">{faq.a}</p>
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
