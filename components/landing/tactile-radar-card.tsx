'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Check } from 'lucide-react';
import { toast } from 'sonner';
import { PipAgentFace, type PipColor } from '@/components/brand/pip-agent-face';
import { ShortcutPillButton } from '@/components/brand/shortcut-pill-button';
import { SYMMETRY_EASE_OVERSHOOT, SYMMETRY_EASE_POINTER, SYMMETRY_EASE_QUINT } from '@/lib/design/tokens';
import { cn } from '@/lib/utils';

const SAMPLE_LEADS = [
  {
    community: 'r/SaaS',
    score: 94,
    title: 'Best tool to monitor Postgres queries without Datadog pricing?',
    body: 'Bootstrapping an AI SaaS and just got hit with a $150 bill. Looking for something dead simple that audits our schema and alerts on slow queries.',
    reply: 'Start with pg_stat_statements to find your slowest queries, then run EXPLAIN ANALYZE on the top three. A missing index can matter more than a new monitoring tool. What is your current Postgres host?',
    dm: 'Saw your question about the Postgres monitoring bill.\nHave you checked the top queries in pg_stat_statements?\nHappy to compare notes on a smaller monitoring setup.',
  },
  {
    community: 'r/startups',
    score: 91,
    title: 'People sign up for our trial, then disappear. What should we check first?',
    body: 'We shipped last month and have 80 signups, but almost nobody reaches the first useful result. How do you find the onboarding step that loses them?',
    reply: 'Compare the first session of five returning users with five who left. Find the first action the returning group completes that the others miss. Then shorten the path to that action before adding more onboarding steps.',
    dm: 'Read your post about trial drop-off.\nHave you compared the first useful action for returning users versus people who leave?\nHappy to share a short checklist for that comparison.',
  },
  {
    community: 'r/webdev',
    score: 88,
    title: 'How do you tell which features buyers will pay for before building them?',
    body: 'Our backlog keeps growing. I want to hear from people who found a repeatable way to separate a nice idea from a problem someone pays to fix.',
    reply: 'Ask about the last time the problem happened, what they tried, and what it cost. A recent workaround and an existing budget are stronger signals than a feature vote. Test one small paid solution before building the full backlog.',
    dm: 'Saw your question about choosing features.\nRecent workarounds and existing spend can help rank the backlog.\nWould a short interview outline help your next customer call?',
  },
] as const;

const AGENT_PIPELINE_STEPS: ReadonlyArray<{
  agent: string;
  label: string;
  badge: string;
  color: PipColor;
}> = [
  { agent: 'Evaluator', label: 'Auditing 100 points & codebase X-ray', badge: 'Blocks 01–02', color: 'cobalt' },
  { agent: 'Competitor Scout', label: 'Mapping rival pricing & feature gaps', badge: 'Block 12', color: 'coral' },
  { agent: 'Tools Critic', label: 'Matching 31 catalog tools to gaps', badge: 'Block 10', color: 'emerald' },
  { agent: 'Strategy Architect', label: 'Ranking required vs. waste work', badge: 'Blocks 03, 05–07', color: 'teal' },
  { agent: 'Pain Scraper', label: 'Scoring high-intent buyer threads', badge: 'Block 09', color: 'marigold' },
  { agent: 'Copywriter', label: 'Drafting zero-buzzword hero & peer replies', badge: 'Blocks 04, 08', color: 'indigo' },
];

type ExitDirection = 'reply' | 'dm' | 'dismiss' | 'agents';
type DemoTarget = 'idle' | 'reply' | 'dismiss' | 'agents';

const EXIT_VARIANTS: Record<ExitDirection, { transform: string; opacity: number }> = {
  reply: { transform: 'translate3d(460px, -60px, 0) rotate(8deg)', opacity: 0 },
  dm: { transform: 'translate3d(0, 260px, 0) scale(0.96)', opacity: 0 },
  dismiss: { transform: 'translate3d(-460px, -40px, 0) rotate(-8deg)', opacity: 0 },
  agents: { transform: 'translate3d(420px, -190px, 0) rotate(6deg) scale(0.86)', opacity: 0 },
};

