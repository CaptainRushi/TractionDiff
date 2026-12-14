import { TractionDiffMark } from '@/components/brand/traction-diff-mark';
import { cn } from '@/lib/utils';

export function Logo({ className, showText = true, size = 'md' }: {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <span className={cn('inline-flex select-none items-center gap-2.5', className)}>
      {/* Crisp +/- vector mark */}
      <TractionDiffMark size={size === 'lg' ? 44 : size === 'sm' ? 24 : 28} />
      {showText && <span className="text-[17px] font-bold tracking-[-0.03em] text-foreground">TractionDiff</span>}
    </span>
  );
}
