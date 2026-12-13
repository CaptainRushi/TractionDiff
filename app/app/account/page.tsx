import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CreditCard, GitBranch, ShieldCheck } from 'lucide-react';
import { AccountAuthControls } from '@/components/account/AccountAuthControls';
import { DeleteConfirmationControls } from '@/components/account/DeleteConfirmationControls';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { getAuthUser } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';

// Authenticated account page reads Clerk session and Supabase rows.
export const instant = false;

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ delete?: string }>;
}) {
  const user = await getAuthUser();
  if (!user) redirect('/login');
  const { delete: deleteStatus } = await searchParams;
  const supabase = await createClient();

  const [{ data: integration }, { data: project }, { data: entitlements }] = await Promise.all([
    supabase
      .from('user_integrations')
      .select('github_login, needs_reauth')
      .maybeSingle(),
    supabase
      .from('projects')
      .select('id, name')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('entitlements')
      .select('id, project_id, tier, granted_at, expires_at')
      .order('granted_at', { ascending: false }),
  ]);

  const githubHandle = integration?.github_login ?? user.githubLogin ?? null;

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <MobbinNavbar isAuthenticated userEmail={user?.email ?? null} />

      <main id="main-content" className="mx-auto max-w-[760px] px-5 pt-[128px] pb-24 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="type-h2 text-[#141414]">Account &amp; Data Controls</h1>
          <Link href="/app" className="button-ghost h-9 px-4 type-caption">
            ← Your Audits
          </Link>
        </div>

        {/* 1. GitHub Connection Card */}
        <section className="rounded-[32px] bg-[#FFFFFF] p-8 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#4040400F] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                <GitBranch className="size-5 text-[#141414]" aria-hidden="true" />
              </span>
              <div>
                <h2 className="type-h4 text-[#141414]">GitHub Connection</h2>
                <p className="type-body-sm mt-1 text-[#707070]">
                  {githubHandle ? `Connected as @${githubHandle}` : 'Signed in with email'}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#4040400F] px-3 py-1 type-caption font-semibold text-[#141414]">
              {integration?.needs_reauth ? 'Reconnect needed' : 'Read-only scope'}
            </span>
          </div>

          <p className="type-caption rounded-[20px] bg-[#4040400F] p-4 text-[#707070]">
            Scopes: read:user, public_repo. TractionDiff never writes commits, branches, or issues.
          </p>

          <AccountAuthControls />
        </section>

        {/* 2. Purchases & Entitlements Card */}
        <section className="rounded-[32px] bg-[#FFFFFF] p-8 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#4040400F] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
                <CreditCard className="size-5 text-[#141414]" aria-hidden="true" />
              </span>
              <h2 className="type-h4 text-[#141414]">Purchases &amp; Entitlements</h2>
            </div>
            <Link href="/pricing" className="type-caption font-semibold text-[#141414] hover:underline">
              View pricing →
            </Link>
          </div>

          {!entitlements?.length ? (
            <div className="rounded-[24px] bg-[#4040400F] p-5">
              <p className="type-body-sm text-[#707070]">
                No $29 Validation Pass purchases recorded yet.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#141414]/[0.06]">
              {entitlements.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="type-label-sm text-[#141414]">
                      $29 Validation Pass ({item.tier})
                    </p>
                    <p className="type-caption text-[#707070]">
                      Granted {new Date(item.granted_at).toLocaleDateString()} · Project{' '}
                      {item.project_id ? item.project_id.slice(0, 8) : 'account'}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#141414] px-3 py-1 type-caption font-semibold text-[#FFFFFF]">
                    {item.expires_at && new Date(item.expires_at) < new Date() ? 'expired' : 'active'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 3. Data Privacy & Deletion Card */}
        <section className="rounded-[32px] bg-[#FFFFFF] p-8 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] space-y-4">
          <div className="flex items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#4040400F] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
              <ShieldCheck className="size-5 text-[#141414]" aria-hidden="true" />
            </span>
            <h2 className="type-h4 text-[#141414]">Data Privacy &amp; Deletion</h2>
          </div>
          <p className="type-body-sm text-[#707070]">
            Repository files are processed transiently during extraction and never stored as raw
            source. Deleting your project removes all 12 blocks, buyer signals, and telemetry.
          </p>

          {deleteStatus === 'failed' ? (
            <p role="alert" className="type-body-sm text-[#b42318]">
              Account deletion did not finish. Try again or contact support.
            </p>
          ) : null}

          <DeleteConfirmationControls
            projectId={project?.id ?? null}
            projectName={project?.name ?? null}
          />
        </section>
      </main>
    </div>
  );
}
