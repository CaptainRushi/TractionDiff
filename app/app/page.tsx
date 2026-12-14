import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FolderKanban, Layers } from 'lucide-react';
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
      'id, name, live_url, github_repo, scan_status, clarity_score, scan_completed_at, created_at',
    )
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-[#FFFFFF]">

      <main id="main-content" className="mx-auto max-w-[1280px] space-y-7 px-4 py-8 sm:px-8 sm:py-12">
        <header className="border-b border-[#141414]/10 pb-6">
          <h1 className="text-4xl font-[650] tracking-[-0.045em] text-[#141414]">Your audits</h1>
          <p className="mt-2 text-sm text-[#666]">Open a report or check a scan in progress.</p>
        </header>

        {warning === 'github_token_not_saved' ? (
          <p
            role="alert"
            className="rounded-[20px] bg-[#4040400F] px-5 py-3.5 type-body-sm font-semibold text-[#141414]"
          >
            ! GitHub access was not saved. Sign out and back in before scanning a private repository.
          </p>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-[20px] bg-[#4040400F] px-5 py-3.5 type-body-sm font-semibold text-[#141414]"
          >
            ! Could not load projects. Refresh and try again.
          </p>
        ) : null}

        {!projects?.length && !error ? (
          <div className="space-y-4 rounded-[24px] border border-[#141414]/10 bg-[#f5f5f5] p-6 sm:p-8">
            <div className="flex size-14 items-center justify-center rounded-[18px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
              <FolderKanban className="size-6 text-[#141414]" aria-hidden="true" />
            </div>
            <h2 className="type-h3 text-[#141414]">Start your first 12-block SaaS audit</h2>
            <p className="type-body-md max-w-md text-[#707070]">
              Paste a live URL, attach a GitHub repository, or start with 10 quick SaaS discovery
              questions.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Link href="/app/new" className="button-primary px-6">
                Start free scan
              </Link>
              <Link href="/app/new?mode=questions" className="button-ghost h-[44px] px-5 bg-[#FFFFFF]">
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
              return (
                <div
                  key={project.id}
                  className="flex min-w-0 flex-col gap-4 rounded-[24px] border border-[#141414]/10 bg-white p-4 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-[16px] bg-[#4040400F] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                        <Layers className="size-6 text-[#141414]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="type-h3 break-words text-[#141414]">{project.name}</h2>
                          <span className="rounded-full bg-[#4040400F] px-3 py-1 type-caption font-semibold text-[#141414]">
                            {readyCount}
                          </span>
                        </div>
                        <p className="break-all font-mono text-xs text-[#666]">{source}</p>
                        <p className="type-caption text-[#ADADAD]">
                          Last scanned{' '}
                          {new Date(
                            project.scan_completed_at ?? project.created_at,
                          ).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {project.clarity_score !== null ? (
                      <div className="rounded-[24px] bg-[#4040400F] px-5 py-3 text-right">
                        <span className="type-caption text-[#707070]">Clarity score</span>
                        <p className="type-h3 tabular-nums text-[#141414]">
                          {project.clarity_score}/100
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#141414]/[0.06] pt-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/app/p/${project.id}`} className="button-primary px-5">
                        Open report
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
