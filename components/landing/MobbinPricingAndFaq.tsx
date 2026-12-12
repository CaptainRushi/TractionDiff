'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Minus, Plus } from 'lucide-react';
import { MOBBIN_EASE } from '@/lib/design/tokens';

const FREE_FEATURES = [
  'Full GitHub + URL X-Ray (Block 01)',
  '100-Point Audit & Failure Autopsy (Block 02)',
  'Matched Tools Stack with Icons (Block 10)',
  '1 Live Buyer Thread + 2 Teaser Previews',
] as const;

const PASS_FEATURES = [
  'All 11 Intelligence Blocks included',
  'Required vs. Waste Feature Triage',
  'Zero-Buzzword Copy Diff + JSX Export',
  'Full Ads & Cold DM Playbooks',
  'Tailored X / Threads / Reddit / HN / PH Launch Posts',
  '25 Live Buyer Threads with Peer Replies',
] as const;

const FAQ_ITEMS = [
  {
    q: 'Does TractionDiff modify my GitHub repository or store my source code?',
    a: 'No. Repo reads are strictly read-only. Source code is parsed during the scan and discarded; only short evidence summaries and file references remain, and deleting a project removes everything.',
  },
  {
    q: 'Does it automatically post replies or DMs to my Reddit or X account?',
    a: 'Never. TractionDiff never connects to your social accounts or posts automatically. Every reply and cold DM is a draft you review, edit, and send yourself.',
  },
  {
    q: 'How is this different from pasting my README into ChatGPT?',
    a: 'Generic chat rewrites copy from your README alone. TractionDiff inspects up to 15 code files, scrapes your live pages, audits security and legal trust gaps, matches 2,000+ tools, and pulls real buyer complaints from the past 30 days.',
  },
  {
    q: 'What if my SaaS has not launched yet and only has a GitHub repo?',
    a: 'Repo-only scans run normally. We inspect your routes, package dependencies, and README to map your first 3 Micro-ICPs, generate your launch hero copy, and surface buyers actively asking for what you built.',
  },
  {
    q: 'How does the 10 Live Buyers refund guarantee work?',
    a: 'If our Buyer Radar surfaces fewer than 10 verifiable pain threads from the last 30 days for your product category, email us within 14 days for a full 100% refund.',
  },
] as const;

export function MobbinPricingAndFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div id="pricing" className="scroll-mt-24">
      {/* Pricing Section */}
      <section className="max-w-[920px] mx-auto px-4 py-20">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.03em] leading-[1.1] text-[#09090B]">
            Simple, one-time pricing. No subscription trap.
          </h2>
          <p className="mt-3.5 text-[15px] sm:text-[16px] leading-[1.55] text-[#52525B]">
            Validate your positioning and land your first 10 users before paying monthly for anything.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
          {/* Card 1: Free Teaser */}
          <div className="rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div>
                <span className="inline-block rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-[11px] font-mono text-[#52525B]">
                  Free Teaser
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-[40px] font-mono font-semibold tracking-tight text-[#09090B] tabular-nums">
                    $0
                  </span>
                  <span className="text-[13px] text-[#71717A]">no card required</span>
                </div>
                <p className="mt-2 text-[14px] text-[#52525B]">
                  Run a full read-only scan and see your 100-point GTM score before paying a dollar.
                </p>
              </div>

              <ul className="space-y-3 text-[13.5px] text-[#09090B]">
                {FREE_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/app/new"
              className="rounded-full border border-[#D4D4D8] bg-white text-[#09090B] text-[14px] font-medium w-full py-3 text-center hover:bg-[#F4F4F5] active:scale-[0.98] transition-[background-color,transform] duration-150"
            >
              Scan my SaaS free
            </Link>
          </div>

          {/* Card 2: Validation Pass */}
          <div className="rounded-2xl bg-white border-2 border-[#09090B] p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div>
                <span className="inline-block rounded-full bg-[#09090B] text-white text-[11px] font-mono px-3 py-1">
                  One-Time Payment · Lifetime Report Access
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-[40px] font-mono font-semibold tracking-tight text-[#09090B] tabular-nums">
                    $29
                  </span>
                  <span className="text-[13px] text-[#71717A]">one-time</span>
                </div>
                <p className="mt-2 text-[14px] text-[#52525B]">
                  Everything needed to fix your hero copy, drop wasted features, and message 25 real buyers.
                </p>
              </div>

              <ul className="space-y-3 text-[13.5px] text-[#09090B]">
                {PASS_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3.5 text-[12.5px] leading-relaxed text-[#047857]">
                <strong className="font-semibold">10 Live Buyers or Full Refund</strong> — if our radar finds fewer than 10 verifiable pain threads from the last 30 days, get 100% back.
              </div>
            </div>

            <Link
              href="/pricing"
              className="rounded-full bg-[#09090B] text-white text-[14px] font-medium w-full py-3 text-center hover:bg-[#27272A] active:scale-[0.98] transition-[background-color,transform] duration-150"
            >
              Get Validation Pass — $29
            </Link>
          </div>
        </div>
      </section>

      {/* Minimalist Hairline FAQ Accordion */}
      <section className="max-w-[720px] mx-auto px-4 pb-24">
        <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#09090B] mb-6">
          Frequently asked questions
        </h2>

        <div className="border-t border-[#E4E4E7]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="border-b border-[#E4E4E7]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left text-[15px] font-medium text-[#09090B] hover:text-[#52525B] transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <span className="h-6 w-6 rounded-full border border-[#E4E4E7] flex items-center justify-center shrink-0 text-[#52525B]">
                    {isOpen ? (
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: MOBBIN_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-[14px] leading-relaxed text-[#52525B]">
                        {item.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
