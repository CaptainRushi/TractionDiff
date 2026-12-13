'use client';

import { useState } from 'react';
import { Boxes } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ToolBrandIcon({
  name,
  primarySvgUrl,
  fallbackFaviconUrl,
  size = 52,
  className,
  decorative = false,
}: {
  name: string;
  primarySvgUrl: string;
  fallbackFaviconUrl: string;
  size?: number;
  className?: string;
  decorative?: boolean;
}) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'monogram'>('primary');
  const src = stage === 'primary' ? primarySvgUrl : fallbackFaviconUrl;
  const padding = size <= 36 ? 6 : size <= 48 ? 9 : 11;
  const radius = size <= 36 ? 10 : size <= 48 ? 14 : 16;

  return (
    <div
      aria-hidden={decorative || undefined}
      style={{ width: size, height: size, padding, borderRadius: radius }}
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden bg-[#4040400F] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]',
        className,
      )}
    >
      {stage === 'monogram' && decorative ? (
        <Boxes className="size-6 text-[#666]" aria-hidden="true" />
      ) : stage === 'monogram' ? (
        <span className="type-label-sm font-semibold text-[#141414]">
          {name.slice(0, 2).toUpperCase()}
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={decorative ? '' : `${name} icon`}
          width={size - padding * 2}
          height={size - padding * 2}
          className="h-full w-full object-contain"
          loading="lazy"
          onError={() => {
            if (stage === 'primary') setStage('fallback');
            else setStage('monogram');
          }}
        />
      )}
    </div>
  );
}
