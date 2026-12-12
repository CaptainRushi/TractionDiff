import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LIMITS } from '@/lib/config/limits';
import { createProject } from './actions';

const errors: Record<string, string> = {
  SOURCE_REQUIRED: 'Add a URL, a GitHub repo, or both.',
  INVALID_URL: 'That URL is not a public http(s) address.',
  INVALID_REPO: 'Repo must look like owner/name.',
  INVALID_INTAKE: 'Fill every required product question, or leave them all blank.',
  RATE_LIMITED: `Three scans per day is the limit (${LIMITS.SCANS_PER_USER_PER_DAY}). Try again tomorrow.`,
  INVALID_INPUT: 'Check the fields and try again.',
  ALREADY_HAVE_PROJECT: 'You already have a project. Delete it from /app before creating another.',
  BACKEND_UNAVAILABLE: 'The scan worker is unavailable. Try again once it is online.',
};

const pricePoints = [
  { value: 'free', label: 'Free' },
  { value: 'under_20', label: 'Under $20' },
  { value: '20_60', label: '$20–60' },
  { value: '60_200', label: '$60–200' },
  { value: 'enterprise', label: 'Enterprise' },
];

const businessModels = [
  { value: 'b2b_saas', label: 'B2B SaaS' },
  { value: 'b2c_app', label: 'Consumer app' },
  { value: 'devtool', label: 'Developer tool' },
  { value: 'marketplace', label: 'Marketplace' },
  { value: 'ai_agent', label: 'AI agent' },
  { value: 'micro_saas', label: 'Micro-SaaS' },
];

const stages = [
  { value: 'pre_launch', label: 'Before launch' },
  { value: 'launched_zero_users', label: 'Launched, no users yet' },
  { value: 'launched_low_users', label: 'Launched, a few users' },
  { value: 'early_revenue', label: 'Early revenue' },
  { value: 'scaling', label: 'Scaling' },
];

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-[600px] space-y-6">
      <div className="space-y-2">
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to projects
        </Link>
        <h1 className="type-title-3 text-foreground sm:text-[2rem]">Analyse my product</h1>
        <p className="text-sm text-muted-foreground">
          Connect a GitHub repository, paste a live URL, or provide both.
        </p>
      </div>

      <Card className="bg-background">
        <CardHeader>
          <CardTitle className="text-lg">Sources</CardTitle>
          <CardDescription>At least one source is required.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {error ? (
            <p
              role="alert"
              className="rounded-2xl bg-danger-tint px-4 py-3 text-sm font-medium text-danger-text"
            >
              {errors[error] ?? 'Something went wrong. Try again.'}
            </p>
          ) : null}

          <form action={createProject} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-semibold text-foreground">
                Product name <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input id="name" name="name" placeholder="TractionDiff" />
            </div>

            <div className="space-y-2">
              <label htmlFor="liveUrl" className="block text-sm font-semibold text-foreground">
                Live URL <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input id="liveUrl" name="liveUrl" type="url" placeholder="https://yourproduct.com" />
            </div>

            <div className="space-y-2">
              <label htmlFor="githubRepo" className="block text-sm font-semibold text-foreground">
                GitHub repo <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input id="githubRepo" name="githubRepo" placeholder="owner/name" />
            </div>

            <div className="space-y-2">
              <label htmlFor="pricePoint" className="block text-sm font-semibold text-foreground">
                Price point
              </label>
              <select
                id="pricePoint"
                name="pricePoint"
                className="h-11 w-full rounded-full border border-transparent bg-secondary px-4 text-sm text-foreground transition-colors outline-none hover:bg-accent focus-visible:border-foreground focus-visible:bg-background focus-visible:ring-4 focus-visible:ring-ring"
              >
                <option value="">Not sure</option>
                {pricePoints.map((point) => (
                  <option key={point.value} value={point.value}>
                    {point.label}
                  </option>
                ))}
              </select>
            </div>

            <fieldset className="space-y-4 border-t border-border pt-5">
              <legend className="text-sm font-semibold text-foreground">About your product</legend>
              <p className="text-xs text-muted-foreground">
                Optional, but the report is sharper with it. Fill all six marked fields or skip the section.
              </p>

              <div className="space-y-2">
                <label htmlFor="pitch" className="block text-sm font-semibold text-foreground">
                  What does it do?
                </label>
                <Textarea id="pitch" name="pitch" rows={3} placeholder="One or two plain sentences." />
              </div>

              <div className="space-y-2">
                <label htmlFor="targetUsers" className="block text-sm font-semibold text-foreground">
                  Who uses it?
                </label>
                <Input id="targetUsers" name="targetUsers" placeholder="Solo founders selling B2B SaaS" />
              </div>

              <div className="space-y-2">
                <label htmlFor="problem" className="block text-sm font-semibold text-foreground">
                  What problem makes them look for a tool?
                </label>
                <Textarea id="problem" name="problem" rows={3} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="businessModel" className="block text-sm font-semibold text-foreground">
                    Product type
                  </label>
                  <select id="businessModel" name="businessModel" defaultValue=""
                    className="h-11 w-full rounded-full border border-transparent bg-secondary px-4 text-sm text-foreground transition-colors outline-none hover:bg-accent focus-visible:border-foreground focus-visible:bg-background focus-visible:ring-4 focus-visible:ring-ring">
                    <option value="">Choose one</option>
                    {businessModels.map((model) => <option key={model.value} value={model.value}>{model.label}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="stage" className="block text-sm font-semibold text-foreground">
                    How far along?
                  </label>
                  <select id="stage" name="stage" defaultValue=""
                    className="h-11 w-full rounded-full border border-transparent bg-secondary px-4 text-sm text-foreground transition-colors outline-none hover:bg-accent focus-visible:border-foreground focus-visible:bg-background focus-visible:ring-4 focus-visible:ring-ring">
                    <option value="">Choose one</option>
                    {stages.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="bottleneck" className="block text-sm font-semibold text-foreground">
                  What is holding back growth?
                </label>
                <Textarea id="bottleneck" name="bottleneck" rows={3} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="pricing" className="block text-sm font-semibold text-foreground">
                    How do you charge? <span className="font-normal text-muted-foreground">(optional)</span>
                  </label>
                  <Input id="pricing" name="pricing" placeholder="$29 per report" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="budget" className="block text-sm font-semibold text-foreground">
                    Monthly marketing budget <span className="font-normal text-muted-foreground">(USD, optional)</span>
                  </label>
                  <Input id="budget" name="budget" type="number" min={0} placeholder="0" />
                </div>
              </div>
            </fieldset>

            <div className="space-y-3 pt-2">
              <Button type="submit" size="lg" className="w-full">
                Analyse my product
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Usually 60–120 seconds. You can leave this page; the scan keeps running.
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
