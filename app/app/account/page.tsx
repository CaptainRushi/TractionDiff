import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CreditCard, GitBranch, ShieldCheck } from 'lucide-react';
import { AccountAuthControls } from '@/components/account/AccountAuthControls';
import { DeleteConfirmationControls } from '@/components/account/DeleteConfirmationControls';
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

  const [{ data: integration }, { data: project }, { data: entitlements }, { data: unlimited }] = await Promise.all([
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
    supabase
      .from('unlimited_accounts')
      .select('plan_tier, granted_at, note')
      .maybeSingle(),
  ]);

  const githubHandle = integration?.github_login ?? user.githubLogin ?? null;

  return (
    <div className="min-h-screen bg-background">

      <main id="main-content" className="mx-auto max-w-[960px] space-y-5 px-4 py-8 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-4xl font-[650] tracking-[-0.045em] text-foreground">Account settings</h1>
          <Link href="/app" className="button-ghost min-h-11 px-4">
            Back to audits
          </Link>
        </div>

        {/* 1. GitHub Connection Card */}
        <section className="rounded-[24px] border border-border bg-white p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-muted shadow-[inset_0_0_0_1px_var(--border)]">
                <GitBranch className="size-5 text-foreground" aria-hidden="true" />
              </span>
              <div>
                <h2 className="type-h4 text-foreground">GitHub Connection</h2>
                <p className="type-body-sm mt-1 text-muted-foreground">
                  {githubHandle ? `Connected as @${githubHandle}` : 'Signed in with email'}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 type-caption font-semibold text-foreground">
              {integration?.needs_reauth ? 'Reconnect needed' : 'Read-only scope'}
            </span>
          </div>

          <p className="type-caption rounded-[20px] bg-muted p-4 text-muted-foreground">
            Scopes: read:user, public_repo. TractionDiff never writes commits, branches, or issues.
          </p>

          <AccountAuthControls />
        </section>

        {/* 2. Purchases & Entitlements Card */}
        <section className="rounded-[24px] border border-border bg-white p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-muted shadow-[inset_0_0_0_1px_var(--border)]">
                <CreditCard className="size-5 text-foreground" aria-hidden="true" />
              </span>
              <h2 className="type-h4 text-foreground">Purchases &amp; Entitlements</h2>
            </div>
            <Link href="/pricing" className="inline-flex min-h-11 items-center rounded-full bg-muted px-3 text-sm font-semibold hover:bg-[#eaeaea]">
              View pricing
            </Link>
          </div>

          {unlimited ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-emerald-500/25 bg-emerald-500/10 p-4">
              <div>
                <p className="type-label-sm text-foreground">
                  {unlimited.plan_tier === 'radar_pro' ? 'Radar Pro' : 'Validation Pass'} · Unlimited Testing Plan
                </p>
                <p className="type-caption text-muted-foreground">
                  {unlimited.note ?? 'No daily scan, regeneration, project count, or radar cooldown limits.'}
                </p>
              </div>
              <span className="rounded-full bg-foreground px-3 py-1 type-caption font-semibold text-card">
                unlimited
              </span>
            </div>
          ) : null}

          {!entitlements?.length && !unlimited ? (
            <div className="rounded-[24px] bg-muted p-5">
              <p className="type-body-sm text-muted-foreground">
                No $29 Validation Pass purchases recorded yet.
              </p>
            </div>
          ) : entitlements?.length ? (
            <ul className="divide-y divide-foreground/[0.06]">
              {entitlements.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="type-label-sm text-foreground">
                      {item.tier === 'radar_pro' ? 'Radar Pro Plan (radar_pro)' : `$29 Validation Pass (${item.tier})`}
                    </p>
                    <p className="type-caption text-muted-foreground">
                      Granted {new Date(item.granted_at).toLocaleDateString()} · Project{' '}
                      {item.project_id ? item.project_id.slice(0, 8) : 'account'}
                    </p>
                  </div>
                  <span className="rounded-full bg-foreground px-3 py-1 type-caption font-semibold text-card">
                    {item.expires_at && new Date(item.expires_at) < new Date() ? 'expired' : 'active'}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        {/* 3. Data Privacy & Deletion Card */}
        <section className="rounded-[24px] border border-border bg-white p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-muted shadow-[inset_0_0_0_1px_var(--border)]">
              <ShieldCheck className="size-5 text-foreground" aria-hidden="true" />
            </span>
            <h2 className="type-h4 text-foreground">Data Privacy &amp; Deletion</h2>
          </div>
          <p className="type-body-sm text-muted-foreground">
            Scans save redacted excerpts for report refreshes. Deleting your project removes its report, buyer signals, and telemetry.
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
