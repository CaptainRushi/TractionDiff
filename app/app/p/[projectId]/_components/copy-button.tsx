'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { track } from '@/lib/analytics/client';
import { setSignalStatus } from '../actions';

export function CopyButton({
  text,
  label = 'Copy',
  event,
  signalId,
  keyCap,
}: {
  text: string;
  label?: string;
  event?: string;
  signalId?: string;
  keyCap?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!keyCap) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== keyCap.toLowerCase() || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      event.preventDefault();
      buttonRef.current?.click();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [keyCap]);

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        ref={buttonRef}
        type="button"
        variant="secondary"
        size="sm"
        aria-keyshortcuts={keyCap?.toLowerCase()}
        className={
          copied
            ? 'h-9 rounded-full border border-success/25 bg-success-tint px-3.5 text-success-text transition-colors duration-150'
            : 'h-9 rounded-full border border-border bg-card px-3.5 text-foreground transition-[background-color,transform] duration-150 hover:bg-muted active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none'
        }
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
          } catch {
            setError(true);
            return;
          }
          setError(false);
          if (event) track(event);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
          if (signalId) {
            const data = new FormData();
            data.set('signalId', signalId);
            data.set('status', 'copied');
            try {
              await setSignalStatus(data);
            } catch {
              setError(true);
            }
          }
        }}
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5 text-slate-500" aria-hidden="true" />
        )}
        {copied ? 'Copied' : label}
        {keyCap && <kbd aria-hidden="true" className="ml-1 grid size-5 place-items-center rounded-full bg-card font-mono text-[10px] text-muted-foreground">{keyCap}</kbd>}
      </Button>
      <span
        role="status"
        className={error ? 'max-w-48 text-xs text-danger-text' : 'sr-only'}
      >
        {error
          ? 'Could not finish copying or saving status. Try again.'
          : copied
            ? `${label} copied to clipboard`
            : ''}
      </span>
    </span>
  );
}
