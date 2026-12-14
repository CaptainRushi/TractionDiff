'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Check, GitCompareArrows, Layers, Radio, ScanLine } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BLOCKS } from '@/lib/blocks/catalog';
import { TOOLS_CATALOG } from '@/lib/design/tools-catalog';
import { cn } from '@/lib/utils';

const AGENTS = [
  { name: 'Evaluator', tone: 'bg-info text-white', tint: 'bg-info-tint text-info-text', description: 'First, understand what you shipped.', detail: 'Reads your repo and website, maps the actual product, and checks 100 weighted audit points.', output: 'Blocks 01–02 · Product X-ray & audit', icon: ScanLine },
  { name: 'Competitor Scout', tone: 'bg-danger text-white', tint: 'bg-danger-tint text-danger-text', description: 'See where rivals leave room.', detail: 'Compares competing products, pricing, and features against evidence from your own sources.', output: 'Block 12 · Competitor comparison', icon: GitCompareArrows },
  { name: 'Strategy Architect', tone: 'bg-success text-white', tint: 'bg-success-tint text-success-text', description: 'Decide what deserves your next week.', detail: 'Ranks required features, cuts low-value work, and proposes channels with clear spending limits.', output: 'Blocks 03, 05–07 · Features & growth', icon: Layers },
  { name: 'Pain Scraper', tone: 'bg-warning text-foreground', tint: 'bg-warning-tint text-warning-text', description: 'Find people already asking.', detail: 'Searches public buyer discussions and saves qualifying threads with source links you can inspect.', output: 'Block 09 · Live pain radar', icon: Radio },
  { name: 'Copywriter', tone: 'bg-info text-white', tint: 'bg-info-tint text-info-text', description: 'Put the buyer outcome into words.', detail: 'Uses product evidence and buyer language to rewrite your hero and draft platform-specific launch posts.', output: 'Blocks 04, 08 · Copy diff & launch posts', icon: ScanLine },
  { name: 'Tools Critic', tone: 'bg-success text-white', tint: 'bg-success-tint text-success-text', description: 'Use the tools your product needs.', detail: 'Matches catalog entries to gaps in your stack and builds a practical AI playbook around your product.', output: 'Blocks 10–11 · Tools & AI playbook', icon: Layers },
] as const;

function BlockPreview({ index }: { index: number }) {
  if (index === 1) return <div className="space-y-3"><p className="font-mono text-3xl font-semibold">62<span className="text-sm text-ink-muted">/100</span></p>{[78, 45, 62].map((value, i) => <div key={i} className="h-1.5 rounded-full bg-muted"><div className={cn('h-full rounded-full', i === 0 ? 'bg-success' : i === 1 ? 'bg-danger' : 'bg-warning')} style={{ width: `${value}%` }} /></div>)}</div>;
  if (index === 3) return <div className="space-y-2 text-[11px]"><p className="rounded-lg bg-danger-tint p-3 text-danger-text line-through">Analytics for everyone.</p><p className="rounded-lg bg-success-tint p-3 text-success-text">Find the query slowing your app.</p></div>;
  if (index === 8) return <div className="space-y-3"><span className="rounded-full bg-warning-tint px-2 py-1 font-mono text-[10px] text-warning-text">94/100 Intent</span><p className="text-xs font-semibold leading-relaxed">“Anyone found a simpler way to monitor Postgres?”</p><span className="text-[10px] text-success-text">r/SaaS · Sample buyer thread</span></div>;
  if (index === 11) return <div className="space-y-2 text-[11px]">{['Setup time', 'Pricing', 'Query alerts'].map((item, i) => <div key={item} className="flex items-center justify-between border-b border-border pb-2"><span>{item}</span><span className={cn('rounded-full px-2 py-0.5', i === 1 ? 'bg-danger-tint text-danger-text' : 'bg-success-tint text-success-text')}>{i === 1 ? 'Gap' : 'You win'}</span></div>)}</div>;
  if (index === 9) return <div className="space-y-3"><p className="font-mono text-2xl">{TOOLS_CATALOG.length}<span className="ml-1 text-xs text-muted-foreground">tools to explore</span></p><div className="flex gap-2">{['Sentry', 'PostHog', 'Resend'].map((name) => <span key={name} className="rounded-lg bg-muted px-2 py-3 text-[9px] font-semibold">{name}</span>)}</div></div>;
  const snippets = [
    ['Next.js · Postgres', 'Source-cited features', 'Three buyer profiles'], [],
    ['+ Required to win', '− Waste to build now', '14h of work avoided'], [],
    ['Positioning that fits', 'One channel to test', 'A weekly action plan'],
    ['First 10 users', 'Activation bottlenecks', 'Day 1 / 7 / 30 retention'],
    ['One clear opening line', 'Three-line DM drafts', 'Spend caps before ads'],
    ['X · Threads · Reddit', 'Show HN · Product Hunt', 'Drafts, ready for review'], [], [],
    ['Product-specific prompts', 'Code review guardrails', 'Human review checkpoints'],
  ];
  return <div className="space-y-3">{snippets[index]?.map((line, i) => <div key={line} className="flex items-center gap-2 text-[11px]"><Check className={cn('size-3 shrink-0', i === 0 ? 'text-success' : 'text-ink-muted')} aria-hidden="true" /><span className={i ? 'text-muted-foreground' : 'font-semibold'}>{line}</span></div>)}</div>;
}

