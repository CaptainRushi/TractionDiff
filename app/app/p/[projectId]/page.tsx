import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowLeft, Check } from 'lucide-react';
import { ScoreRing } from '@/components/shared/score-ring';
import { SourceChip } from '@/components/shared/source-chip';
import { MicroICPSchema } from '@/lib/ai/schemas';
import { getRadarTeasers } from '@/lib/blocks/read';
import { buildCheckoutUrl } from '@/lib/clients/payments';
import { LIMITS } from '@/lib/config/limits';
import { hasValidationPass } from '@/lib/entitlements/check';
import { redactCopy, redactGuardrails, redactRadar } from '@/lib/entitlements/redact';
import { radarWindowStart } from '@/lib/radar/recency';
import { createClient } from '@/lib/supabase/server';
import { CopyDiff } from './_components/copy-diff';
import { FeatureInventory } from './_components/feature-inventory';
import { Guardrails } from './_components/guardrails';
import { Paywall } from './_components/paywall';
import { RadarList } from './_components/radar-list';
import { ScanProgress } from './_components/scan-progress';

const PlatformSchema = z.enum(['reddit', 'x', 'hn', 'indiehackers', 'threads']);
const StatusSchema = z.enum(['new', 'copied', 'replied', 'dismissed']);

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ tab?: string; platform?: string; status?: string; minScore?: string; radar?: string }>;
}) {
  const { projectId } = await params;
  const filters = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // RLS scopes this to the signed-in user.
  const { data: project } = await supabase
    .from('projects')
    .select(
      'id, name, live_url, github_repo, scan_status, scan_step, scan_error, scan_started_at, scan_completed_at, clarity_score, product_summary, micro_icps',
    )
    .eq('id', projectId)
    .single();
  if (!project) notFound();

  const paid = await hasValidationPass(supabase, projectId);

  if (project.scan_status !== 'ready') {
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

  const [{ data: features }, { data: audits }, { data: guardrails }, { data: radarRows }, { data: preview }, radarTeasers] =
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
        .gte('published_at', radarWindowStart())
        .order('pain_intent_score', { ascending: false })
        .limit(50),
      paid ? Promise.resolve({ data: null }) : supabase.rpc('report_preview', { p_project_id: projectId }).maybeSingle(),
      paid ? Promise.resolve({ signals: [], hiddenCount: 0 }) : getRadarTeasers(supabase, projectId).catch(() => ({ signals: [], hiddenCount: 0 })),
    ]);

  const platformFilter = PlatformSchema.safeParse(filters.platform);
  const statusFilter = StatusSchema.safeParse(filters.status);
  const parsedMin = Number.parseInt(filters.minScore ?? '', 10);
  const minScore = Number.isFinite(parsedMin)
    ? Math.min(100, Math.max(0, parsedMin))
    : LIMITS.MIN_INTENT_SCORE;
  const radarSignals = (radarRows ?? []).filter(
    (signal) =>
      (!platformFilter.success || signal.platform === platformFilter.data) &&
      (!statusFilter.success || signal.status === statusFilter.data) &&
      signal.pain_intent_score >= minScore,
  );
  const radarNotice =
    filters.radar === 'wait'
      ? `Buyer search already ran in the last ${LIMITS.RADAR_REFRESH_HOURS} hours.`
      : filters.radar === 'failed'
        ? 'Could not start buyer search. Try again.'
        : filters.radar === 'locked' ? 'Re-running buyer search requires the Validation Pass.'
        : undefined;

  const icps = MicroICPSchema.array().safeParse(project.micro_icps);
  const audit = audits?.[0] ?? null;
  const copyView = redactCopy(audit, paid) ?? (preview?.has_copy ? {
    clarityScore: project.clarity_score, psychologicalAngle: null, originalHero: preview.original_hero,
    originalSubheadline: preview.original_subheadline, jargonFlags: [], breakdown: null, rewritten: null,
  } : null);
  const guardrailsView = redactGuardrails(guardrails ?? null, paid) ?? (preview?.has_guardrails ? {
    counts: { go: preview.go, noGo: preview.no_go, spend: preview.spend, traps: preview.traps, tools: preview.tools }, data: null,
  } : null);
  const radarCards = [
    ...redactRadar(paid ? radarSignals : radarSignals.slice(0, 1), true).cards,
    ...radarTeasers.signals.filter((signal) => !statusFilter.success && signal.pain_intent_score >= minScore &&
      (!platformFilter.success || signal.platform === platformFilter.data)).map((signal) => ({
      id: signal.id, platform: signal.platform, score: signal.pain_intent_score, locked: true,
      title: signal.community_name ?? 'Locked buyer thread', status: 'new', createdAt: '', publishedAt: null,
      snippet: null, matchedPain: null, externalUrl: null, publicReply: null, dm: null,
    })),
  ];
  const hiddenCount = radarTeasers.hiddenCount;
  const checkoutUrl = paid
    ? null
    : buildCheckoutUrl({ userId: user.id, projectId, email: user.email ?? '' });
  const source = project.live_url ?? project.github_repo ?? 'No source recorded';
  const tabResult = z.enum(['product', 'copy', 'channels', 'radar']).safeParse(filters.tab);
  const activeTab = tabResult.success ? tabResult.data : filters.radar || filters.platform || filters.status || filters.minScore ? 'radar' : 'copy';

  return (
    <div className="space-y-7">
      <Link href="/app" className="inline-flex min-h-8 items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" />Your scans</Link>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {project.name}
            </h1>
            <Badge variant="outline" className="gap-1 border-success/25 bg-success-tint text-success-text"><Check className="size-3" />Ready</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-muted-foreground">
            <SourceChip source={source} />
            {project.scan_completed_at
              ? ` · scanned ${new Date(project.scan_completed_at).toLocaleString()}`
              : ''}
          </div>
        </div>
        <div className="flex items-center gap-3">{project.clarity_score !== null && <ScoreRing score={project.clarity_score} small />}<div><p className="text-sm font-medium">Clarity score</p><p className="text-xs text-muted-foreground">Original message</p></div></div>
      </header>

      <nav aria-label="Report sections" className="flex gap-6 overflow-x-auto border-b border-border text-sm">
        {([{ key: 'product', label: 'Product' }, { key: 'copy', label: 'Copy' }, { key: 'channels', label: 'Channels' }, { key: 'radar', label: 'Buyer Radar' }] as const).map((tab) => <Link key={tab.key} href={`?tab=${tab.key}`} aria-current={activeTab === tab.key ? 'page' : undefined} className={`flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-1 ${activeTab === tab.key ? 'border-foreground font-medium text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{tab.label}{tab.key === 'radar' && <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] tabular-nums">{radarSignals.length}</span>}</Link>)}
      </nav>
      <div className={paid ? '' : 'grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_290px]'}>
        <div className="min-w-0">

        {activeTab === 'product' && <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">What it does</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground dark:text-muted-foreground">
                {project.product_summary ?? 'No product summary stored.'}
              </p>
            </CardContent>
          </Card>

          <section className="space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              Who needs this most
            </h2>
            {icps.success && icps.data.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-3">
                {icps.data.map((icp) => (
                  <Card key={icp.job_title}>
                    <CardHeader>
                      <CardTitle className="text-base">{icp.job_title}</CardTitle>
                      <CardDescription>{icp.daily_pain_trigger}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs text-muted-foreground">
                      <p className="font-mono">budget: {icp.budget_band_usd_month}</p>
                      <p className="rounded border border-border bg-muted p-2 font-mono break-words">{icp.search_phrase}</p>
                      <p>hangs out: {icp.where_they_hang_out.join(', ') || '—'}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No Micro-ICPs stored.</p>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              Feature inventory
            </h2>
            <FeatureInventory features={features ?? []} />
          </section>
        </div>}

        {activeTab === 'copy' && <div>
          {copyView ? (
            <CopyDiff copy={copyView} />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">No copy audit</CardTitle>
                <CardDescription>
                  This scan finished without a copy rewrite. Try a new scan.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>}

        {activeTab === 'channels' && <div>
          <Guardrails view={guardrailsView} />
        </div>}

        {activeTab === 'radar' && <div>
          <RadarList
            cards={radarCards}
            hiddenCount={hiddenCount}
            paid={paid}
            projectId={projectId}
            filters={{
              platform: platformFilter.success ? platformFilter.data : undefined,
              status: statusFilter.success ? statusFilter.data : undefined,
              minScore,
            }}
            notice={radarNotice}
          />
        </div>}
        </div>
        {!paid && <aside className="lg:sticky lg:top-6"><Paywall checkoutUrl={checkoutUrl} projectId={projectId} /></aside>}
      </div>

      <Button asChild variant="ghost" size="sm">
        <Link href="/app">Back to projects</Link>
      </Button>
    </div>
  );
}