const POINTER_COORDS: Record<DemoTarget, { x: string; y: string; opacity: number }> = {
  idle: { x: '68%', y: '60%', opacity: 0 },
  reply: { x: '18%', y: '86%', opacity: 1 },
  dismiss: { x: '50%', y: '86%', opacity: 1 },
  agents: { x: '84%', y: '86%', opacity: 1 },
};

export function TactileRadarCard() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState<'reply' | 'dm' | null>(null);
  const [exitDir, setExitDir] = useState<ExitDirection>('dismiss');
  const [mode, setMode] = useState<'cards' | 'working' | 'done'>('cards');
  const [activeAgentStep, setActiveAgentStep] = useState(0);
  const [held, setHeld] = useState(false);
  const [pointerTarget, setPointerTarget] = useState<DemoTarget>('idle');
  const [pointerPressed, setPointerPressed] = useState(false);
  const [tintState, setTintState] = useState<'none' | 'reply' | 'dismiss' | 'agents'>('none');

  const lead = SAMPLE_LEADS[index];

  const pauseDemo = useCallback(() => {
    setHeld(true);
    setPointerTarget('idle');
    setPointerPressed(false);
    setTintState('none');
  }, []);

  const copy = useCallback(async (kind: 'reply' | 'dm', fromUser = true) => {
    if (fromUser) pauseDemo();
    try {
      await navigator.clipboard.writeText(kind === 'reply' ? lead.reply : lead.dm);
      setCopied(kind);
      toast.success(kind === 'reply' ? 'Peer reply copied. Review before sending.' : 'Three-line DM copied. Review before sending.');
    } catch {
      toast.error('Clipboard unavailable. Try again with browser clipboard access enabled.');
    }
  }, [lead, pauseDemo]);

  const dismiss = useCallback((dir: ExitDirection = 'dismiss', fromUser = true) => {
    if (fromUser) pauseDemo();
    setExitDir(dir);
    setIndex((current) => (current + 1) % SAMPLE_LEADS.length);
    setCopied(null);
  }, [pauseDemo]);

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
      if (key === 'a') {
        event.preventDefault();
        router.push('/app/new');
        return;
      }
      // R/D/X act on the radar card, which the pipeline stages replace.
      if (mode !== 'cards' || !['r', 'd', 'x'].includes(key)) return;
      event.preventDefault();
      if (key === 'r') void copy('reply', true);
      if (key === 'd') void copy('dm', true);
      if (key === 'x') dismiss('dismiss', true);
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [copy, dismiss, mode, router]);

  // Symmetry Deck auto-demo choreography (simulated pointer + card transitions + working pipeline)
  useEffect(() => {
    if (held || reduceMotion) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    const schedule = (fn: () => void, ms: number) => {
      timers.push(setTimeout(fn, ms));
    };

    if (mode === 'cards') {
      const actionOrder: Array<{ target: DemoTarget; dir: ExitDirection }> = [
        { target: 'reply', dir: 'reply' },
        { target: 'dismiss', dir: 'dismiss' },
        { target: 'agents', dir: 'agents' },
      ];
      const step = actionOrder[index % actionOrder.length];

      schedule(() => setPointerTarget(step.target), 1200);
      schedule(() => {
        setPointerPressed(true);
        setTintState(step.target === 'idle' ? 'none' : step.target);
      }, 2100);
      schedule(() => {
        setPointerPressed(false);
        setPointerTarget('idle');
        setTintState('none');
        if (step.dir === 'agents') {
          setExitDir('agents');
          setActiveAgentStep(0);
          setMode('working');
        } else {
          dismiss(step.dir, false);
        }
      }, 2600);
    } else if (mode === 'working') {
      // Resume from the paused step instead of replaying finished agents.
      const remaining = AGENT_PIPELINE_STEPS.slice(activeAgentStep);
      remaining.forEach((_, offset) => {
        schedule(() => setActiveAgentStep(activeAgentStep + offset), offset * 650);
      });
      schedule(() => {
        setActiveAgentStep(AGENT_PIPELINE_STEPS.length);
        setMode('done');
      }, remaining.length * 650 + 250);
    } else if (mode === 'done') {
      schedule(() => {
        setMode('cards');
        setIndex((current) => (current + 1) % SAMPLE_LEADS.length);
      }, 2400);
    }

    return () => timers.forEach(clearTimeout);
  }, [held, reduceMotion, mode, index, activeAgentStep, dismiss]);

  const pointerPos = POINTER_COORDS[pointerTarget];

  return (
    <div className="relative z-10 mx-auto w-full max-w-[660px]">
      {/* Stacked back cards (Symmetry Deck depth layers, crisp opaque surfaces) */}
      <div className="relative pb-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-1 top-4 rounded-[24px] border border-border bg-muted transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: 'translate3d(0, 14px, 0) scale(0.94)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 bottom-3 top-2 rounded-[24px] border border-border bg-card transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: 'translate3d(0, 7px, 0) scale(0.97)' }}
        />

        {/* Active interactive card stage */}
        <div className="relative">
          <AnimatePresence mode="wait" initial={false}>
            {mode === 'cards' ? (
              <motion.article
                key={`card-${index}`}
                aria-label="Interactive sample buyer radar"
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, transform: 'translate3d(0, 24px, 0) scale(0.96)' }}
                animate={{ opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }}
                exit={reduceMotion ? { opacity: 0 } : EXIT_VARIANTS[exitDir]}
                transition={{ duration: reduceMotion ? 0.01 : 0.5, ease: SYMMETRY_EASE_QUINT }}
                className={cn(
                  'relative overflow-hidden rounded-[24px] border border-border bg-card p-5 shadow-[0_18px_40px_-12px_rgba(28,27,24,0.18)] transition-colors duration-200 sm:p-7',
                  tintState === 'reply' && 'border-success/60 ring-2 ring-success/20',
                  tintState === 'dismiss' && 'border-danger/60 ring-2 ring-danger/20',
                  tintState === 'agents' && 'border-info/60 ring-2 ring-info/20',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-danger text-white">
                      <svg viewBox="0 0 24 24" fill="none" className="size-6">
                        <path d="m12 7 1-4 4 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <circle cx="18" cy="4" r="1.5" fill="currentColor" />
                        <ellipse cx="12" cy="14" rx="8" ry="6" fill="currentColor" />
                        <circle cx="4" cy="11" r="2" fill="currentColor" />
                        <circle cx="20" cy="11" r="2" fill="currentColor" />
                        <circle cx="9" cy="13" r="1" fill="var(--danger)" />
                        <circle cx="15" cy="13" r="1" fill="var(--danger)" />
                        <path d="M8.5 16q3.5 2.5 7 0" stroke="var(--danger)" strokeWidth="1.3" strokeLinecap="round" />
                      </svg>
                    </span>
                    <div className="text-[12px] text-muted-foreground">
                      <strong className="text-[13px] text-foreground">{lead.community}</strong>
                      <span className="hidden sm:inline"> · Live Buyer Radar</span>
                      <span> · Sample</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full border border-[#F3DFAF] bg-warning-tint px-2.5 py-1 font-mono text-[11px] font-medium text-warning-text tabular-nums">
                      {lead.score}/100 Intent
                    </span>
                    <PipAgentFace
                      mood={
                        copied
                          ? 'success'
                          : tintState === 'agents'
                            ? 'working'
                            : tintState === 'reply'
                              ? 'success'
                              : tintState === 'dismiss'
                                ? 'playful'
                                : 'idle'
                      }
                      color={
                        copied || tintState === 'reply'
                          ? 'emerald'
                          : tintState === 'agents'
                            ? 'cobalt'
                            : tintState === 'dismiss'
                              ? 'coral'
                              : 'marigold'
                      }
                      size={58}
                      interactive
                    />
                  </div>
                </div>

                <div aria-live="polite">
                  <h2 className="mt-4 text-[17px] font-bold leading-[1.4] tracking-[-0.02em]">{lead.title}</h2>
                  <p className="mt-2 text-[13px] leading-[1.65] text-muted-foreground sm:text-[14px]">{lead.body}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium">
                  <span className="rounded-full bg-success-tint px-2.5 py-1 text-success-text">Block 09 · Pain Radar</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-tint px-2.5 py-1 text-warning-text">
                    <CalendarDays className="size-3" aria-hidden="true" />
                    Today
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    <ShortcutPillButton
                      keyCap="R"
                      aria-keyshortcuts="r"
                      onClick={() => void copy('reply', true)}
                      className={cn(pointerTarget === 'reply' && pointerPressed && 'scale-[0.93] border-success')}
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      {copied === 'reply' ? 'Copied' : 'Copy Peer Reply'}
                    </ShortcutPillButton>
                    <ShortcutPillButton keyCap="D" aria-keyshortcuts="d" onClick={() => void copy('dm', true)}>
                      {copied === 'dm' ? 'Copied' : 'Copy DM'}
                    </ShortcutPillButton>
                    <ShortcutPillButton
                      keyCap="X"
                      aria-keyshortcuts="x"
                      onClick={() => dismiss('dismiss', true)}
                      className={cn(pointerTarget === 'dismiss' && pointerPressed && 'scale-[0.93] border-danger')}
                    >
                      Dismiss
                    </ShortcutPillButton>
                  </div>
                  <ShortcutPillButton
                    keyCap="A"
                    highlighted
                    aria-keyshortcuts="a"
                    onClick={() => router.push('/app/new')}
                    className={cn(pointerTarget === 'agents' && pointerPressed && 'scale-[0.93]')}
                  >
                    Run 6 Agents
                  </ShortcutPillButton>
                </div>

                {/* Simulated Symmetry demo pointer */}
                {!held && !reduceMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-20 transition-all duration-[720ms]"
                    style={{
                      left: pointerPos.x,
                      top: pointerPos.y,
                      opacity: pointerPos.opacity,
                      transitionTimingFunction: `cubic-bezier(${SYMMETRY_EASE_POINTER.join(',')})`,
                      transform: `translate(-50%, -50%) scale(${pointerPressed ? 0.84 : 1})`,
                    }}
                  >
                    <svg width="20" height="22" viewBox="0 0 20 22" fill="none" className="drop-shadow-md">
                      <path
                        d="M2.5 2L17.5 11.2L10.3 13.1L7.1 19.8L2.5 2Z"
                        fill="#1C1B18"
                        stroke="#FFFFFF"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </motion.article>
            ) : (
              <motion.article
                key="working-stage"
                aria-label="Sample 6-agent pipeline preview"
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.98)' }}
                animate={{ opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, -10px, 0) scale(0.98)' }}
                transition={{ duration: reduceMotion ? 0.01 : 0.4, ease: SYMMETRY_EASE_QUINT }}
                className="rounded-[24px] border border-border bg-card p-5 shadow-[0_18px_40px_-12px_rgba(28,27,24,0.18)] sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <PipAgentFace
                      mood={mode === 'done' ? 'success' : 'working'}
                      color={mode === 'done' ? 'emerald' : (AGENT_PIPELINE_STEPS[activeAgentStep]?.color ?? 'cobalt')}
                      size={64}
                      showMoodBadge
                      interactive
                    />
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-info agent-status-dot" aria-hidden="true" />
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-info-text">
                        {mode === 'done' ? 'Sample Scan Complete' : '6 Sequential Agents Running · Sample'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      pauseDemo();
                      setMode('cards');
                    }}
                    className="rounded-full border border-border px-3 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                  >
                    Back to radar
                  </button>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {AGENT_PIPELINE_STEPS.map((step, i) => {
                    const isDone = activeAgentStep > i || mode === 'done';
                    const isDoing = activeAgentStep === i && mode === 'working';
                    return (
                      <li
                        key={step.agent}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/45 px-3.5 py-2.5 text-[12px]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isDone ? (
                            <motion.span
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 0.35, ease: SYMMETRY_EASE_OVERSHOOT }}
                              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-white"
                            >
                              <Check className="size-3" aria-hidden="true" />
                            </motion.span>
                          ) : isDoing ? (
                            <span
                              aria-hidden="true"
                              className="size-5 shrink-0 rounded-full border-2 border-info border-t-transparent sym-dk-turn"
                            />
                          ) : (
                            <span aria-hidden="true" className="size-5 shrink-0 rounded-full border border-border bg-card" />
                          )}
                          <span className={cn('truncate font-medium', isDone ? 'text-foreground' : 'text-muted-foreground')}>
                            <strong className="font-semibold text-foreground">{step.agent}:</strong> {step.label}
                          </span>
                        </div>
                        {isDone && (
                          <motion.span
                            initial={{ opacity: 0, transform: 'translate3d(-6px, 0, 0) scale(0.92)' }}
                            animate={{ opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }}
                            transition={{ duration: 0.45, ease: SYMMETRY_EASE_QUINT }}
                            className="shrink-0 rounded-full bg-info-tint px-2 py-0.5 font-mono text-[10px] text-info-text"
                          >
                            {step.badge}
                          </motion.span>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {mode === 'done' && (
                  <motion.div
                    initial={{ opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.98)' }}
                    animate={{ opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }}
                    transition={{ duration: 0.5, delay: 0.1, ease: SYMMETRY_EASE_QUINT }}
                    className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B8DDD7] bg-success-tint px-4 py-3 text-[12px] text-success-text"
                  >
                    <span className="font-semibold">12 intelligence blocks &amp; buyer replies prepared (sample preview).</span>
                    <button
                      type="button"
                      onClick={() => router.push('/app/new')}
                      className="rounded-full bg-primary px-3.5 py-1.5 text-[11px] font-semibold text-primary-foreground cursor-pointer"
                    >
                      Run your scan →
                    </button>
                  </motion.div>
                )}
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Symmetry Deck progress + Pause/Resume morphing control */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-[10px] text-foreground/80">
          Interactive preview · Sample data, not live results · {mode === 'cards' ? 'Shortcuts R / D / X / A' : 'Shortcut A'}
        </p>

        <button
          type="button"
          onClick={() => setHeld((prev) => !prev)}
          aria-pressed={held}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-[11px] font-medium text-foreground transition hover:bg-muted cursor-pointer motion-reduce:hidden"
        >
          <span className="relative flex size-3 items-center justify-center" aria-hidden="true">
            <span
              className="block size-2.5 bg-foreground transition-[clip-path] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                clipPath: held
                  ? 'polygon(15% 5%, 95% 50%, 95% 50%, 15% 95%)'
                  : 'polygon(10% 10%, 38% 10%, 38% 90%, 10% 90%, 62% 90%, 62% 10%, 90% 10%, 90% 90%)',
              }}
            />
          </span>
          <span className="h-1 w-14 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            {!held && (
              <span
                key={`${mode}-${index}`}
                className="block h-full w-full bg-info sym-dwell-fill"
                style={{ '--sym-dwell': mode === 'working' ? '3.5s' : '2.6s' } as CSSProperties}
              />
            )}
          </span>
          <span
            className={cn(
              'overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
              held ? 'max-w-[60px] opacity-100' : 'max-w-[38px] opacity-80',
            )}
          >
            {held ? 'Resume' : 'Pause'}
          </span>
        </button>
      </div>
    </div>
  );
}
