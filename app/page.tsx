import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <main className="mx-auto max-w-[1120px] px-6 py-16">
        {/* Hero */}
        <section className="mb-24 text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-wider text-zinc-500">
            Built for SaaS founders stuck after shipping
          </p>
          <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50">
            Your code is done. Your distribution is not.
          </h1>
          <p className="mx-auto mb-8 max-w-[720px] text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Connect a repo or paste your SaaS URL. Get a plain-English positioning rewrite,
            channel plan and real buyer complaints from this week.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="bg-green-600 hover:bg-green-700">
              <Link href="/app">Scan my SaaS free</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#sample-report">See a sample report</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-zinc-500">
            Read-only scan. Nothing is posted. Delete your data any time.
          </p>
        </section>

        {/* Three-output strip */}
        <section className="mb-24 grid gap-6 md:grid-cols-3">
          <Card className="border-zinc-200 p-6 dark:border-zinc-800">
            <h3 className="mb-2 font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              What you actually built
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Real features separated from boilerplate, with file references.
            </p>
          </Card>
          <Card className="border-zinc-200 p-6 dark:border-zinc-800">
            <h3 className="mb-2 font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              What buyers should hear
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Plain-English positioning rewrite and a channel plan with spend limits.
            </p>
          </Card>
          <Card className="border-zinc-200 p-6 dark:border-zinc-800">
            <h3 className="mb-2 font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Who is asking for it now
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Current buyer complaints and demand signals from this week.
            </p>
          </Card>
        </section>

        {/* Sample report */}
        <section id="sample-report" className="mb-24">
          <h2 className="mb-8 text-center text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            Sample report
          </h2>
          <div className="space-y-6">
            <Card className="border-zinc-200 p-6 dark:border-zinc-800">
              <Badge className="mb-4 bg-amber-100 text-amber-900 dark:bg-amber-900/20 dark:text-amber-400">
                Sample data - not live results
              </Badge>
              <h3 className="mb-4 font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Copy diff
              </h3>
              <div className="space-y-2 font-mono text-sm">
                <p className="text-red-600 dark:text-red-400">
                  - {'"AI-powered task management platform"'}
                </p>
                <p className="text-green-600 dark:text-green-400">
                  + {'"Stop rewriting the same project plan in three different tools"'}
                </p>
              </div>
            </Card>

            <Card className="border-zinc-200 p-6 dark:border-zinc-800">
              <Badge className="mb-4 bg-amber-100 text-amber-900 dark:bg-amber-900/20 dark:text-amber-400">
                Sample data - not live results
              </Badge>
              <h3 className="mb-4 font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Guardrails
              </h3>
              <p className="font-mono text-sm text-zinc-600 dark:text-zinc-400">
                No auto-posting. No paid spend without your approval. No source code in
                your public replies.
              </p>
            </Card>

            <Card className="border-zinc-200 p-6 dark:border-zinc-800">
              <Badge className="mb-4 bg-amber-100 text-amber-900 dark:bg-amber-900/20 dark:text-amber-400">
                Sample data - not live results
              </Badge>
              <h3 className="mb-4 font-mono text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Radar rows
              </h3>
              <ul className="space-y-2 font-mono text-sm text-zinc-600 dark:text-zinc-400">
                <li>{'r/SomeSaaS - "Is there a tool that keeps the plan and the code in sync?"'}</li>
                <li>{'Hacker News - "Show HN: I stopped rebuilding my own project tracker"'}</li>
                <li>{'Product Hunt comment - "How do you handle multi-repo teams?"'}</li>
              </ul>
            </Card>
          </div>
        </section>

        {/* How it works */}
        <section className="mb-24">
          <h2 className="mb-12 text-center text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            How it works
          </h2>
          <div className="grid gap-8 md:grid-cols-4">
            {[
              { step: '1', label: 'Connect', desc: 'Link a repo or paste your URL' },
              { step: '2', label: 'Scan', desc: 'Analyse features and positioning' },
              { step: '3', label: 'Fix the message', desc: 'Get the rewrite and channel plan' },
              { step: '4', label: 'Reply to buyers', desc: 'Draft answers to live leads' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-zinc-200 font-mono text-lg font-bold dark:bg-zinc-800">
                  {item.step}
                </div>
                <h3 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-50">{item.label}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="mb-24">
          <h2 className="mb-12 text-center text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            Pricing
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="border-zinc-200 p-6 dark:border-zinc-800">
              <h3 className="mb-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">Free</h3>
              <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">Teaser report</p>
              <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">$0</p>
            </Card>
            <Card className="border-zinc-200 p-6 dark:border-zinc-800">
              <h3 className="mb-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                Validation Pass
              </h3>
              <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">Full report, one time</p>
              <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">$29</p>
            </Card>
            <Card className="border-zinc-200 p-6 dark:border-zinc-800">
              <h3 className="mb-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">Waitlist</h3>
              <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">Continuous radar monitoring</p>
              <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">$59/mo</p>
            </Card>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="mb-12 text-center text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            FAQ
          </h2>
          <div className="mx-auto max-w-[720px] space-y-6">
            {[
              {
                q: 'Does ProofGate write to my repo?',
                a: 'No. The scan is read-only.',
              },
              {
                q: 'Does it auto-post replies?',
                a: 'No. Every reply is a draft you approve and send yourself.',
              },
              {
                q: 'Can it read a private repo?',
                a: 'Yes, but only after you grant GitHub permission for that repo.',
              },
              {
                q: 'What happens to my source code?',
                a: 'Repo contents are processed transiently during the scan and are not stored as raw source. Only extracted feature evidence, such as file paths and short descriptions, is kept. Project deletion cascades and removes all findings, signals and events.',
              },
            ].map((faq) => (
              <div key={faq.q}>
                <h3 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-50">{faq.q}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
