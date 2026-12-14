'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { ECOSYSTEM_PLATFORMS, TOOLS_CATALOG } from '@/lib/design/tools-catalog';

const featured = new Set(['cloudflare', 'resend', 'figma', 'recraft', 'beehiiv', 'typefully', 'notion', 'screen-studio']);
const rows = [
  ECOSYSTEM_PLATFORMS,
  TOOLS_CATALOG.filter(({ id }) => featured.has(id)).map(({ name, icon }) => ({ name, ...icon })),
];

export function LandingIconRail() {
  const rail = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rail} className="min-w-0">
      <div
        id="landing-icon-tracks"
        data-running={inView && !paused}
        className="landing-icon-rail relative grid min-h-[15rem] content-center gap-4 overflow-hidden rounded-[28px] bg-foreground py-8 sm:min-h-[20rem] sm:gap-5 lg:min-h-[25rem]"
        aria-hidden="true"
      >
        {rows.map((row, index) => (
          <div key={index} className="landing-icon-track flex w-max">
            {[false, true].map((duplicate) => (
              <div key={String(duplicate)} className={`landing-icon-set flex shrink-0 gap-3 pr-3 sm:gap-4 sm:pr-4 ${duplicate ? 'landing-icon-copy' : ''}`}>
                {row.map((tool) => (
                  <ToolBrandIcon key={tool.name} {...tool} decorative size={72} className="rounded-[18px]! bg-white" />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 px-1">
        <Link href="/tools" className="inline-flex min-h-11 items-center px-1 text-sm font-semibold text-foreground underline-offset-4 hover:underline">Explore the tools directory</Link>
        <button
          type="button"
          onClick={() => setPaused((previous) => !previous)}
          aria-controls="landing-icon-tracks"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-muted-foreground hover:text-foreground motion-reduce:hidden"
        >
          {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
          {paused ? 'Play motion' : 'Pause motion'}
        </button>
      </div>
    </div>
  );
}
