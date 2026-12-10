import Link from 'next/link';
import {
  ArrowRight,
  Code2,
  Compass,
  FileSearch,
  GitBranch,
  Globe,
  MessageSquareText,
  Radar,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { WorkspaceShowcase } from '@/components/marketing/workspace-showcase';
import { SiteFooter } from '@/components/shared/site-footer';
import { SiteHeader } from '@/components/shared/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const TICKER_CARDS = [
  {
    tag: 'Feature Inventory',
    title: 'Real code separated from boilerplate',
    meta: '15 files max · source_ref',
  },
  {
    tag: 'Clarity Score',
    title: 'Five-part rubric from 0 to 100',
    meta: 'Buyer · Pain · Proof',
  },
  {
    tag: 'Copy Rewrite',
    title: 'Hero, subheadline & 3 outcome bullets',
    meta: 'Zero buzzwords',
  },
  {
    tag: 'Go / No-Go Matrix',
    title: 'Exact subreddits & money traps to avoid',
    meta: 'Hard spend caps',
  },
  {
    tag: 'Micro-ICPs',
    title: 'Three exact job titles & search phrases',
    meta: 'Budget bands',
  },
  {
    tag: 'Buyer Radar',
    title: 'Live complaints from the last 7 days',
    meta: 'Reddit · X · HN · IH',
  },
];

const BENTO_CARDS = [
  {
    icon: FileSearch,
    badge: '15 files max',
    title: 'What you actually built',
    desc: 'Separates real differentiators from auth, CRUD, and billing boilerplate—with exact file paths and URLs.',
  },
  {
    icon: MessageSquareText,
    badge: '0–100 rubric',
    title: 'What buyers should hear',
    desc: 'Plain-English hero rewrite, subheadline, three outcome bullets, and every vague phrase flagged for removal.',
  },
  {
    icon: Radar,
    badge: '7-day window',
    title: 'Who is asking for it now',
    desc: 'Scored buyer threads from Reddit, X, Hacker News, and IndieHackers filtered at intent 60/100 or higher.',
  },
  {
    icon: ShieldAlert,
    badge: 'Spend caps',
    title: 'Channels to work and ignore',
    desc: 'Specific subreddits and thread patterns to pursue now, paired with premature ad traps to skip.',
  },
  {
    icon: Users,
    badge: '3 profiles',
    title: 'Three grounded Micro-ICPs',
    desc: 'Exact job titles, daily pain triggers, monthly budget bands, and the Google queries buyers type.',
  },
  {
    icon: Compass,
    badge: 'Human-in-the-loop',
    title: 'Drafts you review and send',
    desc: 'Public replies and 3-line DMs ready to copy. TractionDiff never posts or spends anything automatically.',
  },
];

const HOW_IT_WORKS = [
  { step: '1', label: 'Connect', desc: 'Link a GitHub repo or paste your live SaaS URL.' },
  { step: '2', label: 'Scan', desc: 'Reads up to 15 high-signal files and 5 product pages.' },
  { step: '3', label: 'Fix the message', desc: 'Get a scored copy rewrite and channel spend rules.' },
  { step: '4', label: 'Reply to buyers', desc: 'Copy drafted replies to real threads from this week.' },
];

