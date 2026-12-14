'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Check } from 'lucide-react';
import { toast } from 'sonner';
import { ShortcutPillButton } from '@/components/brand/shortcut-pill-button';

const SAMPLE_LEADS = [
  {
    community: 'r/SaaS', score: 94,
    title: 'Best tool to monitor Postgres queries without Datadog pricing?',
    body: 'Bootstrapping an AI SaaS and just got hit with a $150 bill. Looking for something dead simple that audits our schema and alerts on slow queries.',
    reply: 'Start with pg_stat_statements to find your slowest queries, then run EXPLAIN ANALYZE on the top three. A missing index can matter more than a new monitoring tool. What is your current Postgres host?',
    dm: 'Saw your question about the Postgres monitoring bill.\nHave you checked the top queries in pg_stat_statements?\nHappy to compare notes on a smaller monitoring setup.',
  },
  {
    community: 'r/startups', score: 91,
    title: 'People sign up for our trial, then disappear. What should we check first?',
    body: 'We shipped last month and have 80 signups, but almost nobody reaches the first useful result. How do you find the onboarding step that loses them?',
    reply: 'Compare the first session of five returning users with five who left. Find the first action the returning group completes that the others miss. Then shorten the path to that action before adding more onboarding steps.',
    dm: 'Read your post about trial drop-off.\nHave you compared the first useful action for returning users versus people who leave?\nHappy to share a short checklist for that comparison.',
  },
  {
    community: 'r/webdev', score: 88,
    title: 'How do you tell which features buyers will pay for before building them?',
    body: 'Our backlog keeps growing. I want to hear from people who found a repeatable way to separate a nice idea from a problem someone pays to fix.',
    reply: 'Ask about the last time the problem happened, what they tried, and what it cost. A recent workaround and an existing budget are stronger signals than a feature vote. Test one small paid solution before building the full backlog.',
    dm: 'Saw your question about choosing features.\nRecent workarounds and existing spend can help rank the backlog.\nWould a short interview outline help your next customer call?',
  },
] as const;

export function TactileRadarCard() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState<'reply' | 'dm' | null>(null);
  const lead = SAMPLE_LEADS[index];

  const copy = useCallback(async (kind: 'reply' | 'dm') => {
    try {
      await navigator.clipboard.writeText(kind === 'reply' ? lead.reply : lead.dm);
      setCopied(kind);
      toast.success(kind === 'reply' ? 'Peer reply copied. Review before sending.' : 'Three-line DM copied. Review before sending.');
    } catch {
      toast.error('Clipboard unavailable. Try again with browser clipboard access enabled.');
    }
  }, [lead]);

  const dismiss = useCallback(() => {
    setIndex((current) => (current + 1) % SAMPLE_LEADS.length);
    setCopied(null);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2400);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      const target = event.target;
      if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      const key = event.key.toLowerCase();
      if (!['r', 'd', 'x', 'a'].includes(key)) return;
      event.preventDefault();
      if (key === 'r') void copy('reply');
      if (key === 'd') void copy('dm');
      if (key === 'x') dismiss();
      if (key === 'a') router.push('/app/new');
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [copy, dismiss, router]);

  return (
    <div className="relative z-10 mx-auto w-full max-w-[660px]">
      <article aria-label="Interactive sample buyer radar" className="rounded-[24px] border border-border bg-card p-5 shadow-[0_18px_40px_-12px_rgba(28,27,24,0.18)] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-danger text-white">
              <svg viewBox="0 0 24 24" fill="none" className="size-6"><path d="m12 7 1-4 4 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="18" cy="4" r="1.5" fill="currentColor" /><ellipse cx="12" cy="14" rx="8" ry="6" fill="currentColor" /><circle cx="4" cy="11" r="2" fill="currentColor" /><circle cx="20" cy="11" r="2" fill="currentColor" /><circle cx="9" cy="13" r="1" fill="var(--danger)" /><circle cx="15" cy="13" r="1" fill="var(--danger)" /><path d="M8.5 16q3.5 2.5 7 0" stroke="var(--danger)" strokeWidth="1.3" strokeLinecap="round" /></svg>
            </span>
            <div className="text-[12px] text-muted-foreground"><strong className="text-[13px] text-foreground">{lead.community}</strong><span className="hidden sm:inline"> · Live Buyer Radar</span><span> · Sample</span></div>
          </div>
          <span className="rounded-full border border-[#F3DFAF] bg-warning-tint px-2.5 py-1 font-mono text-[11px] font-medium text-warning-text">{lead.score}/100 Intent</span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={index} initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }} transition={{ duration: reduceMotion ? 0 : 0.16 }} aria-live="polite">
            <h2 className="mt-4 text-[17px] font-bold leading-[1.4] tracking-[-0.02em]">{lead.title}</h2>
            <p className="mt-2 text-[13px] leading-[1.65] text-muted-foreground sm:text-[14px]">{lead.body}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium">
          <span className="rounded-full bg-success-tint px-2.5 py-1 text-success-text">Block 09 · Pain Radar</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-tint px-2.5 py-1 text-warning-text"><CalendarDays className="size-3" aria-hidden="true" />Today</span>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <div className="flex flex-wrap gap-1.5">
            <ShortcutPillButton keyCap="R" aria-keyshortcuts="r" onClick={() => void copy('reply')}><Check className="size-3.5" aria-hidden="true" />{copied === 'reply' ? 'Copied' : 'Copy Peer Reply'}</ShortcutPillButton>
            <ShortcutPillButton keyCap="D" aria-keyshortcuts="d" onClick={() => void copy('dm')}>{copied === 'dm' ? 'Copied' : 'Copy DM'}</ShortcutPillButton>
            <ShortcutPillButton keyCap="X" aria-keyshortcuts="x" onClick={dismiss}>Dismiss</ShortcutPillButton>
          </div>
          <ShortcutPillButton keyCap="A" highlighted aria-keyshortcuts="a" onClick={() => router.push('/app/new')}>Run 6 Agents</ShortcutPillButton>
        </div>
      </article>
      <p className="mt-3 text-center text-[10px] text-foreground/80">Interactive preview · Sample data, not live results · Shortcuts R / D / X / A</p>
    </div>
  );
}
