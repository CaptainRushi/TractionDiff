'use client';

import { useEffect, useState } from 'react';
import { Check, ExternalLink, Info, Radio, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SourceChip } from '@/components/shared/source-chip';
import type { RadarCard } from '@/lib/entitlements/redact';
import { CopyButton } from './copy-button';
import { queueRadarRefresh, setSignalStatus } from '../actions';

const SELECT_CLS =
  'cursor-pointer rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20';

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
        setNotice('Search window finished. Saved threads are shown below; refresh the report if the worker is still running.');
      }
    }, 2_000);
    return () => clearInterval(timer);
  }, [polling, refresh]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-foreground" aria-hidden="true">
            <Radio className="size-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-foreground">People asking for what you built</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Search results from the last seven days. Read each thread before replying.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="min-h-10 rounded-full"
          disabled={sample || !paid || polling}
          onClick={async () => {
            const data = new FormData();
            data.set('projectId', projectId);
            try {
              const result = await queueRadarRefresh(data);
              if (result.error) setNotice(result.error);
              else {
                setNotice('Buyer search queued. New threads will appear when saved.');
                setPolling(true);
              }
            } catch {
              setNotice('Could not queue buyer search. Try again.');
            }
          }}
        >
          <RefreshCw className={`size-3.5 ${polling ? 'motion-safe:animate-spin' : ''}`} aria-hidden="true" />
          Re-run buyer search
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-muted/30 p-3">
        <span className="inline-flex items-center gap-1.5 px-1 text-xs font-medium text-muted-foreground">
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          Filter
        </span>
        <label className="inline-flex min-h-10 items-center gap-1.5 text-xs text-muted-foreground">
          <span>Platform</span>
          <select className={SELECT_CLS} value={platform} onChange={(event) => setPlatform(event.target.value)}>
            <option value="all">All</option>
            {['reddit', 'x', 'hn', 'indiehackers'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label className="inline-flex min-h-10 items-center gap-1.5 text-xs text-muted-foreground">
          <span>Status</span>
          <select className={SELECT_CLS} value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All</option>
            {['new', 'copied', 'replied', 'dismissed'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label className="inline-flex min-h-10 items-center gap-1.5 text-xs text-muted-foreground">
          <span>Intent</span>
          <select className={SELECT_CLS} value={threshold} onChange={(event) => setThreshold(Number(event.target.value))}>
            {[60, 75, 90].map((value) => (
              <option key={value} value={value}>
                {value}+
              </option>
            ))}
          </select>
        </label>
        <span className="ml-auto font-mono text-[11px] tabular-nums text-muted-foreground">
          {filtered.length} / {cards.length} threads
        </span>
      </div>

      {notice && (
        <p role="status" className="rounded-xl border border-[#92400e]/20 bg-[#fffbeb] px-3 py-2 text-xs text-[#92400e]">
          {notice}
        </p>
      )}

      <p className="flex items-center gap-2 rounded-2xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
        <Info className="size-3.5 shrink-0 text-foreground" aria-hidden="true" />
        TractionDiff never posts for you. Edit drafts and reply yourself.
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((card) => (
          <article key={card.id} className="flex flex-col justify-between space-y-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/20">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="secondary" className="rounded-full font-mono text-[11px] uppercase">
                  {card.platform}
                </Badge>
                <span className="rounded-full bg-[#ecfdf3] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#166534]">
                  {card.score}/100 intent
                </span>
              </div>
              <h4 className="text-sm font-semibold leading-snug text-foreground">{card.title ?? 'Buyer thread'}</h4>
              <p className="text-xs leading-relaxed text-muted-foreground">{card.snippet}</p>
              {card.matchedPain && (
                <p className="rounded-xl bg-muted/40 px-3 py-2 text-xs text-foreground">
                  <span className="font-medium">Matched pain:</span> {card.matchedPain}
                </p>
              )}
              {card.externalUrl && <SourceChip source={card.externalUrl} />}
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex flex-wrap gap-2">
                {card.externalUrl && (
                  <Button asChild variant="outline" size="sm" className="rounded-full">
                    <a href={card.externalUrl} target="_blank" rel="noopener noreferrer">
                      Open thread
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </Button>
                )}
                {card.publicReply && (
                  <CopyButton
                    label="Copy reply"
                    text={card.publicReply}
                    signalId={sample ? undefined : card.id}
                    event="reply_copied"
                  />
                )}
                {card.dm && <CopyButton label="Copy DM" text={card.dm} signalId={sample ? undefined : card.id} />}
              </div>
              <details className="rounded-xl bg-muted/30 px-3">
                <summary className="flex min-h-10 cursor-pointer items-center text-xs font-medium text-foreground">
                  Read reply drafts
                </summary>
                <div className="space-y-3 pb-3 pt-1">
                  <div>
                    <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Public reply</p>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground">
                      {card.publicReply ?? 'No public reply draft saved.'}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Direct message</p>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                      {card.dm ?? 'No DM draft saved.'}
                    </p>
                  </div>
                </div>
              </details>
              {!sample && (
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full text-xs"
                    onClick={async () => {
                      const form = new FormData();
                      form.set('signalId', card.id);
                      form.set('status', 'replied');
                      try {
                        await setSignalStatus(form);
                        await refresh();
                      } catch {
                        setNotice('Could not save thread status.');
                      }
                    }}
                  >
                    <Check className="size-3" aria-hidden="true" /> Mark replied
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full text-xs text-muted-foreground"
                    onClick={async () => {
                      const form = new FormData();
                      form.set('signalId', card.id);
                      form.set('status', 'dismissed');
                      try {
                        await setSignalStatus(form);
                        await refresh();
                      } catch {
                        setNotice('Could not save thread status.');
                      }
                    }}
                  >
                    <X className="size-3" aria-hidden="true" /> Dismiss
                  </Button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-5">
          <p className="text-sm font-medium text-foreground">No buyer threads match these filters</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {sample
              ? 'This sample preview focuses on target communities. Live paid scans list qualifying threads from the last 7 days.'
              : 'Search may still be running, or no recent post cleared the intent threshold. No posts are invented.'}
          </p>
        </div>
      )}
    </section>
  );
}
