'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import { PipAgentFace } from '@/components/brand/pip-agent-face';
import { SymClipLine, SymFadeUp } from '@/components/landing/symmetry-motion';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { TACTILE_THEME } from '@/lib/design/theme';
import { SYMMETRY_EASE_EXPO, SYMMETRY_EASE_QUINT } from '@/lib/design/tokens';
import { ECOSYSTEM_PLATFORMS, TOOLS_CATALOG } from '@/lib/design/tools-catalog';
import { cn } from '@/lib/utils';

// Isometric 2:1 projection inside 680x440 Graphics_stage
function gfxIso(x: number, y: number, cx = 340, cy = 220): { x: number; y: number } {
  return {
    x: Math.round((cx + 0.83205 * x + 0.830139 * y) * 10) / 10,
    y: Math.round((cy - 0.5547 * x + 0.557556 * y) * 10) / 10,
  };
}

function gfxPath(points: ReadonlyArray<readonly [number, number]>, cx = 340, cy = 220): string {
  return points
    .map(([px, py], i) => {
      const p = gfxIso(px, py, cx, cy);
      return `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`;
    })
    .join(' ');
}

const STACK_CARDS = [
  {
    id: 'xray',
    step: 'STAGE 01',
    title: 'Reads your shipped code.',
    detail: 'Inspects up to 15 selected repository files and 5 live pages to ground every audit point in verifiable source paths.',
    chips: ['15 repo files max', '5 pages max'],
    tone: 'bg-info-tint text-info-text border-[#C7D4F0]',
  },
  {
    id: 'market',
    step: 'STAGE 02',
    title: 'Maps the whole market.',
    detail: 'Six sequential specialists audit 100 points, compare rival gaps, cut wasted backlog work, and score active buyer complaints.',
    chips: ['6 AI specialists', '100-pt rubric'],
    tone: 'bg-warning-tint text-warning-text border-[#F3DFAF]',
  },
  {
    id: 'output',
    step: 'STAGE 03',
    title: 'Drafts every buyer move.',
    detail: 'Outputs twelve modular blocks: React JSX hero diffs, channel spend stop-losses, and peer replies ready for human review.',
    chips: ['12 report blocks', 'JSX diff export'],
    tone: 'bg-success-tint text-success-text border-[#B8DDD7]',
  },
] as const;

