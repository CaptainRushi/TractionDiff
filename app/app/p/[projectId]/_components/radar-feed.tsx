'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Radio, RefreshCw, ShieldAlert, XCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display flex items-center gap-2 text-base font-bold text-slate-900">
            <span className="flex size-7 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              <Radio className="size-3.5" aria-hidden="true" />
            </span>
            People asking for what you built
          </h3>
          <p className="mt-1 font-serif italic text-xs text-slate-600">
            Search results from the last seven days. Read the full thread before replying.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="glass-pill h-9 rounded-full px-3.5 text-xs font-semibold text-slate-800 hover:bg-white"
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
          <RefreshCw
            className={`size-3.5 ${polling ? 'motion-safe:animate-spin' : ''}`}
            aria-hidden="true"
          />
          Re-run buyer search
        </Button>
      </div>

      {/* Frosted Glass Filter Bar using shadcn Select */}
      <div className="glass-card-subtle flex flex-wrap items-center gap-3 rounded-2xl p-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Platform
          </span>
          <Select value={platform} onValueChange={setPlatform}>
            <SelectTrigger aria-label="Filter by platform" className="glass-pill h-9 min-w-[120px] rounded-full text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All platforms</SelectItem>
              <SelectItem value="reddit">reddit</SelectItem>
              <SelectItem value="x">x</SelectItem>
              <SelectItem value="hn">hn</SelectItem>
              <SelectItem value="indiehackers">indiehackers</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Status
          </span>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger aria-label="Filter by status" className="glass-pill h-9 min-w-[115px] rounded-full text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All states</SelectItem>
              <SelectItem value="new">new</SelectItem>
              <SelectItem value="copied">copied</SelectItem>
              <SelectItem value="replied">replied</SelectItem>
              <SelectItem value="dismissed">dismissed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Intent
          </span>
          <Select
            value={String(threshold)}
            onValueChange={(value) => setThreshold(Number(value))}
          >
            <SelectTrigger aria-label="Filter by intent score" className="glass-pill h-9 min-w-[96px] rounded-full text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="60">60+</SelectItem>
              <SelectItem value="75">75+</SelectItem>
              <SelectItem value="90">90+</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <span className="ml-auto font-mono text-[11px] text-slate-500 tabular-nums">
          {filtered.length}/{cards.length} threads
        </span>
      </div>

      {notice ? (
        <Alert className="glass-card-subtle rounded-2xl border-amber-200/80 bg-amber-50/75 text-amber-900">
          <ShieldAlert className="size-4" aria-hidden="true" />
          <AlertDescription className="text-xs">{notice}</AlertDescription>
        </Alert>
      ) : null}

      <Alert className="glass-card-subtle rounded-2xl border-blue-200/80 bg-blue-50/60 text-blue-950">
        <Radio className="size-4 text-blue-600" aria-hidden="true" />
        <AlertTitle className="font-display text-xs font-semibold">Human-in-the-loop rule</AlertTitle>
        <AlertDescription className="text-xs text-blue-900/80">
          TractionDiff never posts for you. Edit drafts and reply yourself.
        </AlertDescription>
      </Alert>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((card) => (
          <article
            key={card.id}
            className="glass-card-subtle flex flex-col justify-between gap-3 rounded-2xl p-4"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge
                  className="rounded-full bg-slate-900 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white"
                >
                  {card.platform}
                </Badge>
                <Badge
                  variant="secondary"
                  className="rounded-full bg-emerald-100/90 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800 tabular-nums"
                >
                  {card.score}/100 intent
                </Badge>
              </div>
              <h4 className="font-display text-sm font-bold text-slate-900">
                {card.title ?? 'Buyer thread'}
              </h4>
              <p className="text-xs leading-relaxed text-slate-600">{card.snippet}</p>
              {card.matchedPain ? (
                <p className="font-serif italic text-xs text-slate-700">
                  Matched pain: {card.matchedPain}
                </p>
              ) : null}
              {card.externalUrl ? <SourceChip source={card.externalUrl} /> : null}
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap gap-2">
                {card.externalUrl ? (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="glass-pill h-9 rounded-full px-3.5 text-xs font-semibold"
                  >
                    <a href={card.externalUrl} target="_blank" rel="noopener noreferrer">
                      Open thread
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </Button>
                ) : null}
                {card.publicReply ? (
                  <CopyButton
                    label="Copy reply"
                    text={card.publicReply}
                    signalId={sample ? undefined : card.id}
                    event="reply_copied"
                  />
                ) : null}
                {card.dm ? (
                  <CopyButton
                    label="Copy DM"
                    text={card.dm}
                    signalId={sample ? undefined : card.id}
                  />
                ) : null}
              </div>

              <Accordion type="single" collapsible>
                <AccordionItem value="drafts" className="border-none">
                  <AccordionTrigger className="py-1.5 text-xs font-semibold text-slate-700">
                    Read reply &amp; DM drafts
                  </AccordionTrigger>
                  <AccordionContent className="space-y-2 pt-1">
                    <p className="rounded-xl bg-white/80 p-2.5 text-xs leading-relaxed text-slate-800">
                      {card.publicReply ?? 'No public reply draft saved.'}
                    </p>
                    <p className="rounded-xl bg-slate-50/80 p-2.5 text-xs leading-relaxed text-slate-600">
                      {card.dm ?? 'No DM draft saved.'}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {!sample ? (
                <div className="flex flex-wrap gap-2 border-t border-slate-200/70 pt-2">
                  {(['replied', 'dismissed'] as const).map((next) => (
                    <Button
                      key={next}
                      variant="ghost"
                      size="sm"
                      className="h-8 rounded-full px-3 text-xs text-slate-600 hover:bg-white/80 hover:text-slate-900"
                      onClick={async () => {
                        const form = new FormData();
                        form.set('signalId', card.id);
                        form.set('status', next);
                        try {
                          await setSignalStatus(form);
                          await refresh();
                        } catch {
                          setNotice('Could not save thread status.');
                        }
                      }}
                    >
                      {next === 'replied' ? (
                        <CheckCircle2 className="size-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <XCircle className="size-3.5 text-slate-400" aria-hidden="true" />
                      )}
                      Mark {next}
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card-subtle rounded-2xl border-dashed p-6 text-center">
          <p className="font-display text-sm font-semibold text-slate-900">
            No buyer threads for these filters
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Search may still be running, or no recent post cleared the intent threshold. No posts
            are invented.
          </p>
        </div>
      ) : null}
    </section>
  );
}
