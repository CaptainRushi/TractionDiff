'use client';

import { useState } from 'react';
import { Boxes } from 'lucide-react';
import { resolveLocalLogoPath } from '@/lib/config/icon-resolver';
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
  const localSrc = resolveLocalLogoPath(primarySvgUrl, fallbackFaviconUrl);
  const [stage, setStage] = useState<'local' | 'primary' | 'fallback' | 'monogram'>(
    localSrc ? 'local' : 'primary',
  );
  const src =
    stage === 'local'
      ? localSrc ?? primarySvgUrl
      : stage === 'primary'
        ? primarySvgUrl
        : fallbackFaviconUrl;
  const padding = size <= 36 ? 6 : size <= 48 ? 9 : 11;
  const radius = size <= 36 ? 10 : size <= 48 ? 14 : 16;

  return (
    <div
      aria-hidden={decorative || undefined}
      style={{ width: size, height: size, padding, borderRadius: radius }}
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden bg-muted shadow-[inset_0_0_0_1px_var(--border)]',
        className,
      )}
    >
      {stage === 'monogram' && decorative ? (
        <Boxes className="size-6 text-muted-foreground" aria-hidden="true" />
      ) : stage === 'monogram' ? (
        <span className="type-label-sm font-semibold text-foreground">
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
          onError={() => {
            if (stage === 'local') setStage('primary');
            else if (stage === 'primary') setStage('fallback');
            else setStage('monogram');
          }}
        />
      )}
    </div>
  );
}