function GraphicsStageScene({ scene }: { scene: (typeof STACK_CARDS)[number]['id'] }) {
  const reduceMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 640, height: 426 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () =>
      setSize({
        width: el.clientWidth || 640,
        height: el.clientHeight || 426,
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = Math.max(0.44, Math.min(1, size.width / 680));
  const scaledHeight = Math.round(440 * scale);
  const offsetX = Math.round((size.width - 680 * scale) / 2);
  const offsetY = Math.max(0, Math.round((size.height - scaledHeight) / 2));
  const gridRange = [-210, -160, -110, -60, -10, 40, 90, 140, 190];

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full overflow-hidden rounded-[22px] border border-border bg-muted/75"
      style={{ minHeight: scaledHeight }}
    >
      <div
        className="absolute origin-top-left"
        style={{
          left: offsetX,
          top: offsetY,
          width: 680,
          height: 440,
          transform: `scale(${scale})`,
        }}
      >
        {/* Isometric diamond floor + orthogonal circuit wires */}
        <svg viewBox="0 0 680 440" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <defs>
            <radialGradient id={`gfx-fade-${scene}`} cx="50%" cy="50%" r="54%">
              <stop offset="40%" stopColor="white" stopOpacity="1" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <mask id={`gfx-mask-${scene}`}>
              <rect width="680" height="440" fill={`url(#gfx-fade-${scene})`} />
            </mask>
          </defs>

          <g mask={`url(#gfx-mask-${scene})`} opacity="0.72">
            {gridRange.map((g) => (
              <g key={g}>
                <path d={gfxPath([[g, -220], [g, 220]])} stroke="var(--border-strong)" strokeWidth="0.9" fill="none" />
                <path d={gfxPath([[-220, g], [220, g]])} stroke="var(--border-strong)" strokeWidth="0.9" fill="none" />
              </g>
            ))}
          </g>

          {scene === 'xray' && (
            <>
              {[
                { d: gfxPath([[120, -140], [120, -25], [15, -25]]), color: TACTILE_THEME.cobalt, delay: '0s' },
                { d: gfxPath([[165, -35], [75, -35], [75, 25], [15, 25]]), color: TACTILE_THEME.espresso, delay: '-1.1s' },
                { d: gfxPath([[125, 75], [45, 75], [45, 45]]), color: TACTILE_THEME.teal, delay: '-2.2s' },
                { d: gfxPath([[-110, -85], [-110, 35], [-40, 35]]), color: TACTILE_THEME.cobalt, delay: '-0.6s' },
              ].map((wire, idx) => (
                <g key={idx}>
                  <path d={wire.d} fill="none" stroke="rgba(28, 27, 24, 0.25)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  {!reduceMotion && (
                    <path
                      d={wire.d}
                      fill="none"
                      stroke={wire.color}
                      strokeWidth="2.8"
                      strokeDasharray="28 190"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="sym-pulse-wire"
                      style={{ '--sym-wire-from': '218', '--sym-wire-to': '0', '--sym-every': '3.1s', '--sym-at': wire.delay } as CSSProperties}
                    />
                  )}
                </g>
              ))}
            </>
          )}

          {scene === 'market' && (
            <>
              {[
                { d: gfxPath([[-155, -75], [-155, 0], [-45, 0]]), color: TACTILE_THEME.espresso, delay: '0s', highlight: false },
                { d: gfxPath([[45, -165], [45, -45], [0, -45]]), color: TACTILE_THEME.marigold, delay: '-0.5s', highlight: true },
                { d: gfxPath([[175, -45], [55, -45], [55, 0]]), color: TACTILE_THEME.coral, delay: '-1.3s', highlight: false },
                { d: gfxPath([[155, 95], [55, 95], [55, 25]]), color: TACTILE_THEME.teal, delay: '-2.0s', highlight: false },
                { d: gfxPath([[-45, 165], [-45, 45], [0, 45]]), color: TACTILE_THEME.cobalt, delay: '-2.7s', highlight: false },
                { d: gfxPath([[-155, 75], [-60, 75], [-60, 15]]), color: TACTILE_THEME.espresso, delay: '-1.6s', highlight: false },
              ].map((wire, idx) => (
                <g key={idx}>
                  <path
                    d={wire.d}
                    fill="none"
                    stroke={wire.highlight ? TACTILE_THEME.marigold : 'rgba(28, 27, 24, 0.28)'}
                    strokeWidth={wire.highlight ? '2' : '1.4'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {!reduceMotion && (
                    <path
                      d={wire.d}
                      fill="none"
                      stroke={wire.color}
                      strokeWidth="3"
                      strokeDasharray="30 190"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="sym-pulse-wire"
                      style={{ '--sym-wire-from': '220', '--sym-wire-to': '0', '--sym-every': '2.9s', '--sym-at': wire.delay } as CSSProperties}
                    />
                  )}
                </g>
              ))}
            </>
          )}

          {scene === 'output' && (
            <>
              {[
                { d: gfxPath([[-120, -90], [-120, 10], [-20, 10]]), color: TACTILE_THEME.cobalt, delay: '0s' },
                { d: gfxPath([[-10, 15], [95, 15], [95, 90]]), color: TACTILE_THEME.teal, delay: '-1.1s' },
                { d: gfxPath([[30, -110], [115, -110], [115, 60]]), color: TACTILE_THEME.marigold, delay: '-2.1s' },
              ].map((wire, idx) => (
                <g key={idx}>
                  <path d={wire.d} fill="none" stroke="rgba(28, 27, 24, 0.26)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  {!reduceMotion && (
                    <path
                      d={wire.d}
                      fill="none"
                      stroke={wire.color}
                      strokeWidth="3"
                      strokeDasharray="32 190"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="sym-pulse-wire"
                      style={{ '--sym-wire-from': '222', '--sym-wire-to': '0', '--sym-every': '3.2s', '--sym-at': wire.delay } as CSSProperties}
                    />
                  )}
                </g>
              ))}
            </>
          )}
        </svg>

        {/* SCENE 1: Reads your shipped code (Repo inspector + Extracted evidence checklist + 3 source pills) */}
        {scene === 'xray' && (
          <>
            {/* Upper-left Repo & URL Inspector card */}
            <div style={{ left: 175, top: 145 }} className="absolute z-10 -translate-x-1/2 -translate-y-1/2">
              <div className="sym-scene-float" style={{ '--sym-period': '6.6s', '--sym-phase': '0s' } as CSSProperties}>
                <div className="sym-iso-plane sym-extruded-panel w-[200px] p-3.5" style={{ '--sym-edge': '#C7D4F0' } as CSSProperties}>
                  <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-info-text">Repo &amp; URL X-Ray</p>
                  <p className="mt-1 text-[13px] font-bold text-foreground">Source-cited inventory</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[9px] text-foreground">app/page.tsx</span>
                    <span className="rounded-full bg-info-tint px-2 py-0.5 font-mono text-[9px] text-info-text">• Verified</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Upper-right source pills */}
            {[
              { label: '15 GitHub files', pos: gfxIso(120, -140), edge: '#C7D4F0', dot: 'bg-info', phase: '-1.2s' },
              { label: '5 scraped pages', pos: gfxIso(165, -35), edge: '#E5E0D8', dot: 'bg-foreground', phase: '-2.6s' },
              { label: 'Next.js · Supabase', pos: gfxIso(125, 75), edge: '#B8DDD7', dot: 'bg-success', phase: '-4.1s' },
            ].map((pill) => (
              <div key={pill.label} style={{ left: pill.pos.x, top: pill.pos.y }} className="absolute z-10 -translate-x-1/2 -translate-y-1/2">
                <div className="sym-scene-float" style={{ '--sym-period': '6.6s', '--sym-phase': pill.phase } as CSSProperties}>
                  <div
                    className="sym-iso-plane sym-extruded-pill flex items-center gap-2 whitespace-nowrap px-3.5 py-2 text-[11px] font-semibold text-foreground"
                    style={{ '--sym-edge': pill.edge } as CSSProperties}
                  >
                    <span className={cn('size-2 rounded-full', pill.dot)} aria-hidden="true" />
                    <span>{pill.label}</span>
                  </div>
                </div>
              </div>
            ))}

            {/* Bottom-center Extracted Evidence checklist with animated scan sweep */}
            <div style={{ left: 325, top: 295 }} className="absolute z-20 -translate-x-1/2 -translate-y-1/2">
              <div className="sym-scene-float" style={{ '--sym-period': '6.6s', '--sym-phase': '-3.4s' } as CSSProperties}>
                <div className="sym-iso-plane sym-extruded-panel relative w-[240px] overflow-hidden p-4" style={{ '--sym-edge': '#B8DDD7' } as CSSProperties}>
                  {!reduceMotion && (
                    <div
                      aria-hidden="true"
                      className="sym-scan-sweep pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-info-tint/70 to-transparent"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-foreground">Extracted evidence</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-tint px-2 py-0.5 font-mono text-[9px] font-semibold text-success-text">
                      <Check className="size-2.5" aria-hidden="true" /> Synced
                    </span>
                  </div>
                  <div className="mt-2.5 space-y-1.5 text-[10px]">
                    <div className="flex items-center justify-between rounded-lg bg-muted/70 px-2.5 py-1.5">
                      <span className="font-medium text-foreground">3 Micro-ICPs mapped</span>
                      <span className="font-mono text-ink-muted">01</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-muted/70 px-2.5 py-1.5">
                      <span className="font-medium text-foreground">Security &amp; legal headers</span>
                      <span className="rounded-full bg-warning-tint px-1.5 py-0.5 font-mono text-[9px] text-warning-text">New</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-muted/70 px-2.5 py-1.5">
                      <span className="font-medium text-foreground">12 radar keywords</span>
                      <span className="font-mono text-ink-muted">03</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* SCENE 2: Maps the whole market (Central hub + 6 radial isometric context pills) */}
        {scene === 'market' && (
          <>
            {[
              { label: 'Evaluator · 8 pillars', pos: gfxIso(-155, -75), edge: '#E5E0D8', dot: 'bg-foreground', highlight: false, phase: '0s' },
              { label: 'Rival gap: setup time', pos: gfxIso(45, -165), edge: '#F3DFAF', dot: 'bg-warning', highlight: true, phase: '-1.5s' },
              { label: 'Pain Scraper · r/SaaS', pos: gfxIso(175, -45), edge: '#F5C6BC', dot: 'bg-danger', highlight: false, phase: '-3.1s' },
              { label: 'Tools Critic · 31 tools', pos: gfxIso(155, 95), edge: '#B8DDD7', dot: 'bg-success', highlight: false, phase: '-4.2s' },
              { label: 'Copywriter · JSX Diff', pos: gfxIso(-45, 165), edge: '#C7D4F0', dot: 'bg-info', highlight: false, phase: '-2.1s' },
              { label: 'Required vs. Waste', pos: gfxIso(-155, 75), edge: '#E5E0D8', dot: 'bg-foreground', highlight: false, phase: '-5.0s' },
            ].map((node) => (
              <div key={node.label} style={{ left: node.pos.x, top: node.pos.y }} className="absolute z-10 -translate-x-1/2 -translate-y-1/2">
                <div className="sym-scene-float" style={{ '--sym-period': '6.6s', '--sym-phase': node.phase } as CSSProperties}>
                  <div
                    className={cn(
                      'sym-iso-plane sym-extruded-pill flex items-center gap-2 whitespace-nowrap px-3 py-1.5 text-[11px] font-semibold',
                      node.highlight ? 'border-warning bg-warning-tint text-warning-text' : 'text-foreground',
                    )}
                    style={{ '--sym-edge': node.edge } as CSSProperties}
                  >
                    <span className={cn('size-2 rounded-full', node.dot)} aria-hidden="true" />
                    <span>{node.label}</span>
                  </div>
                </div>
              </div>
            ))}

            {/* Central 100-Pt Audit & Strategy Panel */}
            <div style={{ left: 340, top: 220 }} className="absolute z-20 -translate-x-1/2 -translate-y-1/2">
              <div className="sym-scene-float" style={{ '--sym-period': '6.6s', '--sym-phase': '-0.9s' } as CSSProperties}>
                <div className="sym-iso-plane sym-extruded-panel w-[225px] p-4" style={{ '--sym-edge': '#F3DFAF' } as CSSProperties}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] font-semibold text-ink-muted">#POSITIONING</span>
                    <span className="rounded-full bg-success-tint px-2 py-0.5 font-mono text-[9px] font-semibold text-success-text">
                      62 → 84/100
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] font-bold leading-snug text-foreground">
                    Fix hero clarity before paid ads
                  </p>
                  <p className="mt-1.5 text-[10px] text-muted-foreground">6 agents sequenced on shared evidence</p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* SCENE 3: Drafts every buyer move (3 floating isometric output panels linked by animated pulses) */}
        {scene === 'output' && (
          <>
            {/* Top-left Hero Copy Diff panel */}
            <div style={{ left: 195, top: 135 }} className="absolute z-10 -translate-x-1/2 -translate-y-1/2">
              <div className="sym-scene-float" style={{ '--sym-period': '6.6s', '--sym-phase': '0s' } as CSSProperties}>
                <div className="sym-iso-plane sym-extruded-panel w-[205px] p-3.5" style={{ '--sym-edge': '#C7D4F0' } as CSSProperties}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] font-semibold text-info-text">BLOCK 04 · COPY DIFF</span>
                    <span className="rounded-full bg-warning-tint px-2 py-0.5 font-mono text-[9px] text-warning-text">JSX</span>
                  </div>
                  <p className="mt-2 rounded bg-danger-tint px-2 py-1 text-[10px] text-danger-text line-through">
                    Analytics for teams
                  </p>
                  <p className="mt-1 rounded bg-success-tint px-2 py-1 text-[10px] font-semibold text-success-text">
                    Find slow Postgres queries
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom-left Launch Checklist panel */}
            <div style={{ left: 265, top: 305 }} className="absolute z-20 -translate-x-1/2 -translate-y-1/2">
              <div className="sym-scene-float" style={{ '--sym-period': '6.6s', '--sym-phase': '-2.2s' } as CSSProperties}>
                <div className="sym-iso-plane sym-extruded-panel w-[215px] p-3.5" style={{ '--sym-edge': '#B8DDD7' } as CSSProperties}>
                  <p className="text-[12px] font-bold text-foreground">Launch guardrails</p>
                  <div className="mt-2 space-y-1.5 text-[10px]">
                    <div className="flex items-center gap-1.5 text-foreground">
                      <Check className="size-3 text-success" aria-hidden="true" />
                      <span>Channel stop-loss caps set</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-foreground">
                      <Check className="size-3 text-success" aria-hidden="true" />
                      <span>Show HN &amp; X drafts ready</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Live Buyer Thread panel */}
            <div style={{ left: 485, top: 215 }} className="absolute z-10 -translate-x-1/2 -translate-y-1/2">
              <div className="sym-scene-float" style={{ '--sym-period': '6.6s', '--sym-phase': '-4.4s' } as CSSProperties}>
                <div className="sym-iso-plane sym-extruded-panel w-[205px] p-3.5" style={{ '--sym-edge': '#F3DFAF' } as CSSProperties}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] font-semibold text-foreground">r/SaaS · Sample</span>
                    <span className="rounded-full bg-warning-tint px-2 py-0.5 font-mono text-[9px] text-warning-text">94/100</span>
                  </div>
                  <p className="mt-2 text-[11px] font-semibold leading-snug text-foreground">
                    “Simpler Postgres query monitor?”
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-success-tint px-2 py-0.5 text-[9px] font-semibold text-success-text">
                    <Check className="size-2.5" aria-hidden="true" /> Peer reply drafted
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const FIELD_ROW_1 = ECOSYSTEM_PLATFORMS.map((item) => ({
  name: item.name,
  primarySvgUrl: item.primarySvgUrl,
  fallbackFaviconUrl: item.fallbackFaviconUrl,
}));

