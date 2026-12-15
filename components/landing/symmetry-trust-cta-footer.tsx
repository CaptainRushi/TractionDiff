'use client';

import Link from 'next/link';
import { useRef, type CSSProperties } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Eye, LockKeyhole, ShieldCheck, Trash2 } from 'lucide-react';
import { TractionDiffMark } from '@/components/brand/traction-diff-mark';
import { Logo } from '@/components/shared/logo';
import { SymClipLine, SymFadeUp, SymWashLink } from '@/components/landing/symmetry-motion';
import { SYMMETRY_EASE_EXPO, SYMMETRY_EASE_QUINT } from '@/lib/design/tokens';
import { cn } from '@/lib/utils';

const WORKFLOW_NODES = [
  { label: 'Codebase X-Ray', role: 'Evaluator', tone: 'bg-info', tint: 'bg-info-tint text-info-text', dx: -10, dy: -3, period: '9.02s', phase: '0s' },
  { label: 'Hero Copy Diff', role: 'Copywriter', tone: 'bg-success', tint: 'bg-success-tint text-success-text', dx: 10, dy: -3, period: '9.02s', phase: '-2.2s' },
  { label: 'Pain Radar', role: 'Scraper', tone: 'bg-warning', tint: 'bg-warning-tint text-warning-text', dx: -10, dy: 3, period: '9.02s', phase: '-4.4s' },
  { label: 'Rival Matrix', role: 'Scout', tone: 'bg-danger', tint: 'bg-danger-tint text-danger-text', dx: 10, dy: 3, period: '9.02s', phase: '-6.1s' },
] as const;

const SECURITY_PILLARS = [
  { icon: Eye, title: 'Read-only access', body: 'Repository scans inspect up to 15 selected files without ever writing commits.' },
  { icon: ShieldCheck, title: 'Zero auto-posting', body: 'Every peer reply and DM stays a draft you review, edit, and send yourself.' },
  { icon: LockKeyhole, title: 'Redacted excerpts', body: 'Secrets and credentials are stripped before model submission and server-gated by RLS.' },
  { icon: Trash2, title: 'One-click delete', body: 'Delete any project to permanently remove its report blocks, signals, and history.' },
] as const;

const WORDMARK_LETTERS = ['T', 'r', 'a', 'c', 't', 'i', 'o', 'n', 'D', 'i', 'f', 'f'] as const;

