'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { CircleCheck, Circle, Loader2, Lock, RefreshCw, TriangleAlert } from 'lucide-react';
import { TelemetrySchema, type AgentName, type BlockKey } from '@/lib/ai/schemas';
import { BLOCKS } from '@/lib/blocks/catalog';
import { ReportSnapshotSchema, type ReportSnapshot } from '@/lib/blocks/view';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SourceChip } from '@/components/shared/source-chip';
import { TwelveBlockStepsTree } from '@/components/scan/ScanBranchedTree';
import type { AgentActivity } from '@/components/scan/active-agents';
import { ScanActivity } from '@/components/scan/scan-activity';
import { ScanTelemetryStage } from '@/components/scan/scan-telemetry-stage';
import { track } from '@/lib/analytics/client';
import { BlockContent } from './block-content';
import { Paywall } from './paywall';
import { RadarFeed } from './radar-feed';

export function ReportWorkspace({ initial, checkoutUrl, sample = false }: { initial: ReportSnapshot; checkoutUrl: string | null; sample?: boolean }) {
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

  const refresh = useCallback(async () => {
    if (sample) return;
    if (loading.current) { queued.current = true; return; }
    loading.current = true;
    let latest: ReportSnapshot | undefined;
    try {
      do {
        queued.current = false;
        const response = await fetch(`/api/scans/${initial.project.id}/blocks`, { cache: 'no-store' });
        if (!response.ok) throw new Error('Report refresh failed');
        const snapshot = ReportSnapshotSchema.parse(await response.json() as unknown);
        latest = snapshot;
        setReport(snapshot);
      } while (queued.current);
    } catch { setNotice('Could not refresh the report. Saved sections remain available.'); }
    finally { loading.current = false; }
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
        if (agent_name) setAgents((previous) => {
          const next = { ...previous };
          if (phase_code.endsWith('.ended')) delete next[agent_name];
          else next[agent_name] = { tool: tool_name ?? null, target: active_artifact, eventId: parsed.data.id };
          return next;
        });
        setProgress((previous) => Math.max(previous, parsed.data.progress_pct));
        setNotice('');
        if (parsed.data.animation_type === 'block_unlock' || parsed.data.animation_type === 'warning') void refresh();
      } catch { setNotice('A live update could not be read. Refreshing saved sections.'); void refresh(); }
    };
    const onTerminal = () => { stream.close(); track('scan_ready', { projectId: initial.project.id }); void refresh(); };
    stream.addEventListener('telemetry', onTelemetry);
    stream.addEventListener('terminal', onTerminal);
    stream.onerror = () => { setNotice('Live updates interrupted. Reconnecting; the scan keeps running.'); void refresh(); };
    return () => stream.close();
  }, [initial.project.id, refresh, sample, scanning]);

  useEffect(() => {
    if (!regenerating) return;
    let attempts = 0;
    const timer = setInterval(async () => {
      attempts++;
      if (attempts > 90) {
        setRegenerating(null); setNotice('Still waiting for the worker. Refresh the report to check the queued section.'); return;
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

  async function regenerate(key: BlockKey) {
    const row = report.blocks.find((block) => block.key === key);
    setRegenerating({ key, previous: row?.updated_at ?? null });
    setNotice('');
    try {
      const response = await fetch(`/api/scans/${report.project.id}/regenerate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ blockKey: key }) });
      const result = z.object({ error: z.string().optional(), jobId: z.string().optional() }).parse(await response.json() as unknown);
      if (!response.ok || !result.jobId) throw new Error(result.error ?? 'Could not queue regeneration');
      setNotice('Section refresh queued. Your saved report stays available.');
    } catch (error) { setRegenerating(null); setNotice(error instanceof Error ? error.message : 'Could not queue regeneration'); }
  }

  const blockStatuses = new Map(report.blocks.map((block) => [block.key, block.status]));
  const runningBlock =
    report.blocks.find((block) => block.status === 'running') ??
    report.blocks.find((block) => block.status === 'pending') ??
    report.blocks[report.blocks.length - 1];
  const source = report.project.live_url ?? (report.project.github_repo ? `https://github.com/${report.project.github_repo}` : null);
  const displayedAgents = sample ? {
    competitor_agent: { tool: 'scrape_web_page', target: 'example.com' },
    tools_critic_agent: { tool: 'query_tools_catalog', target: null },
  } : agents;
  const scanMessage = sample ? 'Comparing features and checking tool matches.'
    : telemetry?.tool_name ? 'Agents are gathering evidence.'
    : telemetry?.message ?? 'Waiting for the scan worker';

  return (
    <div className="space-y-6">
      <header className="grid gap-5 rounded-[24px] border border-border bg-card p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="min-w-0">
          <Badge variant="secondary" className="bg-success-tint text-success-text">{sample ? 'Sample report' : scanning ? 'Scan in progress' : report.project.scan_status === 'failed' ? 'Scan stopped' : `${available}/${BLOCKS.length} sections ready`}</Badge>
          <h1 className="mt-3 break-words text-3xl font-[650] tracking-[-0.04em] text-foreground sm:text-4xl">{report.project.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            {source && <SourceChip source={source} />}
            {report.project.github_repo && report.project.live_url && <SourceChip source={`https://github.com/${report.project.github_repo}`} />}
          </div>
        </div>
        {!sample && (
          <div className="flex flex-wrap items-center gap-2">
            {!report.paid && checkoutUrl && <Button asChild className="min-h-11 rounded-full"><a href={checkoutUrl}>Get the full report · $29</a></Button>}
            <Button variant="ghost" className="min-h-11 rounded-full" onClick={() => void refresh()}>
              <RefreshCw className="size-4" aria-hidden="true" /> Refresh report
            </Button>
          </div>
        )}
      </header>

      {scanning && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-[24px] border border-border bg-card">
            <ScanActivity message={scanMessage} progress={sample ? 38 : progress} finished={finished} total={BLOCKS.length} agents={displayedAgents} />
            <ScanTelemetryStage animation={sample ? 'tool_orbit' : telemetry?.animation_type ?? 'code_beam'} artifact={telemetry?.active_artifact} blocks={report.blocks} />
          </div>
          {report.blocks.filter((block) => block.key === 'block_01_xray' || block.key === 'block_02_audit_100').filter((block) => block.status === 'ready' || block.status === 'partial').length === 2 && (
            <a href="#block_01_xray" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Enter Workspace Live (Blocks 01–02 Ready) →</a>
          )}
          <div className="rounded-[24px] border border-border bg-white p-5">
            <TwelveBlockStepsTree
              activeBlockKey={runningBlock?.key ?? selected}
              blockStatuses={blockStatuses}
              onSelectBlock={(key) => {
                const blockKey = key as BlockKey;
                setSelected(blockKey);
                document.getElementById(blockKey)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              width={420}
              className="w-full"
            />
          </div>
        </div>
      )}
      {(notice || report.project.scan_error) && (
        <p role="status" className="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning-tint p-3 text-sm text-warning-text">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{notice || report.project.scan_error}
        </p>
      )}
      {report.project.scan_warnings.length > 0 && (
        <details className="rounded-xl border border-border px-4">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium"><TriangleAlert className="size-4" aria-hidden="true" />{report.project.scan_warnings.length} scan {report.project.scan_warnings.length === 1 ? 'note' : 'notes'}</summary>
          <ul className="space-y-2 pb-4 text-sm text-muted-foreground">{report.project.scan_warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
        </details>
      )}

      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
        <nav aria-label="Report sections" className="min-w-0 rounded-2xl border border-border bg-muted/40 p-2 lg:sticky lg:top-24">
          <p className="px-2 pb-1 pt-2 text-sm font-semibold text-foreground">Sections</p>
          <div className="flex gap-1 overflow-x-auto lg:flex-col">
            {BLOCKS.map((definition, index) => {
              const row = report.blocks.find((block) => block.key === definition.key);
              return (
                <a key={definition.key} href={`#${definition.key}`} onClick={() => setSelected(definition.key)} aria-current={selected === definition.key ? 'location' : undefined}
                  className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-2.5 text-sm transition-colors ${selected === definition.key ? 'bg-muted font-semibold text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'}`}>
                  <span className="font-mono text-[11px] tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                  <span className="min-w-0 lg:break-words">{definition.short}</span>
                  <span className="ml-auto pl-1" aria-label={row?.status}>
                    {row?.status === 'ready' ? <CircleCheck className="size-3.5 text-success" /> : row?.status === 'failed' ? <TriangleAlert className="size-3.5 text-warning-text" /> : row?.status === 'running' ? <Loader2 className="size-3.5 motion-safe:animate-spin" /> : <Circle className="size-3" />}
                  </span>
                </a>
              );
            })}
          </div>
        </nav>

        <div className="grid min-w-0 gap-4">
          {report.blocks.map((block, index) => (
            <Card id={block.key} key={block.key} className="min-w-0 scroll-mt-24 gap-0 overflow-hidden rounded-[24px] py-0 shadow-none">
              <CardHeader className="gap-0 border-b border-border bg-card px-4 py-4 sm:px-6">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <CardTitle className="flex min-w-0 items-baseline gap-2 text-base leading-snug">
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                    {block.title}
                  </CardTitle>
                  {block.locked && <Lock aria-label="Requires Validation Pass" className="size-4 text-muted-foreground" />}
                  {!block.locked && !scanning && !sample && (
                    <Button size="sm" variant="ghost" disabled={!!regenerating} onClick={() => void regenerate(block.key)}
                      aria-label={`Regenerate ${block.title}`} className="min-h-11 shrink-0 rounded-full px-3 text-xs">
                      {regenerating?.key === block.key ? <Loader2 className="size-3.5 motion-safe:animate-spin" /> : <RefreshCw className="size-3.5" />} Refresh section
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {block.locked ? (
                  <p className="rounded-[20px] border border-border bg-muted p-5 text-sm text-muted-foreground">{block.status === 'failed' ? 'This section needs another generation attempt.' : 'Included in the Validation Pass.'}</p>
                ) : block.payload ? (
                  <div className={scanning ? 'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300' : undefined}>
                    <BlockContent blockKey={block.key} payload={block.payload} />
                    {block.status === 'partial' && <p className="mt-4 text-sm text-warning-text">Refresh failed. Showing the previous saved section.</p>}
                  </div>
                ) : block.status === 'failed' || report.project.scan_status === 'failed' ? (
                  <div className="space-y-2 py-2">
                    <h3 className="text-sm font-medium">Section unavailable</h3>
                    <p className="text-sm text-muted-foreground">Refresh this section after checking the scan notes.</p>
                  </div>
                ) : (
                  <div className="space-y-3 py-2">
                    <p className="text-sm text-muted-foreground">{scanning ? block.status === 'running' ? 'Reading evidence for this section…' : 'Waiting for its scan step.' : 'No saved content for this section.'}</p>
                    {scanning && block.status === 'running' && <Skeleton aria-hidden="true" className="h-3 w-3/4 motion-reduce:animate-none" />}
                  </div>
                )}
                {block.key === 'block_09_radar_communities' && (
                  <div className="mt-5 border-t border-border pt-5">
                    <RadarFeed cards={report.radar} paid={report.paid} projectId={report.project.id} sample={sample} refresh={refresh} />
                    {!report.paid && <p className="mt-3 text-sm text-muted-foreground">The free preview includes one qualifying buyer thread when available.</p>}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          {!report.paid && <Paywall checkoutUrl={checkoutUrl} projectId={report.project.id} />}
        </div>
      </div>
    </div>
  );
}