const FIELD_ROW_2 = TOOLS_CATALOG.slice(0, 10).map((tool) => ({
  name: tool.name,
  primarySvgUrl: tool.icon.primarySvgUrl,
  fallbackFaviconUrl: tool.icon.fallbackFaviconUrl,
}));

function StackCardItem({
  card,
  index,
}: {
  card: (typeof STACK_CARDS)[number];
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start 210px', 'end 110px'],
  });

  const targetScale = index === 0 ? 0.92 : index === 1 ? 0.96 : 1;
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : targetScale]);
  const shadeOpacity = useTransform(scrollYProgress, [0, 1], [0, reduceMotion || index === 2 ? 0 : 0.055]);

  return (
    <div
      ref={wrapperRef}
      className="mb-8 last:mb-0 lg:sticky lg:top-[188px] lg:mb-14"
      style={{ zIndex: index + 1 }}
    >
      <motion.article
        style={{
          scale,
          transformOrigin: '50% 0%',
          transform: reduceMotion ? undefined : `translate3d(0, ${index * 16}px, 0)`,
        }}
        className={cn(
          'relative grid min-h-[460px] gap-6 overflow-hidden rounded-[28px] border border-border bg-card p-6 sm:p-9 lg:h-[500px] lg:grid-cols-[0.88fr_1.12fr] lg:items-stretch',
          index > 0
            ? 'shadow-[0_-1px_0_rgba(28,27,24,0.06),0_-16px_40px_-20px_rgba(28,27,24,0.16)]'
            : 'shadow-[0_14px_34px_-14px_rgba(28,27,24,0.10)]',
        )}
      >
        {/* Darkening stack shade overlay as later cards cover earlier ones */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: shadeOpacity }}
          className="pointer-events-none absolute inset-0 z-30 bg-foreground"
        />

        <div className="flex flex-col justify-between py-2">
          <div>
            <span className={cn('inline-flex rounded-full border px-3 py-1 font-mono text-[10px] font-semibold', card.tone)}>
              {card.step}
            </span>
            <h3 className="mt-5 text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-[38px]">
              {card.title}
            </h3>
            <p className="mt-4 max-w-[390px] text-[15px] leading-[1.68] text-muted-foreground sm:text-[17px]">
              {card.detail}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {card.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-border bg-muted px-3 py-1 font-mono text-[11px] text-foreground"
                >
                  {chip}
                </span>
              ))}
            </div>
            <PipAgentFace
              mood={card.id === 'output' ? 'success' : card.id === 'market' ? 'playful' : 'working'}
              color={card.id === 'output' ? 'emerald' : card.id === 'market' ? 'marigold' : 'cobalt'}
              size={68}
              interactive
            />
          </div>
        </div>

        <GraphicsStageScene scene={card.id} />
      </motion.article>
    </div>
  );
}

