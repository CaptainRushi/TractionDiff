'use client';

import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PipAgentFace, type PipColor, type PipMood } from '@/components/brand/pip-agent-face';
import { SymClipLine, SymFadeUp } from '@/components/landing/symmetry-motion';
import { BLOCKS } from '@/lib/blocks/catalog';
import { TOOLS_CATALOG } from '@/lib/design/tools-catalog';
import { SYMMETRY_EASE_EXPO, SYMMETRY_EASE_QUINT } from '@/lib/design/tokens';
import { cn } from '@/lib/utils';

const AGENTS = [
  {
    name: 'Evaluator',
    tone: 'bg-info text-white',
    tint: 'bg-info-tint text-info-text',
    sceneBg: 'bg-info-tint/70',
    dot: 'bg-info',
    description: 'First, understand what you shipped.',
    detail: 'Reads your repo and website, maps the actual product, and checks 100 weighted audit points.',
    bullets: ['Maps stack from up to 15 code files', 'Audits 8 weighted trust & clarity pillars', 'Exports Blocks 01–02 free'],
    output: 'Blocks 01–02 · Product X-ray & audit',
    mood: 'working' as PipMood,
    pipColor: 'cobalt' as PipColor,
  },
  {
    name: 'Competitor Scout',
    tone: 'bg-danger text-white',
    tint: 'bg-danger-tint text-danger-text',
    sceneBg: 'bg-danger-tint/70',
    dot: 'bg-danger',
    description: 'See where rivals leave room.',
    detail: 'Compares competing products, pricing, and features against evidence from your own sources.',
    bullets: ['Inspects rival positioning & pricing', 'Flags gaps where your product wins', 'Outputs Block 12 side-by-side matrix'],
    output: 'Block 12 · Competitor comparison',
    mood: 'working' as PipMood,
    pipColor: 'coral' as PipColor,
  },
  {
    name: 'Strategy Architect',
    tone: 'bg-success text-white',
    tint: 'bg-success-tint text-success-text',
    sceneBg: 'bg-success-tint/70',
    dot: 'bg-success',
    description: 'Decide what deserves your next week.',
    detail: 'Ranks required features, cuts low-value work, and proposes channels with clear spending limits.',
    bullets: ['Separates required features from waste', 'Sets hard stop-loss ad & channel caps', 'Builds activation & retention plan'],
    output: 'Blocks 03, 05–07 · Features & growth',
    mood: 'idle' as PipMood,
    pipColor: 'teal' as PipColor,
  },
  {
    name: 'Pain Scraper',
    tone: 'bg-warning text-foreground',
    tint: 'bg-warning-tint text-warning-text',
    sceneBg: 'bg-warning-tint/70',
    dot: 'bg-warning',
    description: 'Find people already asking.',
    detail: 'Searches public buyer discussions and saves qualifying threads with source links you can inspect.',
    bullets: ['Scores buyer urgency on a 0–100 rubric', 'Preserves direct source links for verification', 'Never auto-posts or spams accounts'],
    output: 'Block 09 · Live pain radar',
    mood: 'playful' as PipMood,
    pipColor: 'marigold' as PipColor,
  },
  {
    name: 'Copywriter',
    tone: 'bg-info text-white',
    tint: 'bg-info-tint text-info-text',
    sceneBg: 'bg-info-tint/70',
    dot: 'bg-info',
    description: 'Put the buyer outcome into words.',
    detail: 'Uses product evidence and buyer language to rewrite your hero and draft platform-specific launch posts.',
    bullets: ['Strips vague buzzwords from headlines', 'Exports clean React/JSX hero diff', 'Drafts X, Reddit, HN, and PH posts'],
    output: 'Blocks 04, 08 · Copy diff & launch posts',
    mood: 'working' as PipMood,
    pipColor: 'indigo' as PipColor,
  },
  {
    name: 'Tools Critic',
    tone: 'bg-success text-white',
    tint: 'bg-success-tint text-success-text',
    sceneBg: 'bg-success-tint/70',
    dot: 'bg-success',
    description: 'Use the tools your product needs.',
    detail: 'Matches catalog entries to gaps in your stack and builds a practical AI playbook around your product.',
    bullets: ['Matches free-tier tools to audit gaps', 'Includes Sentry, PostHog, Cloudflare & legal', 'Writes human-reviewed AI playbook prompts'],
    output: 'Blocks 10–11 · Tools & AI playbook',
    mood: 'success' as PipMood,
    pipColor: 'emerald' as PipColor,
  },
] as const;

