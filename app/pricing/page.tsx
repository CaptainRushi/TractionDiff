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
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Pricing</h1>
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
            <CardDescription>$0</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground dark:text-muted-foreground">
            <ul className="list-disc space-y-1 pl-5">
              <li>Feature inventory and three Micro-ICPs.</li>
              <li>Clarity score and jargon flags.</li>
              <li>Guardrail headings and counts.</li>
              <li>Three buyer signals, titles and scores.</li>
            </ul>
            <Button asChild variant="outline">
              <Link href="/app/new">Start a scan</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border dark:border-border">
          <CardHeader>
            <CardTitle>Validation Pass</CardTitle>
            <CardDescription>$29 one-time</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground dark:text-muted-foreground">
            <ul className="list-disc space-y-1 pl-5">
              <li>Full landing-page rewrite.</li>
              <li>Channel and spend guardrails.</li>
              <li>15 buyer threads with drafted replies.</li>
              <li>No subscription.</li>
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
            <CardDescription>$59/month · waitlist</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground dark:text-muted-foreground">
            <p>Ongoing buyer radar and reply help. Not sold yet: join the list and we will email you.</p>
            <form action={joinWaitlist} className="flex flex-col gap-2 sm:flex-row">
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
              <Button type="submit" variant="outline">
                Join waitlist
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <p className="text-sm text-muted-foreground">
        The $29 pass is per report. The $59 Copilot tier is waitlist-only in v0.1.
      </p>
    </main>
  );
}
