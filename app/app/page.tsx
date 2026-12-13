import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FolderKanban, Layers } from 'lucide-react';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { getAuthUser } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { DeleteAccountButton } from './_components/delete-account-button';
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
      <MobbinNavbar isAuthenticated userEmail={user?.email ?? null} />

      <main id="main-content" className="mx-auto max-w-[1120px] px-5 pt-[128px] pb-24 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="type-h2 text-[#141414]">Your Audits</h1>
            <p className="type-body-sm mt-2 text-[#707070]">
              Private 12-block GTM audits scoped to your account.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/app/account" className="button-ghost h-[44px] px-4">
              Account
            </Link>
            <Link href="/app/new" className="button-primary px-5">
              New 12-Block Scan
            </Link>
          </div>
        </div>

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
          <div className="rounded-[32px] bg-[#4040400F] p-12 text-center space-y-5">
            <div className="mx-auto flex size-14 items-center justify-center rounded-[18px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
              <FolderKanban className="size-6 text-[#141414]" aria-hidden="true" />
            </div>
            <h2 className="type-h3 text-[#141414]">Start your first 12-block SaaS audit</h2>
            <p className="type-body-md mx-auto max-w-md text-[#707070]">
              Paste a live URL, attach a GitHub repository, or start with 10 quick SaaS discovery
              questions.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/app/new" className="button-primary px-6">
                Connect URL or GitHub →
              </Link>
              <Link href="/app/new?mode=questions" className="button-ghost h-[44px] px-5 bg-[#FFFFFF]">
                Answer 10 Questions →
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
                project.scan_status === 'ready' ? '12/12 Blocks Ready' : project.scan_status;
              return (
                <div
                  key={project.id}
                  className="rounded-[32px] bg-[#FFFFFF] p-8 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] flex flex-col gap-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-[16px] bg-[#4040400F] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                        <Layers className="size-6 text-[#141414]" aria-hidden="true" />
                      </span>
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="type-h3 text-[#141414]">{project.name}</h2>
                          <span className="rounded-full bg-[#4040400F] px-3 py-1 type-caption font-semibold text-[#141414]">
                            {readyCount}
                          </span>
                        </div>
                        <p className="type-caption font-mono text-[#707070]">{source}</p>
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
                        <span className="type-caption text-[#707070]">Overall Score</span>
                        <p className="type-h3 tabular-nums text-[#141414]">
                          {project.clarity_score}/100
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#141414]/[0.06] pt-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/app/p/${project.id}`} className="button-primary px-5">
                        Open Workspace →
                      </Link>
                      <Link href="/app/new" className="button-ghost h-[44px] px-4">
                        Edit Intake Answers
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

        <div className="rounded-[32px] bg-[#4040400F] p-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="type-h4 text-[#141414]">Account &amp; data controls</h2>
            <p className="type-body-sm text-[#707070]">
              Manage read-only GitHub scopes, receipts, or permanently delete your account data.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/app/account" className="button-ghost h-[44px] bg-[#FFFFFF] px-4">
              Manage Account
            </Link>
            <DeleteAccountButton />
          </div>
        </div>
      </main>
    </div>
  );
}
