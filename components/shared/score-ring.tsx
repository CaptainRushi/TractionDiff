import { cn } from '@/lib/utils';

export function ScoreRing({ score, small = false }: { score: number; small?: boolean }) {
  const value = Math.min(100, Math.max(0, score));
  const label = value >= 80 ? 'Clear' : value >= 60 ? 'Getting there' : value >= 40 ? 'Mixed' : 'Unclear';
  const tone = value >= 80 ? 'text-success' : value >= 40 ? 'text-warning' : 'text-danger';
  return (
    <div role="img" aria-label={`Clarity score ${value} out of 100, ${label}`} className={cn('relative shrink-0', small ? 'size-12' : 'size-24')}>
      <svg viewBox="0 0 40 40" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-muted" />
        <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" pathLength="100" strokeDasharray={`${value} 100`} strokeLinecap="round" className={cn('score-arc', tone)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center font-mono tabular-nums">
        <span className={small ? 'text-sm font-semibold' : 'text-2xl font-semibold'}>{value}</span>
        {!small && <span className="text-[10px] text-muted-foreground">/100</span>}
      </div>
    </div>
  );
}