const FAQS = [
  {
    q: 'Does TractionDiff write to my repo?',
    a: 'No. The scan is read-only. You can inspect or revoke GitHub access at any time.',
  },
  {
    q: 'Does it auto-post replies?',
    a: 'No. Every public reply and DM is a draft you edit, copy, and send yourself.',
  },
  {
    q: 'Can it read a private repo?',
    a: 'Yes, only after you explicitly grant GitHub permission for that repository.',
  },
  {
    q: 'What happens to my source code?',
    a: 'Repository contents are processed transiently during the scan and are not stored as raw source. Only extracted feature evidence, file paths, and summaries are saved. Deleting a scan cascades and removes all findings, signals, and events.',
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-[1440px] px-5 pt-16 pb-12 text-center sm:px-6 sm:pt-24 sm:pb-16 lg:px-8 lg:pt-28">
          <h1 className="type-hero-title mx-auto max-w-[980px] text-foreground">
            Your code{' '}
            <span
              aria-hidden="true"
              className="mobbin-inset-hairline mx-1 inline-flex size-11 -translate-y-1 items-center justify-center rounded-[28%] bg-[#141414] text-white align-middle sm:size-14 lg:size-16"
            >
              <Code2 className="size-6 sm:size-7 lg:size-8" />
            </span>{' '}
            is done. Your distribution{' '}
            <span
              aria-hidden="true"
              className="mobbin-inset-hairline mx-1 inline-flex size-11 -translate-y-1 items-center justify-center rounded-[28%] bg-[#006eff] text-white align-middle sm:size-14 lg:size-16"
            >
              <Radar className="size-6 sm:size-7 lg:size-8" />
            </span>{' '}
            is not.
          </h1>

          <p className="type-hero-subtitle mx-auto mt-6 max-w-[660px] text-muted-foreground">
            Built for SaaS founders stuck after shipping. Connect a repo or paste your URL for a
            plain-English positioning rewrite, channel plan, and live buyer complaints from this
            week.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/app">
                Scan my SaaS free
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="#sample-report">See a sample report</Link>
            </Button>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Read-only scan · Nothing is posted · Delete your data any time
          </p>

          <div className="mt-14 text-left sm:mt-16">
            <WorkspaceShowcase />
          </div>
        </section>

        {/* Mobbin-style Output Ticker */}
        <section className="overflow-hidden border-y border-border bg-muted/40 py-16 sm:py-24">
          <div className="mx-auto max-w-[1440px] px-5 text-center sm:px-6 lg:px-8">
            <h2 className="type-section-title mx-auto max-w-[780px] text-foreground">
              Distribution guesswork took months. Now, it takes one scan.
            </h2>
          </div>

          <div className="mt-12 flex w-max gap-5 px-5 animate-mobbin-marquee">
            {[...TICKER_CARDS, ...TICKER_CARDS].map((card, index) => (
              <div
                key={`${card.tag}-${index}`}
                className="flex w-72 shrink-0 flex-col justify-between gap-6 rounded-[24px] border border-border bg-background p-6"
              >
                <div className="space-y-3">
                  <Badge variant="secondary">{card.tag}</Badge>
                  <p className="text-lg font-semibold leading-snug text-foreground">
                    {card.title}
                  </p>
                </div>
                <p className="font-mono text-xs text-muted-foreground">{card.meta}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6-Card Bento Grid */}
        <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-[720px] text-center">
            <h2 className="type-section-title text-foreground">
              One workspace for all your GTM evidence.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Every output traces back to your code, your live pages, or a public thread from the
              past seven days.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {BENTO_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Card
                  key={card.title}
                  className="justify-between bg-muted/50 transition-colors hover:bg-muted"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex size-10 items-center justify-center rounded-full bg-background text-foreground ring-1 ring-border">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <Badge variant="outline" className="font-mono">
                        {card.badge}
                      </Badge>
                    </div>
                    <CardTitle className="mt-4 text-xl">{card.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">{card.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Sample Report Band */}
        <section id="sample-report" className="bg-muted py-20 sm:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl space-y-3">
                <h2 className="type-section-title text-foreground">Sample report</h2>
                <p className="text-base text-muted-foreground">
                  Inspect what a finished report delivers before connecting a repo.
                </p>
              </div>
              <Button asChild variant="outline" size="lg">
                <Link href="/app">Run a real scan</Link>
              </Button>
            </div>

            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              <Card className="bg-background">
                <CardHeader>
                  <Badge className="w-fit bg-warning-tint text-warning-text">
                    Sample data - not live results
                  </Badge>
                  <CardTitle className="mt-2 font-mono text-base">Copy diff</CardTitle>
                  <CardDescription>Before and after hero rewrite</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 font-mono text-sm">
                  <p className="rounded-2xl bg-danger-tint p-3 text-danger-text">
                    - &ldquo;AI-powered task management platform&rdquo;
                  </p>
                  <p className="rounded-2xl bg-success-tint p-3 text-success-text">
                    + &ldquo;Stop rewriting the same project plan in three different tools&rdquo;
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-background">
                <CardHeader>
                  <Badge className="w-fit bg-warning-tint text-warning-text">
                    Sample data - not live results
                  </Badge>
                  <CardTitle className="mt-2 font-mono text-base">Guardrails</CardTitle>
                  <CardDescription>Built-in execution boundaries</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    No auto-posting. No paid spend without your approval. No source code in your
                    public replies. Every rule carries a budget cap and stop condition.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-background">
                <CardHeader>
                  <Badge className="w-fit bg-warning-tint text-warning-text">
                    Sample data - not live results
                  </Badge>
                  <CardTitle className="mt-2 font-mono text-base">Buyer Radar rows</CardTitle>
                  <CardDescription>Scored threads from the last 7 days</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5 font-mono text-xs text-muted-foreground">
                    <li className="rounded-xl bg-muted p-2.5 text-foreground">
                      r/SomeSaaS · &ldquo;Is there a tool that keeps the plan and the code in
                      sync?&rdquo;
                    </li>
                    <li className="rounded-xl bg-muted p-2.5 text-foreground">
                      Hacker News · &ldquo;Show HN: I stopped rebuilding my own project
                      tracker&rdquo;
                    </li>
                    <li className="rounded-xl bg-muted p-2.5 text-foreground">
                      Product Hunt comment · &ldquo;How do you handle multi-repo teams?&rdquo;
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works + Sources */}
        <section
          id="how-it-works"
          className="mx-auto max-w-[1440px] px-5 py-20 sm:px-6 sm:py-28 lg:px-8"
        >
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-5">
              <h2 className="type-section-title text-foreground">
                From repo and URL to buyers in 90 seconds.
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                No marketing brief required. TractionDiff reads your actual codebase and public
                threads directly.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3.5 py-2 text-xs font-semibold">
                  <GitBranch className="size-3.5" aria-hidden="true" />
                  GitHub
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3.5 py-2 text-xs font-semibold">
                  <Globe className="size-3.5" aria-hidden="true" />
                  Live URL
                </span>
                <span className="inline-flex items-center rounded-full bg-secondary px-3.5 py-2 text-xs font-semibold">
                  Reddit
                </span>
                <span className="inline-flex items-center rounded-full bg-secondary px-3.5 py-2 text-xs font-semibold">
                  Hacker News
                </span>
                <span className="inline-flex items-center rounded-full bg-secondary px-3.5 py-2 text-xs font-semibold">
                  X
                </span>
                <span className="inline-flex items-center rounded-full bg-secondary px-3.5 py-2 text-xs font-semibold">
                  IndieHackers
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="flex flex-col gap-3 rounded-[24px] border border-border bg-background p-6"
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-muted font-mono text-sm font-semibold text-foreground">
                    {item.step}
                  </span>
                  <h3 className="text-lg font-semibold text-foreground">{item.label}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="bg-muted py-20 sm:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="type-section-title text-foreground">Simple pricing</h2>
              <p className="mt-3 text-base text-muted-foreground">
                Scan free. Pay $29 once when you want the full report.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              <Card className="bg-background">
                <CardHeader>
                  <CardTitle className="text-xl">Free</CardTitle>
                  <CardDescription>Teaser report</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="font-mono text-4xl font-semibold tabular-nums">$0</p>
                  <p className="text-sm text-muted-foreground">
                    Feature inventory, three Micro-ICPs, Clarity Score, guardrail counts, and three
                    teaser buyer signals.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-foreground/20 bg-background">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-xl">Validation Pass</CardTitle>
                    <Badge>One-time</Badge>
                  </div>
                  <CardDescription>Full report for one project</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="font-mono text-4xl font-semibold tabular-nums">$29</p>
                  <p className="text-sm text-muted-foreground">
                    Full landing-page rewrite, channel and spend guardrails, and 15+ buyer threads
                    with drafted replies.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-background">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-xl">Copilot</CardTitle>
                    <Badge variant="secondary">Waitlist</Badge>
                  </div>
                  <CardDescription>Continuous radar monitoring</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="font-mono text-4xl font-semibold tabular-nums">$59/mo</p>
                  <p className="text-sm text-muted-foreground">
                    Ongoing buyer radar and reply drafts. Join the waitlist on the pricing page.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="mt-10 text-center">
              <Button asChild variant="outline" size="lg">
                <Link href="/pricing">Compare plans</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-[720px]">
            <h2 className="type-section-title text-center text-foreground">FAQ</h2>
            <div className="mt-12 divide-y divide-border border-y border-border">
              {FAQS.map((faq) => (
                <div key={faq.q} className="space-y-2 py-6">
                  <h3 className="text-base font-semibold text-foreground">{faq.q}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-[1440px] px-5 pt-4 pb-24 text-center sm:px-6 sm:pb-32 lg:px-8">
          <h2 className="type-cta-title mx-auto max-w-[780px] text-foreground">
            Find what works. Ship what buyers need.
          </h2>
          <p className="mx-auto mt-5 max-w-[540px] text-base text-muted-foreground">
            Start with a read-only scan of your repository or live URL. Delete your project data any
            time.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/app">Scan my SaaS free</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/pricing">See plans</Link>
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
