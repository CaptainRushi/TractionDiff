import { ArrowRight, FileCode2, GitCompareArrows, Radio, ShieldCheck } from 'lucide-react';
import { SubmitButton } from '@/components/shared/submit-button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { LIMITS } from '@/lib/config/limits';
import { createProject } from './actions';

const errors: Record<string, string> = {
  SOURCE_REQUIRED: 'Add a URL, a GitHub repo, or both.',
  INVALID_URL: 'That URL is not a public http(s) address.',
  INVALID_REPO: 'Repo must look like owner/name.',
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

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Start with what you built.</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Connect a repo, a URL, or both. We’ll turn the evidence into your next move.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_280px]"><Card>
        <CardHeader>
          <CardTitle>Sources</CardTitle>
          <CardDescription>Add at least one source. Include both for more context.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? (
            <p id="scan-error" role="alert" className="rounded-md border border-danger/25 bg-danger-tint p-3 text-sm text-danger-text">
              {errors[error] ?? 'Something went wrong. Try again.'}
            </p>
          ) : null}
          <form action={createProject} aria-describedby={error ? 'scan-error' : undefined} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Product name <span className="text-muted-foreground">(optional)</span>
              </label>
              <Input id="name" name="name" placeholder="TractionDiff" />
            </div>
            <div className="space-y-2">
              <label htmlFor="liveUrl" className="text-sm font-medium">
                Live URL <span className="text-muted-foreground">(optional)</span>
              </label>
              <Input id="liveUrl" name="liveUrl" type="url" placeholder="https://yourproduct.com" aria-invalid={error === 'INVALID_URL'} aria-describedby="url-help" />
              <p id="url-help" className="text-xs text-muted-foreground">Your homepage and key product pages.</p>
            </div>
            <div className="space-y-2">
              <label htmlFor="githubRepo" className="text-sm font-medium">
                GitHub repo <span className="text-muted-foreground">(optional)</span>
              </label>
              <Input id="githubRepo" name="githubRepo" placeholder="owner/name" aria-invalid={error === 'INVALID_REPO'} aria-describedby="repo-help" />
              <p id="repo-help" className="text-xs text-muted-foreground">Read-only. Use the repository owner and name.</p>
            </div>
            <div className="space-y-2">
              <label htmlFor="pricePoint" className="text-sm font-medium">
                Price point
              </label>
              <select
                id="pricePoint"
                name="pricePoint"
                className="border-input h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs"
              >
                <option value="">Not sure</option>
                {pricePoints.map((point) => (
                  <option key={point.value} value={point.value}>
                    {point.label}
                  </option>
                ))}
              </select>
            </div>
            <SubmitButton pendingLabel="Starting your scan…" className="h-11 w-full">Analyse my product<ArrowRight className="size-4" /></SubmitButton>
            <p className="text-xs text-muted-foreground">
              Usually 60–120 seconds. You can leave this page; the scan keeps running.
            </p>
          </form>
        </CardContent>
      </Card>
      <aside className="space-y-7 py-1"><div><h2 className="font-medium">Your report, in four parts.</h2><ul className="mt-5 space-y-5">{[{ icon: FileCode2, title: 'Product evidence', text: 'Features, sources, and buyer profiles.' }, { icon: GitCompareArrows, title: 'A clearer message', text: 'Copy audit and positioning rewrite.' }, { icon: Radio, title: 'Channels and buyer threads', text: 'Where to focus. Who to reply to.' }].map(({ icon: Icon, title, text }) => <li key={title} className="flex gap-3"><Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><div><h3 className="text-sm">{title}</h3><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p></div></li>)}</ul></div><p className="flex gap-2 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="size-4 shrink-0" />Your scan is private. We never write to your repo or post on your behalf.</p></aside></div>
    </div>
  );
}
