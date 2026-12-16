import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

type PlatformKey =
  | 'x'
  | 'threads'
  | 'reddit'
  | 'hn'
  | 'producthunt'
  | 'linkedin'
  | 'indiehackers'
  | 'google'
  | 'meta'
  | 'unknown';

const PLATFORM_LOGO_SRC: Record<Exclude<PlatformKey, 'unknown'>, string> = {
  x: '/logos/platforms/x.svg',
  threads: '/logos/platforms/threads.svg',
  reddit: '/logos/platforms/reddit.svg',
  hn: '/logos/platforms/ycombinator.svg',
  producthunt: '/logos/platforms/producthunt.svg',
  linkedin: '/logos/platforms/linkedin.png',
  indiehackers: '/logos/platforms/indiehackers.ico',
  google: '/logos/platforms/google.svg',
  meta: '/logos/platforms/meta.svg',
};

function resolvePlatformKey(raw: string): PlatformKey {
  const value = raw.trim().toLowerCase();
  if (value.includes('reddit')) return 'reddit';
  if (value.includes('threads')) return 'threads';
  if (value.includes('indie')) return 'indiehackers';
  if (value.includes('hacker') || value === 'hn' || value === 'show hn' || value.includes('show_hn')) return 'hn';
  if (value.includes('product hunt') || value.includes('producthunt') || value.includes('product_hunt')) return 'producthunt';
  if (value.includes('linkedin')) return 'linkedin';
  if (value.includes('google')) return 'google';
  if (value.includes('meta') || value.includes('facebook')) return 'meta';
  if (value === 'x' || value.startsWith('x ') || value.startsWith('x_') || value.includes('twitter')) return 'x';
  return 'unknown';
}

export function PlatformIcon({
  platform,
  className,
  inverted = false,
}: {
  platform: string;
  className?: string;
  inverted?: boolean;
}) {
  const key = resolvePlatformKey(platform);
  if (key === 'unknown') {
    return <Globe className={cn('size-3.5 shrink-0', className)} aria-hidden="true" />;
  }

  const isMonochromeDark = key === 'x' || key === 'threads';

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={PLATFORM_LOGO_SRC[key]}
      alt=""
      aria-hidden="true"
      width={14}
      height={14}
      className={cn(
        'size-3.5 shrink-0 object-contain',
        inverted && isMonochromeDark && 'brightness-0 invert',
        className,
      )}
    />
  );
}
