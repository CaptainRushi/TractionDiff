import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { deleteProject } from './actions';
import { DeleteProjectButton } from './_components/delete-project-button';

export default async function AppPage({
  searchParams,
}: {
  searchParams: Promise<{ warning?: string }>;
}) {
  const { warning } = await searchParams;
  const supabase = await createClient();
  const { data: projects, error } = await supabase
    .from('projects')
    .select('id, name, scan_status, clarity_score, created_at')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Your scans</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Each scan is private to your account.
          </p>
        </div>
        <Button asChild>
          <Link href="/app/new">Start scan</Link>
        </Button>
      </div>

      {warning === 'github_token_not_saved' ? (
        <p role="alert" className="text-sm text-amber-600">
          GitHub access was not saved. Sign out and back in before scanning a repo.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-red-600">
          Could not load projects. Refresh and try again.
        </p>
      ) : null}

      {!projects?.length ? (
        <Card>
          <CardHeader>
            <CardTitle>No scans yet</CardTitle>
            <CardDescription>
              Connect a repo or paste your SaaS URL to get your first report.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/app/new">Start scan</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">
                    <Link href={`/app/p/${project.id}`} className="hover:underline">
                      {project.name}
                    </Link>
                  </CardTitle>
                  <Badge variant="secondary">{project.scan_status}</Badge>
                </div>
                <CardDescription>
                  {new Date(project.created_at).toLocaleDateString()}
                  {project.clarity_score !== null ? ` · Clarity ${project.clarity_score}/100` : ''}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/app/p/${project.id}`}>Open report</Link>
                </Button>
                <form action={deleteProject}>
                  <input type="hidden" name="projectId" value={project.id} />
                  <DeleteProjectButton />
                </form>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account and data</CardTitle>
          <CardDescription>What ProofGate can see, and how to remove it.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
          <p>
            ProofGate reads your repository and never writes to it. GitHub access is granted at
            sign-in and can be revoked at any time in GitHub settings.
          </p>
          <p>
            Deleting a scan removes its report, copy audit, guardrails, buyer signals and drafts.
            Payment receipts stay in your payment history, without the report. Deleting a scan
            cannot be undone.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
