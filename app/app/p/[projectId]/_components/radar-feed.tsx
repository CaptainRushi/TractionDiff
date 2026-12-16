'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Radio, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlatformIcon } from '@/components/shared/platform-icon';
import { SourceChip } from '@/components/shared/source-chip';
import type { RadarCard } from '@/lib/entitlements/redact';
import { CopyButton } from './copy-button';
import { queueRadarRefresh, setSignalStatus } from '../actions';

export function RadarFeed({
  cards,
  projectId,
  paid,
  sample,
  refresh,
}: {
  cards: RadarCard[];
  projectId: string;
  paid: boolean;
  sample: boolean;
  refresh: () => Promise<unknown>;
}) {
  const [platform, setPlatform] = useState('all');
  const [status, setStatus] = useState('all');
  const [threshold, setThreshold] = useState(60);
  const [notice, setNotice] = useState('');
  const [polling, setPolling] = useState(false);

  const filtered = cards.filter(
    (card) =>
      (platform === 'all' || card.platform === platform) &&
      (status === 'all' || card.status === status) &&
      card.score >= threshold,
  );

  useEffect(() => {
    if (!polling) return;
    let checks = 0;
    const timer = setInterval(() => {
      void refresh();
      checks++;
      if (checks >= 30) {
        setPolling(false);
        setNotice(
          'Search window finished. Saved threads are shown below; refresh the report if the worker is still running.',
        );
      }
    }, 2_000);
    return () => clearInterval(timer);
  }, [polling, refresh]);
  return <section className="space-y-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="flex items-center gap-2 text-sm font-semibold"><Radio className="size-4" />People asking for what you built</h3><p className="mt-1 text-xs text-muted-foreground">Search results from the last seven days. Read the thread before replying.</p></div><Button variant="outline" size="sm" disabled={sample || !paid || polling} onClick={async () => {
    const data = new FormData(); data.set('projectId', projectId);
    try {
      const result = await queueRadarRefresh(data);
      if (result.error) setNotice(result.error);
      else { setNotice('Buyer search queued. New threads will appear when saved.'); setPolling(true); }
    } catch { setNotice('Could not queue buyer search. Try again.'); }
  }}><RefreshCw className="size-3" />Re-run buyer search</Button></div>
    <div className="flex flex-wrap gap-3"><label className="text-xs">Platform <select className="ml-2 min-h-11 rounded border border-input bg-background px-2" value={platform} onChange={(event) => setPlatform(event.target.value)}><option value="all">All</option>{['reddit', 'x', 'hn', 'indiehackers'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="text-xs">Status <select className="ml-2 min-h-11 rounded border border-input bg-background px-2" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All</option>{['new', 'copied', 'replied', 'dismissed'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="text-xs">Intent <select className="ml-2 min-h-11 rounded border border-input bg-background px-2" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))}>{[60, 75, 90].map((value) => <option key={value} value={value}>{value}+</option>)}</select></label></div>
    {notice && <p role="status" className="text-xs text-warning-text">{notice}</p>}
    <p className="rounded border border-info/20 bg-info-tint p-3 text-xs text-info-text">TractionDiff never posts for you. Edit drafts and reply yourself.</p>
    <p className="font-mono text-[10px] text-muted-foreground tabular-nums">{filtered.length} of {cards.length} saved buyer threads</p>
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{filtered.map((card) => <article key={card.id} className="space-y-3 rounded-lg border border-border p-4"><div className="flex flex-wrap justify-between gap-2"><Badge variant="secondary" className="inline-flex items-center gap-1.5 bg-success-tint text-success-text"><PlatformIcon platform={card.platform} className="size-3" /><span>{card.platform}</span></Badge><span className="rounded-full border border-[#F3DFAF] bg-warning-tint px-2.5 py-1 font-mono text-[10px] tabular-nums text-warning-text">{card.score}/100 intent</span></div><h4 className="text-sm font-semibold">{card.title ?? 'Buyer thread'}</h4><p className="text-xs leading-relaxed text-muted-foreground">{card.snippet}</p>{card.matchedPain && <p className="text-xs">Matched: {card.matchedPain}</p>}{card.externalUrl && <SourceChip source={card.externalUrl} />}<div className="flex flex-wrap gap-2">{card.externalUrl && <Button asChild variant="outline" size="sm"><a href={card.externalUrl} target="_blank" rel="noopener noreferrer">Open thread<ExternalLink className="size-3" /></a></Button>}{card.publicReply && <CopyButton label="Copy reply" text={card.publicReply} signalId={sample ? undefined : card.id} event="reply_copied" />}{card.dm && <CopyButton label="Copy DM" text={card.dm} signalId={sample ? undefined : card.id} />}</div><details><summary className="min-h-11 cursor-pointer text-xs">Read reply drafts</summary><p className="mb-3 whitespace-pre-wrap text-xs leading-relaxed">{card.publicReply ?? 'No public reply draft saved.'}</p><p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{card.dm ?? 'No DM draft saved.'}</p></details>{!sample && <div className="flex flex-wrap gap-2">{(['replied', 'dismissed'] as const).map((next) => <Button key={next} variant="ghost" size="sm" onClick={async () => { const form = new FormData(); form.set('signalId', card.id); form.set('status', next); try { await setSignalStatus(form); await refresh(); } catch { setNotice('Could not save thread status.'); } }}>Mark {next}</Button>)}</div>}</article>)}</div>
    {filtered.length === 0 && <div className="rounded-lg border border-dashed border-border p-6"><p className="text-sm font-medium">No buyer threads for these filters</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Search may still be running, or no recent post cleared the intent threshold. No posts are invented.</p></div>}
  </section>;
}
