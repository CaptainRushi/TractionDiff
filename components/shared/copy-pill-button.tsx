'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { track } from '@/lib/analytics/client';
import { cn } from '@/lib/utils';

export function CopyPillButton({
  text,
  label = 'Copy',
  variant = 'ghost',
  event,
  signalId,
  onSignalCopied,
  className,
}: {
  text: string;
  label?: string;
  variant?: 'primary' | 'tonal' | 'ghost';
  event?: string;
  signalId?: string;
  onSignalCopied?: (signalId: string) => void;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const variantClasses =
    variant === 'primary'
      ? 'h-9 px-4 bg-[#141414] text-[#FFFFFF] hover:opacity-90'
      : variant === 'tonal'
        ? 'h-9 px-4 bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10'
        : 'h-9 px-3.5 bg-[#FFFFFF] text-[#141414] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] hover:bg-[#4040400F]';

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          if (event) track(event, signalId ? { signalId } : undefined);
          toast.success(`${label} copied`);
          if (signalId && onSignalCopied) onSignalCopied(signalId);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          toast.error('Clipboard access failed');
        }
      }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full type-caption font-semibold active:scale-[0.98] transition-[transform,opacity,background-color] duration-150 cursor-pointer',
        variantClasses,
        className,
      )}
    >
      {copied ? (
        <>
          <Check className="size-3.5" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="size-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
