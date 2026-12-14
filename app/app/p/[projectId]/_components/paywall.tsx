'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { ArrowUpRight, Check, Lock } from 'lucide-react';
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
    <Card className="glass-card relative overflow-hidden rounded-[28px] bg-gradient-to-br from-white/85 via-blue-50/45 to-emerald-50/40">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-full bg-slate-900 text-white shadow-xs">
              <Lock className="size-4" aria-hidden="true" />
            </span>
            <CardTitle className="font-display text-xl font-bold tracking-tight text-slate-900">
              Your buyers are already talking. See where.
            </CardTitle>
          </div>
          <Badge className="rounded-full bg-emerald-600 px-3 py-1 font-mono text-xs font-semibold text-white">
            $29 one-time
          </Badge>
        </div>
        <p className="mt-1 font-serif italic text-sm text-slate-600">
          One payment for every positioning rewrite, spend guardrail, and live buyer thread.
        </p>
      </CardHeader>
      <CardContent className="space-y-5 pt-2">
        <ul className="grid gap-2.5 text-sm text-slate-700 sm:grid-cols-2">
          {[
            'Full landing-page rewrite & JSX diff.',
            'Channel and spend stop-loss guardrails.',
            '15 current buyer threads with drafted replies.',
            'One-time payment, zero subscription.',
          ].map((item) => (
            <li
              key={item}
              className="glass-card-subtle flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium"
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="size-3" aria-hidden="true" />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          {checkoutUrl ? (
            <Button
              asChild
              size="lg"
              className="h-11 rounded-full bg-gradient-to-r from-slate-900 via-slate-800 to-blue-700 px-6 text-white shadow-md transition-all hover:opacity-95 hover:shadow-lg"
            >
              <a
                href={checkoutUrl}
                onClick={() => track('checkout_started', { projectId })}
              >
                Get the full report · $29
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
          ) : (
            <Button disabled size="lg" className="h-11 rounded-full px-6">
              Checkout not configured
            </Button>
          )}
          <Button asChild variant="ghost" size="lg" className="glass-pill h-11 rounded-full px-5">
            <Link href="/app">Keep the free scan</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
