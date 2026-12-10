import { GitCompareArrows } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-base font-semibold tracking-tight', className)}>
      <span className="flex size-8 items-center justify-center rounded-md border border-border bg-muted"><GitCompareArrows className="size-[18px]" strokeWidth={1.75} aria-hidden="true" /></span>
      TractionDiff<span className="text-success" aria-hidden="true">.</span>
    </span>
  );
}
