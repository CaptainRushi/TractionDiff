'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { SymClipLine, SymFadeUp } from '@/components/landing/symmetry-motion';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { TACTILE_THEME } from '@/lib/design/theme';
import { SYMMETRY_EASE_EXPO, SYMMETRY_EASE_QUINT } from '@/lib/design/tokens';
import { TOOLS_CATALOG } from '@/lib/design/tools-catalog';
import { cn } from '@/lib/utils';

// 2:1 isometric projection matrix matching Symmetry's Diagram_stage:
// sx = 520 + 0.83205 * x + 0.830139 * y
// sy = 260 - 0.5547  * x + 0.557556 * y
const CX = 520;
const CY = 260;
function iso(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.round((CX + 0.83205 * x + 0.830139 * y) * 10) / 10,
    y: Math.round((CY - 0.5547 * x + 0.557556 * y) * 10) / 10,
  };
}

function isoPath(points: ReadonlyArray<readonly [number, number]>): string {
  return points
    .map(([px, py], idx) => {
      const p = iso(px, py);
      return `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`;
    })
    .join(' ');
}

function toolIcon(id: string) {
  const found = TOOLS_CATALOG.find((t) => t.id === id);
  return found
    ? { primarySvgUrl: found.icon.primarySvgUrl, fallbackFaviconUrl: found.icon.fallbackFaviconUrl }
    : {
        primarySvgUrl: 'https://cdn.simpleicons.org/github',
        fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=github.com&sz=128',
      };
}

const ISO_SOURCES = [
  {
    id: 'github',
    label: 'GitHub',
    packet: '15 repo files mapped',
    gx: -185,
    gy: -75,
    wire: [[-185, -75], [-185, 0], [0, 0]] as const,
    color: TACTILE_THEME.cobalt,
    edgeColor: '#C7D4F0',
    tintClass: 'bg-info-tint text-info-text border-[#C7D4F0]',
    dotClass: 'bg-info',
    icon: toolIcon('github'),
    bobPeriod: '8.4s',
    bobPhase: '-0.6s',
  },
  {
    id: 'nextjs',
    label: 'Stack',
    packet: 'Missing HSTS & legal gap',
    gx: -55,
    gy: -200,
    wire: [[-55, -200], [-55, -75], [0, -75], [0, 0]] as const,
    color: TACTILE_THEME.marigold,
    edgeColor: '#F3DFAF',
    tintClass: 'bg-warning-tint text-warning-text border-[#F3DFAF]',
    dotClass: 'bg-warning',
    icon: toolIcon('vercel'),
    bobPeriod: '9.1s',
    bobPhase: '-1.9s',
  },
  {
    id: 'live-url',
    label: 'Live URL',
    packet: '5 pages audited',
    gx: 115,
    gy: -175,
    wire: [[115, -175], [115, 0], [0, 0]] as const,
    color: TACTILE_THEME.teal,
    edgeColor: '#B8DDD7',
    tintClass: 'bg-success-tint text-success-text border-[#B8DDD7]',
    dotClass: 'bg-success',
    icon: toolIcon('cloudflare'),
    bobPeriod: '8.8s',
    bobPhase: '-3.4s',
  },
  {
    id: 'reddit',
    label: 'Reddit',
    packet: '94/100 Postgres complaint',
    gx: 210,
    gy: -35,
    wire: [[210, -35], [85, -35], [85, 0], [0, 0]] as const,
    color: TACTILE_THEME.coral,
    edgeColor: '#F5C6BC',
    tintClass: 'bg-danger-tint text-danger-text border-[#F5C6BC]',
    dotClass: 'bg-danger',
    icon: {
      primarySvgUrl: 'https://cdn.simpleicons.org/reddit',
      fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=reddit.com&sz=128',
    },
    bobPeriod: '9.5s',
    bobPhase: '-4.8s',
  },
  {
    id: 'hn',
    label: 'Hacker News',
    packet: 'Show HN thread matched',
    gx: 215,
    gy: 105,
    wire: [[215, 105], [215, 0], [0, 0]] as const,
    color: TACTILE_THEME.marigold,
    edgeColor: '#F3DFAF',
    tintClass: 'bg-warning-tint text-warning-text border-[#F3DFAF]',
    dotClass: 'bg-warning',
    icon: {
      primarySvgUrl: 'https://cdn.simpleicons.org/ycombinator',
      fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=news.ycombinator.com&sz=128',
    },
    bobPeriod: '8.6s',
    bobPhase: '-2.7s',
  },
  {
    id: 'x',
    label: 'X Threads',
    packet: 'Active pain signal scored',
    gx: 65,
    gy: 195,
    wire: [[65, 195], [65, 70], [0, 70], [0, 0]] as const,
    color: TACTILE_THEME.cobalt,
    edgeColor: '#C7D4F0',
    tintClass: 'bg-info-tint text-info-text border-[#C7D4F0]',
    dotClass: 'bg-info',
    icon: {
      primarySvgUrl: 'https://cdn.simpleicons.org/x',
      fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=x.com&sz=128',
    },
    bobPeriod: '9.2s',
    bobPhase: '-5.5s',
  },
  {
    id: 'stripe',
    label: 'Billing',
    packet: 'Pricing & funnel audited',
    gx: -165,
    gy: 95,
    wire: [[-165, 95], [-75, 95], [-75, 0], [0, 0]] as const,
    color: TACTILE_THEME.teal,
    edgeColor: '#B8DDD7',
    tintClass: 'bg-success-tint text-success-text border-[#B8DDD7]',
    dotClass: 'bg-success',
    icon: toolIcon('stripe'),
    bobPeriod: '8.9s',
    bobPhase: '-6.2s',
  },
] as const;

