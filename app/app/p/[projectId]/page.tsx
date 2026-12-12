import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { readReport } from '@/lib/blocks/read';
import { ReportWorkspace } from './_components/report-workspace';

const PlatformSchema = z.enum(['reddit', 'x', 'hn', 'indiehackers', 'threads']);
const StatusSchema = z.enum(['new', 'copied', 'replied', 'dismissed']);

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ platform?: string; status?: string; minScore?: string; radar?: string }>;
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

  const { data: modularRows, error: modularError } = await supabase.from('project_blocks').select('block_key').eq('project_id', projectId).limit(1);
  if (!modularError && (modularRows?.length || project.scan_status === 'pending' || project.scan_status === 'scanning')) {
    const report = await readReport(supabase, projectId);
    if (report) {
      const checkoutUrl = report.paid ? null : buildCheckoutUrl({ userId: user.id, projectId, email: user.email ?? '' });
      return <ReportWorkspace initial={report} checkoutUrl={checkoutUrl} />;
    }
  }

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

  return (
    <div className="space-y-8">
      <div className="space-y-4 border-b border-border pb-6">
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to projects
        </Link>

        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="type-title-3 text-foreground sm:text-[2rem]">{project.name}</h1>
              <Badge variant="secondary" className="bg-success-tint text-success-text">
                Ready
              </Badge>
            </div>
            <p className="break-all font-mono text-xs text-muted-foreground">
              {source}
              {project.scan_completed_at
                ? ` · scanned ${new Date(project.scan_completed_at).toLocaleString()}`
                : ''}
            </p>
          </div>

          <div className="flex items-baseline gap-2 rounded-[20px] bg-muted px-5 py-3 sm:text-right">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Clarity
            </span>
            <span className="font-mono text-3xl font-semibold tabular-nums text-foreground">
              {project.clarity_score ?? '—'}
              <span className="text-sm font-normal text-muted-foreground">/100</span>
            </span>
          </div>
        </header>
      </div>

      {paid ? null : <Paywall checkoutUrl={checkoutUrl} projectId={projectId} />}

      <Tabs
        defaultValue={
          filters.radar || filters.platform || filters.status || filters.minScore
            ? 'radar'
            : 'product'
        }
        className="space-y-6"
      >
        <TabsList className="w-full overflow-x-auto sm:w-fit">
          <TabsTrigger value="product">Product</TabsTrigger>
          <TabsTrigger value="copy">Copy</TabsTrigger>
          <TabsTrigger value="channels">Channels</TabsTrigger>
          <TabsTrigger value="radar">Buyer Radar</TabsTrigger>
        </TabsList>

        <TabsContent value="product" className="space-y-8">
          <Card className="bg-muted/40">
            <CardHeader>
              <CardTitle className="text-base">What it does</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="max-w-[72ch] text-sm leading-relaxed text-muted-foreground">
                {project.product_summary ?? 'No product summary stored.'}
              </p>
            </CardContent>
          </Card>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Micro-ICPs
            </h2>
            {icps.success && icps.data.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-3">
                {icps.data.map((icp) => (
                  <Card key={icp.job_title} className="justify-between bg-background">
                    <CardHeader>
                      <CardTitle className="text-base">{icp.job_title}</CardTitle>
                      <CardDescription>{icp.daily_pain_trigger}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                      <p className="font-mono text-foreground">
                        budget: {icp.budget_band_usd_month}
                      </p>
                      <p className="break-all font-mono">search: {icp.search_phrase}</p>
                      <p>hangs out: {icp.where_they_hang_out.join(', ') || '—'}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No Micro-ICPs stored.</p>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Feature inventory
            </h2>
            <FeatureInventory features={features ?? []} />
          </section>
        </TabsContent>

        <TabsContent value="copy">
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
        </TabsContent>

        <TabsContent value="channels">
          <Guardrails view={guardrailsView} />
        </TabsContent>

        <TabsContent value="radar">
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
        </TabsContent>
      </Tabs>

      <div className="pt-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/app">Back to projects</Link>
        </Button>
      </div>
    </div>
  );
}