export function SymmetryTrustSections() {
  const reduceMotion = useReducedMotion();

  const clusterRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: clusterScroll } = useScroll({
    target: clusterRef,
    offset: ['start end', 'end start'],
  });
  const spreadFactor = useTransform(clusterScroll, [0, 0.5, 1], [0, 1, 0.6]);
  const spreadLeft = useTransform(spreadFactor, (v) => (reduceMotion ? 0 : -10 * v));
  const spreadRight = useTransform(spreadFactor, (v) => (reduceMotion ? 0 : 10 * v));

  const securityRef = useRef<HTMLElement>(null);
  const { scrollYProgress: secScroll } = useScroll({
    target: securityRef,
    offset: ['start end', 'end start'],
  });
  const secLineY = useTransform(secScroll, [0, 1], [reduceMotion ? 0 : 10, reduceMotion ? 0 : -10]);

  return (
    <>
      {/* Band 7 — Team / Workflow Cluster (Symmetry Multiplayer_root) */}
      <section className="mx-auto max-w-[1080px] px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-[600px] text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-[11px] font-medium text-foreground">
            <span className="relative flex size-2 items-center justify-center" aria-hidden="true">
              <span className="sym-pulse-ring absolute inset-0 rounded-full bg-success" />
              <span className="relative size-2 rounded-full bg-success" />
            </span>
            <span>Human-in-the-loop · Read-only scan</span>
          </div>

          <h2 className="mt-4 text-[32px] font-bold leading-[1.08] tracking-[-0.035em] sm:text-[42px]">
            <SymClipLine>Built for solo founders.</SymClipLine>
            <SymClipLine delay={0.09}>Clear for your whole team.</SymClipLine>
          </h2>
          <SymFadeUp delay={0.18}>
            <p className="mx-auto mt-4 max-w-[460px] text-[15px] leading-relaxed text-muted-foreground">
              Four linked views align product, copy, competitors, and buyer outreach inside one workspace.
            </p>
          </SymFadeUp>
        </div>

        <div ref={clusterRef} className="relative mx-auto mt-10 max-w-[680px] rounded-[32px] border border-border bg-muted p-6 sm:p-10">
          <svg viewBox="0 0 600 180" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-60">
            <line x1="160" y1="60" x2="440" y2="60" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="4 4" />
            <line x1="160" y1="120" x2="440" y2="120" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="4 4" />
            <line x1="300" y1="40" x2="300" y2="140" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="4 4" />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {WORKFLOW_NODES.map((node) => (
              <motion.div
                key={node.label}
                style={{ x: node.dx < 0 ? spreadLeft : spreadRight }}
              >
                <div
                  className="sym-drift flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3.5 shadow-xs"
                  style={
                    {
                      '--sym-period': node.period,
                      '--sym-amp': '-2px',
                      '--sym-phase': node.phase,
                    } as CSSProperties
                  }
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="relative flex size-3 shrink-0 items-center justify-center" aria-hidden="true">
                      <span className={cn('sym-node-pulse size-2.5 rounded-full', node.tone)} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-foreground">{node.label}</p>
                      <p className="font-mono text-[10px] text-ink-muted">{node.role}</p>
                    </div>
                  </div>
                  <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px]', node.tint)}>
                    Linked
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 8 — Private & Read-Only Security (Symmetry Security_root in TractionDiff Espresso Ink) */}
      <section ref={securityRef} id="security" className="mx-auto max-w-[1080px] scroll-mt-24 px-4 py-12 sm:py-16">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, transform: 'translate3d(0, 24px, 0)' }}
          whileInView={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.8, ease: SYMMETRY_EASE_EXPO }}
          className="relative overflow-hidden rounded-[32px] bg-foreground px-6 py-14 text-card sm:px-12 sm:py-20"
        >
          {/* Radiating chevron SVG line draw + scroll parallax */}
          <motion.svg
            style={{ y: secLineY }}
            viewBox="0 0 1100 420"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[360px] w-full opacity-35"
          >
            <motion.line
              x1="550"
              y1="20"
              x2="550"
              y2="340"
              stroke="rgba(250, 248, 245, 0.45)"
              strokeWidth="1.2"
              initial={reduceMotion ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 1.1, delay: 0.1, ease: SYMMETRY_EASE_EXPO }}
            />
            {[1, 2, 3, 4, 5].map((ray) => {
              const offset = ray * 85;
              return (
                <motion.path
                  key={ray}
                  d={`M ${550 - offset} 340 L 550 ${180 - ray * 22} L ${550 + offset} 340`}
                  fill="none"
                  stroke="rgba(250, 248, 245, 0.32)"
                  strokeWidth="1"
                  initial={reduceMotion ? false : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 1.5, delay: 0.14 + ray * 0.08, ease: SYMMETRY_EASE_EXPO }}
                />
              );
            })}
          </motion.svg>

          <div className="relative z-10 mx-auto max-w-[560px] text-center">
            <div
              className="sym-drift mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10"
              style={{ '--sym-period': '9.02s', '--sym-amp': '-3px', '--sym-phase': '-1s' } as CSSProperties}
            >
              <TractionDiffMark size={34} />
            </div>

            <h2 className="text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-card sm:text-[42px]">
              <SymClipLine>Private and read-only.</SymClipLine>
            </h2>
            <SymFadeUp delay={0.16}>
              <p className="mx-auto mt-4 max-w-[440px] text-[15px] leading-relaxed text-card/75">
                Strict Supabase row-level security, secret scrubbing before AI prompts, and zero social account posting.
              </p>
            </SymFadeUp>
          </div>

          <div className="relative z-10 mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SECURITY_PILLARS.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={reduceMotion ? false : { opacity: 0, transform: 'translate3d(0, 18px, 0)' }}
                  whileInView={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.7, delay: 0.15 + i * 0.08, ease: SYMMETRY_EASE_QUINT }}
                  className="rounded-2xl border border-white/12 bg-white/5 p-5"
                >
                  <Icon className="size-5 text-card/90" aria-hidden="true" />
                  <h3 className="mt-3 text-[14px] font-semibold text-card">{item.title}</h3>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-card/70">{item.body}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>
    </>
  );
}

