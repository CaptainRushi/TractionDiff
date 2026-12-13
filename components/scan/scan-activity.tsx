import { Activity } from 'lucide-react';
import type { AgentName } from '@/lib/ai/schemas';
import { ActiveAgents, type AgentActivity } from './active-agents';

export function ScanActivity({ message, progress, finished, total, agents }: {
  message: string;
  progress: number;
  finished: number;
  total: number;
  agents: Partial<Record<AgentName, AgentActivity>>;
}) {
  return (
    <section aria-label="Scan activity" className="overflow-hidden rounded-[24px] border border-border bg-card text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground text-background" aria-hidden="true">
            <Activity className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground">Scan activity</h2>
            <p role="status" className="mt-0.5 break-words text-sm text-muted-foreground">{message}</p>
          </div>
        </div>
        <span className="pl-[3.25rem] font-mono text-xs tabular-nums text-muted-foreground sm:pl-0">{finished}/{total} processed · {progress}%</span>
      </div>
      <div role="progressbar" aria-label="Scan progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-1 overflow-hidden bg-muted">
        <div className="h-full origin-left bg-foreground transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
      <ActiveAgents agents={agents} />
    </section>
  );
}
