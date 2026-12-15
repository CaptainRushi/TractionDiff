'use client';

import type { CSSProperties } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { TACTILE_THEME as colors } from '@/lib/design/theme';

function riseStyle(rise: number, dur: number, at: number): CSSProperties {
  return {
    '--sym-rise': `${rise}px`,
    '--sym-dur': `${dur}s`,
    '--sym-at': `${at}s`,
  } as CSSProperties;
}

function driftStyle(period: number, amp: number, phase: number): CSSProperties {
  return {
    '--sym-period': `${period}s`,
    '--sym-amp': `${amp}px`,
    '--sym-phase': `${phase}s`,
  } as CSSProperties;
}

export function PaperSculpture() {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const backY = useTransform(scrollY, [0, 700], [0, reduceMotion ? 0 : 28]);
  const midY = useTransform(scrollY, [0, 700], [0, reduceMotion ? 0 : 14]);
  const frontY = useTransform(scrollY, [0, 700], [0, reduceMotion ? 0 : -12]);

  return (
    <svg viewBox="0 0 1040 500" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="paper-blue" x1="0" x2="1"><stop stopColor="#294681" /><stop offset="0.5" stopColor={colors.cobalt} /><stop offset="1" stopColor="#274582" /></linearGradient>
        <linearGradient id="paper-gold" x1="0" x2="1"><stop stopColor="#CB8D2B" /><stop offset="0.45" stopColor={colors.marigold} /><stop offset="1" stopColor="#D49A31" /></linearGradient>
        <linearGradient id="paper-teal" x1="0" x2="1"><stop stopColor="#215D55" /><stop offset="0.5" stopColor={colors.teal} /><stop offset="1" stopColor="#21685E" /></linearGradient>
        <linearGradient id="paper-coral" x1="0" x2="1"><stop stopColor="#C04C32" /><stop offset="0.4" stopColor={colors.coral} /><stop offset="1" stopColor="#B5462D" /></linearGradient>
      </defs>
      <g filter="url(#tactile-paper-grain)">
        {/* Back depth layer */}
        <motion.g style={{ y: backY }}>
          <g className="sym-hero-rise" style={riseStyle(560, 1.85, 0.30)}>
            <g className="sym-drift" style={driftStyle(9.4, -4, -1.2)}>
              <path d="M18 112 110 40 230 126V500H18Z" fill="url(#paper-blue)" />
              <path d="M18 112Q18 91 44 76L110 28 230 112 109 196Q18 160 18 112Z" fill={colors.cobalt} />
              <path d="M109 196 230 112V500H109Z" fill="#254680" opacity="0.5" />
            </g>
          </g>
          <g className="sym-hero-rise" style={riseStyle(470, 1.72, 0.42)}>
            <g className="sym-drift" style={driftStyle(10.1, -3, -4.6)}>
              <path d="M744 208H910V500H744Z" fill="url(#paper-teal)" /><ellipse cx="827" cy="208" rx="83" ry="58" fill="#398E83" />
            </g>
          </g>
          <g className="sym-hero-rise" style={riseStyle(430, 1.66, 0.50)}>
            <g className="sym-drift" style={driftStyle(8.6, -5, -2.9)}>
              <path d="M190 162H318V500H190Z" fill="url(#paper-coral)" /><ellipse cx="254" cy="162" rx="64" ry="49" fill={colors.coral} />
            </g>
          </g>
        </motion.g>

        {/* Mid depth layer */}
        <motion.g style={{ y: midY }}>
          <g className="sym-hero-rise" style={riseStyle(410, 1.62, 0.48)}>
            <g className="sym-drift" style={driftStyle(8.9, -4, -6.1)}>
              <path d="M298 210H428V500H298Z" fill="url(#paper-blue)" /><ellipse cx="363" cy="210" rx="65" ry="49" fill={colors.cobalt} />
            </g>
          </g>
          <g className="sym-hero-rise" style={riseStyle(390, 1.56, 0.58)}>
            <g className="sym-drift" style={driftStyle(9.8, -3, -0.4)}>
              <path d="M402 258H566V500H402Z" fill="url(#paper-teal)" /><ellipse cx="484" cy="258" rx="82" ry="56" fill="#378E82" />
            </g>
          </g>
          <g className="sym-hero-rise" style={riseStyle(360, 1.52, 0.64)}>
            <g className="sym-drift" style={driftStyle(8.4, -4, -5.3)}>
              <path d="M566 302H666V500H566Z" fill="url(#paper-gold)" /><ellipse cx="616" cy="302" rx="50" ry="42" fill="#EDBB57" />
            </g>
          </g>
        </motion.g>

        {/* Front depth layer */}
        <motion.g style={{ y: frontY }}>
          <g className="sym-hero-rise" style={riseStyle(330, 1.48, 0.68)}>
            <g className="sym-drift" style={driftStyle(9.2, -5, -3.5)}>
              <path d="M142 317H296V500H142Z" fill="url(#paper-gold)" /><ellipse cx="219" cy="317" rx="77" ry="57" fill="#EDBB57" />
            </g>
          </g>
          <g className="sym-hero-rise" style={riseStyle(340, 1.50, 0.72)}>
            <g className="sym-drift" style={driftStyle(10.4, -4, -7.4)}>
              <path d="M646 336H778V500H646Z" fill="url(#paper-blue)" /><ellipse cx="712" cy="336" rx="66" ry="48" fill={colors.cobalt} />
            </g>
          </g>
          <g className="sym-hero-rise" style={riseStyle(315, 1.47, 0.78)}>
            <g className="sym-drift" style={driftStyle(8.2, -3, -1.9)}>
              <path d="M906 351H1018V500H906Z" fill="url(#paper-coral)" /><ellipse cx="962" cy="351" rx="56" ry="49" fill={colors.coral} />
            </g>
          </g>
          <g className="sym-hero-rise" style={riseStyle(320, 1.46, 0.84)}>
            <g className="sym-drift" style={driftStyle(9.6, -4, -4.1)}>
              <path d="M778 379H952V500H778Z" fill="url(#paper-coral)" /><ellipse cx="865" cy="379" rx="87" ry="59" fill="#ED896C" />
            </g>
          </g>
        </motion.g>
      </g>
    </svg>
  );
}
