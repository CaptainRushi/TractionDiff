'use client';

import Link from 'next/link';
import { useEffect } from 'react';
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
    <Card className="border-border dark:border-border">
      <CardHeader>
        <CardTitle>Your buyers are already talking. See where.</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground dark:text-muted-foreground">
          <li>Full landing-page rewrite.</li>
          <li>Channel and spend guardrails.</li>
          <li>15 current buyer threads with drafted replies.</li>
          <li>One-time payment, no subscription.</li>
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          {checkoutUrl ? (
            <Button asChild>
              <a
                href={checkoutUrl}
                onClick={() => track('checkout_started', { projectId })}
              >
                Unlock this report — $29
              </a>
            </Button>
          ) : (
            <Button disabled>Checkout not configured</Button>
          )}
          <Button asChild variant="ghost">
            <Link href="/app">Keep the free scan</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
