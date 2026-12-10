import Link from 'next/link';
import { Check } from 'lucide-react';
import { SiteFooter } from '@/components/shared/site-footer';
import { SiteHeader } from '@/components/shared/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { joinWaitlist } from './actions';

// Reads searchParams for waitlist feedback; a blocking dynamic route is fine here.
export const instant = false;

const waitlistMessage: Record<string, string> = {
  joined: 'You are on the Copilot waitlist.',
  invalid: 'Enter a valid email address.',
  failed: 'Could not join the waitlist. Try again.',
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ waitlist?: string }>;
}) {
  const { waitlist } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main id="main-content" className="mx-auto w-full max-w-[1180px] flex-1 px-5 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-[680px] space-y-4 text-center">
          <h1 className="type-cta-title text-foreground">Pricing</h1>
          <p className="type-hero-subtitle text-muted-foreground">
            Scan free. Pay once when you want the full report.
          </p>
        </div>

        {waitlist ? (
          <p
            role="status"
            className="mx-auto mt-6 max-w-md rounded-full bg-secondary px-4 py-2 text-center text-sm font-medium text-foreground"
          >
            {waitlistMessage[waitlist] ?? waitlistMessage.failed}
          </p>
        ) : null}

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          <Card className="justify-between bg-muted/40">
            <div className="space-y-6">
              <CardHeader>
                <CardTitle className="text-xl">Free scan</CardTitle>
                <CardDescription>For testing your product&apos;s baseline clarity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="font-mono text-4xl font-semibold tabular-nums">$0</p>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                    Feature inventory and three Micro-ICPs.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                    Clarity score and jargon flags.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                    Guardrail headings and counts.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                    Three buyer signals, titles and scores.
                  </li>
                </ul>
              </CardContent>
            </div>
            <CardContent className="pt-2">
              <Button asChild variant="outline" size="lg" className="w-full">
                <Link href="/app/new">Start a scan</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="justify-between border-foreground/25 bg-background">
            <div className="space-y-6">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-xl">Validation Pass</CardTitle>
                  <Badge>One-time</Badge>
                </div>
                <CardDescription>Complete report for one scanned product</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-baseline gap-2">
                  <p className="font-mono text-4xl font-semibold tabular-nums">$29</p>
                  <span className="text-xs text-muted-foreground">one-time</span>
                </div>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                    Full landing-page rewrite.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                    Channel and spend guardrails.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                    15 buyer threads with drafted replies.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" />
                    No subscription.
                  </li>
                </ul>
              </CardContent>
            </div>
            <CardContent className="space-y-3 pt-2">
              <p className="text-xs text-muted-foreground">
                Buy it from a finished report, so it stays tied to your project.
              </p>
              <Button asChild size="lg" className="w-full">
                <Link href="/app">Open my report</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="justify-between bg-muted/40">
            <div className="space-y-6">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-xl">TractionDiff Copilot</CardTitle>
                  <Badge variant="secondary">Waitlist</Badge>
                </div>
                <CardDescription>Ongoing buyer radar and reply help</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-baseline gap-2">
                  <p className="font-mono text-4xl font-semibold tabular-nums">$59</p>
                  <span className="text-xs text-muted-foreground">/month</span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Ongoing buyer radar and reply help. Not sold yet: join the list and we will email
                  you.
                </p>
              </CardContent>
            </div>
            <CardContent className="pt-2">
              <form action={joinWaitlist} className="space-y-2.5">
                <label htmlFor="waitlist-email" className="sr-only">
                  Email
                </label>
                <Input
                  id="waitlist-email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@company.com"
                />
                <Button type="submit" variant="secondary" size="lg" className="w-full">
                  Join waitlist
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          The $29 pass is per report. The $59 Copilot tier is waitlist-only in v0.1.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