const PILLAR_CARDS = [
  {
    eyebrow: '01 · EVIDENCE AUDIT',
    title: '100-Point Audit',
    lines: ['Eight weighted pillars check domain,', 'headers, legal pages, and clarity.'],
    badge: '62 / 100',
    badgeTone: 'bg-warning-tint text-warning-text',
    previewRows: [
      { label: 'Positioning clarity', value: '12 / 15', tone: 'bg-success' },
      { label: 'Security posture', value: '8 / 15', tone: 'bg-danger' },
    ],
    delay: 0,
    floatPeriod: '9.02s',
    floatAmp: '-3px',
    floatPhase: '0s',
  },
  {
    eyebrow: '02 · ZERO-BUZZWORD COPY',
    title: 'Hero Copy Diff',
    lines: ['Replaces vague buzzwords with concrete', 'buyer outcomes and ready JSX export.'],
    badge: 'JSX Diff',
    badgeTone: 'bg-info-tint text-info-text',
    previewRows: [
      { label: 'Before: Analytics for everyone', value: 'Flagged', tone: 'bg-danger' },
      { label: 'After: Ship faster Postgres', value: 'Verified', tone: 'bg-success' },
    ],
    delay: 0.12,
    floatPeriod: '9.02s',
    floatAmp: '-4px',
    floatPhase: '-1.6s',
  },
  {
    eyebrow: '03 · FEATURE TRIAGE',
    title: 'Required vs. Waste',
    lines: ['Cuts low-value backlog builds and sets', 'hard stop-loss caps before ad spend.'],
    badge: '14h saved',
    badgeTone: 'bg-success-tint text-success-text',
    previewRows: [
      { label: '+ Required to close trial', value: 'Keep', tone: 'bg-success' },
      { label: '− Premature admin settings', value: 'Cut', tone: 'bg-warning' },
    ],
    delay: 0.12,
    floatPeriod: '9.02s',
    floatAmp: '-5px',
    floatPhase: '-3.1s',
  },
  {
    eyebrow: '04 · LIVE PAIN RADAR',
    title: 'Buyer Replies Ready',
    lines: ['Surfaces active threads with source URLs', 'and editable peer-reply drafts.'],
    badge: 'Sample 94/100',
    badgeTone: 'bg-warning-tint text-warning-text',
    previewRows: [
      { label: 'r/SaaS · Postgres billing', value: 'Drafted', tone: 'bg-info' },
      { label: 'Show HN · Trial drop-off', value: 'Queued', tone: 'bg-success' },
    ],
    delay: 0.24,
    floatPeriod: '9.02s',
    floatAmp: '-3px',
    floatPhase: '-4.5s',
  },
] as const;

