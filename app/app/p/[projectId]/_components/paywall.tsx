'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { track } from '@/lib/analytics/client';

const PASS_FEATURES = [
  'Full landing-page rewrite and jargon fixes.',
  'Channel guardrails, spend caps, and cold DM scripts.',
  '15+ current buyer threads with drafted replies.',
  'One-time payment with zero subscription.',
];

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
    <Card className="overflow-hidden rounded-[24px] border border-border bg-muted/40 py-0 shadow-none">
      <CardHeader className="border-b border-border bg-card px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground text-background" aria-hidden="true">
              <Lock className="size-4" />
            </span>
            <div>
              <CardTitle className="text-lg sm:text-xl">Your buyers are already talking. See where.</CardTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">Validation Pass opens sections 03–09, 11, and 12 for this project.</p>
            </div>
          </div>
          <Badge className="rounded-full bg-foreground px-3 py-1 font-mono text-xs text-background">
            $29 one-time
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-5 sm:p-6">
        <ul className="grid gap-3 text-sm text-foreground sm:grid-cols-2">
          {PASS_FEATURES.map((item) => (
            <li key={item} className="flex items-start gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#ecfdf3] text-[#166534]" aria-hidden="true">
                <Check className="size-3" />
              </span>
              <span className="text-xs leading-relaxed text-muted-foreground">{item}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          {checkoutUrl ? (
            <Button asChild size="lg" className="min-h-11 rounded-full">
              <a
                href={checkoutUrl}
                onClick={() => track('checkout_started', { projectId })}
              >
                Get the full report — $29
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
          ) : (
            <Button disabled size="lg" className="min-h-11 rounded-full">
              Checkout not configured
            </Button>
          )}
          <Button asChild variant="ghost" size="lg" className="min-h-11 rounded-full">
            <Link href="/app">Keep the free scan</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
