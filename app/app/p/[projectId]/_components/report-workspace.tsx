'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { ArrowLeft, CircleCheck, Circle, Loader2, Lock, RefreshCw, Sparkles, TriangleAlert } from 'lucide-react';
import { MobbinScanTelemetryHud } from '@/components/scan/MobbinScanTelemetryHud';
import { ReportExportMenu } from '@/components/workspace/ReportExportMenu';
import { TelemetrySchema, type AgentName, type BlockKey } from '@/lib/ai/schemas';
import { BLOCKS } from '@/lib/blocks/catalog';
import { ReportSnapshotSchema, type ReportSnapshot } from '@/lib/blocks/view';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SourceChip } from '@/components/shared/source-chip';
import { PipAgentFace } from '@/components/brand/pip-agent-face';
import { TwelveBlockStepsTree } from '@/components/scan/ScanBranchedTree';
import type { AgentActivity } from '@/components/scan/active-agents';
import { ScanActivity } from '@/components/scan/scan-activity';
import { track } from '@/lib/analytics/client';
import { BlockContent } from './block-content';
import { Paywall } from './paywall';
import { RadarFeed } from './radar-feed';
import { ScanTelemetrySection } from './scan-telemetry-section';

export function ReportWorkspace({ initial, checkoutUrl, sample = false }: { initial: ReportSnapshot; checkoutUrl: string | null; sample?: boolean }) {
  const [report, setReport] = useState(initial);
  const [telemetry, setTelemetry] = useState<z.infer<typeof TelemetrySchema> | null>(null);
  const [agents, setAgents] = useState<Partial<Record<AgentName, AgentActivity>>>({});
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState<BlockKey>('block_01_xray');
  const [regenerating, setRegenerating] = useState<{ key: BlockKey; previous: string | null } | null>(null);
  const [enteredLive, setEnteredLive] = useState(false);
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
  const fullWidthBlocks = new Set<BlockKey>([
    'block_01_xray',
    'block_04_gaps_diff',
    'block_07_ads_cold_dm',
    'block_08_sample_posts',
    'block_09_radar_communities',
    'block_10_tools_stack',
  ]);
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

  if (!sample && scanning && !enteredLive) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/app" className="inline-flex min-h-10 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All Audits
          </Link>
          <Link href={`/app/new?projectId=${report.project.id}`} className="button-ghost h-9 px-3 text-xs">
            Edit Intake Answers
          </Link>
        </div>
        <MobbinScanTelemetryHud
          streamManaged
          externalTelemetry={
            telemetry
              ? {
                  phaseCode: telemetry.phase_code,
                  message: telemetry.message,
                  progressPct: telemetry.progress_pct,
                  animationType: telemetry.animation_type,
                  activeArtifact: telemetry.active_artifact,
                  agentName: telemetry.agent_name,
                  toolName: telemetry.tool_name,
                }
              : null
          }
          externalProgress={progress}
          externalBlocksUnlocked={finished}
          project={{
            id: report.project.id,
            name: report.project.name,
            liveUrl: report.project.live_url,
            githubRepo: report.project.github_repo,
            scanStatus: report.project.scan_status,
            scanStep: telemetry?.message ?? null,
            scanError: report.project.scan_error,
            startedAt: report.project.scan_started_at ?? report.project.created_at ?? null,
          }}
          onEnterWorkspaceLive={() => {
            setEnteredLive(true);
            void refresh();
          }}
        />
      </div>
    );
  }

  if (!sample && report.project.scan_status === 'failed' && available === 0) {
    return (
      <div className="mx-auto max-w-[720px] space-y-5 rounded-[28px] border border-border bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <PipAgentFace mood="idle" color="coral" size={56} />
          <div>
            <h1 className="type-h3 text-foreground">Scan failed</h1>
            <p className="type-caption text-muted-foreground">{report.project.name}</p>
          </div>
        </div>
        <p role="alert" className="rounded-[20px] bg-muted p-4 type-body-sm text-foreground">
          {report.project.scan_error ?? 'The scan could not complete. Review your sources or intake and retry.'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/app/new?projectId=${report.project.id}`} className="button-primary px-5">
            Retry Scan
          </Link>
          <Link href="/app" className="button-ghost px-4">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <div className="space-y-6">
    {!sample ? (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/app" className="inline-flex min-h-10 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          All Audits
        </Link>
        <Link href={`/app/new?projectId=${report.project.id}`} className="button-ghost h-9 px-3 text-xs">
          Edit Intake Answers
        </Link>
      </div>
    ) : null}
    <header className="glass-card relative overflow-hidden rounded-[28px] p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-start gap-4">
          <PipAgentFace
            mood={scanning ? 'working' : report.project.scan_status === 'failed' ? 'idle' : 'success'}
            color={scanning ? 'cobalt' : report.project.scan_status === 'failed' ? 'coral' : 'emerald'}
            size={68}
            interactive
            className="hidden sm:inline-flex"
          />
          <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                scanning
                  ? 'border-blue-500/25 bg-blue-500/10 text-blue-700'
                  : report.project.scan_status === 'failed'
                    ? 'border-amber-500/25 bg-amber-500/10 text-amber-800'
                    : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700'
              }`}
            >
              <span
                className={`mr-1.5 inline-block size-1.5 rounded-full ${
                  scanning
                    ? 'bg-blue-600 motion-safe:animate-pulse'
                    : report.project.scan_status === 'failed'
                      ? 'bg-amber-600'
                      : 'bg-emerald-600'
                }`}
              />
              {sample ? 'SAMPLE REPORT' : scanning ? 'Scan in progress' : report.project.scan_status === 'failed' ? 'Scan stopped' : `${available}/${BLOCKS.length} sections ready`}
            </Badge>
            <span className="rounded-full border border-black/8 bg-white/70 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
              Product Evidence · GTM Dossier
            </span>
          </div>
          <h1 className="font-display break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {report.project.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            {source && <SourceChip source={source} />}
            {report.project.github_repo && report.project.live_url && <SourceChip source={`https://github.com/${report.project.github_repo}`} />}
          </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {!sample ? (
            <ReportExportMenu
              projectId={report.project.id}
              paid={report.paid}
              disabled={available === 0}
            />
          ) : null}
          <Button
            variant="outline"
            onClick={() => void refresh()}
            disabled={sample}
            className="glass-pill h-10 cursor-pointer rounded-full px-4 text-xs font-medium"
          >
            <RefreshCw className="size-3.5" />
            Refresh report
          </Button>
          {!report.paid && checkoutUrl && (
            <Button
              asChild
              className="h-10 cursor-pointer rounded-full bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#006EFF] px-5 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(0,110,255,0.22)] transition-opacity hover:opacity-95"
            >
              <a href={checkoutUrl}>
                <Sparkles className="size-3.5" />
                Get full report — $29
              </a>
            </Button>
          )}
        </div>
      </div>
    </header>
    {scanning && (
      <div className="space-y-4">
        <ScanTelemetrySection
          project={report.project}
          blocks={report.blocks}
          telemetry={telemetry}
          progress={progress}
          paid={report.paid}
          sample={sample}
          onSelectBlock={setSelected}
        />
        <ScanActivity message={scanMessage} progress={sample ? 38 : progress} finished={finished} total={BLOCKS.length} agents={displayedAgents} />
        <div className="glass-card rounded-[28px] p-5">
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
      <Alert className="glass-card-subtle rounded-2xl border-amber-500/30 bg-amber-50/75 text-amber-950">
        <TriangleAlert className="size-4 text-amber-600" />
        <AlertTitle className="text-xs font-semibold uppercase tracking-wide text-amber-900">Scan status notice</AlertTitle>
        <AlertDescription className="text-xs text-amber-900/90">{notice || report.project.scan_error}</AlertDescription>
      </Alert>
    )}
    {report.project.scan_warnings.length > 0 && (
      <Accordion type="single" collapsible className="glass-card-subtle rounded-2xl border border-amber-500/25 px-4">
        <AccordionItem value="warnings" className="border-b-0">
          <AccordionTrigger className="py-3 text-xs font-medium text-amber-900 hover:no-underline">
            <span className="flex items-center gap-2">
              <TriangleAlert className="size-3.5 text-amber-600" />
              {report.project.scan_warnings.length} scan warnings
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-1.5 pb-2 text-xs text-muted-foreground">
              {report.project.scan_warnings.map((warning) => (
                <li key={warning} className="rounded-lg bg-white/60 px-3 py-1.5 font-mono text-[11px]">{warning}</li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    )}
    <div className="grid items-start gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
      <nav aria-label="Report blocks" className="glass-nav flex gap-1.5 overflow-x-auto rounded-[24px] p-2 lg:sticky lg:top-20 lg:flex-col lg:p-2.5">
        <div className="hidden items-center justify-between px-2.5 pb-1.5 pt-1 lg:flex">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">12 Blocks</span>
          <span className="font-mono text-[10px] tabular-nums text-muted-foreground">{available}/{BLOCKS.length}</span>
        </div>
        {BLOCKS.map((definition, index) => {
          const row = report.blocks.find((block) => block.key === definition.key);
          const isActive = selected === definition.key;
          return (
            <a
              key={definition.key}
              href={`#${definition.key}`}
              onClick={() => setSelected(definition.key)}
              aria-current={isActive ? 'location' : undefined}
              className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                isActive
                  ? 'border border-black/10 bg-white/95 font-semibold text-foreground shadow-[0_2px_10px_rgba(15,23,42,0.06)]'
                  : 'border border-transparent text-muted-foreground hover:bg-white/60 hover:text-foreground'
              }`}
            >
              <span className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${isActive ? 'bg-blue-600/10 text-blue-700' : 'bg-black/[0.04] text-muted-foreground'}`}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="truncate">{definition.short}</span>
              <span className="ml-auto pl-1" aria-label={row?.status}>
                {row?.status === 'ready' ? (
                  <CircleCheck className="size-3.5 text-emerald-600" />
                ) : row?.status === 'failed' ? (
                  <TriangleAlert className="size-3.5 text-amber-600" />
                ) : row?.status === 'running' ? (
                  <Loader2 className="size-3.5 text-blue-600 motion-safe:animate-spin" />
                ) : (
                  <Circle className="size-3.5 text-slate-400" />
                )}
              </span>
            </a>
          );
        })}
      </nav>
      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        {report.blocks.map((block, index) => (
          <Card
            id={block.key}
            key={block.key}
            className={`glass-card min-w-0 scroll-mt-24 overflow-hidden rounded-[28px] py-0 ${
              fullWidthBlocks.has(block.key) ? 'xl:col-span-2' : ''
            }`}
          >
            <CardHeader className="glass-header gap-0 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <CardTitle className="flex min-w-0 items-center gap-3 text-base leading-snug">
                  <span className="shrink-0 rounded-lg border border-black/8 bg-white/80 px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-foreground/80 shadow-2xs">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display font-bold tracking-tight text-foreground">{block.title}</span>
                </CardTitle>
                <div className="flex items-center gap-2">
                  {block.locked ? (
                    <Badge variant="outline" className="rounded-full border-black/10 bg-white/75 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      <Lock className="mr-1 size-3" />
                      Validation Pass
                    </Badge>
                  ) : !scanning && !sample ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={!!regenerating}
                      onClick={() => void regenerate(block.key)}
                      aria-label={`Regenerate ${block.title}`}
                      className="glass-pill h-8 cursor-pointer rounded-full px-3 text-xs font-medium text-foreground/80 hover:text-foreground"
                    >
                      {regenerating?.key === block.key ? <Loader2 className="size-3.5 motion-safe:animate-spin" /> : <RefreshCw className="size-3" />}
                      Refresh section
                    </Button>
                  ) : block.status === 'ready' ? (
                    <Badge variant="secondary" className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-700">
                      Ready
                    </Badge>
                  ) : block.status === 'running' ? (
                    <Badge variant="secondary" className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 font-mono text-[10px] text-blue-700">
                      Scanning
                    </Badge>
                  ) : null}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              {block.locked ? (
                <div className="glass-card-subtle flex min-h-48 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-black/15 px-5 py-7 text-center">
                  <div className="flex size-10 items-center justify-center rounded-full border border-black/10 bg-white/85 shadow-xs">
                    <Lock className="size-4 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-base font-bold text-foreground">Included in the Validation Pass</p>
                    <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                      {block.status === 'failed' ? 'This section needs another generation attempt.' : 'Your private recommendations are held on the server.'}
                    </p>
                  </div>
                  {checkoutUrl && (
                    <Button
                      asChild
                      className="h-9 cursor-pointer rounded-full bg-gradient-to-r from-[#0F172A] to-[#006EFF] px-4 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                    >
                      <a href={checkoutUrl}>Get full report — $29</a>
                    </Button>
                  )}
                </div>
              ) : block.payload ? (
                <>
                  <BlockContent blockKey={block.key} payload={block.payload} />
                  {block.status === 'partial' && (
                    <Alert className="mt-4 rounded-xl border-amber-500/25 bg-amber-50/70">
                      <TriangleAlert className="size-4 text-amber-600" />
                      <AlertDescription className="text-xs text-amber-900">
                        Refresh failed. Showing the previous saved section.
                      </AlertDescription>
                    </Alert>
                  )}
                </>
              ) : block.status === 'failed' || report.project.scan_status === 'failed' ? (
                <div className="glass-card-subtle space-y-2.5 rounded-2xl border border-amber-500/25 p-5">
                  <div className="flex items-center gap-2 text-amber-700">
                    <TriangleAlert className="size-4" />
                    <h3 className="font-display text-sm font-bold">Section unavailable</h3>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Other sections are saved. Refresh this section after checking the scan warnings.
                  </p>
                </div>
              ) : (
                <div className="glass-card-subtle space-y-3.5 rounded-2xl p-5" aria-label={block.status === 'pending' && !scanning ? 'No saved section' : 'Section pending'}>
                  <div className="flex items-center gap-2">
                    <span className={`size-2 rounded-full ${scanning && block.status === 'running' ? 'bg-blue-600 motion-safe:animate-pulse' : 'bg-slate-400'}`} />
                    <p className="text-xs font-medium text-muted-foreground">
                      {scanning ? block.status === 'running' ? 'Reading evidence for this section…' : 'Waiting for its scan step.' : 'No saved content for this section.'}
                    </p>
                  </div>
                  <Skeleton className={`h-5 w-3/4 bg-black/[0.06] ${scanning && block.status === 'running' ? '' : 'animate-none'}`} />
                  <Skeleton className={`h-3.5 w-full bg-black/[0.05] ${scanning && block.status === 'running' ? '' : 'animate-none'}`} />
                  <Skeleton className={`h-3.5 w-5/6 bg-black/[0.05] ${scanning && block.status === 'running' ? '' : 'animate-none'}`} />
                </div>
              )}
              {block.key === 'block_09_radar_communities' && (
                <div className="mt-6 border-t border-black/8 pt-6">
                  <RadarFeed cards={report.radar} paid={report.paid} projectId={report.project.id} sample={sample} refresh={refresh} />
                  {!report.paid && (
                    <p className="mt-3 text-xs text-muted-foreground">
                      One real buyer thread is available as a free preview, when search finds a qualifying result.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
    {!report.paid && <div className="mx-auto max-w-2xl"><Paywall checkoutUrl={checkoutUrl} projectId={report.project.id} /></div>}
    <footer className="flex justify-center py-4">
      <div className="glass-pill rounded-full px-4 py-2 text-center font-mono text-[10px] tracking-wide text-muted-foreground">
        {sample ? 'SAMPLE DATA · ' : ''}{BLOCKS.length} report sections · Evidence, suggestions, and drafts · Human review before posting
      </div>
    </footer>
  </div>;
}