export function SymmetryFinalCtaSection() {
  const reduceMotion = useReducedMotion();
  const ctaRef = useRef<HTMLElement>(null);
  const { scrollYProgress: ctaScroll } = useScroll({
    target: ctaRef,
    offset: ['start end', 'center center'],
  });
  const pillarRiseOuter = useTransform(ctaScroll, [0, 1], [reduceMotion ? 0 : 180, 0]);
  const pillarRiseInner = useTransform(ctaScroll, [0, 1], [reduceMotion ? 0 : 110, 0]);

  return (
    <>
      {/* Band 10 — Final CTA with Scroll-Rising Pillars + Continuous Bob (Symmetry FinalCTA_root) */}
      <section ref={ctaRef} id="cta" className="relative overflow-hidden border-t border-border bg-background py-24 sm:py-32">
        {/* Left & Right rising tactile paper-grain pillars */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto flex max-w-[1160px] items-end justify-between px-4">
          <motion.div style={{ y: pillarRiseOuter }} className="hidden items-end gap-3 md:flex">
            <div
              className="sym-drift h-[170px] w-16 rounded-t-full bg-info [filter:url(#tactile-paper-grain)]"
              style={{ '--sym-period': '7.4s', '--sym-amp': '-4px', '--sym-phase': '-3.6s' } as CSSProperties}
            />
            <motion.div style={{ y: pillarRiseInner }}>
              <div
                className="sym-drift h-[115px] w-14 rounded-t-full bg-warning [filter:url(#tactile-paper-grain)]"
                style={{ '--sym-period': '8.8s', '--sym-amp': '-3px', '--sym-phase': '-5.2s' } as CSSProperties}
              />
            </motion.div>
          </motion.div>

          <motion.div style={{ y: pillarRiseOuter }} className="hidden items-end gap-3 md:flex">
            <motion.div style={{ y: pillarRiseInner }}>
              <div
                className="sym-drift h-[120px] w-14 rounded-t-full bg-success [filter:url(#tactile-paper-grain)]"
                style={{ '--sym-period': '9.2s', '--sym-amp': '-3px', '--sym-phase': '-7.1s' } as CSSProperties}
              />
            </motion.div>
            <div
              className="sym-drift h-[175px] w-16 rounded-t-[24px] bg-danger [filter:url(#tactile-paper-grain)]"
              style={{ '--sym-period': '6.8s', '--sym-amp': '-4px', '--sym-phase': '-9.4s' } as CSSProperties}
            />
          </motion.div>
        </div>

        <div className="relative z-10 mx-auto max-w-[640px] px-4 text-center">
          <h2 className="text-[36px] font-bold leading-[1.06] tracking-[-0.04em] text-foreground sm:text-[52px]">
            <SymClipLine>Your code is shipped.</SymClipLine>
            <SymClipLine delay={0.09}>Now find your buyers.</SymClipLine>
          </h2>
          <SymFadeUp delay={0.18}>
            <p className="mx-auto mt-4 max-w-[440px] text-[15px] leading-relaxed text-muted-foreground sm:text-[16px]">
              Run a free read-only scan on your repo or SaaS URL and inspect your product X-ray and 100-point audit in minutes.
            </p>
          </SymFadeUp>
          <SymFadeUp delay={0.28}>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <SymWashLink
                href="/app/new"
                washClassName="bg-white/15"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-7 text-[14px] font-semibold text-primary-foreground"
              >
                Start free scan
              </SymWashLink>
              <Link
                href="/design-check/report"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-border bg-card px-6 text-[14px] font-medium text-foreground transition hover:bg-muted active:scale-[0.97]"
              >
                Explore sample report
              </Link>
            </div>
          </SymFadeUp>
        </div>
      </section>
    </>
  );
}

export function SymmetryAnimatedFooter() {
  const reduceMotion = useReducedMotion();

  return (
    <footer className="overflow-hidden border-t border-border bg-background pt-12">
      <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, transform: 'translate3d(0, 10px, 0)' }}
          whileInView={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, ease: SYMMETRY_EASE_EXPO }}
        >
          <Link href="/" aria-label="TractionDiff home">
            <Logo />
          </Link>
        </motion.div>

        <div className="flex flex-wrap gap-6 text-xs text-muted-foreground">
          <Link href="/tools" className="sym-link-rule py-1 hover:text-foreground">
            Tools Directory
          </Link>
          <Link href="/pricing" className="sym-link-rule py-1 hover:text-foreground">
            Pricing
          </Link>
          <Link href="/design-check/report" className="sym-link-rule py-1 hover:text-foreground">
            Sample Report
          </Link>
          <Link href="/app" className="sym-link-rule py-1 hover:text-foreground">
            Workspace
          </Link>
        </div>
      </div>

      {/* Oversized Footer Wordmark Strip (Symmetry Footer_strip) */}
      <div aria-hidden="true" className="mx-auto mt-10 max-w-[1280px] select-none overflow-hidden px-4 pb-4">
        <div className="flex items-baseline justify-center gap-[0.01em] text-[clamp(3.25rem,13.5vw,10.5rem)] font-bold leading-[0.86] tracking-[-0.045em] text-foreground/[0.08]">
          {WORDMARK_LETTERS.map((char, idx) => (
            <motion.span
              key={`${char}-${idx}`}
              initial={reduceMotion ? false : { opacity: 0, transform: 'translate3d(0, 48%, 0)' }}
              whileInView={{ opacity: 1, transform: 'translate3d(0, 0, 0)' }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.8, delay: idx * 0.035, ease: SYMMETRY_EASE_EXPO }}
              className="inline-block"
            >
              {char}
            </motion.span>
          ))}
        </div>
      </div>
    </footer>
  );
}
