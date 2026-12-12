'use client';

import { useState } from 'react';

const LETTERS = [
  { char: 'T', tag: 'Tree scan (15 files)' },
  { char: 'r', tag: 'Rewrite hero copy' },
  { char: 'a', tag: 'Audience Micro-ICPs' },
  { char: 'c', tag: 'Clarity Score 0–100' },
  { char: 't', tag: 'Thread intent >= 60' },
  { char: 'i', tag: 'IndieHackers + HN' },
  { char: 'o', tag: 'Outcome bullets' },
  { char: 'n', tag: 'No auto-posting' },
  { char: 'D', tag: 'Differentiators' },
  { char: 'i', tag: 'Intent signals (7d)' },
  { char: 'f', tag: 'Free teaser report' },
  { char: 'f', tag: 'Flat $29 pass' },
];

export function FooterStage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="mt-16 border-t border-white/10 pt-10">
      <div className="flex min-h-8 items-center justify-between gap-4 pb-6 text-xs text-white/60">
        <span>Click any letter to inspect a signal</span>
        {activeIndex !== null ? (
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-medium text-white">
            {LETTERS[activeIndex]?.tag}
          </span>
        ) : (
          <span className="font-mono text-white/60">v0.1 · read-only</span>
        )}
      </div>

      <div
        className="flex w-full select-none items-baseline justify-between overflow-hidden leading-[0.88]"
        aria-label="TractionDiff interactive footer mark"
      >
        {LETTERS.map((item, idx) => {
          const active = activeIndex === idx;
          return (
            <button
              key={`${item.char}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(active ? null : idx)}
              className={`cursor-pointer font-semibold tracking-[-0.04em] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-white ${
                active
                  ? '-translate-y-2 text-white'
                  : 'text-white/90 hover:-translate-y-1 hover:text-white'
              }`}
              style={{ fontSize: 'clamp(2.5rem, 9.5vw, 8.75rem)' }}
              aria-pressed={active}
              title={item.tag}
            >
              {item.char}
            </button>
          );
        })}
      </div>
    </div>
  );
}
