'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Check, Copy, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import { ServerRedactedGate } from './ServerRedactedGate';

const ToolIconSchema = z.object({
  primarySvgUrl: z.string(),
  fallbackFaviconUrl: z.string(),
});

const BlockEnvelopeSchema = z.object({
  id: z.string(),
  number: z.string(),
  title: z.string(),
  locked: z.boolean(),
  lockedSummary: z.string().optional(),
  lockedCounts: z.array(z.string()).optional(),
  payload: z.unknown().nullable(),
});

export const ElevenBlockResponseSchema = z.object({
  project: z.object({
    id: z.string(),
    name: z.string(),
    github_repo: z.string().nullable(),
    live_url: z.string().nullable(),
    overall_score: z.number().min(0).max(100),
    plan_tier: z.enum(['free', 'validation_pass', 'pro']),
  }),
  blocks: z.array(BlockEnvelopeSchema),
});

export type ElevenBlockResponse = z.infer<typeof ElevenBlockResponseSchema>;

const XrayPayloadSchema = z.object({
  summary: z.string(),
  stack: z.array(z.string()),
  features: z.array(
    z.object({
      name: z.string(),
      category: z.string(),
      source_ref: z.string(),
      outcome: z.string(),
    }),
  ),
  micro_icps: z.array(
    z.object({
      job_title: z.string(),
      trigger: z.string(),
      budget: z.string(),
    }),
  ),
});

const AuditPayloadSchema = z.object({
  score: z.number(),
  pillars: z.array(
    z.object({
      label: z.string(),
      score: z.number(),
      max: z.number(),
      critical: z.boolean().optional(),
    }),
  ),
  root_causes: z.array(z.string()),
});

const RequiredWastePayloadSchema = z.object({
  required: z.array(z.object({ title: z.string(), impact: z.string() })),
  waste: z.array(
    z.object({ title: z.string(), hours_saved: z.string(), reason: z.string() }),
  ),
});

const CopyDiffPayloadSchema = z.object({
  before_hero: z.string(),
  after_hero: z.string(),
  bullets: z.array(z.string()),
  jsx_snippet: z.string(),
});

const LaunchPostsPayloadSchema = z.object({
  x_thread: z.string(),
  threads: z.string(),
  reddit: z.string(),
  show_hn: z.string(),
  product_hunt: z.string(),
});

const RadarSignalsPayloadSchema = z.object({
  signals: z.array(
    z.object({
      id: z.string(),
      community: z.string(),
      intent_score: z.number(),
      quote: z.string(),
      rule_warning: z.string().optional(),
      peer_reply: z.string().nullable(),
      cold_dm: z.string().nullable(),
      locked: z.boolean().optional(),
    }),
  ),
});

const ToolsStackPayloadSchema = z.object({
  tools: z.array(
    z.object({
      name: z.string(),
      category: z.string(),
      tier: z.enum(['FREE', 'FREEMIUM', 'PAID']),
      reason: z.string(),
      icon: ToolIconSchema,
    }),
  ),
});

const GenericListPayloadSchema = z.object({
  items: z.array(z.object({ title: z.string(), detail: z.string() })),
});

interface ElevenBlockWorkspaceProps {
  projectId: string;
  initialData?: ElevenBlockResponse;
  onUnlockClick?: () => void;
}

type PostTabKey = 'x_thread' | 'threads' | 'reddit' | 'show_hn' | 'product_hunt';

const POST_TAB_OPTIONS: Array<{ key: PostTabKey; label: string }> = [
  { key: 'x_thread', label: 'X Thread' },
  { key: 'threads', label: 'Threads' },
  { key: 'reddit', label: 'Reddit' },
  { key: 'show_hn', label: 'Show HN' },
  { key: 'product_hunt', label: 'Product Hunt' },
];

