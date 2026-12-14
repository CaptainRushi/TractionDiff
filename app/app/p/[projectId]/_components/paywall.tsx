'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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
    <Card className="bg-muted">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-xl">Your buyers are already talking. See where.</CardTitle>
          <Badge variant="secondary" className="font-mono">
            $29 one-time
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <ul className="grid gap-2.5 text-sm text-muted-foreground sm:grid-cols-2">
          <li className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-foreground" aria-hidden="true" />
            Full landing-page rewrite.
          </li>
          <li className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-foreground" aria-hidden="true" />
            Channel and spend guardrails.
          </li>
          <li className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-foreground" aria-hidden="true" />
            15 current buyer threads with drafted replies.
          </li>
          <li className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-foreground" aria-hidden="true" />
            One-time payment, no subscription.
          </li>
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          {checkoutUrl ? (
            <Button asChild size="lg" className="bg-info text-white hover:bg-info/90">
              <a
                href={checkoutUrl}
                onClick={() => track('checkout_started', { projectId })}
              >
                Get the full report — $29
              </a>
            </Button>
          ) : (
            <Button disabled size="lg">
              Checkout not configured
            </Button>
          )}
          <Badge className="bg-success-tint text-success-text">10 Live Buyers or Full Refund</Badge>
          <Button asChild variant="ghost" size="lg">
            <Link href="/app">Keep the free scan</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
