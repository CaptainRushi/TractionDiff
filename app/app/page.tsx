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
import { ArrowRight, FolderOpen, Plus, ShieldCheck } from 'lucide-react';
import { ScoreRing } from '@/components/shared/score-ring';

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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Your scans</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Each scan is private to your account.
          </p>
        </div>
        <Button asChild>
          <Link href="/app/new"><Plus className="size-4" />New scan</Link>
        </Button>
      </div>

      {warning === 'github_token_not_saved' ? (
        <p role="alert" className="text-sm text-warning-text">
          GitHub access was not saved. Sign out and back in before scanning a repo.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-danger-text">
          Could not load projects. Refresh and try again.
        </p>
      ) : null}

      {!projects?.length && !error ? (
        <Card className="border-dashed py-12 sm:py-16">
          <CardHeader className="mx-auto max-w-md text-center">
            <span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full border border-border bg-muted"><FolderOpen className="size-5 text-muted-foreground" /></span>
            <CardTitle className="text-xl">Your first next move starts here.</CardTitle>
            <CardDescription>
              Connect a repo or paste your SaaS URL to get your first report.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild variant="outline">
              <Link href="/app/new">Create your first scan<ArrowRight className="size-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects?.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">
                    <Link href={`/app/p/${project.id}`} className="hover:underline">
                      {project.name}
                    </Link>
                  </CardTitle>
                  <Badge variant="outline" className={project.scan_status === 'ready' ? 'border-success/25 bg-success-tint text-success-text' : project.scan_status === 'failed' ? 'border-danger/25 bg-danger-tint text-danger-text' : 'text-muted-foreground'}>{project.scan_status}</Badge>
                </div>
                <CardDescription>
                  {new Date(project.created_at).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {project.clarity_score !== null && <div className="flex items-center gap-3 border-y border-border py-4"><ScoreRing score={project.clarity_score} small /><div><p className="text-sm font-medium">Clarity score</p><p className="text-xs text-muted-foreground">Original positioning</p></div></div>}
                <div className="flex items-center justify-between gap-2">
                <Button asChild variant="outline" size="sm">
                    <Link href={`/app/p/${project.id}`}>Open report<ArrowRight className="size-3.5" /></Link>
                </Button>
                <form action={deleteProject}>
                  <input type="hidden" name="projectId" value={project.id} />
                  <DeleteProjectButton />
                </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="size-4 text-muted-foreground" />Account and data</CardTitle>
          <CardDescription>What TractionDiff can see, and how to remove it.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground dark:text-muted-foreground">
          <p>
            TractionDiff reads your repository and never writes to it. GitHub access is granted at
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
