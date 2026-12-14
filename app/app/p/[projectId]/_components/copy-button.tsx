'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { track } from '@/lib/analytics/client';
import { setSignalStatus } from '../actions';

export function CopyButton({
  text,
  label = 'Copy',
  event,
  signalId,
}: {
  text: string;
  label?: string;
  event?: string;
  signalId?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className={
          copied
            ? 'h-9 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 text-emerald-800 shadow-xs transition-colors duration-150'
            : 'glass-pill h-9 rounded-full px-3.5 text-slate-800 transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none'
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
