'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { track } from '@/lib/analytics/client';
import { Circle, CircleCheck, Loader2, Search, TriangleAlert } from 'lucide-react';

// The backend has nine steps; the UI shows six stable stages.
const STAGES = [
  'Reading the product',
  'Separating real features from boilerplate',
  'Rewriting the landing message',
  'Choosing channels and spend limits',
  'Finding current buyer complaints',
  'Preparing the report',
] as const;

interface ProjectProgress {
  id: string;
  name: string;
  scanStatus: string;
  scanStep: string | null;
  scanError: string | null;
  startedAt: string | null;
}

interface StatusResponse {
  status: string;
  step: string | null;
  error?: string | null;
  warnings?: unknown;
}

export function ScanProgress({ project }: { project: ProjectProgress }) {
  const router = useRouter();
  const [status, setStatus] = useState(project.scanStatus);
  const [step, setStep] = useState(project.scanStep);
  const [error, setError] = useState(project.scanError);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const readyTracked = useRef(false);

  const done = status === 'ready' || status === 'failed';

  useEffect(() => {
    if (done) return;
    const start = project.startedAt ? new Date(project.startedAt).getTime() : Date.now();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [project.startedAt, done]);

  useEffect(() => {
    if (done) return;

    const poll = async () => {
      try {
        const response = await fetch(`/api/scan/status?projectId=${project.id}`, {
          cache: 'no-store',
        });
        if (!response.ok) {
          if (response.status === 401 || response.status === 404) {
            setStatus('failed');
            setError('Scan not found, or your session expired. Sign in again.');
          }
          return;
        }
        const data = (await response.json()) as StatusResponse;
        setStatus(data.status);
        setStep(data.step);
        setWarnings(
          Array.isArray(data.warnings)
            ? data.warnings.filter((item): item is string => typeof item === 'string')
            : [],
        );
        if (data.status === 'ready') {
          if (!readyTracked.current) {
            readyTracked.current = true;
            track('scan_ready', { projectId: project.id });
          }
          router.refresh();
        }
        if (data.status === 'failed') setError(data.error ?? 'The scan failed. You were not charged.');
      } catch {
        // Transient network error: keep polling.
      }
    };

    void poll();
    const timer = setInterval(poll, 2000);
    return () => clearInterval(timer);
  }, [done, project.id, router]);

  const current = step ? Math.max(0, STAGES.findIndex((stage) => stage === step)) : 0;
  const elapsedLabel = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;

  return (
    <div className="mx-auto max-w-xl space-y-6 py-4 sm:py-8">
      <div className="text-center"><span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full border border-border bg-muted"><Search className="size-5 text-muted-foreground" /></span><h1 className="text-3xl font-semibold tracking-tight">{status === 'failed' ? 'The scan needs another try.' : 'Reading between the lines.'}</h1><p className="mt-3 text-sm text-muted-foreground">{status === 'failed' ? 'Your source could not be read. Review the details below.' : 'Your product, your message, and the people looking for it.'}</p></div>
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>{project.name}</CardTitle>
          <Badge variant={status === 'failed' ? 'destructive' : 'secondary'}>{status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-sm text-muted-foreground dark:text-muted-foreground">
          {status === 'failed' ? 'Scan stopped. Review your sources and try again.' : status === 'ready' ? 'Scan complete. Your report is ready.' : <><span className="font-mono tabular-nums">{elapsedLabel}</span> elapsed · You can leave this page; the scan keeps running.</>}
        </p>

        {warnings.length ? (
          <ul className="space-y-1 text-sm text-warning-text">
            {warnings.map((warning) => (
              <li key={warning} className="flex items-start gap-2"><TriangleAlert className="mt-0.5 size-3.5 shrink-0" />{warning}</li>
            ))}
          </ul>
        ) : null}

        <ol className="space-y-3" aria-live="polite">
          {STAGES.map((stage, index) => {
            const state =
              status === 'ready' ? 'done' : status === 'failed'
                ? index < current
                  ? 'done'
                  : 'upcoming'
                : index < current
                  ? 'done'
                  : index === current
                    ? status === 'ready'
                      ? 'done'
                      : 'current'
                    : 'upcoming';
            return (
              <li
                key={stage}
                className={
                  state === 'upcoming'
                    ? 'flex min-h-12 items-center gap-3 rounded-md border border-transparent px-3 text-sm text-muted-foreground'
                    : state === 'current' ? 'flex min-h-12 items-center gap-3 rounded-md border border-border bg-muted/50 px-3 text-sm text-foreground' : 'flex min-h-12 items-center gap-3 rounded-md border border-transparent px-3 text-sm text-foreground'
                }
              >
                <span
                  aria-hidden
                  className={
                    state === 'done'
                      ? 'text-success'
                      : state === 'current'
                        ? 'text-info-text'
                        : 'text-muted-foreground'
                  }
                >
                  {state === 'done' ? <CircleCheck className="size-4" /> : state === 'current' ? <Loader2 className="size-4 animate-spin" /> : <Circle className="size-4" />}
                </span>
                <span>
                  {stage}
                  {state === 'current' ? <span className="sr-only"> (current step)</span> : null}
                </span>
              </li>
            );
          })}
        </ol>

        {status === 'failed' ? (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-danger-text">
              {error ?? 'The scan failed. You were not charged.'}
            </p>
            <Button asChild variant="outline">
              <Link href="/app/new">Try another scan</Link>
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
    </div>
  );
}
