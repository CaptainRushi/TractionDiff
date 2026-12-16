import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FolderKanban, Layers } from 'lucide-react';
import { ReportExportMenu } from '@/components/workspace/ReportExportMenu';
import { getAuthUser } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { DeleteProjectButton } from './_components/delete-project-button';
import { deleteProject } from './actions';

// Authenticated dashboard reads Clerk session, searchParams, and Supabase rows.
export const instant = false;

export default async function AppPage({
  searchParams,
}: {
  searchParams: Promise<{ warning?: string }>;
}) {
  const { warning } = await searchParams;
  const user = await getAuthUser();
  if (!user) redirect('/login');
  const supabase = await createClient();
  const { data: projects, error } = await supabase
    .from('projects')
    .select(
      'id, name, live_url, github_repo, scan_status, scan_error, clarity_score, overall_score, plan_tier, scan_completed_at, created_at',
    )
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-background">

      <main id="main-content" className="mx-auto max-w-[1280px] space-y-7 px-4 py-8 sm:px-8 sm:py-12">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-4xl font-[650] tracking-[-0.045em] text-foreground">Your audits</h1>
            <p className="mt-2 text-sm text-muted-foreground">Open a report or check a scan in progress.</p>
          </div>
          <Link href="/app/new" className="button-primary px-5">
            New Audit
          </Link>
        </header>

        {warning === 'github_token_not_saved' ? (
          <p
            role="alert"
            className="rounded-[20px] bg-muted px-5 py-3.5 type-body-sm font-semibold text-foreground"
          >
            ! GitHub access was not saved. Sign out and back in before scanning a private repository.
          </p>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-[20px] bg-muted px-5 py-3.5 type-body-sm font-semibold text-foreground"
          >
            ! Could not load projects. Refresh and try again.
          </p>
        ) : null}

        {!projects?.length && !error ? (
          <div className="space-y-4 rounded-[24px] border border-border bg-muted p-6 sm:p-8">
            <div className="flex size-14 items-center justify-center rounded-[18px] bg-card shadow-[inset_0_0_0_1px_var(--border)]">
              <FolderKanban className="size-6 text-foreground" aria-hidden="true" />
            </div>
            <h2 className="type-h3 text-foreground">Start your first 12-block SaaS audit</h2>
            <p className="type-body-md max-w-md text-muted-foreground">
              Paste a live URL, attach a GitHub repository, or start with 10 quick SaaS discovery
              questions.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Link href="/app/new" className="button-primary px-6">
                Start free scan
              </Link>
              <Link href="/app/new?mode=questions" className="button-ghost h-[44px] px-5 bg-card">
                Start with discovery questions
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5">
            {projects?.map((project) => {
              const source =
                [project.github_repo, project.live_url].filter(Boolean).join(' · ') ||
                'Discovery intake';
              const readyCount =
                project.scan_status === 'ready' ? 'Report ready' : project.scan_status;
              const score = project.overall_score ?? project.clarity_score;
              const paid = project.plan_tier !== 'free';
              const tierLabel =
                project.plan_tier === 'radar_pro'
                  ? 'Radar Pro'
                  : paid
                    ? 'Validation Pass'
                    : 'Free';
              return (
                <div
                  key={project.id}
                  className="flex min-w-0 flex-col gap-4 rounded-[24px] border border-border bg-white p-4 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-[16px] bg-muted shadow-[inset_0_0_0_1px_var(--border)]">
                        <Layers className="size-6 text-foreground" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="type-h3 break-words text-foreground">{project.name}</h2>
                          <span className="rounded-full bg-muted px-3 py-1 type-caption font-semibold text-foreground">
                            {readyCount}
                          </span>
                          <span className="rounded-full border border-border bg-card px-3 py-1 type-caption font-semibold text-muted-foreground">
                            {tierLabel}
                          </span>
                        </div>
                        <p className="break-all font-mono text-xs text-muted-foreground">{source}</p>
                        <p className="type-caption text-ink-muted">
                          Last scanned{' '}
                          {new Date(
                            project.scan_completed_at ?? project.created_at,
                          ).toLocaleString()}
                        </p>
                        {project.scan_status === 'failed' && project.scan_error ? (
                          <p role="alert" className="type-caption text-danger-text">
                            {project.scan_error}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {score !== null ? (
                      <div className="rounded-[24px] bg-muted px-5 py-3 text-right">
                        <span className="type-caption text-muted-foreground">Overall score</span>
                        <p className="type-h3 tabular-nums text-foreground">
                          {score}/100
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/[0.06] pt-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {project.scan_status === 'pending' || project.scan_status === 'scanning' ? (
                        <Link href={`/app/p/${project.id}`} className="button-primary px-5">
                          View Live Scan →
                        </Link>
                      ) : project.scan_status === 'failed' ? (
                        <Link href={`/app/new?projectId=${project.id}`} className="button-primary px-5">
                          Retry Scan
                        </Link>
                      ) : (
                        <>
                          <Link href={`/app/p/${project.id}`} className="button-primary px-5">
                            Open 12-Block Report →
                          </Link>
                          <ReportExportMenu projectId={project.id} paid={paid} compact />
                        </>
                      )}
                      <Link
                        href={`/app/new?projectId=${project.id}`}
                        className="button-ghost h-[44px] px-4"
                      >
                        Edit Answers
                      </Link>
                    </div>

                    <form action={deleteProject}>
                      <input type="hidden" name="projectId" value={project.id} />
                      <DeleteProjectButton />
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
}
