import { notFound, redirect } from 'next/navigation';
import { MobbinScanTelemetryHud } from '@/components/scan/MobbinScanTelemetryHud';
import { ProjectWorkspaceClient } from '@/components/workspace/ProjectWorkspaceClient';
import { readReport } from '@/lib/blocks/read';
import { buildCheckoutUrl } from '@/lib/clients/payments';
import { buildTwelveBlocksFromV01 } from '@/lib/design/v2-adapter';
import { hasValidationPass, isPaymentBypassed } from '@/lib/entitlements/check';
import { readUnlockedLegacyRows } from '@/lib/supabase/admin';
import { redactCopy, redactGuardrails, redactRadar } from '@/lib/entitlements/redact';
import { radarWindowStart } from '@/lib/radar/recency';
import { getAuthUser } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { ReportWorkspace } from './_components/report-workspace';

// Authenticated report workspace reads params, Clerk session, and Supabase rows.
export const instant = false;

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [{ projectId }, user] = await Promise.all([params, getAuthUser()]);
  if (!user) redirect('/login');
  const supabase = await createClient();

  // RLS scopes this query to the signed-in owner.
  const { data: project } = await supabase
    .from('projects')
    .select(
      'id, name, live_url, github_repo, scan_status, scan_step, scan_error, scan_warnings, scan_started_at, scan_completed_at, clarity_score, product_summary, micro_icps',
    )
    .eq('id', projectId)
    .single();
  if (!project) notFound();

  // Modular v2 path (SSE + 12 server-redacted project_blocks).
  const { data: modularRows, error: modularError } = await supabase
    .from('project_blocks')
    .select('block_key')
    .eq('project_id', projectId)
    .limit(1);
  if (
    !modularError &&
    (modularRows?.length || project.scan_status === 'pending' || project.scan_status === 'scanning')
  ) {
    const report = await readReport(supabase, projectId);
    if (report) {
      const checkoutUrl = report.paid
        ? null
        : buildCheckoutUrl({ userId: user.id, projectId, email: user.email ?? '' });
      return (
        <div className="glass-platform-bg min-h-screen">
          <main id="main-content" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-9">
            <ReportWorkspace initial={report} checkoutUrl={checkoutUrl} />
          </main>
        </div>
      );
    }
  }

  if (project.scan_status !== 'ready') {
    return (
      <MobbinScanTelemetryHud
        project={{
          id: project.id,
          name: project.name,
          liveUrl: project.live_url,
          githubRepo: project.github_repo,
          scanStatus: project.scan_status,
          scanStep: project.scan_step,
          scanError: project.scan_error,
          startedAt: project.scan_started_at,
        }}
      />
    );
  }

  const paid = await hasValidationPass(supabase, projectId);
  const useBypass = paid && isPaymentBypassed() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  const [{ data: features }, unlockedLegacy] = await Promise.all([
    supabase
      .from('project_features')
      .select('*')
      .eq('project_id', projectId)
      .order('confidence', { ascending: false }),
    useBypass
      ? readUnlockedLegacyRows(projectId, radarWindowStart())
      : Promise.all([
          supabase
            .from('copy_audits')
            .select('*')
            .eq('project_id', projectId)
            .order('created_at', { ascending: false })
            .limit(1),
          supabase.from('channel_guardrails').select('*').eq('project_id', projectId).maybeSingle(),
          supabase
            .from('radar_signals')
            .select('*')
            .eq('project_id', projectId)
            .gte('published_at', radarWindowStart())
            .order('pain_intent_score', { ascending: false })
            .limit(50),
        ]).then(([audits, guardrails, radarRows]) => ({ audits, guardrails, radarRows })),
  ]);
  const audits = unlockedLegacy.audits.data;
  const guardrails = unlockedLegacy.guardrails.data;
  const radarRows = unlockedLegacy.radarRows.data;

  const audit = audits?.[0] ?? null;
  const copyView = redactCopy(audit, paid);
  const guardrailsView = redactGuardrails(guardrails ?? null, paid);
  const { cards: radarCards, hiddenCount } = redactRadar(radarRows ?? [], paid);
  const checkoutUrl = paid
    ? null
    : buildCheckoutUrl({ userId: user.id, projectId, email: user.email ?? '' });

  const report = buildTwelveBlocksFromV01({
    project,
    features: features ?? [],
    copyView,
    guardrailsView,
    radarCards,
    hiddenRadarCount: hiddenCount,
    paid,
    checkoutUrl,
  });

  return <ProjectWorkspaceClient report={report} />;
}