const PIP_MOODS: readonly { id: PipMood; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'working', label: 'Working' },
  { id: 'playful', label: 'Playful' },
  { id: 'success', label: 'Success' },
];

const DWELL_MS = 4600;

function BlockPreview({ index }: { index: number }) {
  if (index === 1) {
    return (
      <div className="space-y-3">
        <p className="font-mono text-3xl font-semibold tabular-nums">
          62<span className="text-sm text-ink-muted">/100</span>
        </p>
        {[78, 45, 62].map((value, i) => (
          <div key={i} className="h-1.5 rounded-full bg-muted">
            <div
              className={cn('h-full rounded-full', i === 0 ? 'bg-success' : i === 1 ? 'bg-danger' : 'bg-warning')}
              style={{ width: `${value}%` }}
            />
          </div>
        ))}
      </div>
    );
  }
  if (index === 3) {
    return (
      <div className="space-y-2 text-[11px]">
        <p className="rounded-lg bg-danger-tint p-3 text-danger-text line-through">Analytics for everyone.</p>
        <p className="rounded-lg bg-success-tint p-3 text-success-text">Find the query slowing your app.</p>
      </div>
    );
  }
  if (index === 8) {
    return (
      <div className="space-y-3">
        <span className="rounded-full bg-warning-tint px-2 py-1 font-mono text-[10px] text-warning-text">94/100 Intent</span>
        <p className="text-xs font-semibold leading-relaxed">“Anyone found a simpler way to monitor Postgres?”</p>
        <span className="text-[10px] text-success-text">r/SaaS · Sample buyer thread</span>
      </div>
    );
  }
  if (index === 11) {
    return (
      <div className="space-y-2 text-[11px]">
        {['Setup time', 'Pricing', 'Query alerts'].map((item, i) => (
          <div key={item} className="flex items-center justify-between border-b border-border pb-2">
            <span>{item}</span>
            <span className={cn('rounded-full px-2 py-0.5', i === 1 ? 'bg-danger-tint text-danger-text' : 'bg-success-tint text-success-text')}>
              {i === 1 ? 'Gap' : 'You win'}
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (index === 9) {
    return (
      <div className="space-y-3">
        <p className="font-mono text-2xl tabular-nums">
          {TOOLS_CATALOG.length}
          <span className="ml-1 text-xs text-muted-foreground">tools to explore</span>
        </p>
        <div className="flex gap-2">
          {['Sentry', 'PostHog', 'Resend'].map((name) => (
            <span key={name} className="rounded-lg bg-muted px-2 py-3 text-[9px] font-semibold">
              {name}
            </span>
          ))}
        </div>
      </div>
    );
  }
  const snippets = [
    ['Next.js · Postgres', 'Source-cited features', 'Three buyer profiles'],
    [],
    ['+ Required to win', '− Waste to build now', '14h of work avoided'],
    [],
    ['Positioning that fits', 'One channel to test', 'A weekly action plan'],
    ['First 10 users', 'Activation bottlenecks', 'Day 1 / 7 / 30 retention'],
    ['One clear opening line', 'Three-line DM drafts', 'Spend caps before ads'],
    ['X · Threads · Reddit', 'Show HN · Product Hunt', 'Drafts, ready for review'],
    [],
    [],
    ['Product-specific prompts', 'Code review guardrails', 'Human review checkpoints'],
  ];
  return (
    <div className="space-y-3">
      {snippets[index]?.map((line, i) => (
        <div key={line} className="flex items-center gap-2 text-[11px]">
          <Check className={cn('size-3 shrink-0', i === 0 ? 'text-success' : 'text-ink-muted')} aria-hidden="true" />
          <span className={i ? 'text-muted-foreground' : 'font-semibold'}>{line}</span>
        </div>
      ))}
    </div>
  );
}

export function TactilePlatformShowcase() {
  const [agentIndex, setAgentIndex] = useState(0);
  const [turned, setTurned] = useState(false);
  const [manualMood, setManualMood] = useState<PipMood | null>(null);
  const [filter, setFilter] = useState('All 12 blocks');
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (turned || reduceMotion) return;
    const timer = setTimeout(() => {
      setManualMood(null);
      setAgentIndex((current) => (current + 1) % AGENTS.length);
    }, DWELL_MS);
    return () => clearTimeout(timer);
  }, [agentIndex, turned, reduceMotion]);

  const agent = AGENTS[agentIndex];
  const activeMood = manualMood ?? agent.mood;
  const filters = ['All 12 blocks', 'Product', 'Copy & growth', 'Buyers & tools'];
  const visible = BLOCKS.map((block, index) => ({ ...block, index })).filter(
    ({ index }) =>
      filter === 'All 12 blocks' ||
      (filter === 'Product'
        ? [0, 1, 2, 11].includes(index)
        : filter === 'Copy & growth'
          ? [3, 4, 5, 6, 7].includes(index)
          : [8, 9, 10].includes(index)),
  );

  return (
    <>
      {/* Band 6 — Auto-advancing Specialist Accordion + Floating Scene (Symmetry Roles_root) */}
      <section id="agents" className="mx-auto max-w-[1080px] scroll-mt-24 px-4 pb-20 sm:pb-28">
        <div className="max-w-[560px]">
          <h2 className="text-[32px] font-bold leading-[1.12] tracking-[-0.035em] sm:text-[42px]">
            <SymClipLine>Six specialists.</SymClipLine>
            <SymClipLine delay={0.09}>One clear next move.</SymClipLine>
          </h2>
          <SymFadeUp delay={0.18}>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              Each agent builds on the evidence before it. Your report fills in as the work gets done.
            </p>
          </SymFadeUp>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          {/* Auto-advancing CSS-grid accordion */}
          <div aria-label="Choose a scan agent" className="divide-y divide-border border-y border-border">
            {AGENTS.map((item, index) => {
              const isOpen = agentIndex === index;
              return (
                <div
                  key={item.name}
                  className={cn(
                    'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isOpen ? 'my-2 rounded-[22px] border border-border bg-card px-5 py-4 shadow-xs' : 'px-2 py-3.5',
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setTurned(true);
                      setManualMood(null);
                      setAgentIndex(index);
                    }}
                    className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={cn('rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold', isOpen ? item.tone : 'bg-muted text-muted-foreground')}>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate text-[16px] font-semibold tracking-[-0.02em] text-foreground">
                        {item.name}
                      </span>
                    </div>

                    {/* Symmetry rotating plus/minus sign */}
                    <span className="relative flex size-6 shrink-0 items-center justify-center text-foreground" aria-hidden="true">
                      <span className="block h-[1.5px] w-3 rounded-full bg-current" />
                      <span
                        className={cn(
                          'absolute block h-3 w-[1.5px] rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          isOpen ? 'rotate-90 scale-y-0' : 'rotate-0 scale-y-100',
                        )}
                      />
                    </span>
                  </button>

                  {/* 1px dwell progress bar under active item */}
                  {isOpen && !turned && !reduceMotion && (
                    <div className="mt-3 h-[1.5px] w-full overflow-hidden rounded-full bg-border" aria-hidden="true">
                      <div
                        key={`dwell-${index}`}
                        className="h-full w-full bg-foreground sym-dwell-fill"
                        style={{ '--sym-dwell': `${DWELL_MS}ms` } as CSSProperties}
                      />
                    </div>
                  )}

                  {/* CSS Grid 0fr -> 1fr smooth expand */}
                  <div
                    className="grid transition-[grid-template-rows] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      {isOpen && (
                        <div className="pt-3.5">
                          <p className="text-[14px] font-medium text-foreground">{item.description}</p>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{item.detail}</p>
                          <ul className="mt-3.5 space-y-2">
                            {item.bullets.map((bullet, bIdx) => (
                              <li
                                key={bullet}
                                className="sym-rl-item flex items-center gap-2.5 text-[12px] text-foreground"
                                style={{ '--sym-item-delay': `${0.12 + bIdx * 0.07}s` } as CSSProperties}
                              >
                                <span
                                  className={cn('sym-rl-dot size-2 shrink-0 rounded-full', item.dot)}
                                  style={{ '--sym-dot-delay': `${0.18 + bIdx * 0.07}s` } as CSSProperties}
                                  aria-hidden="true"
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right-side Tinted Tactile Scene (Symmetry Roles_visual + Scenes_scene) */}
          <div
            className={cn(
              'relative min-h-[340px] overflow-hidden rounded-[28px] border border-border p-6 transition-colors duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-8',
              agent.sceneBg,
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={agentIndex}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.98)' }}
                animate={{ opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0, -10px, 0) scale(0.98)' }}
                transition={{ duration: reduceMotion ? 0.01 : 0.4, ease: SYMMETRY_EASE_QUINT }}
                className="relative z-10 flex h-full flex-col justify-between gap-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <span className={cn('inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] font-medium', agent.tint)}>
                      <span className={cn('size-1.5 rounded-full agent-status-dot', agent.dot)} aria-hidden="true" />
                      {agent.output}
                    </span>
                    <div aria-label="Preview Pip agent reactions" className="flex flex-wrap gap-1">
                      {PIP_MOODS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setManualMood(m.id)}
                          className={cn(
                            'rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer',
                            activeMood === m.id
                              ? 'border-foreground bg-foreground text-card'
                              : 'border-border bg-card/80 text-muted-foreground hover:text-foreground',
                          )}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <PipAgentFace
                    mood={activeMood}
                    color={agent.pipColor}
                    size={116}
                    showMoodBadge
                    interactive
                    onMoodChange={setManualMood}
                  />
                </div>

                {/* Floating stacked scene preview cards */}
                <div className="space-y-3">
                  <div
                    className="sym-scene-float rounded-2xl border border-border bg-card p-4 shadow-xs"
                    style={{ '--sym-period': '6.6s', '--sym-phase': '0s' } as CSSProperties}
                  >
                    <p className="font-mono text-[10px] text-ink-muted">ACTIVE AGENT · {agent.name.toUpperCase()}</p>
                    <p className="mt-1.5 text-[15px] font-bold tracking-[-0.02em] text-foreground">{agent.description}</p>
                  </div>

                  <div
                    className="sym-scene-float ml-4 rounded-2xl border border-border bg-card/95 p-3.5 shadow-xs"
                    style={{ '--sym-period': '6.6s', '--sym-phase': '-2.2s' } as CSSProperties}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-foreground">{agent.bullets[0]}</span>
                      <span className="font-mono text-[10px] text-success-text">Verified</span>
                    </div>
                  </div>

                  <div
                    className="sym-scene-float mr-4 rounded-2xl border border-border bg-card/90 p-3.5 shadow-xs"
                    style={{ '--sym-period': '6.6s', '--sym-phase': '-4.4s' } as CSSProperties}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-muted-foreground">{agent.bullets[2]}</span>
                      <span className="font-mono text-[10px] text-ink-muted">Ready</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 12 Modular Blocks Grid */}
      <section id="blocks" className="scroll-mt-24 border-y border-border bg-card/40 px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-[1120px]">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <h2 className="text-[32px] font-bold tracking-[-0.035em] sm:text-[42px]">
                <SymClipLine>From shipped to sought-after.</SymClipLine>
              </h2>
              <SymFadeUp delay={0.14}>
                <p className="mt-3 max-w-[580px] text-[15px] leading-relaxed text-muted-foreground">
                  Twelve report blocks. Product evidence, better copy, and a practical path to your next buyer.
                </p>
              </SymFadeUp>
            </div>
            <Link href="/design-check/report" className="sym-link-rule inline-flex min-h-10 items-center gap-1 text-[13px] font-semibold">
              Explore sample report <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div aria-label="Filter report blocks" className="mt-7 flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
                className={cn(
                  'min-h-10 rounded-full px-4 text-[12px] font-medium transition active:scale-[0.97] cursor-pointer',
                  filter === item ? 'bg-primary text-primary-foreground' : 'border border-border bg-card hover:bg-muted',
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="mt-4 text-[11px] text-muted-foreground" aria-live="polite">
            {visible.length} blocks · Illustrative sample data, not live results
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((block, i) => (
              <motion.div
                key={block.key}
                initial={reduceMotion ? false : { opacity: 0, transform: 'translate3d(0, 20px, 0)' }}
                whileInView={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.6, delay: Math.min(i * 0.04, 0.3), ease: SYMMETRY_EASE_EXPO }}
              >
                <Link
                  href={`/design-check/report#${block.key}`}
                  className="sym-card-hover group block min-w-0 rounded-[24px] border border-border bg-muted p-2.5"
                >
                  <div className="sym-card-lead flex min-h-[165px] flex-col justify-center rounded-[17px] border border-border bg-card p-4">
                    <BlockPreview index={block.index} />
                  </div>
                  <div className="sym-card-face flex items-start justify-between gap-2 px-2 pb-2 pt-4">
                    <div>
                      <p className="font-mono text-[10px] text-ink-muted">BLOCK {String(block.index + 1).padStart(2, '0')}</p>
                      <h3 className="mt-1 text-[12px] font-semibold">{block.short}</h3>
                    </div>
                    <ArrowUpRight aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-ink-muted group-hover:text-foreground" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
