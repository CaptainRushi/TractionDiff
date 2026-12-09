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
                  <CardTitle className="text-base">{project.name}</CardTitle>
                  <Badge variant="secondary">{project.scan_status}</Badge>
                </div>
                <CardDescription>
                  {new Date(project.created_at).toLocaleDateString()}
                  {project.clarity_score !== null ? ` · Clarity ${project.clarity_score}/100` : ''}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
