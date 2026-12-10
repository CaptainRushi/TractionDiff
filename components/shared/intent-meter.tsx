import { cn } from '@/lib/utils';

export function IntentMeter({ score }: { score: number }) {
  const value = Math.min(100, Math.max(0, score));
  const label = value >= 90 ? 'Hot' : value >= 75 ? 'Warm' : 'Qualified';
  return (
    <span role="img" aria-label={`Buyer intent ${value} out of 100, ${label}`} className="inline-flex items-center gap-2 font-mono text-xs tabular-nums">
      <span className="relative h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span className={cn('block h-full rounded-full', value >= 90 ? 'bg-success' : 'bg-warning')} style={{ width: `${value}%` }} />
        <span className="absolute inset-y-0 left-[60%] w-px bg-foreground/60" />
      </span>
      <span>{value}</span><span className={value >= 90 ? 'text-success-text' : 'text-warning-text'}>{label}</span>
    </span>
  );
}
