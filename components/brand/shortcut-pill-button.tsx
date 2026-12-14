import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function ShortcutPillButton({
  keyCap, highlighted = false, children, className, ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { keyCap: string; highlighted?: boolean }) {
  return (
    <button type="button" {...props} className={cn(
      'inline-flex min-h-9 items-center justify-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-medium transition duration-150 active:scale-[0.98] disabled:opacity-50 cursor-pointer',
      highlighted ? 'border-info bg-info text-white hover:bg-info/90' : 'border-border bg-card text-foreground hover:border-foreground/30',
      className,
    )}>
      {children}
      <kbd aria-hidden="true" className={cn('flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px]', highlighted ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground')}>{keyCap}</kbd>
    </button>
  );
}