export function TactilePlatformShowcase() {
  const [agentIndex, setAgentIndex] = useState(0);
  const [filter, setFilter] = useState('All 12 blocks');
  const reduceMotion = useReducedMotion();
  const agent = AGENTS[agentIndex];
  const Icon = agent.icon;
  const filters = ['All 12 blocks', 'Product', 'Copy & growth', 'Buyers & tools'];
  const visible = BLOCKS.map((block, index) => ({ ...block, index })).filter(({ index }) => filter === 'All 12 blocks' || (filter === 'Product' ? [0, 1, 2, 11].includes(index) : filter === 'Copy & growth' ? [3, 4, 5, 6, 7].includes(index) : [8, 9, 10].includes(index)));
  return (
    <>
      <section id="agents" className="mx-auto max-w-[1080px] scroll-mt-24 px-4 pb-20 sm:pb-28">
        <div className="max-w-[560px]"><h2 className="text-[32px] font-bold leading-[1.12] tracking-[-0.035em] sm:text-[42px]">Six specialists.<br />One clear next move.</h2><p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">Each agent builds on the evidence before it. Your report fills in as the work gets done.</p></div>
        <div aria-label="Choose a scan agent" className="mt-8 flex flex-wrap gap-2">{AGENTS.map((item, index) => <button key={item.name} type="button" aria-pressed={agentIndex === index} onClick={() => setAgentIndex(index)} className={cn('min-h-10 rounded-full border border-border px-3.5 text-[12px] font-medium transition-colors cursor-pointer', agentIndex === index ? item.tone : 'bg-card hover:bg-muted')}><span className="mr-2 font-mono text-[10px] opacity-70">{String(index + 1).padStart(2, '0')}</span>{item.name}</button>)}</div>
        <div className="mt-5 grid gap-7 rounded-[28px] border border-border bg-card p-6 sm:p-9 md:grid-cols-[1fr_200px] md:items-center">
          <AnimatePresence mode="wait" initial={false}><motion.div key={agentIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.12 }}><p className={cn('mb-4 inline-flex rounded-full px-3 py-1 font-mono text-[10px]', agent.tint)}>{agent.output}</p><h3 className="text-2xl font-semibold tracking-tight">{agent.description}</h3><p className="mt-3 max-w-[600px] text-sm leading-[1.75] text-muted-foreground">{agent.detail}</p></motion.div></AnimatePresence>
          <div aria-hidden="true" className={cn('hidden aspect-square items-center justify-center rounded-[50%_50%_24px_24px] [filter:url(#tactile-paper-grain)] md:flex', agent.tone)}><Icon className="size-16" strokeWidth={1} /></div>
        </div>
      </section>
      <section id="blocks" className="scroll-mt-24 border-y border-border bg-card/40 px-4 py-20 sm:py-24">
        <div className="mx-auto max-w-[1120px]">
          <div className="flex flex-wrap items-end justify-between gap-5"><div><h2 className="text-[32px] font-bold tracking-[-0.035em] sm:text-[42px]">From shipped to sought-after.</h2><p className="mt-3 max-w-[580px] text-[15px] leading-relaxed text-muted-foreground">Twelve report blocks. Product evidence, better copy, and a practical path to your next buyer.</p></div><Link href="/design-check/report" className="inline-flex min-h-10 items-center gap-1 text-[13px] font-semibold hover:underline">Explore sample report <ArrowUpRight className="size-4" aria-hidden="true" /></Link></div>
          <div aria-label="Filter report blocks" className="mt-7 flex flex-wrap gap-2">{filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={cn('min-h-10 rounded-full px-4 text-[12px] font-medium transition cursor-pointer', filter === item ? 'bg-primary text-primary-foreground' : 'border border-border bg-card hover:bg-muted')}>{item}</button>)}</div>
          <p className="mt-4 text-[11px] text-muted-foreground" aria-live="polite">{visible.length} blocks · Illustrative sample data, not live results</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{visible.map((block) => <Link key={block.key} href={`/design-check/report#${block.key}`} className="group min-w-0 rounded-[24px] border border-border bg-muted p-2.5 transition-transform hover:-translate-y-1 motion-reduce:transform-none"><div className="flex min-h-[165px] flex-col justify-center rounded-[17px] border border-border bg-card p-4"><BlockPreview index={block.index} /></div><div className="flex items-start justify-between gap-2 px-2 pb-2 pt-4"><div><p className="font-mono text-[10px] text-ink-muted">BLOCK {String(block.index + 1).padStart(2, '0')}</p><h3 className="mt-1 text-[12px] font-semibold">{block.short}</h3></div><ArrowUpRight aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-ink-muted group-hover:text-foreground" /></div></Link>)}</div>
        </div>
      </section>
    </>
  );
}
