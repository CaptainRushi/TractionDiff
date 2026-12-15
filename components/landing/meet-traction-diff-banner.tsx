'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SymClipLine, SymFadeUp } from '@/components/landing/symmetry-motion';
import { TACTILE_THEME } from '@/lib/design/theme';
import { SYMMETRY_EASE_OVERSHOOT, SYMMETRY_EASE_QUINT } from '@/lib/design/tokens';
import { cn } from '@/lib/utils';

const QUADRANT_PIECES = [
  { key: 'cobalt', dx: -1, dy: -1, shapeClass: 'rounded-l-full bg-info', delay: 0.06, floatPeriod: '8.4s', floatPhase: '-0.8s' },
  { key: 'teal', dx: 1, dy: -1, shapeClass: 'rounded-full bg-success', delay: 0.14, floatPeriod: '9.2s', floatPhase: '-2.6s' },
  { key: 'marigold', dx: -1, dy: 1, shapeClass: 'rounded-full bg-warning', delay: 0.22, floatPeriod: '9.8s', floatPhase: '-4.9s' },
  { key: 'coral', dx: 1, dy: 1, shapeClass: 'rounded-[28%] bg-danger', delay: 0.3, floatPeriod: '8.9s', floatPhase: '-6.3s' },
] as const;

export function MeetTractionDiffBanner() {
  const reduceMotion = useReducedMotion();
  const [parted, setParted] = useState(false);

  return (
    <section className="mx-auto max-w-[1080px] px-4 py-20 sm:py-28">
      <div className="relative grid items-center gap-10 rounded-[32px] border border-border bg-muted p-7 sm:p-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <div className="flex items-center gap-2.5 text-[20px] font-medium tracking-[-0.02em]">
            <span>Meet</span>
            <span className="inline-flex items-center gap-2">
              <svg width="24" height="24" viewBox="0 0 40 40" fill="none" aria-hidden="true" className="shrink-0">
                <motion.path
                  d="M19 1H10a9 9 0 0 0 0 18h9V1Z"
                  fill={TACTILE_THEME.cobalt}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.45, delay: 0.05, ease: SYMMETRY_EASE_OVERSHOOT }}
                />
                <motion.circle
                  cx="30"
                  cy="10"
                  r="9"
                  fill={TACTILE_THEME.teal}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.45, delay: 0.11, ease: SYMMETRY_EASE_OVERSHOOT }}
                />
                <motion.circle
                  cx="10"
                  cy="30"
                  r="9"
                  fill={TACTILE_THEME.marigold}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.45, delay: 0.17, ease: SYMMETRY_EASE_OVERSHOOT }}
                />
                <motion.rect
                  x="21"
                  y="21"
                  width="18"
                  height="18"
                  rx="5"
                  fill={TACTILE_THEME.coral}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.45, delay: 0.23, ease: SYMMETRY_EASE_OVERSHOOT }}
                />
              </svg>
              <span>TractionDiff</span>
            </span>
          </div>

          <h2 className="mt-3 text-[30px] font-bold leading-[1.14] tracking-[-0.035em] sm:text-[38px]">
            <SymClipLine>Your GTM engine for</SymClipLine>
            <SymClipLine delay={0.09}>shipped code</SymClipLine>
          </h2>

          <SymFadeUp delay={0.18}>
            <p className="mt-5 max-w-[440px] text-[14px] leading-[1.75] text-muted-foreground sm:text-[15px]">
              Distribution fails when you build in the dark. TractionDiff scans your repo and site, scores 100 audit points, maps competitor gaps, and drafts replies to real buyers.
            </p>
          </SymFadeUp>
        </div>

        <button
          type="button"
          aria-label="Animate TractionDiff geometric mark"
          onMouseEnter={() => setParted(true)}
          onMouseLeave={() => setParted(false)}
          onClick={() => setParted((current) => !current)}
          className="mx-auto grid w-full max-w-[280px] grid-cols-2 gap-3.5 cursor-pointer bg-transparent md:col-span-5 md:-my-20 md:-mr-14 md:ml-auto lg:max-w-[320px]"
        >
          {QUADRANT_PIECES.map((piece) => (
            <motion.div
              key={piece.key}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.86 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.65, delay: piece.delay, ease: SYMMETRY_EASE_QUINT }}
              className="aspect-square"
            >
              <div
                className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform:
                    parted && !reduceMotion
                      ? `translate3d(${piece.dx * 8}px, ${piece.dy * 8}px, 0)`
                      : 'translate3d(0, 0, 0)',
                }}
              >
                <div
                  className={cn('h-full w-full [filter:url(#tactile-paper-grain)] sym-drift', piece.shapeClass)}
                  style={
                    {
                      '--sym-period': piece.floatPeriod,
                      '--sym-amp': '-4px',
                      '--sym-phase': piece.floatPhase,
                    } as React.CSSProperties
                  }
                />
              </div>
            </motion.div>
          ))}
        </button>
      </div>
    </section>
  );
}
