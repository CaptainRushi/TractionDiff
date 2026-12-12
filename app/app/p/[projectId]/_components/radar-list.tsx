import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { RadarCard } from '@/lib/entitlements/redact';
import { retryRadar, setSignalStatus } from '../actions';
import { CopyButton } from './copy-button';

const PLATFORMS = ['reddit', 'x', 'hn', 'indiehackers', 'threads'] as const;
const STATUSES = ['new', 'copied', 'replied', 'dismissed'] as const;

export interface RadarFilters {
  platform?: (typeof PLATFORMS)[number];
  status?: (typeof STATUSES)[number];
  minScore: number;
}

function age(date: string): string {
  const hours = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 3_600_000));
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function StatusForm({
  signalId,
  status,
  label,
}: {
  signalId: string;
  status: 'replied' | 'dismissed';
  label: string;
}) {
  return (
    <form action={setSignalStatus}>
      <input type="hidden" name="signalId" value={signalId} />
      <input type="hidden" name="status" value={status} />
      <Button type="submit" variant="ghost" size="sm">
        {label}
      </Button>
    </form>
  );
}

export function RadarList({
  cards,
  hiddenCount,
  paid,
  projectId,
  filters,
  notice,
}: {
  cards: RadarCard[];
  hiddenCount: number;
  paid: boolean;
  projectId: string;
  filters: RadarFilters;
  notice?: string;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-[24px] bg-muted/50 p-4 sm:p-5">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <label className="space-y-1.5 text-xs font-semibold text-muted-foreground">
            <span className="block">Platform</span>
            <select
              name="platform"
              defaultValue={filters.platform ?? ''}
              className="h-9 rounded-full border border-transparent bg-background px-3.5 text-sm font-medium text-foreground ring-1 ring-border outline-none focus-visible:ring-4 focus-visible:ring-ring"
            >
              <option value="">All</option>
              {PLATFORMS.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-xs font-semibold text-muted-foreground">
            <span className="block">Status</span>
            <select
              name="status"
              defaultValue={filters.status ?? ''}
              className="h-9 rounded-full border border-transparent bg-background px-3.5 text-sm font-medium text-foreground ring-1 ring-border outline-none focus-visible:ring-4 focus-visible:ring-ring"
            >
              <option value="">All</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-xs font-semibold text-muted-foreground">
            <span className="block">Min score</span>
            <input
              type="number"
              name="minScore"
              min={0}
              max={100}
              defaultValue={filters.minScore}
              className="h-9 w-20 rounded-full border border-transparent bg-background px-3.5 font-mono text-sm tabular-nums text-foreground ring-1 ring-border outline-none focus-visible:ring-4 focus-visible:ring-ring"
            />
          </label>
          <Button type="submit" variant="secondary" size="sm">
            Filter
          </Button>
        </form>

        <form action={retryRadar}>
          <input type="hidden" name="projectId" value={projectId} />
          <Button type="submit" variant="outline" size="sm">
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Re-run buyer search
          </Button>
        </form>
      </div>

      {notice ? (
        <p className="rounded-2xl bg-warning-tint px-4 py-3 text-sm font-medium text-warning-text">
          {notice}
        </p>
      ) : null}

      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <p className="text-sm font-medium text-foreground">
          <span className="font-mono tabular-nums">{cards.length}</span> signal
          {cards.length === 1 ? '' : 's'} at or above{' '}
          <span className="font-mono tabular-nums">{filters.minScore}/100</span>. Results older than
          seven days are hidden.
        </p>
        <p className="text-xs text-muted-foreground">
          TractionDiff never posts for you. Read the thread, edit the draft and reply yourself.
        </p>
      </div>

      {cards.length === 0 ? (
        <Card className="bg-muted/40">
          <CardHeader>
            <CardTitle className="text-base">No buyer signals yet</CardTitle>
            <CardDescription>
              Nothing cleared the intent threshold. Re-run the buyer search rather than lowering
              the bar.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-4">
          {cards.map((card) => (
            <Card key={card.id} className="bg-background">
              <CardHeader className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{card.platform}</Badge>
                    {paid ? (
                      <span className="font-mono text-xs text-muted-foreground">
                        {age(card.publishedAt ?? card.createdAt)}
                      </span>
                    ) : null}
                    {paid && card.status !== 'new' ? (
                      <Badge variant="outline">{card.status}</Badge>
                    ) : null}
                  </div>
                  <Badge className="font-mono tabular-nums">{card.score}/100</Badge>
                </div>
                <CardTitle className="text-base">{card.title ?? 'Untitled thread'}</CardTitle>
                {card.matchedPain ? (
                  <CardDescription>Matched pain: {card.matchedPain}</CardDescription>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-4">
                {card.snippet ? (
                  <p className="max-w-[72ch] text-sm leading-relaxed text-muted-foreground">
                    {card.snippet}
                  </p>
                ) : null}

                {paid ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      {card.externalUrl ? (
                        <Button asChild variant="outline" size="sm">
                          <a href={card.externalUrl} target="_blank" rel="noopener noreferrer">
                            Open thread
                            <ArrowUpRight className="size-3.5" aria-hidden="true" />
                          </a>
                        </Button>
                      ) : null}
                      {card.publicReply ? (
                        <CopyButton
                          text={card.publicReply}
                          label="Copy public reply"
                          event="reply_copied"
                        />
                      ) : null}
                      {card.dm ? (
                        <CopyButton text={card.dm} label="Copy DM" event="reply_copied" />
                      ) : null}
                      {card.status === 'new' || card.status === 'copied' ? (
                        <StatusForm signalId={card.id} status="replied" label="Mark replied" />
                      ) : null}
                      {card.status === 'new' || card.status === 'copied' ? (
                        <StatusForm signalId={card.id} status="dismissed" label="Dismiss" />
                      ) : null}
                    </div>

                    {card.publicReply || card.dm ? (
                      <details className="rounded-2xl bg-muted/50 px-4 py-3 text-sm">
                        <summary className="cursor-pointer font-semibold text-foreground">
                          Reply drafts
                        </summary>
                        {card.publicReply ? (
                          <div className="mt-3 space-y-1.5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              Public reply
                            </p>
                            <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                              {card.publicReply}
                            </p>
                          </div>
                        ) : null}
                        {card.dm ? (
                          <div className="mt-4 space-y-1.5 border-t border-border pt-3">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              DM
                            </p>
                            <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                              {card.dm}
                            </p>
                          </div>
                        ) : null}
                      </details>
                    ) : null}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    The thread link, snippet and drafted replies are part of the Validation Pass.
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {hiddenCount > 0 ? (
        <Card className="bg-muted/40">
          <CardHeader>
            <CardTitle className="text-base">
              {hiddenCount} more signal{hiddenCount === 1 ? '' : 's'} hidden
            </CardTitle>
            <CardDescription>
              Get the full report to see every matching thread and its drafts.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}
    </div>
  );
}
