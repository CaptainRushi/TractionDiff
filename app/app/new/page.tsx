import { Button } from '@/components/ui/button';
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
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground dark:text-foreground">Analyse my product</h1>
        <p className="text-sm text-muted-foreground dark:text-muted-foreground">
          Connect a repo, a URL, or both.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sources</CardTitle>
          <CardDescription>At least one source is required.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? (
            <p role="alert" className="text-sm text-danger-text">
              {errors[error] ?? 'Something went wrong. Try again.'}
            </p>
          ) : null}
          <form action={createProject} className="space-y-4">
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
              <Input id="liveUrl" name="liveUrl" type="url" placeholder="https://yourproduct.com" />
            </div>
            <div className="space-y-2">
              <label htmlFor="githubRepo" className="text-sm font-medium">
                GitHub repo <span className="text-muted-foreground">(optional)</span>
              </label>
              <Input id="githubRepo" name="githubRepo" placeholder="owner/name" />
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
            <Button type="submit">Analyse my product</Button>
            <p className="text-xs text-muted-foreground">
              Usually 60–120 seconds. You can leave this page; the scan keeps running.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
