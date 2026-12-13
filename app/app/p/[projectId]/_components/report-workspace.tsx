'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { CircleCheck, Circle, Loader2, Lock, Radio, RefreshCw, TriangleAlert } from 'lucide-react';
import { TelemetrySchema, type BlockKey } from '@/lib/ai/schemas';
import { BLOCKS } from '@/lib/blocks/catalog';
import { ReportSnapshotSchema, type ReportSnapshot } from '@/lib/blocks/view';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SourceChip } from '@/components/shared/source-chip';
import { TwelveBlockStepsTree } from '@/components/scan/ScanBranchedTree';
import { track } from '@/lib/analytics/client';
import { BlockContent } from './block-content';
import { Paywall } from './paywall';
import { RadarFeed } from './radar-feed';

export function ReportWorkspace({ initial, checkoutUrl, sample = false }: { initial: ReportSnapshot; checkoutUrl: string | null; sample?: boolean }) {
  const [report, setReport] = useState(initial);
  const [telemetry, setTelemetry] = useState<z.infer<typeof TelemetrySchema> | null>(null);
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
  return <div className="space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
      <div className="min-w-0"><div className="mb-3 flex flex-wrap items-center gap-2"><Badge variant="secondary">{sample ? 'SAMPLE REPORT' : scanning ? 'Scan in progress' : report.project.scan_status === 'failed' ? 'Scan stopped' : `${available}/${BLOCKS.length} sections ready`}</Badge><span className="font-mono text-[10px] text-muted-foreground">PRODUCT EVIDENCE / GTM REPORT</span></div><h1 className="break-words text-2xl font-semibold tracking-tight sm:text-3xl">{report.project.name}</h1><div className="mt-3 flex flex-wrap gap-2">{source && <SourceChip source={source} />}{report.project.github_repo && report.project.live_url && <SourceChip source={`https://github.com/${report.project.github_repo}`} />}</div></div>
      <div className="flex items-center gap-2"><Button variant="outline" onClick={() => void refresh()} disabled={sample}><RefreshCw className="size-3.5" />Refresh report</Button>{!report.paid && checkoutUrl && <Button asChild variant="outline"><a href={checkoutUrl}>Unlock report — $29</a></Button>}</div>
    </header>
    {scanning && <div className="overflow-hidden rounded-lg border border-border bg-card"><div className="flex flex-wrap items-center justify-between gap-4 p-4"><div className="flex min-w-0 items-center gap-3"><span className="relative flex size-10 shrink-0 items-center justify-center rounded-full border border-info/30 bg-info-tint"><Radio className={`size-4 text-info-text ${telemetry?.animation_type === 'radar_sweep' ? 'motion-safe:animate-spin' : 'motion-safe:animate-pulse'}`} /></span><div className="min-w-0"><p aria-live="polite" className="text-sm font-medium">{telemetry?.message ?? 'Waiting for the scan worker'}</p><p className="mt-1 truncate font-mono text-[10px] text-muted-foreground"><span aria-hidden="true">{telemetry?.active_artifact ?? 'Completed sections appear here while the scan continues.'}</span></p></div></div><span className="font-mono text-xs text-muted-foreground tabular-nums">{finished}/{BLOCKS.length} processed · {progress}%</span></div><div role="progressbar" aria-label="Scan milestones completed" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-1 bg-muted"><div className="h-full bg-success transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${progress}%` }} /></div><div className="border-t border-border bg-muted/20 px-4 py-3"><TwelveBlockStepsTree activeBlockKey={runningBlock?.key ?? selected} blockStatuses={blockStatuses} onSelectBlock={(key) => { const blockKey = key as BlockKey; setSelected(blockKey); document.getElementById(blockKey)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} width={420} className="w-full" /></div></div>}
    {(notice || report.project.scan_error) && <p role="status" className="flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-tint p-3 text-sm text-warning-text"><TriangleAlert className="mt-0.5 size-4 shrink-0" />{notice || report.project.scan_error}</p>}
    {report.project.scan_warnings.length > 0 && <details className="rounded-lg border border-warning/25 p-3"><summary className="min-h-11 cursor-pointer text-xs text-warning-text">{report.project.scan_warnings.length} scan warnings</summary><ul className="mt-2 space-y-2 text-xs text-muted-foreground">{report.project.scan_warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></details>}
    <div className="grid items-start gap-6 lg:grid-cols-[172px_minmax(0,1fr)]">
      <nav aria-label="Report blocks" className="flex gap-1 overflow-x-auto border-b border-border pb-3 lg:sticky lg:top-5 lg:flex-col lg:border-b-0 lg:border-r lg:pr-4">{BLOCKS.map((definition, index) => {
        const row = report.blocks.find((block) => block.key === definition.key);
        return <a key={definition.key} href={`#${definition.key}`} onClick={() => setSelected(definition.key)} aria-current={selected === definition.key ? 'location' : undefined} className={`flex min-h-11 shrink-0 items-center gap-2 rounded-md px-2 py-2 text-xs transition-colors ${selected === definition.key ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'}`}><span className="font-mono tabular-nums">{String(index + 1).padStart(2, '0')}</span><span>{definition.short}</span><span className="ml-auto pl-1" aria-label={row?.status}>{row?.status === 'ready' ? <CircleCheck className="size-3 text-success" /> : row?.status === 'failed' ? <TriangleAlert className="size-3 text-warning-text" /> : row?.status === 'running' ? <Loader2 className="size-3 motion-safe:animate-spin" /> : <Circle className="size-3" />}</span></a>;
      })}</nav>
      <div className="grid min-w-0 gap-5 xl:grid-cols-2">{report.blocks.map((block, index) => <Card id={block.key} key={block.key} className={`min-w-0 scroll-mt-6 overflow-hidden py-0 ${['block_01_xray', 'block_04_gaps_diff', 'block_07_ads_cold_dm', 'block_08_sample_posts', 'block_09_radar_communities', 'block_10_tools_stack'].includes(block.key) ? 'xl:col-span-2' : ''} ${block.payload ? 'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300' : ''}`}>
        <CardHeader className="gap-0 border-b border-border bg-muted/30 px-5 py-4"><div className="flex flex-wrap items-start justify-between gap-2"><CardTitle className="flex items-start gap-3 text-sm leading-relaxed"><span className="shrink-0 font-mono text-[11px] text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>{block.title}</CardTitle>{block.locked && <Lock className="mt-1 size-3.5 text-muted-foreground" />}{!block.locked && !scanning && !sample && <Button size="sm" variant="ghost" disabled={!!regenerating} onClick={() => void regenerate(block.key)} aria-label={`Regenerate ${block.title}`} className="min-h-11 shrink-0 px-2 text-xs">{regenerating?.key === block.key ? <Loader2 className="size-3.5 motion-safe:animate-spin" /> : <RefreshCw className="size-3" />}Refresh section</Button>}</div></CardHeader>
        <CardContent className="p-5">
          {block.locked ? <div className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-border bg-muted/20 px-5 text-center"><Lock className="size-5 text-muted-foreground" /><p className="text-sm font-medium">Included in the Validation Pass</p><p className="max-w-xs text-xs leading-relaxed text-muted-foreground">{block.status === 'failed' ? 'This section needs another generation attempt.' : 'Your private recommendations are held on the server.'}</p>{checkoutUrl && <Button asChild variant="outline"><a href={checkoutUrl}>Unlock this report — $29</a></Button>}</div> : block.payload ? <><BlockContent blockKey={block.key} payload={block.payload} />{block.status === 'partial' && <p className="mt-4 text-xs text-warning-text">Refresh failed. Showing the previous saved section.</p>}</> : block.status === 'failed' || report.project.scan_status === 'failed' ? <div className="space-y-3 py-6"><TriangleAlert className="size-5 text-warning-text" /><h3 className="text-sm font-medium">Section unavailable</h3><p className="text-xs leading-relaxed text-muted-foreground">Other sections are saved. Refresh this section after checking the scan warnings.</p></div> : <div className="space-y-4 py-3" aria-label={block.status === 'pending' && !scanning ? 'No saved section' : 'Section pending'}><p className="text-xs text-muted-foreground">{scanning ? block.status === 'running' ? 'Reading evidence for this section…' : 'Waiting for its scan step.' : 'No saved content for this section.'}</p><Skeleton className={`h-5 w-3/4 ${!scanning ? 'animate-none' : ''}`} /><Skeleton className={`h-3 w-full ${!scanning ? 'animate-none' : ''}`} /><Skeleton className={`h-3 w-5/6 ${!scanning ? 'animate-none' : ''}`} /></div>}
          {block.key === 'block_09_radar_communities' && <div className="mt-6 border-t border-border pt-5"><RadarFeed cards={report.radar} paid={report.paid} projectId={report.project.id} sample={sample} refresh={refresh} />{!report.paid && <p className="mt-3 text-xs text-muted-foreground">One real buyer thread is available as a free preview, when search finds a qualifying result.</p>}</div>}
        </CardContent>
      </Card>)}</div>
    </div>
    {!report.paid && <div className="mx-auto max-w-lg"><Paywall checkoutUrl={checkoutUrl} projectId={report.project.id} /></div>}
    <footer className="border-t border-border py-5 text-center font-mono text-[10px] text-muted-foreground">{sample ? 'SAMPLE DATA · ' : ''}{BLOCKS.length} report sections · Evidence, suggestions, and drafts · Human review before posting</footer>
  </div>;
}
