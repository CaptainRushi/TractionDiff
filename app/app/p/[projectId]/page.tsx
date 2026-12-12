import { notFound, redirect } from 'next/navigation';
import { MobbinScanTelemetryHud } from '@/components/scan/MobbinScanTelemetryHud';
import { ProjectWorkspaceClient } from '@/components/workspace/ProjectWorkspaceClient';
import { buildCheckoutUrl } from '@/lib/clients/payments';
import { buildTwelveBlocksFromV01 } from '@/lib/design/v2-adapter';
import { hasValidationPass } from '@/lib/entitlements/check';
import { redactCopy, redactGuardrails, redactRadar } from '@/lib/entitlements/redact';
import { isWithinDays } from '@/lib/radar/recency';
import { createClient } from '@/lib/supabase/server';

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

  // RLS scopes this query to the signed-in owner.
  const { data: project } = await supabase
    .from('projects')
    .select(
      'id, name, live_url, github_repo, scan_status, scan_step, scan_error, scan_warnings, scan_started_at, scan_completed_at, clarity_score, product_summary, micro_icps',
    )
    .eq('id', projectId)
    .single();
  if (!project) notFound();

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

  const [{ data: features }, { data: audits }, { data: guardrails }, { data: radarRows }] =
    await Promise.all([
      supabase
        .from('project_features')
        .select('*')
        .eq('project_id', projectId)
        .order('confidence', { ascending: false }),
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
        .order('pain_intent_score', { ascending: false })
        .limit(50),
    ]);

  const recentSignals = (radarRows ?? []).filter((signal) =>
    isWithinDays(signal.published_at, 7),
  );
  const audit = audits?.[0] ?? null;
  const copyView = redactCopy(audit, paid);
  const guardrailsView = redactGuardrails(guardrails ?? null, paid);
  const { cards: radarCards, hiddenCount } = redactRadar(recentSignals, paid);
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
