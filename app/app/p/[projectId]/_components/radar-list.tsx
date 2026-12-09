import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Database } from '@/lib/supabase/types';
import { retryRadar, setSignalStatus } from '../actions';
import { CopyButton } from './copy-button';

type Signal = Database['public']['Tables']['radar_signals']['Row'];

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
  signals,
  projectId,
  filters,
  notice,
}: {
  signals: Signal[];
  projectId: string;
  filters: RadarFilters;
  notice?: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <form method="get" className="flex flex-wrap items-end gap-2">
          <label className="space-y-1 text-xs text-zinc-500">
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
          <label className="space-y-1 text-xs text-zinc-500">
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
          <label className="space-y-1 text-xs text-zinc-500">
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

      {notice ? <p className="text-sm text-amber-600">{notice}</p> : null}

      <p className="text-sm text-zinc-500">
        {signals.length} signal{signals.length === 1 ? '' : 's'} at or above {filters.minScore}/100.
        Results older than seven days are hidden.
      </p>
      <p className="text-xs text-zinc-500">
        ProofGate never posts for you. Read the thread, edit the draft and reply yourself.
      </p>

      {signals.length === 0 ? (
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
        signals.map((signal) => (
          <Card key={signal.id}>
            <CardHeader className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{signal.platform}</Badge>
                  <span className="text-xs text-zinc-500">
                    {age(signal.published_at ?? signal.created_at)}
                  </span>
                  {signal.status !== 'new' ? (
                    <Badge variant="outline">{signal.status}</Badge>
                  ) : null}
                </div>
                <Badge className="font-mono">{signal.pain_intent_score}/100</Badge>
              </div>
              <CardTitle className="text-base">{signal.post_title ?? 'Untitled thread'}</CardTitle>
              {signal.matched_pain ? (
                <CardDescription>Matched pain: {signal.matched_pain}</CardDescription>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{signal.post_snippet}</p>

              <div className="flex flex-wrap items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <a href={signal.external_url} target="_blank" rel="noopener noreferrer">
                    Open thread
                  </a>
                </Button>
                {signal.drafted_public_reply ? (
                  <CopyButton text={signal.drafted_public_reply} label="Copy public reply" />
                ) : null}
                {signal.drafted_dm ? <CopyButton text={signal.drafted_dm} label="Copy DM" /> : null}
                {signal.status === 'new' || signal.status === 'copied' ? (
                  <StatusForm signalId={signal.id} status="replied" label="Mark replied" />
                ) : null}
                {signal.status === 'new' || signal.status === 'copied' ? (
                  <StatusForm signalId={signal.id} status="dismissed" label="Dismiss" />
                ) : null}
              </div>

              {signal.drafted_public_reply || signal.drafted_dm ? (
                <details className="text-sm">
                  <summary className="cursor-pointer text-zinc-500">Reply drafts</summary>
                  {signal.drafted_public_reply ? (
                    <div className="mt-2 space-y-1">
                      <p className="text-xs uppercase tracking-wide text-zinc-500">Public reply</p>
                      <p className="whitespace-pre-wrap">{signal.drafted_public_reply}</p>
                    </div>
                  ) : null}
                  {signal.drafted_dm ? (
                    <div className="mt-3 space-y-1">
                      <p className="text-xs uppercase tracking-wide text-zinc-500">DM</p>
                      <p className="whitespace-pre-wrap">{signal.drafted_dm}</p>
                    </div>
                  ) : null}
                </details>
              ) : null}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
