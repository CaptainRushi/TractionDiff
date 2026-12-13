'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { z } from 'zod';
import {
  ArrowUp,
  Blocks,
  Circle,
  CircleCheck,
  Compass,
  Cpu,
  Gauge,
  GitCompareArrows,
  ListChecks,
  Loader2,
  Lock,
  Megaphone,
  MessageSquareQuote,
  Radio,
  RefreshCw,
  Scale,
  Terminal,
  TrendingUp,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import {
  Block02Audit100Schema,
  Block04GapsDiffSchema,
  Block10ToolsStackSchema,
  TelemetrySchema,
  type AgentName,
  type BlockKey,
} from '@/lib/ai/schemas';
import { BLOCKS } from '@/lib/blocks/catalog';
import { ReportSnapshotSchema, type ReportSnapshot } from '@/lib/blocks/view';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SourceChip } from '@/components/shared/source-chip';
import type { AgentActivity } from '@/components/scan/active-agents';
import { ScanActivity } from '@/components/scan/scan-activity';
import { track } from '@/lib/analytics/client';
import { BlockContent } from './block-content';
import { Paywall } from './paywall';
import { RadarFeed } from './radar-feed';

const BLOCK_ICONS: Record<BlockKey, LucideIcon> = {
  block_01_xray: Cpu,
  block_02_audit_100: Gauge,
  block_03_feature_triage: ListChecks,
  block_04_gaps_diff: GitCompareArrows,
  block_05_strategy: Compass,
  block_06_growth_retention: TrendingUp,
  block_07_ads_cold_dm: Megaphone,
  block_08_sample_posts: MessageSquareQuote,
  block_09_radar_communities: Radio,
  block_10_tools_stack: Blocks,
  block_11_ai_playbook: Terminal,
  block_12_competitor_matrix: Scale,
};

function readSummaryStats(report: ReportSnapshot) {
  const byKey = new Map(report.blocks.map((block) => [block.key, block]));
  const auditRow = byKey.get('block_02_audit_100');
  const audit = auditRow?.payload ? Block02Audit100Schema.safeParse(auditRow.payload) : null;
  const copyRow = byKey.get('block_04_gaps_diff');
  const copy = copyRow?.payload ? Block04GapsDiffSchema.safeParse(copyRow.payload) : null;
  const toolsRow = byKey.get('block_10_tools_stack');
  const tools = toolsRow?.payload ? Block10ToolsStackSchema.safeParse(toolsRow.payload) : null;

  return {
    auditScore: audit?.success ? `${audit.data.overall_score}/100` : auditRow?.locked ? 'Locked' : 'Pending',
    auditVerdict: audit?.success ? audit.data.verdict_label : null,
    copyDelta: copy?.success
      ? `${copy.data.clarity_before} → ${copy.data.clarity_after}`
      : copyRow?.locked
        ? 'Locked'
        : 'Pending',
    copyGain: copy?.success ? `+${copy.data.clarity_after - copy.data.clarity_before} clarity` : null,
    toolCount: tools?.success ? String(tools.data.matches.length) : toolsRow?.locked ? 'Locked' : 'Pending',
  };
}

