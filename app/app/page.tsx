import Link from 'next/link';
import { ArrowUpRight, Plus, ShieldCheck } from 'lucide-react';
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
import { DeleteAccountButton } from './_components/delete-account-button';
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
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="type-title-3 text-foreground sm:text-[2rem]">Your scans</h1>
          <p className="text-sm text-muted-foreground">
            Each scan is private to your account.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/app/new">
            <Plus className="size-4" aria-hidden="true" />
            Start scan
          </Link>
        </Button>
      </div>

      {warning === 'github_token_not_saved' ? (
        <p
          role="alert"
          className="rounded-2xl bg-warning-tint px-4 py-3 text-sm font-medium text-warning-text"
        >
          GitHub access was not saved. Sign out and back in before scanning a repo.
        </p>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="rounded-2xl bg-danger-tint px-4 py-3 text-sm font-medium text-danger-text"
        >
          Could not load projects. Refresh and try again.
        </p>
      ) : null}

      {!projects?.length ? (
        <Card className="bg-muted/40">
          <CardHeader>
            <CardTitle className="text-xl">No scans yet</CardTitle>
            <CardDescription>
              Connect a repo or paste your SaaS URL to get your first report.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="lg">
              <Link href="/app/new">Start scan</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card
              key={project.id}
              className="justify-between bg-background transition-colors hover:bg-muted/30"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-lg">
                    <Link
                      href={`/app/p/${project.id}`}
                      className="hover:underline"
                    >
                      {project.name}
                    </Link>
                  </CardTitle>
                  <Badge variant="secondary">{project.scan_status}</Badge>
                </div>
                <CardDescription className="font-mono text-xs tabular-nums">
                  {new Date(project.created_at).toLocaleDateString()}
                  {project.clarity_score !== null ? ` · Clarity ${project.clarity_score}/100` : ''}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-2 pt-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/app/p/${project.id}`}>
                    Open report
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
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

      <Card className="bg-muted/40">
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-success" aria-hidden="true" />
            <CardTitle className="text-base">Account and data</CardTitle>
          </div>
          <CardDescription>What TractionDiff can see, and how to remove it.</CardDescription>
        </CardHeader>
        <CardContent className="max-w-[72ch] space-y-2 text-sm leading-relaxed text-muted-foreground">
          <p>
            TractionDiff reads your repository and never writes to it. GitHub access is granted at
            sign-in and can be revoked at any time in GitHub settings.
          </p>
          <p>
            Deleting a scan removes its report, copy audit, guardrails, buyer signals and drafts.
            Payment receipts stay in your payment history, without the report. Deleting a scan
            cannot be undone.
          </p>
          <DeleteAccountButton />
        </CardContent>
      </Card>
    </div>
  );
}