export function SymmetryRoutingAndMatrixSections() {
  const reduceMotion = useReducedMotion();
  const stageOuterRef = useRef<HTMLDivElement>(null);
  const stageInView = useInView(stageOuterRef, { once: false, amount: 'some' });
  const [stageWidth, setStageWidth] = useState(1040);
  const [activeIndex, setActiveIndex] = useState(0);
  const [previewCycle, setPreviewCycle] = useState(0);
  const [phase, setPhase] = useState<'lift' | 'travel' | 'absorb'>('lift');

  useEffect(() => {
    const el = stageOuterRef.current;
    if (!el) return;
    const measure = () => setStageWidth(el.clientWidth || 1040);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduceMotion || !stageInView) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setPhase('travel'), 480));
    timers.push(setTimeout(() => setPhase('absorb'), 1950));
    timers.push(
      setTimeout(() => {
        setPhase('lift');
        setActiveIndex((prev) => (prev + 1) % ISO_SOURCES.length);
        setPreviewCycle((c) => c + 1);
      }, 2750),
    );

    return () => timers.forEach(clearTimeout);
  }, [activeIndex, previewCycle, reduceMotion, stageInView]);

  const activeSource = ISO_SOURCES[activeIndex];
  const activeStartPt = iso(activeSource.gx, activeSource.gy);
  const midPt = iso(activeSource.gx * 0.64, activeSource.gy * 0.64);
  const scale = Math.max(0.56, Math.min(1, stageWidth / 1040));
  const stageHeight = Math.round(520 * scale);
  const offsetX = Math.round((stageWidth - 1040 * scale) / 2);

  // Build isometric diamond grid lines
  const gridRange = [-260, -210, -160, -110, -60, -10, 40, 90, 140, 190, 240];

  return (
    <>
      {/* Band 2 — Every Signal, From Everywhere (True 2:1 Isometric Diagram_stage) */}
      <section className="mx-auto max-w-[1140px] px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-[920px] grid gap-6 md:grid-cols-2 md:items-end">
          <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] sm:text-[44px]">
            <SymClipLine>Every signal,</SymClipLine>
            <SymClipLine delay={0.09}>from everywhere.</SymClipLine>
          </h2>
          <SymFadeUp delay={0.18}>
            <p className="max-w-[460px] text-[15px] leading-relaxed text-muted-foreground sm:text-[16px]">
              Repositories, live pages, stack dependencies, rival pricing, and buyer pain threads route into one structured 12-block diagnosis.
            </p>
          </SymFadeUp>
        </div>

        <SymFadeUp delay={0.22} distance={24}>
          <div
            ref={stageOuterRef}
            className="relative mx-auto mt-10 w-full max-w-[1040px] overflow-hidden rounded-[32px] border border-border bg-muted/65"
            style={{ height: stageHeight }}
          >
            {/* Radial edge fade matching Symmetry floor grid */}
            <div
              className="absolute top-0 origin-top-left"
              style={{
                left: offsetX,
                width: 1040,
                height: 520,
                transform: `scale(${scale})`,
              }}
            >
              {/* Isometric Diamond Floor + Orthogonal Circuit Wires */}
              <svg viewBox="0 0 1040 520" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
                <defs>
                  <radialGradient id="sym-floor-fade" cx="50%" cy="50%" r="52%">
                    <stop offset="45%" stopColor="white" stopOpacity="1" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </radialGradient>
                  <mask id="sym-floor-mask">
                    <rect width="1040" height="520" fill="url(#sym-floor-fade)" />
                  </mask>
                </defs>

                <g mask="url(#sym-floor-mask)" opacity="0.72">
                  {gridRange.map((g) => (
                    <g key={g}>
                      <path d={isoPath([[g, -280], [g, 280]])} stroke="var(--border-strong)" strokeWidth="0.9" fill="none" />
                      <path d={isoPath([[-280, g], [280, g]])} stroke="var(--border-strong)" strokeWidth="0.9" fill="none" />
                    </g>
                  ))}
                </g>

                {/* Orthogonal isometric circuit wires from all 7 tiles to center (0,0) */}
                {ISO_SOURCES.map((source, idx) => {
                  const isLive = idx === activeIndex;
                  const pathD = isoPath(source.wire);
                  return (
                    <g key={source.id}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke="var(--border-strong)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.55"
                      />
                      {/* Ambient slow pulse on idle secondary wires */}
                      {!isLive && !reduceMotion && idx % 2 === 0 && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke={source.color}
                          strokeWidth="2"
                          strokeDasharray="24 220"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity="0.4"
                          className="sym-pulse-wire"
                          style={
                            {
                              '--sym-wire-from': '244',
                              '--sym-wire-to': '0',
                              '--sym-every': '5.4s',
                              '--sym-at': `${-idx * 0.9}s`,
                            } as CSSProperties
                          }
                        />
                      )}
                      {/* Active drawn wire when source fires */}
                      {isLive && !reduceMotion && (
                        <motion.path
                          key={`active-wire-${source.id}-${activeIndex}-${previewCycle}`}
                          d={pathD}
                          fill="none"
                          stroke={source.color}
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0, opacity: 0.95 }}
                          animate={{ pathLength: [0, 1, 1], opacity: [0.95, 1, 0] }}
                          transition={{ duration: 2.55, times: [0, 0.22, 0.94], ease: SYMMETRY_EASE_QUINT }}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* 7 Isometric 3D Extruded Outer Source Tiles */}
              {ISO_SOURCES.map((source, idx) => {
                const pos = iso(source.gx, source.gy);
                const isLive = idx === activeIndex;
                return (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() => {
                      setPhase('lift');
                      setActiveIndex(idx);
                      setPreviewCycle((cycle) => cycle + 1);
                    }}
                    aria-label={`Preview signal from ${source.label}`}
                    style={{ left: pos.x, top: pos.y }}
                    className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <div
                      className="sym-drift relative"
                      style={
                        {
                          '--sym-period': source.bobPeriod,
                          '--sym-amp': '-4px',
                          '--sym-phase': source.bobPhase,
                        } as CSSProperties
                      }
                    >
                      {/* Isometric diamond halo ring */}
                      <div
                        className={cn(
                          'sym-iso-plane absolute -inset-3 rounded-[18px] border-2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          isLive ? 'scale-105 opacity-95' : 'opacity-35 group-hover:opacity-70',
                        )}
                        style={{
                          borderColor: source.color,
                          backgroundColor: isLive ? `${source.color}18` : 'transparent',
                        }}
                      />

                      {/* 3D Extruded isometric tile body */}
                      <div
                        className="sym-iso-plane relative flex size-[76px] items-center justify-center rounded-[16px] border-2 border-white bg-card transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
                        style={{
                          boxShadow: `-6px 6px 0 0 ${source.edgeColor}, -16px 18px 28px -8px rgba(28, 27, 24, 0.16)`,
                        }}
                      >
                        <ToolBrandIcon
                          name={source.label}
                          primarySvgUrl={source.icon.primarySvgUrl}
                          fallbackFaviconUrl={source.icon.fallbackFaviconUrl}
                          size={42}
                          decorative
                          className="bg-transparent shadow-none"
                        />
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Central 3D Extruded TractionDiff Hub Slab */}
              <div
                style={{ left: CX, top: CY }}
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
              >
                {/* Breathing isometric diamond aura */}
                <div
                  aria-hidden="true"
                  className="sym-iso-plane sym-breathe absolute -inset-6 rounded-[28px] border border-info/25 bg-info-tint/35"
                />

                <motion.div
                  animate={
                    reduceMotion
                      ? undefined
                      : phase === 'absorb'
                        ? { scale: [1, 1.07, 1] }
                        : { scale: 1 }
                  }
                  transition={{ duration: 0.55, ease: SYMMETRY_EASE_QUINT }}
                  className="sym-drift relative"
                  style={{ '--sym-period': '8.2s', '--sym-amp': '-3px', '--sym-phase': '-1.2s' } as CSSProperties}
                >
                  <div
                    className="sym-iso-plane flex size-[126px] items-center justify-center rounded-[24px] border-2 border-white bg-card"
                    style={{
                      boxShadow: '-9px 9px 0 0 #E5E0D8, -26px 28px 46px -10px rgba(28, 27, 24, 0.20)',
                    }}
                  >
                    <svg width="68" height="68" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                      <path d="M19 1H10a9 9 0 0 0 0 18h9V1Z" fill={TACTILE_THEME.cobalt} />
                      <circle cx="30" cy="10" r="9" fill={TACTILE_THEME.teal} />
                      <circle cx="10" cy="30" r="9" fill={TACTILE_THEME.marigold} />
                      <rect x="21" y="21" width="18" height="18" rx="5" fill={TACTILE_THEME.coral} />
                    </svg>
                  </div>
                </motion.div>
              </div>

              {/* Floating 3D Extruded Isometric Signal Pill + Detached Cast Shadow (z-30 so text never clips behind hub) */}
              {!reduceMotion && (
                <motion.div
                  key={`iso-pill-${activeSource.id}-${activeIndex}-${previewCycle}`}
                  initial={{
                    left: activeStartPt.x,
                    top: activeStartPt.y,
                    opacity: 0,
                    scale: 0.65,
                    y: 0,
                  }}
                  animate={
                    phase === 'lift'
                      ? {
                          left: activeStartPt.x,
                          top: activeStartPt.y,
                          opacity: 1,
                          scale: 1,
                          y: -36,
                        }
                      : phase === 'travel'
                        ? {
                            left: midPt.x,
                            top: midPt.y,
                            opacity: 1,
                            scale: 1,
                            y: -38,
                          }
                        : {
                            left: CX,
                            top: CY,
                            opacity: 0,
                            scale: 0.35,
                            y: 0,
                          }
                  }
                  transition={{
                    duration: phase === 'absorb' ? 0.55 : phase === 'travel' ? 1.05 : 0.45,
                    ease: phase === 'absorb' ? [0.55, 0, 0.75, 0.4] : SYMMETRY_EASE_QUINT,
                  }}
                  className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
                >
                  {/* Detached shadow plane beneath lifted pill */}
                  <div
                    aria-hidden="true"
                    className="sym-iso-plane absolute inset-x-3 top-7 h-5 rounded-full bg-foreground/15 blur-[6px]"
                  />
                  {/* Extruded isometric pill */}
                  <div
                    className="sym-iso-plane sym-extruded-pill relative flex items-center gap-2 whitespace-nowrap px-4 py-2 text-[12px] font-semibold text-foreground"
                    style={{ '--sym-edge': activeSource.edgeColor } as CSSProperties}
                  >
                    <span className={cn('size-2 rounded-full', activeSource.dotClass)} aria-hidden="true" />
                    <span>{activeSource.packet}</span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Bottom caption strip anchored to outer stage so it never clips on mobile */}
            <div className="pointer-events-none absolute bottom-3 left-3 z-30 flex max-w-[calc(100%-24px)] items-center gap-2 truncate rounded-full border border-border bg-card/95 px-3 py-1.5 text-[11px] text-muted-foreground shadow-xs sm:bottom-4 sm:left-5">
              <span className={cn('size-2 shrink-0 rounded-full', activeSource.dotClass)} aria-hidden="true" />
              <span className="shrink-0 font-semibold text-foreground">{activeSource.label}</span>
              <span aria-hidden="true">→</span>
              <span className="truncate font-mono text-[10px]">{activeSource.packet}</span>
            </div>
          </div>
        </SymFadeUp>
      </section>

      {/* Band 3 — 2x2 Staggered Feature Pillars (Symmetry TaskList / Card_card) */}
      <section className="mx-auto max-w-[1080px] px-4 pb-20 sm:pb-28">
        <div className="max-w-[560px]">
          <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.035em] sm:text-[42px]">
            <SymClipLine>Evidence first.</SymClipLine>
            <SymClipLine delay={0.09}>Guesses deleted.</SymClipLine>
          </h2>
          <SymFadeUp delay={0.18}>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              Every recommendation links back to a file path, scraped page, or public buyer complaint.
            </p>
          </SymFadeUp>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2">
          {PILLAR_CARDS.map((card) => (
            <motion.article
              key={card.title}
              initial={reduceMotion ? false : { opacity: 0, transform: 'translate3d(0, 48px, 0)' }}
              whileInView={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.85, delay: card.delay, ease: SYMMETRY_EASE_EXPO }}
              className="sym-card-hover relative overflow-hidden rounded-[28px] border border-border bg-muted p-5 sm:p-7"
            >
              {/* Diagonal clip-path grid sweep */}
              <motion.svg
                viewBox="0 0 320 200"
                aria-hidden="true"
                initial={
                  reduceMotion
                    ? false
                    : { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0.3 }
                }
                whileInView={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: 0.65 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 1.0, delay: card.delay + 0.15, ease: SYMMETRY_EASE_EXPO }}
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <pattern id={`card-grid-${card.title.replace(/\s+/g, '')}`} width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--border)" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect width="320" height="200" fill={`url(#card-grid-${card.title.replace(/\s+/g, '')})`} />
              </motion.svg>

              <div className="sym-card-face relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-medium tracking-wider text-ink-muted">
                    {card.eyebrow}
                  </span>
                  <span className={cn('rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium', card.badgeTone)}>
                    {card.badge}
                  </span>
                </div>

                <h3 className="mt-3 text-[22px] font-bold tracking-[-0.025em] text-foreground">
                  <SymClipLine delay={card.delay + 0.08}>{card.title}</SymClipLine>
                </h3>

                <div className="mt-2 space-y-0.5 text-[14px] leading-relaxed text-muted-foreground">
                  {card.lines.map((line, i) => (
                    <SymFadeUp key={line} delay={card.delay + 0.2 + i * 0.07} distance={14}>
                      <p>{line}</p>
                    </SymFadeUp>
                  ))}
                </div>

                {/* Floating foreground preview layer */}
                <div
                  className="sym-card-lead sym-drift mt-5 space-y-2 rounded-[20px] border border-border bg-card p-3.5 shadow-xs"
                  style={
                    {
                      '--sym-period': card.floatPeriod,
                      '--sym-amp': card.floatAmp,
                      '--sym-phase': card.floatPhase,
                    } as CSSProperties
                  }
                >
                  {card.previewRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2 rounded-xl bg-muted/60 px-3 py-2 text-[12px]"
                    >
                      <span className="truncate font-medium text-foreground">{row.label}</span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                        <span className={cn('size-2 rounded-full', row.tone)} aria-hidden="true" />
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </>
  );
}