export function ReportWorkspace({
  initial,
  checkoutUrl,
  sample = false,
}: {
  initial: ReportSnapshot;
  checkoutUrl: string | null;
  sample?: boolean;
}) {
  const [report, setReport] = useState(initial);
  const [telemetry, setTelemetry] = useState<z.infer<typeof TelemetrySchema> | null>(null);
  const [agents, setAgents] = useState<Partial<Record<AgentName, AgentActivity>>>({});
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState<BlockKey>('block_01_xray');
  const [regenerating, setRegenerating] = useState<{ key: BlockKey; previous: string | null } | null>(null);
  const loading = useRef(false);
  const queued = useRef(false);
  const scanning = report.project.scan_status === 'pending' || report.project.scan_status === 'scanning';
  const finished = report.blocks.filter((block) => ['ready', 'partial', 'failed'].includes(block.status)).length;
  const available = report.blocks.filter((block) => block.status === 'ready' || block.status === 'partial').length;
  const summary = useMemo(() => readSummaryStats(report), [report]);

  const refresh = useCallback(async () => {
    if (sample) return;
    if (loading.current) {
      queued.current = true;
      return;
    }
    loading.current = true;
    let latest: ReportSnapshot | undefined;
    try {
      do {
        queued.current = false;
        const response = await fetch(`/api/scans/${initial.project.id}/blocks`, { cache: 'no-store' });
        if (!response.ok) throw new Error('Report refresh failed');
        const snapshot = ReportSnapshotSchema.parse((await response.json()) as unknown);
        latest = snapshot;
        setReport(snapshot);
      } while (queued.current);
    } catch {
      setNotice('Could not refresh the report. Saved sections remain available.');
    } finally {
      loading.current = false;
    }
    return latest;
  }, [initial.project.id, sample]);

  useEffect(() => {
    if (sample || !scanning) return;
    const stream = new EventSource(`/api/scans/${initial.project.id}/stream`);
    const onTelemetry = (event: MessageEvent<string>) => {
      try {
        const parsed = TelemetrySchema.safeParse(JSON.parse(event.data) as unknown);
        if (!parsed.success) return;
        setTelemetry(parsed.data);
        const { agent_name, tool_name, active_artifact, phase_code } = parsed.data;
        if (phase_code === 'intake') setAgents({});
        if (agent_name) {
          setAgents((previous) => {
            const next = { ...previous };
            if (phase_code.endsWith('.ended')) delete next[agent_name];
            else next[agent_name] = { tool: tool_name ?? null, target: active_artifact, eventId: parsed.data.id };
            return next;
          });
        }
        setProgress((previous) => Math.max(previous, parsed.data.progress_pct));
        setNotice('');
        if (parsed.data.animation_type === 'block_unlock' || parsed.data.animation_type === 'warning') void refresh();
      } catch {
        setNotice('A live update could not be read. Refreshing saved sections.');
        void refresh();
      }
    };
    const onTerminal = () => {
      stream.close();
      track('scan_ready', { projectId: initial.project.id });
      void refresh();
    };
    stream.addEventListener('telemetry', onTelemetry);
    stream.addEventListener('terminal', onTerminal);
    stream.onerror = () => {
      setNotice('Live updates interrupted. Reconnecting; the scan keeps running.');
      void refresh();
    };
    return () => stream.close();
  }, [initial.project.id, refresh, sample, scanning]);

  useEffect(() => {
    if (!regenerating) return;
    let attempts = 0;
    const timer = setInterval(async () => {
      attempts++;
      if (attempts > 90) {
        setRegenerating(null);
        setNotice('Still waiting for the worker. Refresh the report to check the queued section.');
        return;
      }
      const snapshot = await refresh();
      const row = snapshot?.blocks.find((block) => block.key === regenerating.key);
      if (row && row.updated_at !== regenerating.previous && ['ready', 'partial', 'failed'].includes(row.status)) {
        setRegenerating(null);
        setNotice(row.status === 'ready' ? 'Section refreshed.' : 'Refresh failed. Previously saved content remains available when present.');
      }
    }, 2_000);
    return () => clearInterval(timer);
  }, [refresh, regenerating]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible?.target.id) {
          setSelected(visible.target.id as BlockKey);
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    );
    for (const block of BLOCKS) {
      const el = document.getElementById(block.key);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  async function regenerate(key: BlockKey) {
    const row = report.blocks.find((block) => block.key === key);
    setRegenerating({ key, previous: row?.updated_at ?? null });
    setNotice('');
    try {
      const response = await fetch(`/api/scans/${report.project.id}/regenerate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blockKey: key }),
      });
      const result = z
        .object({ error: z.string().optional(), jobId: z.string().optional() })
        .parse((await response.json()) as unknown);
      if (!response.ok || !result.jobId) throw new Error(result.error ?? 'Could not queue regeneration');
      setNotice('Section refresh queued. Your saved report stays available.');
    } catch (error) {
      setRegenerating(null);
      setNotice(error instanceof Error ? error.message : 'Could not queue regeneration');
    }
  }

  const source =
    report.project.live_url ?? (report.project.github_repo ? `https://github.com/${report.project.github_repo}` : null);
  const displayedAgents = sample
    ? {
        competitor_agent: { tool: 'scrape_web_page', target: 'example.com' },
        tools_critic_agent: { tool: 'query_tools_catalog', target: null },
      }
    : agents;
  const scanMessage = sample
    ? 'Comparing features and checking tool matches.'
    : telemetry?.tool_name
      ? 'Agents are gathering evidence.'
      : telemetry?.message ?? 'Waiting for the scan worker';

  const statusTone = sample
    ? 'bg-muted text-foreground'
    : scanning
      ? 'bg-[#fffbeb] text-[#92400e]'
      : report.project.scan_status === 'failed'
        ? 'bg-[#fef3f2] text-[#b42318]'
        : 'bg-[#ecfdf3] text-[#166534]';

  return (
    <div className="space-y-6 pb-16 lg:pb-0">
      <header className="overflow-hidden rounded-[24px] border border-border bg-card">
        <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className={`rounded-full border-0 px-3 py-1 text-xs font-semibold ${statusTone}`}>
                {sample
                  ? 'Sample report'
                  : scanning
                    ? 'Scan in progress'
                    : report.project.scan_status === 'failed'
                      ? 'Scan stopped'
                      : `${available}/${BLOCKS.length} sections ready`}
              </Badge>
              {!report.paid && (
                <Badge variant="secondary" className="rounded-full font-mono text-[11px]">
                  Free preview
                </Badge>
              )}
            </div>
            <h1 className="mt-3 break-words text-3xl font-[650] tracking-[-0.03em] text-foreground sm:text-4xl">
              {report.project.name}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {source && <SourceChip source={source} />}
              {report.project.github_repo && report.project.live_url && (
                <SourceChip source={`https://github.com/${report.project.github_repo}`} />
              )}
            </div>
          </div>
          {!sample && (
            <div className="flex flex-wrap items-center gap-2">
              {!report.paid && checkoutUrl && (
                <Button asChild className="min-h-11 rounded-full">
                  <a href={checkoutUrl}>Get the full report · $29</a>
                </Button>
              )}
              <Button variant="ghost" className="min-h-11 rounded-full" onClick={() => void refresh()}>
                <RefreshCw className="size-4" aria-hidden="true" /> Refresh report
              </Button>
            </div>
          )}
        </div>

        <dl className="grid grid-cols-2 divide-y divide-border border-t border-border bg-muted/30 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-3.5 sm:px-6">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ListChecks className="size-3.5" aria-hidden="true" />
              Sections ready
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-foreground">
              {available}/{BLOCKS.length}
            </dd>
          </div>
          <div className="px-5 py-3.5 sm:px-6">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Gauge className="size-3.5" aria-hidden="true" />
              Audit score
            </dt>
            <dd className="mt-1 flex flex-wrap items-baseline gap-2 font-mono text-sm font-semibold tabular-nums text-foreground">
              <span>{summary.auditScore}</span>
              {summary.auditVerdict && (
                <span className="font-sans text-[11px] font-medium text-muted-foreground">{summary.auditVerdict}</span>
              )}
            </dd>
          </div>
          <div className="px-5 py-3.5 sm:px-6">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <GitCompareArrows className="size-3.5" aria-hidden="true" />
              Copy clarity
            </dt>
            <dd className="mt-1 flex flex-wrap items-baseline gap-2 font-mono text-sm font-semibold tabular-nums text-foreground">
              <span>{summary.copyDelta}</span>
              {summary.copyGain && (
                <span className="font-sans text-[11px] font-medium text-[#166534]">{summary.copyGain}</span>
              )}
            </dd>
          </div>
          <div className="px-5 py-3.5 sm:px-6">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Blocks className="size-3.5" aria-hidden="true" />
              Tools &amp; leads
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-foreground">
              {summary.toolCount} tools · {report.radar.length} leads
            </dd>
          </div>
        </dl>
      </header>

      {scanning && (
        <ScanActivity
          message={scanMessage}
          progress={sample ? Math.round((finished / BLOCKS.length) * 100) : progress}
          finished={finished}
          total={BLOCKS.length}
          agents={displayedAgents}
        />
      )}
      {(notice || report.project.scan_error) && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-2xl border border-[#92400e]/20 bg-[#fffbeb] p-3.5 text-sm text-[#92400e]"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {notice || report.project.scan_error}
        </p>
      )}
      {report.project.scan_warnings.length > 0 && (
        <details className="rounded-2xl border border-border bg-muted/20 px-4">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
            <TriangleAlert className="size-4 text-[#92400e]" aria-hidden="true" />
            {report.project.scan_warnings.length} scan {report.project.scan_warnings.length === 1 ? 'note' : 'notes'}
          </summary>
          <ul className="space-y-2 pb-4 text-sm text-muted-foreground">
            {report.project.scan_warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </details>
      )}

      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,15.5rem)_minmax(0,1fr)]">
        <nav
          id="report-sections"
          aria-label="Report sections"
          className="min-w-0 rounded-[24px] border border-border bg-card p-2.5 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between px-2.5 pb-2 pt-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sections</p>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {available}/{BLOCKS.length}
            </span>
          </div>
          <div className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:pb-0">
            {BLOCKS.map((definition, index) => {
              const row = report.blocks.find((block) => block.key === definition.key);
              const Icon = BLOCK_ICONS[definition.key];
              const isSelected = selected === definition.key;
              return (
                <a
                  key={definition.key}
                  href={`#${definition.key}`}
                  onClick={() => setSelected(definition.key)}
                  aria-current={isSelected ? 'location' : undefined}
                  className={`flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-2.5 text-sm transition-colors ${
                    isSelected
                      ? 'bg-foreground font-semibold text-background'
                      : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                  }`}
                >
                  <Icon
                    className={`size-4 shrink-0 ${isSelected ? 'text-background' : 'text-muted-foreground'}`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] tabular-nums opacity-70">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 lg:truncate">{definition.short}</span>
                  <span
                    className="ml-auto pl-1"
                    aria-label={row?.locked ? 'locked' : row?.status ?? 'pending'}
                  >
                    {row?.locked ? (
                      <Lock className={`size-3.5 ${isSelected ? 'text-background/75' : 'text-muted-foreground'}`} />
                    ) : row?.status === 'ready' ? (
                      <CircleCheck className={`size-3.5 ${isSelected ? 'text-background' : 'text-[#166534]'}`} />
                    ) : row?.status === 'failed' || row?.status === 'partial' ? (
                      <TriangleAlert className={`size-3.5 ${isSelected ? 'text-background' : 'text-[#92400e]'}`} />
                    ) : row?.status === 'running' ? (
                      <Loader2 className="size-3.5 motion-safe:animate-spin" />
                    ) : (
                      <Circle className="size-3 opacity-50" />
                    )}
                  </span>
                </a>
              );
            })}
          </div>
        </nav>

        <div className="grid min-w-0 gap-5">
          {report.blocks.map((block, index) => {
            const Icon = BLOCK_ICONS[block.key];
            const showRadar =
              block.key === 'block_09_radar_communities' &&
              !block.locked &&
              (block.status === 'ready' || block.status === 'partial' || report.radar.length > 0);
            return (
              <Card
                id={block.key}
                key={block.key}
                className="min-w-0 scroll-mt-24 gap-0 overflow-hidden rounded-[24px] border border-border bg-card py-0 shadow-none"
              >
                <CardHeader className="gap-0 border-b border-border bg-muted/30 px-4 py-3.5 sm:px-6">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground"
                        aria-hidden="true"
                      >
                        <Icon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <CardTitle className="flex min-w-0 items-baseline gap-2 text-base font-semibold leading-snug">
                          <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="break-words">{block.title}</span>
                        </CardTitle>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {block.locked ? (
                        <Badge variant="secondary" className="gap-1 rounded-full px-2.5 py-0.5 text-[11px]">
                          <Lock className="size-3" aria-hidden="true" />
                          Validation Pass
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className={`rounded-full border-0 px-2.5 py-0.5 text-[11px] ${
                            block.status === 'ready'
                              ? 'bg-[#ecfdf3] text-[#166534]'
                              : block.status === 'failed' || block.status === 'partial'
                                ? 'bg-[#fffbeb] text-[#92400e]'
                                : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {block.status === 'ready'
                            ? block.premium
                              ? 'Unlocked'
                              : 'Free'
                            : block.status === 'running'
                              ? 'Running'
                              : block.status === 'partial'
                                ? 'Partial'
                                : block.status === 'failed'
                                  ? 'Stopped'
                                  : 'Pending'}
                        </Badge>
                      )}
                      {!block.locked && !scanning && !sample && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={!!regenerating}
                          onClick={() => void regenerate(block.key)}
                          aria-label={`Regenerate ${block.title}`}
                          className="min-h-10 shrink-0 rounded-full px-3 text-xs"
                        >
                          {regenerating?.key === block.key ? (
                            <Loader2 className="size-3.5 motion-safe:animate-spin" />
                          ) : (
                            <RefreshCw className="size-3.5" />
                          )}
                          Refresh
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  {block.locked ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-3.5">
                      <p className="text-sm text-muted-foreground">
                        {block.status === 'failed'
                          ? 'This section needs another generation attempt.'
                          : 'Included in the $29 one-time Validation Pass.'}
                      </p>
                      <Lock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </div>
                  ) : block.payload ? (
                    <div
                      className={
                        scanning
                          ? 'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300'
                          : undefined
                      }
                    >
                      <BlockContent blockKey={block.key} payload={block.payload} />
                      {block.status === 'partial' && (
                        <p className="mt-4 text-sm text-[#92400e]">
                          Refresh failed. Showing the previous saved section.
                        </p>
                      )}
                    </div>
                  ) : block.status === 'failed' || report.project.scan_status === 'failed' ? (
                    <div className="space-y-2 rounded-2xl border border-[#b42318]/20 bg-[#fef3f2] p-4">
                      <h3 className="text-sm font-medium text-[#b42318]">Section unavailable</h3>
                      <p className="text-sm text-[#b42318]/80">Refresh this section after checking the scan notes.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 py-2">
                      <p className="text-sm text-muted-foreground">
                        {scanning
                          ? block.status === 'running'
                            ? 'Reading evidence for this section…'
                            : 'Waiting for its scan step.'
                          : 'No saved content for this section.'}
                      </p>
                      {scanning && block.status === 'running' && (
                        <Skeleton aria-hidden="true" className="h-3 w-3/4 motion-reduce:animate-none" />
                      )}
                    </div>
                  )}
                  {showRadar && (
                    <div className="mt-6 border-t border-border pt-6">
                      <RadarFeed
                        cards={report.radar}
                        paid={report.paid}
                        projectId={report.project.id}
                        sample={sample}
                        refresh={refresh}
                      />
                      {!report.paid && (
                        <p className="mt-3 text-sm text-muted-foreground">
                          The free preview includes one qualifying buyer thread when available.
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
          {!report.paid && <Paywall checkoutUrl={checkoutUrl} projectId={report.project.id} />}
        </div>
      </div>

      <a
        href="#report-sections"
        className="fixed right-4 bottom-4 z-30 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-foreground px-4 text-xs font-semibold text-background shadow-md lg:hidden"
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
        Sections
      </a>
    </div>
  );
}
