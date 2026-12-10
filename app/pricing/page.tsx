import Link from 'next/link';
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
import { Check, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/shared/site-header';
import { SubmitButton } from '@/components/shared/submit-button';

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
    <div><SiteHeader /><main id="main-content" className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-8 sm:py-20">
      <div className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">A clearer next move.<br /><span className="text-muted-foreground">A one-time price.</span></h1>
        <p className="text-muted-foreground dark:text-muted-foreground">
          Scan free. Pay once when you want the full report.
        </p>
      </div>

      {waitlist ? (
        <p role="status" className="text-sm text-muted-foreground dark:text-muted-foreground">
          {waitlistMessage[waitlist] ?? waitlistMessage.failed}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Free scan</CardTitle>
            <CardDescription className="pt-4 font-mono text-4xl tabular-nums text-foreground">$0<span className="ml-2 font-sans text-xs text-muted-foreground">to start</span></CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground dark:text-muted-foreground">
            <ul className="space-y-3 [&>li]:flex [&>li]:gap-2 [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
              <li><Check aria-hidden="true" />Feature inventory and three Micro-ICPs.</li>
              <li><Check aria-hidden="true" />Clarity score and jargon flags.</li>
              <li><Check aria-hidden="true" />Guardrail headings and counts.</li>
              <li><Check aria-hidden="true" />Three buyer signals, titles and scores.</li>
            </ul>
            <Button asChild variant="outline">
              <Link href="/app/new">Start a scan</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-foreground/50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">Validation Pass<Check className="size-4 text-success" /></CardTitle>
            <CardDescription className="pt-4 font-mono text-4xl tabular-nums text-foreground">$29<span className="ml-2 font-sans text-xs text-muted-foreground">one-time</span></CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground dark:text-muted-foreground">
            <ul className="space-y-3 [&>li]:flex [&>li]:gap-2 [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-success-text">
              <li><Check aria-hidden="true" />Full landing-page rewrite.</li>
              <li><Check aria-hidden="true" />Channel and spend guardrails.</li>
              <li><Check aria-hidden="true" />15 buyer threads with drafted replies.</li>
              <li><Check aria-hidden="true" />No subscription.</li>
            </ul>
            <p className="text-xs">Buy it from a finished report, so it stays tied to your project.</p>
            <Button asChild>
              <Link href="/app">Open my report</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>TractionDiff Copilot</CardTitle>
            <CardDescription className="pt-4 font-mono text-4xl tabular-nums text-foreground">$59<span className="ml-2 font-sans text-xs text-muted-foreground">/ month · waitlist</span></CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground dark:text-muted-foreground">
            <p>Ongoing buyer radar and reply help. Not sold yet: join the list and we will email you.</p>
            <form action={joinWaitlist} className="flex flex-col gap-3">
              <label htmlFor="waitlist-email" className="sr-only">
                Email
              </label>
              <Input
                id="waitlist-email"
                name="email"
                type="email"
                autoComplete="email"
                aria-invalid={waitlist === 'invalid'}
                required
                placeholder="you@company.com"
              />
              <SubmitButton pendingLabel="Joining waitlist…" variant="outline">Join waitlist</SubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>

      <p className="flex items-start gap-2 text-sm text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" />
        The $29 pass is per report. The $59 Copilot tier is waitlist-only in v0.1.
      </p>
    </main></div>
  );
}
