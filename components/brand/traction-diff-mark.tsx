import { cn } from '@/lib/utils';
import { TACTILE_THEME } from '@/lib/design/theme';

export function TractionDiffMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={cn('shrink-0', className)}>
      <path d="M19 1H10a9 9 0 0 0 0 18h9V1Z" fill={TACTILE_THEME.cobalt} />
      <circle cx="30" cy="10" r="9" fill={TACTILE_THEME.teal} />
      <circle cx="10" cy="30" r="9" fill={TACTILE_THEME.marigold} />
      <rect x="21" y="21" width="18" height="18" rx="5" fill={TACTILE_THEME.coral} />
    </svg>
  );
}
