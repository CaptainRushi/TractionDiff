'use client';

import { useId, useState, type PointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { AgentName } from '@/lib/ai/schemas';
import { cn } from '@/lib/utils';

export type PipMood = 'idle' | 'working' | 'playful' | 'success';
export type PipColor = 'teal' | 'cobalt' | 'coral' | 'marigold' | 'indigo' | 'emerald';

const MOOD_ORDER: readonly PipMood[] = ['idle', 'working', 'playful', 'success'];

const MOOD_LABELS: Record<PipMood, string> = {
  idle: 'Idle',
  working: 'Working',
  playful: 'Playful',
  success: 'Success',
};

const PIP_PALETTES: Record<
  PipColor,
  {
    topLight: string;
    mid: string;
    bottomShade: string;
    rim: string;
    dot: string;
  }
> = {
  teal: {
    topLight: '#D8F5EA',
    mid: '#B6E6D4',
    bottomShade: '#8FD0B9',
    rim: '#EFFBF6',
    dot: 'bg-success',
  },
  cobalt: {
    topLight: '#DCE6FA',
    mid: '#B4C8F2',
    bottomShade: '#86A5E3',
    rim: '#EEF3FD',
    dot: 'bg-info',
  },
  coral: {
    topLight: '#FDE0D9',
    mid: '#F6B8AA',
    bottomShade: '#EA917E',
    rim: '#FEF0EC',
    dot: 'bg-danger',
  },
  marigold: {
    topLight: '#FEF0C7',
    mid: '#FAD985',
    bottomShade: '#ECC056',
    rim: '#FFF8E2',
    dot: 'bg-warning',
  },
  indigo: {
    topLight: '#E3E4FD',
    mid: '#C1C4F8',
    bottomShade: '#9B9FEA',
    rim: '#F1F2FE',
    dot: 'bg-info',
  },
  emerald: {
    topLight: '#D4F5E2',
    mid: '#A6E3C1',
    bottomShade: '#77C99C',
    rim: '#ECFAF2',
    dot: 'bg-success',
  },
};

export const AGENT_PIP_COLOR: Record<AgentName, PipColor> = {
  evaluator_agent: 'cobalt',
  competitor_agent: 'coral',
  strategist_agent: 'teal',
  scraper_agent: 'marigold',
  copywriter_agent: 'indigo',
  tools_critic_agent: 'emerald',
};

export function PipAgentFace({
  mood = 'idle',
  color = 'teal',
  size = 72,
  interactive = true,
  showMoodBadge = false,
  onMoodChange,
  className,
}: {
  mood?: PipMood;
  color?: PipColor;
  size?: number;
  interactive?: boolean;
  showMoodBadge?: boolean;
  onMoodChange?: (mood: PipMood) => void;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const reduceMotion = useReducedMotion();
  const [hoverMood, setHoverMood] = useState<PipMood | null>(null);
  const [clickedMood, setClickedMood] = useState<PipMood | null>(null);
  const [prevPropMood, setPrevPropMood] = useState<PipMood>(mood);

  if (mood !== prevPropMood) {
    setPrevPropMood(mood);
    setClickedMood(null);
  }

  const activeMood: PipMood = hoverMood ?? clickedMood ?? mood;
  const palette = PIP_PALETTES[color];

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotate = useMotionValue(0);
  const rawLookX = useMotionValue(0);
  const rawLookY = useMotionValue(0);

  const springX = useSpring(rawX, { stiffness: 220, damping: 18 });
  const springY = useSpring(rawY, { stiffness: 220, damping: 18 });
  const springRotate = useSpring(rawRotate, { stiffness: 190, damping: 16 });
  const lookX = useSpring(rawLookX, { stiffness: 260, damping: 20 });
  const lookY = useSpring(rawLookY, { stiffness: 260, damping: 20 });

  function updateFromPointer(event: PointerEvent<HTMLDivElement>) {
    if (!interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const relX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));

    const nextMood: PipMood =
      relX < 0.34 ? 'working' : relX < 0.68 ? 'playful' : 'success';

    if (nextMood !== hoverMood) {
      setHoverMood(nextMood);
      onMoodChange?.(nextMood);
    }

    if (!reduceMotion) {
      rawX.set((relX - 0.5) * 7);
      rawY.set((relY - 0.5) * 5);
      rawRotate.set((relX - 0.5) * 10);
      rawLookX.set((relX - 0.5) * 8);
      rawLookY.set((relY - 0.5) * 5);
    }
  }

  function handlePointerLeave() {
    if (!interactive) return;
    setHoverMood(null);
    onMoodChange?.(clickedMood ?? mood);
    rawX.set(0);
    rawY.set(0);
    rawRotate.set(0);
    rawLookX.set(0);
    rawLookY.set(0);
  }

  function handleClick() {
    if (!interactive) return;
    const next = MOOD_ORDER[(MOOD_ORDER.indexOf(activeMood) + 1) % MOOD_ORDER.length];
    setClickedMood(next);
    setHoverMood(null);
    onMoodChange?.(next);
  }

  const bodyAnim = reduceMotion
    ? undefined
    : activeMood === 'working'
      ? { rotate: [-9, -5, -9], y: [0, -3, 0] }
      : activeMood === 'playful'
        ? { rotate: [-8, 6, -8], y: [0, -7, 0] }
        : activeMood === 'success'
          ? { y: [0, -9, 0], scale: [1, 1.04, 1], rotate: [-4, 4, -4] }
          : { rotate: [-6, -2, -6], y: [0, -4, 0] };

  const bodyTransition = reduceMotion
    ? undefined
    : activeMood === 'working'
      ? { duration: 1.7, repeat: Infinity, ease: 'easeInOut' as const }
      : activeMood === 'playful'
        ? { duration: 1.45, repeat: Infinity, ease: 'easeInOut' as const }
        : activeMood === 'success'
          ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' as const }
          : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const };

  return (
    <div
      onPointerEnter={updateFromPointer}
      onPointerMove={updateFromPointer}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleClick();
              }
            }
          : undefined
      }
      aria-label={
        interactive
          ? `Pip AI agent, ${MOOD_LABELS[activeMood]} expression. Move cursor or click to change reaction.`
          : `Pip AI agent, ${MOOD_LABELS[activeMood]}`
      }
      title={interactive ? `Pip · ${MOOD_LABELS[activeMood]} (move cursor to react)` : undefined}
      className={cn(
        'group/pip relative inline-flex shrink-0 flex-col items-center justify-center select-none',
        interactive && 'cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground',
        className,
      )}
    >
      <motion.div
        style={
          reduceMotion
            ? { width: size, height: size }
            : { width: size, height: size, x: springX, y: springY, rotate: springRotate }
        }
        whileTap={interactive && !reduceMotion ? { scale: 0.94 } : undefined}
        className="relative"
      >
        <svg
          viewBox="0 0 200 200"
          width={size}
          height={size}
          fill="none"
          aria-hidden="true"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id={`pip-grad-${uid}`} x1="25%" y1="10%" x2="80%" y2="95%">
              <stop offset="0%" stopColor={palette.topLight} />
              <stop offset="52%" stopColor={palette.mid} />
              <stop offset="100%" stopColor={palette.bottomShade} />
            </linearGradient>
            <linearGradient id={`pip-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.rim} stopOpacity="0.95" />
              <stop offset="55%" stopColor={palette.rim} stopOpacity="0.15" />
              <stop offset="100%" stopColor={palette.bottomShade} stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* Soft elliptical floor shadow */}
          <ellipse cx="100" cy="182" rx="48" ry="7" fill="#1C1B18" opacity="0.14" />

          {/* Celebratory sparks on success */}
          {activeMood === 'success' && !reduceMotion && (
            <motion.g
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: [0.4, 1, 0.4], scale: [0.85, 1.1, 0.85] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '100px 90px' }}
            >
              <circle cx="30" cy="52" r="4" fill={palette.bottomShade} />
              <circle cx="170" cy="46" r="4.5" fill={palette.bottomShade} />
              <circle cx="164" cy="24" r="2.8" fill={palette.mid} />
            </motion.g>
          )}

          {/* Pip Dome / Arch Body */}
          <motion.g
            animate={bodyAnim}
            transition={bodyTransition}
            style={{ transformOrigin: '100px 156px' }}
          >
            {/* Outer crisp silhouette */}
            <path
              d="M 32 142 L 32 88 C 32 40 62 18 100 18 C 138 18 168 40 168 88 L 168 142 Q 168 164 146 166 Q 100 171 54 166 Q 32 164 32 142 Z"
              fill={`url(#pip-grad-${uid})`}
              stroke={`url(#pip-rim-${uid})`}
              strokeWidth="4"
            />

            {/* Subtle top-left gloss highlight */}
            <path
              d="M 45 86 C 45 48 70 30 100 30 C 122 30 138 39 147 54"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.45"
            />

            {/* Face group (eyes + mouth) tracks cursor subtly */}
            <motion.g style={reduceMotion ? undefined : { x: lookX, y: lookY }}>
              {/* Eyes */}
              {activeMood === 'working' ? (
                <g fill="#1C1B18">
                  <ellipse cx="78" cy="86" rx="7.2" ry="4.4" />
                  <ellipse cx="122" cy="86" rx="7.2" ry="4.4" />
                </g>
              ) : (
                <motion.g
                  fill="#1C1B18"
                  animate={reduceMotion ? undefined : { scaleY: [1, 1, 0.12, 1, 1] }}
                  transition={
                    reduceMotion
                      ? undefined
                      : { duration: 4.2, times: [0, 0.9, 0.94, 0.98, 1], repeat: Infinity }
                  }
                  style={{ transformOrigin: '100px 85px' }}
                >
                  <circle cx="78" cy="85" r="6.2" />
                  <circle cx="122" cy="85" r="6.2" />
                </motion.g>
              )}

              {/* Mouth per expression */}
              {activeMood === 'idle' && (
                <path
                  d="M 86 102 Q 100 113 114 102"
                  stroke="#1C1B18"
                  strokeWidth="5.2"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {activeMood === 'working' && (
                <rect x="91" y="102" width="18" height="5" rx="2.5" fill="#1C1B18" />
              )}

              {activeMood === 'success' && (
                <path
                  d="M 79 97 Q 100 96 121 97 Q 121 121 100 121 Q 79 121 79 97 Z"
                  fill="#1C1B18"
                />
              )}

              {activeMood === 'playful' && (
                <g>
                  <path
                    d="M 78 96 Q 100 95 122 96 Q 122 124 100 124 Q 78 124 78 96 Z"
                    fill="#1C1B18"
                  />
                  <path
                    d="M 86 115 Q 100 107 114 115 Q 109 123 100 123 Q 91 123 86 115 Z"
                    fill="#E07A7A"
                  />
                </g>
              )}
            </motion.g>
          </motion.g>
        </svg>
      </motion.div>

      {showMoodBadge && (
        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-[10px] font-medium text-foreground shadow-2xs">
          <span aria-hidden="true" className={cn('size-1.5 rounded-full', palette.dot)} />
          {MOOD_LABELS[activeMood]}
        </span>
      )}
    </div>
  );
}
