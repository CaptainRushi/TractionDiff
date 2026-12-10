'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Check, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { track } from '@/lib/analytics/client';

export function Paywall({
  checkoutUrl,
  projectId,
}: {
  checkoutUrl: string | null;
  projectId: string;
}) {
  useEffect(() => {
    track('paywall_viewed', { projectId });
  }, [projectId]);

  return (
    <Card className="border-border bg-muted/40">
      <CardHeader>
        <CardTitle className="text-xl leading-snug tracking-tight">Your buyers are already talking. See where.</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="font-mono text-3xl tabular-nums">$29 <span className="text-xs text-muted-foreground">one-time</span></p>
        <ul className="space-y-3 text-xs leading-relaxed text-muted-foreground">
          {['Full landing-page rewrite', 'Channel and spend guardrails', 'Buyer threads with drafted replies', 'No subscription'].map((item) => <li key={item} className="flex items-start gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-success" />{item}</li>)}
        </ul>
        <div className="flex flex-col gap-2">
          {checkoutUrl ? (
            <Button asChild>
              <a
                href={checkoutUrl}
                onClick={() => track('checkout_started', { projectId })}
              >
                <Lock className="size-3.5" />Unlock this report — $29
              </a>
            </Button>
          ) : (
            <Button disabled>Checkout not configured</Button>
          )}
          <Button asChild variant="ghost">
            <Link href="/app">Keep the free scan</Link>
          </Button>
        </div>
        <p className="flex items-start gap-2 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground"><ShieldCheck className="mt-0.5 size-3.5 shrink-0" />Read-only sources. Human-only replies. Delete your project any time.</p>
      </CardContent>
    </Card>
  );
}
