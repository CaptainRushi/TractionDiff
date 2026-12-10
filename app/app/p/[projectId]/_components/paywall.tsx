import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function Paywall({ checkoutUrl }: { checkoutUrl: string | null }) {
  return (
    <Card className="border-zinc-300 dark:border-zinc-700">
      <CardHeader>
        <CardTitle>Your buyers are already talking. See where.</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
          <li>Full landing-page rewrite.</li>
          <li>Channel and spend guardrails.</li>
          <li>15 current buyer threads with drafted replies.</li>
          <li>One-time payment, no subscription.</li>
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          {checkoutUrl ? (
            <Button asChild>
              <a href={checkoutUrl}>Unlock this report — $29</a>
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
