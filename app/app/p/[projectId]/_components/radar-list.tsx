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

const PLATFORMS = ['reddit', 'x', 'hn', 'indiehackers'] as const;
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <form method="get" className="flex flex-wrap items-end gap-2">
          <label className="space-y-1 text-xs text-muted-foreground">
            <span className="block">Platform</span>
            <select
              name="platform"
              defaultValue={filters.platform ?? ''}
              className="border-input h-8 rounded-md border bg-transparent px-2 text-sm"
            >
              <option value="">All</option>
              {PLATFORMS.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            <span className="block">Status</span>
            <select
              name="status"
              defaultValue={filters.status ?? ''}
              className="border-input h-8 rounded-md border bg-transparent px-2 text-sm"
            >
              <option value="">All</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            <span className="block">Min score</span>
            <input
              type="number"
              name="minScore"
              min={0}
              max={100}
              defaultValue={filters.minScore}
              className="border-input h-8 w-20 rounded-md border bg-transparent px-2 text-sm"
            />
          </label>
          <Button type="submit" variant="outline" size="sm">
            Filter
          </Button>
        </form>

        <form action={retryRadar}>
          <input type="hidden" name="projectId" value={projectId} />
          <Button type="submit" variant="outline" size="sm">
            Re-run buyer search
          </Button>
        </form>
      </div>

      {notice ? <p className="text-sm text-warning-text">{notice}</p> : null}

      <p className="text-sm text-muted-foreground">
        {cards.length} signal{cards.length === 1 ? '' : 's'} at or above {filters.minScore}/100.
        Results older than seven days are hidden.
      </p>
      <p className="text-xs text-muted-foreground">
        TractionDiff never posts for you. Read the thread, edit the draft and reply yourself.
      </p>

      {cards.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">No buyer signals yet</CardTitle>
            <CardDescription>
              Nothing cleared the intent threshold. Re-run the buyer search rather than lowering
              the bar.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        cards.map((card) => (
          <Card key={card.id}>
            <CardHeader className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{card.platform}</Badge>
                  {paid ? (
                    <span className="text-xs text-muted-foreground">
                      {age(card.publishedAt ?? card.createdAt)}
                    </span>
                  ) : null}
                  {paid && card.status !== 'new' ? (
                    <Badge variant="outline">{card.status}</Badge>
                  ) : null}
                </div>
                <Badge className="font-mono">{card.score}/100</Badge>
              </div>
              <CardTitle className="text-base">{card.title ?? 'Untitled thread'}</CardTitle>
              {card.matchedPain ? (
                <CardDescription>Matched pain: {card.matchedPain}</CardDescription>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-3">
              {card.snippet ? (
                <p className="text-sm text-muted-foreground dark:text-muted-foreground">{card.snippet}</p>
              ) : null}

              {paid ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    {card.externalUrl ? (
                      <Button asChild variant="outline" size="sm">
                        <a href={card.externalUrl} target="_blank" rel="noopener noreferrer">
                          Open thread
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
                    <details className="text-sm">
                      <summary className="cursor-pointer text-muted-foreground">Reply drafts</summary>
                      {card.publicReply ? (
                        <div className="mt-2 space-y-1">
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">
                            Public reply
                          </p>
                          <p className="whitespace-pre-wrap">{card.publicReply}</p>
                        </div>
                      ) : null}
                      {card.dm ? (
                        <div className="mt-3 space-y-1">
                          <p className="text-xs uppercase tracking-wide text-muted-foreground">DM</p>
                          <p className="whitespace-pre-wrap">{card.dm}</p>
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
        ))
      )}

      {hiddenCount > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {hiddenCount} more signal{hiddenCount === 1 ? '' : 's'} locked
            </CardTitle>
            <CardDescription>
              Unlock the report to see every matching thread and its drafts.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}
    </div>
  );
}