export function ElevenBlockWorkspace({
  projectId,
  initialData,
  onUnlockClick,
}: ElevenBlockWorkspaceProps) {
  const [data, setData] = useState<ElevenBlockResponse | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [activeBlockId, setActiveBlockId] = useState<string>(
    initialData?.blocks[0]?.id ?? 'block_01_xray',
  );
  const [activePostTab, setActivePostTab] = useState<PostTabKey>('x_thread');
  const [toolCategory, setToolCategory] = useState<string>('All');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (initialData) return;
    let active = true;
    const controller = new AbortController();

    async function fetchBlocks() {
      try {
        setLoading(true);
        const res = await fetch(`/api/scans/${encodeURIComponent(projectId)}/blocks`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
        const json: unknown = await res.json();
        const parsed = ElevenBlockResponseSchema.safeParse(json);
        if (!parsed.success) {
          throw new Error('Unexpected workspace payload shape.');
        }
        if (active) {
          setData(parsed.data);
          setActiveBlockId(parsed.data.blocks[0]?.id ?? 'block_01_xray');
        }
      } catch (err) {
        if (active && !(err instanceof DOMException && err.name === 'AbortError')) {
          setError(err instanceof Error ? err.message : 'Unable to load workspace blocks.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchBlocks();
    return () => {
      active = false;
      controller.abort();
    };
  }, [projectId, initialData]);

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`${label} copied`);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1500);
    } catch {
      toast.error('Clipboard permission denied.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-foreground p-8 max-w-[1360px] mx-auto space-y-6">
        <div className="h-12 w-64 rounded-xl bg-muted animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
          <div className="h-96 rounded-2xl bg-muted animate-pulse" />
          <div className="space-y-6">
            <div className="h-64 rounded-2xl bg-muted animate-pulse" />
            <div className="h-64 rounded-2xl bg-muted animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-white text-foreground flex items-center justify-center p-6">
        <div className="rounded-2xl border border-border bg-background p-8 max-w-md text-center space-y-3">
          <h2 className="text-[16px] font-semibold">Could not load 11-block workspace</h2>
          <p className="text-[13px] text-muted-foreground">
            {error ?? 'Your scan data is saved. Try refreshing this page.'}
          </p>
          <Link
            href="/app"
            className="inline-block rounded-full bg-foreground text-white text-[13px] font-medium px-5 py-2"
          >
            Back to Workspace
          </Link>
        </div>
      </div>
    );
  }

  const { project, blocks } = data;
  const sourceLabel = [project.github_repo, project.live_url].filter(Boolean).join(' · ');

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-border bg-white/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-7 w-7 rounded-lg bg-foreground text-white font-mono text-[11px] font-semibold flex items-center justify-center shrink-0">
            +/-
          </span>
          <span className="text-[14px] font-semibold truncate">{project.name}</span>
          <span className="hidden sm:inline-flex rounded-full border border-[#B8DDD7] bg-success-tint px-2.5 py-0.5 text-[11px] font-mono font-medium text-success-text shrink-0">
            Scan Complete · {blocks.length}/11 Blocks
          </span>
        </div>

        {sourceLabel ? (
          <span className="hidden md:inline-flex rounded-full border border-border bg-background px-3 py-1 text-[12px] font-mono text-muted-foreground truncate max-w-sm">
            {sourceLabel}
          </span>
        ) : null}

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="rounded-full border border-border bg-muted px-3 py-1 text-[12px] font-mono font-medium text-foreground tabular-nums">
            {project.overall_score}/100
          </span>
          {project.plan_tier === 'free' ? (
            <button
              type="button"
              onClick={onUnlockClick}
              className="rounded-full bg-foreground text-white text-[12.5px] font-medium px-4 py-1.5 hover:bg-foreground/90 active:scale-[0.98] transition-[background-color,transform] cursor-pointer"
            >
              Get All 11 Blocks — $29
            </button>
          ) : null}
        </div>
      </header>

      {/* Two-Column Workspace */}
      <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 px-4 sm:px-6 py-8">
        {/* Left Sticky Block Rail */}
        <aside className="hidden lg:block sticky top-20 self-start space-y-1">
          {blocks.map((block) => {
            const active = activeBlockId === block.id;
            return (
              <a
                key={block.id}
                href={`#${block.id}`}
                onClick={() => setActiveBlockId(block.id)}
                className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] transition-colors ${
                  active
                    ? 'bg-muted text-foreground font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background'
                }`}
              >
                <span className="truncate">
                  <span className="font-mono text-[11px] text-ink-muted mr-2">
                    {block.number}
                  </span>
                  {block.title}
                </span>
                {block.locked ? (
                  <Lock className="h-3.5 w-3.5 text-[#A1A1AA] shrink-0" aria-hidden="true" />
                ) : null}
              </a>
            );
          })}
        </aside>

        {/* Right Stacked Block Sections */}
        <main className="space-y-8 min-w-0">
          {blocks.map((block) => (
            <motion.section
              key={block.id}
              id={block.id}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.22, ease: MOBBIN_EASE }}
              className="rounded-2xl bg-white border border-border p-6 scroll-mt-20 space-y-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-mono text-muted-foreground">
                    BLOCK {block.number}
                  </span>
                  <h2 className="text-[17px] font-semibold text-foreground">{block.title}</h2>
                </div>
              </div>

              {block.locked || block.payload === null ? (
                <ServerRedactedGate
                  blockNumber={block.number}
                  blockTitle={block.title}
                  summary={
                    block.lockedSummary ??
                    'Full analysis, source evidence, and ready-to-send playbooks are included in the Validation Pass.'
                  }
                  itemCounts={block.lockedCounts}
                  onUnlock={onUnlockClick}
                />
              ) : (
                <BlockContent
                  blockId={block.id}
                  payload={block.payload}
                  activePostTab={activePostTab}
                  onPostTabChange={setActivePostTab}
                  toolCategory={toolCategory}
                  onToolCategoryChange={setToolCategory}
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                />
              )}
            </motion.section>
          ))}
        </main>
      </div>
    </div>
  );
}

function BlockContent({
  blockId,
  payload,
  activePostTab,
  onPostTabChange,
  toolCategory,
  onToolCategoryChange,
  copiedKey,
  onCopy,
}: {
  blockId: string;
  payload: unknown;
  activePostTab: PostTabKey;
  onPostTabChange: (key: PostTabKey) => void;
  toolCategory: string;
  onToolCategoryChange: (cat: string) => void;
  copiedKey: string | null;
  onCopy: (key: string, text: string, label: string) => void;
}) {
  if (blockId === 'block_01_xray') {
    const parsed = XrayPayloadSchema.safeParse(payload);
    if (!parsed.success) return null;
    const data = parsed.data;
    return (
      <div className="space-y-5">
        <p className="text-[14px] text-muted-foreground leading-relaxed">{data.summary}</p>
        <div className="flex flex-wrap gap-1.5">
          {data.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[12px] font-mono text-foreground"
            >
              {tech}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.features.map((feat) => (
            <div
              key={`${feat.name}-${feat.source_ref}`}
              className="rounded-xl border border-border bg-background p-4 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-semibold">{feat.name}</span>
                <span className="text-[10.5px] font-mono text-ink-muted">{feat.category}</span>
              </div>
              <p className="text-[12.5px] text-muted-foreground">{feat.outcome}</p>
              <p className="text-[11px] font-mono text-ink-muted">{feat.source_ref}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {data.micro_icps.map((icp) => (
            <div
              key={icp.job_title}
              className="rounded-xl border border-border bg-white p-4 space-y-1.5"
            >
              <p className="text-[13.5px] font-semibold">{icp.job_title}</p>
              <p className="text-[12.5px] text-muted-foreground">{icp.trigger}</p>
              <p className="text-[11px] font-mono text-ink-muted">{icp.budget}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (blockId === 'block_02_audit_100') {
    const parsed = AuditPayloadSchema.safeParse(payload);
    if (!parsed.success) return null;
    const data = parsed.data;
    return (
      <div className="space-y-5">
        <div className="space-y-3">
          {data.pillars.map((pillar) => {
            const pct = Math.max(4, Math.round((pillar.score / pillar.max) * 100));
            return (
              <div key={pillar.label} className="space-y-1">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium">{pillar.label}</span>
                  <span
                    className={`font-mono tabular-nums ${
                      pillar.critical ? 'text-danger-text' : 'text-muted-foreground'
                    }`}
                  >
                    {pillar.score}/{pillar.max}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      pillar.critical ? 'bg-danger-text' : 'bg-foreground'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.root_causes.map((cause) => (
            <div
              key={cause}
              className="rounded-xl border border-[#F5C6BC] bg-danger-tint p-3.5 flex items-start gap-2"
            >
              <AlertTriangle className="h-4 w-4 text-danger-text shrink-0 mt-0.5" />
              <p className="text-[12.5px] text-danger-text">{cause}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (blockId === 'block_03_required_waste') {
    const parsed = RequiredWastePayloadSchema.safeParse(payload);
    if (!parsed.success) return null;
    const data = parsed.data;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#B8DDD7] bg-success-tint/50 p-4 space-y-2.5">
          <span className="inline-block rounded-full bg-success-tint border border-[#B8DDD7] px-2.5 py-0.5 text-[11px] font-mono text-success-text">
            + REQUIRED TO WIN
          </span>
          {data.required.map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-white p-3">
              <p className="text-[13px] font-medium">{item.title}</p>
              <p className="text-[11.5px] font-mono text-success-text mt-1">{item.impact}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-[#F5C6BC] bg-danger-tint/50 p-4 space-y-2.5">
          <span className="inline-block rounded-full bg-danger-tint border border-[#F5C6BC] px-2.5 py-0.5 text-[11px] font-mono text-danger-text">
            - WASTE TO BUILD NOW
          </span>
          {data.waste.map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-white p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium">{item.title}</p>
                <span className="rounded-full bg-danger-tint border border-[#F5C6BC] px-2 py-0.5 text-[10.5px] font-mono text-danger-text">
                  {item.hours_saved}
                </span>
              </div>
              <p className="text-[12px] text-muted-foreground">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (blockId === 'block_04_copy_diff') {
    const parsed = CopyDiffPayloadSchema.safeParse(payload);
    if (!parsed.success) return null;
    const data = parsed.data;
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onCopy('ws-jsx', data.jsx_snippet, 'JSX Hero')}
            className="rounded-full bg-foreground text-white text-[12.5px] font-medium px-4 py-1.5 inline-flex items-center gap-1.5 hover:bg-foreground/90 cursor-pointer"
          >
            {copiedKey === 'ws-jsx' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'ws-jsx' ? 'Copied ✓' : 'Copy JSX Hero'}</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#F5C6BC] bg-danger-tint p-4 space-y-1.5">
            <span className="text-[11px] font-mono font-semibold text-danger-text">- BEFORE</span>
            <p className="text-[14px] text-danger-text line-through">{data.before_hero}</p>
          </div>
          <div className="rounded-xl border border-[#B8DDD7] bg-success-tint p-4 space-y-2">
            <span className="text-[11px] font-mono font-semibold text-success-text">+ AFTER</span>
            <p className="text-[15px] font-semibold text-success-text">{data.after_hero}</p>
            <ul className="space-y-1 text-[12.5px] text-success-text">
              {data.bullets.map((bullet) => (
                <li key={bullet}>• {bullet}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (blockId === 'block_08_sample_posts') {
    const parsed = LaunchPostsPayloadSchema.safeParse(payload);
    if (!parsed.success) return null;
    const data = parsed.data;
    const activeCopy = data[activePostTab];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {POST_TAB_OPTIONS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onPostTabChange(tab.key)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium cursor-pointer ${
                activePostTab === tab.key
                  ? 'bg-foreground text-white'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-border bg-background p-4 space-y-3">
          <p className="text-[13.5px] whitespace-pre-line">{activeCopy}</p>
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <span className="text-[11.5px] font-mono text-ink-muted tabular-nums">
              {activeCopy.length} chars
            </span>
            <button
              type="button"
              onClick={() => onCopy(`ws-post-${activePostTab}`, activeCopy, 'Launch post')}
              className="rounded-full bg-foreground text-white text-[12.5px] font-medium px-3.5 py-1.5 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedKey === `ws-post-${activePostTab}` ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === `ws-post-${activePostTab}` ? 'Copied ✓' : 'Copy Post'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (blockId === 'block_09_radar_signals') {
    const parsed = RadarSignalsPayloadSchema.safeParse(payload);
    if (!parsed.success) return null;
    const signals = parsed.data.signals;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {signals.map((sig) => (
          <div
            key={sig.id}
            className="rounded-xl border border-border bg-background p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#FFF7ED] border border-[#FED7AA] px-2.5 py-0.5 text-[11px] font-mono text-[#C2410C]">
                  {sig.community}
                </span>
                <span className="rounded-full bg-success-tint border border-[#B8DDD7] px-2.5 py-0.5 text-[11px] font-mono text-success-text tabular-nums">
                  {sig.intent_score}/100
                </span>
              </div>
              <p className="text-[12.5px] text-foreground leading-relaxed">
                &ldquo;{sig.quote}&rdquo;
              </p>
              {sig.rule_warning ? (
                <p className="text-[11px] text-warning-text bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-2.5 py-1.5">
                  {sig.rule_warning}
                </p>
              ) : null}
            </div>
            {sig.locked ? (
              <div className="rounded-lg border border-dashed border-border bg-white px-3 py-2 text-[11.5px] font-mono text-ink-muted flex items-center gap-1.5">
                <Lock className="h-3 w-3" />
                Reply & DM included in Pass
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {sig.peer_reply ? (
                  <button
                    type="button"
                    onClick={() => onCopy(`sig-r-${sig.id}`, sig.peer_reply ?? '', 'Peer reply')}
                    className="flex-1 rounded-full bg-foreground text-white text-[11.5px] font-medium py-1.5 px-3 cursor-pointer"
                  >
                    {copiedKey === `sig-r-${sig.id}` ? 'Copied ✓' : 'Copy Peer Reply'}
                  </button>
                ) : null}
                {sig.cold_dm ? (
                  <button
                    type="button"
                    onClick={() => onCopy(`sig-dm-${sig.id}`, sig.cold_dm ?? '', 'Cold DM')}
                    className="rounded-full border border-border bg-white text-foreground text-[11.5px] font-medium py-1.5 px-3 cursor-pointer"
                  >
                    {copiedKey === `sig-dm-${sig.id}` ? 'Copied ✓' : 'Copy Cold DM'}
                  </button>
                ) : null}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (blockId === 'block_10_tools_stack') {
    const parsed = ToolsStackPayloadSchema.safeParse(payload);
    if (!parsed.success) return null;
    const tools = parsed.data.tools;
    const categories = ['All', ...Array.from(new Set(tools.map((t) => t.category)))];
    const filtered =
      toolCategory === 'All' ? tools : tools.filter((t) => t.category === toolCategory);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onToolCategoryChange(cat)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium cursor-pointer ${
                toolCategory === cat
                  ? 'bg-foreground text-white'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {filtered.map((tool) => (
            <ToolMiniCard key={tool.name} tool={tool} />
          ))}
        </div>
      </div>
    );
  }

  const genericParsed = GenericListPayloadSchema.safeParse(payload);
  if (genericParsed.success) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {genericParsed.data.items.map((item) => (
          <div key={item.title} className="rounded-xl border border-border bg-background p-4 space-y-1">
            <h3 className="text-[13.5px] font-semibold text-foreground">{item.title}</h3>
            <p className="text-[12.5px] text-muted-foreground">{item.detail}</p>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function ToolMiniCard({
  tool,
}: {
  tool: z.infer<typeof ToolsStackPayloadSchema>['tools'][number];
}) {
  const [imgSrc, setImgSrc] = useState(tool.icon.primarySvgUrl);

  return (
    <div className="rounded-xl border border-border bg-background p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc}
            alt={`${tool.name} logo`}
            width={20}
            height={20}
            onError={() => {
              if (imgSrc !== tool.icon.fallbackFaviconUrl) {
                setImgSrc(tool.icon.fallbackFaviconUrl);
              }
            }}
            className="h-5 w-5 rounded object-contain shrink-0 bg-white border border-border p-0.5"
          />
          <span className="text-[13.5px] font-semibold text-foreground truncate">
            {tool.name}
          </span>
        </div>
        <span className="rounded-full border border-border bg-white px-2 py-0.5 text-[10px] font-mono text-muted-foreground shrink-0">
          {tool.tier}
        </span>
      </div>
      <p className="text-[12px] leading-relaxed text-muted-foreground">{tool.reason}</p>
    </div>
  );
}
