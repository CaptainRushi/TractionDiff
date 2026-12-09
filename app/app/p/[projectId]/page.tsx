import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { ScanProgress } from './_components/scan-progress';

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // RLS scopes this to the signed-in user.
  const { data: project } = await supabase
    .from('projects')
    .select('id, name, scan_status, scan_step, scan_error, scan_started_at, clarity_score')
    .eq('id', projectId)
    .single();
  if (!project) notFound();

  if (project.scan_status === 'ready') {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <CardTitle>{project.name}</CardTitle>
          <CardDescription>
            Scan complete
            {project.clarity_score !== null ? ` · Clarity ${project.clarity_score}/100` : ''}. The
            report UI arrives in Phase 3.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/app">Back to projects</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <ScanProgress
      project={{
        id: project.id,
        name: project.name,
        scanStatus: project.scan_status,
        scanStep: project.scan_step,
        scanError: project.scan_error,
        startedAt: project.scan_started_at,
      }}
    />
  );
}