export function SymmetryStackAndToolsSections() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      {/* Band 4 — Sticky 3-Card Stack (Symmetry DoesTheWork / Stack_stack + Graphics_stage) */}
      <section className="mx-auto max-w-[1140px] px-4 py-16 sm:py-24">
        <div className="z-[1] grid gap-4 bg-background/90 pb-6 pt-2 backdrop-blur-xs md:grid-cols-2 md:items-end lg:sticky lg:top-[72px]">
          <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] sm:text-[42px]">
            <SymClipLine>TractionDiff runs</SymClipLine>
            <SymClipLine delay={0.09}>the GTM audit.</SymClipLine>
          </h2>
          <SymFadeUp delay={0.18}>
            <p className="max-w-[440px] text-[15px] leading-relaxed text-muted-foreground sm:text-[16px]">
              Three checkpointed stages turn raw code and website copy into verifiable buyer intelligence.
            </p>
          </SymFadeUp>
        </div>

        <div className="relative z-[2] mt-4 pb-12">
          {STACK_CARDS.map((card, idx) => (
            <StackCardItem key={card.step} card={card} index={idx} />
          ))}
        </div>
      </section>

      {/* Band 5 — Isometric Tool Field (Symmetry Integrations / Bands_stage) */}
      <section id="integrations" className="mx-auto max-w-[1080px] scroll-mt-24 px-4 py-16 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[560px]">
            <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.035em] sm:text-[42px]">
              <SymClipLine>Matched to the tools</SymClipLine>
              <SymClipLine delay={0.09}>your stack needs.</SymClipLine>
            </h2>
            <SymFadeUp delay={0.18}>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
                Explores {TOOLS_CATALOG.length} cataloged SaaS, analytics, legal, and creative tools against gaps found in your scan.
              </p>
            </SymFadeUp>
          </div>
          <Link href="/tools" className="sym-link-rule inline-flex min-h-10 items-center gap-1 text-[13px] font-semibold text-foreground">
            Browse all {TOOLS_CATALOG.length} tools <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="relative mt-8 overflow-hidden rounded-[32px] border border-border bg-muted py-10">
          {/* Animated grid entrance */}
          <motion.svg
            viewBox="0 0 800 320"
            aria-hidden="true"
            initial={reduceMotion ? false : { opacity: 0, transform: 'translate3d(0, 24px, 0)' }}
            whileInView={{ opacity: 0.75, transform: 'translate3d(0, 0, 0)' }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 1.2, ease: SYMMETRY_EASE_EXPO }}
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <pattern id="sym-bands-grid" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--border)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="800" height="320" fill="url(#sym-bands-grid)" />
          </motion.svg>

          {/* Drifting isometric bands with drop-in + hover lift */}
          <div className="mobbin-marquee-mask relative z-10 space-y-5 overflow-hidden py-2">
            {[FIELD_ROW_1, FIELD_ROW_2].map((row, rowIdx) => (
              <div
                key={rowIdx}
                className={cn(
                  'flex w-max items-center gap-4',
                  rowIdx === 0 ? 'animate-mobbin-marquee' : 'animate-mobbin-marquee-reverse',
                )}
              >
                {[0, 1].map((dup) => (
                  <div key={dup} aria-hidden={dup === 1 || undefined} className="flex shrink-0 items-center gap-4 pr-4">
                    {row.map((tool, tileIdx) => (
                      <motion.div
                        key={`${dup}-${tool.name}`}
                        initial={reduceMotion ? false : { opacity: 0, transform: 'translate3d(0, -56px, 0)' }}
                        whileInView={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{
                          duration: 0.9,
                          delay: dup === 0 ? Math.min(tileIdx * 0.05, 0.45) : 0,
                          ease: SYMMETRY_EASE_QUINT,
                        }}
                        className="group relative"
                      >
                        <div className="rounded-2xl border border-border bg-card p-2.5 shadow-xs transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:shadow-md">
                          <ToolBrandIcon
                            name={tool.name}
                            primarySvgUrl={tool.primarySvgUrl}
                            fallbackFaviconUrl={tool.fallbackFaviconUrl}
                            size={52}
                            decorative
                            className="bg-muted/40"
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
