'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, TriangleAlert } from 'lucide-react';
import { AGENT_PIP_COLOR, PipAgentFace, type PipMood } from '@/components/brand/pip-agent-face';
import { TOOL_LABELS } from '@/components/scan/active-agents';
import { ScanPipelineTree } from '@/components/scan/ScanBranchedTree';
import { track } from '@/lib/analytics/client';
import type { AgentName } from '@/lib/ai/schemas';
import { TELEMETRY_SCRIPT, WORKSPACE_BLOCK_METAS } from '@/lib/design/sample-v2';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import { cn } from '@/lib/utils';

const V01_STAGE_INDEX: Record<string, number> = {
  'Reading the product': 1,
  'Separating real features from boilerplate': 2,
  'Rewriting the landing message': 4,
  'Choosing channels and spend limits': 5,
  'Finding current buyer complaints': 5,
  'Preparing the report': 6,
};

interface ScanProjectInfo {
  id: string;
  name: string;
  liveUrl: string | null;
  githubRepo: string | null;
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

function phaseToStageIndex(phaseCode: string | undefined | null): number | null {
  if (!phaseCode) return null;
  if (phaseCode === 'intake') return 0;
  if (phaseCode.startsWith('source.')) return 1;
  if (phaseCode.startsWith('agent.evaluator') || phaseCode.startsWith('evaluator_agent.')) return 2;
  if (phaseCode.startsWith('agent.competitor') || phaseCode.startsWith('competitor_agent.')) return 3;
  if (phaseCode.startsWith('agent.tools') || phaseCode.startsWith('tools_critic_agent.')) return 3;
  if (
    phaseCode.startsWith('agent.copywriter') ||
    phaseCode.startsWith('agent.strategist') ||
    phaseCode.startsWith('strategist_agent.') ||
    phaseCode.startsWith('copywriter_agent.')
  ) {
    return 4;
  }
  if (phaseCode.startsWith('agent.scraper') || phaseCode.startsWith('scraper_agent.')) return 5;
  if (phaseCode === 'completed' || phaseCode === 'finish') return 6;
  return null;
}

export interface AgentTaskMeta {
  id: AgentName;
  name: string;
  task: string;
  blocks: string;
  badgeTone: string;
}

export const AGENT_SQUAD: readonly AgentTaskMeta[] = [
  {
    id: 'evaluator_agent',
    name: 'Evaluator',
    task: 'Product X-ray & 100-pt audit',
    blocks: '01–02',
    badgeTone: 'bg-info-tint text-info-text',
  },
  {
    id: 'competitor_agent',
    name: 'Competitor Scout',
    task: 'Rival matrix & feature gaps',
    blocks: '12',
    badgeTone: 'bg-danger-tint text-danger-text',
  },
  {
    id: 'tools_critic_agent',
    name: 'Tools Critic',
    task: 'Matching stack & free tools',
    blocks: '10',
    badgeTone: 'bg-success-tint text-success-text',
  },
  {
    id: 'strategist_agent',
    name: 'Strategist',
    task: 'Features, channels & spend caps',
    blocks: '03, 05–07',
    badgeTone: 'bg-success-tint text-success-text',
  },
  {
    id: 'scraper_agent',
    name: 'Buyer Radar',
    task: 'Sweeping live buyer pain',
    blocks: '09',
    badgeTone: 'bg-warning-tint text-warning-text',
  },
  {
    id: 'copywriter_agent',
    name: 'Copywriter',
    task: 'Hero rewrite, posts & playbook',
    blocks: '04, 08, 11',
    badgeTone: 'bg-info-tint text-info-text',
  },
] as const;

export type AgentCardState = 'queued' | 'working' | 'done';

export interface ResolvedAgentCard extends AgentTaskMeta {
  state: AgentCardState;
  mood: PipMood;
  detail: string;
}

export function resolveAgentSquadStates(params: {
  status: string;
  isPendingQueue: boolean;
  phaseCode?: string | null;
  agentName?: AgentName | null;
  toolName?: string | null;
  activeArtifact?: string | null;
  mappedIndex: number;
}): ResolvedAgentCard[] {
  const { status, isPendingQueue, phaseCode, agentName, toolName, activeArtifact, mappedIndex } = params;
  const allDone = status === 'ready' || phaseCode === 'completed' || phaseCode === 'finish';

  let activeIdx = -1;
  let completedThroughIdx = -1;

  if (allDone) {
    completedThroughIdx = AGENT_SQUAD.length - 1;
  } else if (agentName) {
    const idx = AGENT_SQUAD.findIndex((a) => a.id === agentName);
    if (idx !== -1) {
      if (phaseCode?.endsWith('.ended')) {
        completedThroughIdx = idx;
      } else {
        activeIdx = idx;
        completedThroughIdx = idx - 1;
      }
    }
  } else if (!isPendingQueue) {
    if (phaseCode?.startsWith('source.') || mappedIndex === 1 || mappedIndex === 2) {
      activeIdx = 0;
    } else if (mappedIndex === 3) {
      completedThroughIdx = 0;
      activeIdx = 1;
    } else if (mappedIndex === 4) {
      completedThroughIdx = 2;
      activeIdx = 3;
    } else if (mappedIndex === 5) {
      completedThroughIdx = 3;
      activeIdx = 4;
    } else if (mappedIndex >= 6) {
      completedThroughIdx = 4;
      activeIdx = 5;
    }
  }

  return AGENT_SQUAD.map((agent, idx) => {
    const state: AgentCardState =
      idx <= completedThroughIdx ? 'done' : idx === activeIdx ? 'working' : 'queued';
    const mood: PipMood = state === 'done' ? 'success' : state === 'working' ? 'working' : 'idle';
    let detail = agent.task;
    if (state === 'working') {
      if (toolName) {
        const toolLabel = TOOL_LABELS[toolName] ?? toolName.replaceAll('_', ' ');
        detail = activeArtifact ? `${toolLabel}: ${activeArtifact}` : toolLabel;
      } else if (phaseCode?.startsWith('source.') && activeArtifact) {
        detail = `Reading ${activeArtifact}`;
      }
    } else if (state === 'done') {
      detail = `Ready · Blocks ${agent.blocks}`;
    }

    return { ...agent, state, mood, detail };
  });
}

function AgentSquadStage({
  cards,
  isPendingQueue,
}: {
  cards: ResolvedAgentCard[];
  isPendingQueue: boolean;
}) {
  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="type-caption font-semibold text-foreground">
          {isPendingQueue ? '6 AI Agents Queued' : '6 AI Agents Working'}
        </span>
        <span className="type-caption text-muted-foreground">
          {cards.filter((c) => c.state === 'done').length} / {cards.length} complete
        </span>
      </div>

      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((agent) => {
          const isWorking = agent.state === 'working';
          const isDone = agent.state === 'done';
          return (
            <div
              key={agent.id}
              className={cn(
                'flex items-center gap-3 rounded-[18px] p-3 transition duration-200',
                isWorking
                  ? 'bg-card shadow-[inset_0_0_0_1.5px_var(--foreground)]'
                  : isDone
                    ? 'bg-card shadow-[inset_0_0_0_1px_var(--border)]'
                    : 'bg-muted/55 shadow-[inset_0_0_0_1px_var(--border)] opacity-80',
              )}
            >
              <PipAgentFace
                mood={agent.mood}
                color={AGENT_PIP_COLOR[agent.id]}
                size={52}
                interactive
                className="shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <p className="truncate text-xs font-semibold text-foreground">{agent.name}</p>
                  {isWorking ? (
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                        agent.badgeTone,
                      )}
                    >
                      <span className="agent-status-dot size-1.5 rounded-full bg-current" aria-hidden="true" />
                      Working
                    </span>
                  ) : isDone ? (
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-success-tint px-2 py-0.5 text-[10px] font-semibold text-success-text">
                      <Check className="size-2.5" aria-hidden="true" />
                      Done
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                      {agent.blocks}
                    </span>
                  )}
                </div>
                <p className="truncate type-caption text-muted-foreground" title={agent.detail}>
                  {agent.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface LiveHudTelemetry {
  phaseCode?: string;
  message?: string;
  progressPct?: number;
  animationType?: string | null;
  activeArtifact?: string | null;
  agentName?: AgentName | null;
  toolName?: string | null;
}

export function MobbinScanTelemetryHud({
  project,
  onEnterWorkspaceLive,
  useStream = false,
  externalTelemetry = null,
  externalProgress = null,
  externalBlocksUnlocked = 0,
  streamManaged = false,
}: {
  project: ScanProjectInfo;
  onEnterWorkspaceLive?: () => void;
  useStream?: boolean;
  externalTelemetry?: LiveHudTelemetry | null;
  externalProgress?: number | null;
  externalBlocksUnlocked?: number;
  streamManaged?: boolean;
}) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [polledStatus, setPolledStatus] = useState<string | null>(null);
  const [polledStep, setPolledStep] = useState<string | null>(null);
  const [polledError, setPolledError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [streamMessage, setStreamMessage] = useState<string | null>(null);
  const [streamProgress, setStreamProgress] = useState<number | null>(null);
  const [streamPhaseCode, setStreamPhaseCode] = useState<string | null>(null);
  const [streamArtifact, setStreamArtifact] = useState<string | null>(null);
  const [streamAgentName, setStreamAgentName] = useState<AgentName | null>(null);
  const [streamToolName, setStreamToolName] = useState<string | null>(null);
  const [streamBlocksUnlocked, setStreamBlocksUnlocked] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const readyTracked = useRef(false);

  const status = polledStatus ?? project.scanStatus;
  const step = polledStep ?? project.scanStep;
  const error = polledError ?? project.scanError;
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
    if (done || !useStream || streamManaged) return;
    const stream = new EventSource(`/api/scans/${project.id}/stream`);
    const onTelemetry = (event: MessageEvent<string>) => {
      try {
        const data = JSON.parse(event.data) as {
          phase_code?: string;
          message?: string;
          progress_pct?: number;
          active_artifact?: string | null;
          unlocked_block_key?: string | null;
          agent_name?: AgentName | null;
          tool_name?: string | null;
        };
        if (typeof data.phase_code === 'string') setStreamPhaseCode(data.phase_code);
        if (typeof data.message === 'string') setStreamMessage(data.message);
        setStreamAgentName(typeof data.agent_name === 'string' ? data.agent_name : null);
        setStreamToolName(typeof data.tool_name === 'string' ? data.tool_name : null);
        if (typeof data.active_artifact === 'string' && data.active_artifact.trim()) {
          setStreamArtifact(data.active_artifact.trim());
        }
        if (typeof data.progress_pct === 'number') {
          setStreamProgress((prev) => Math.max(prev ?? 0, data.progress_pct ?? 0));
        }
        if (data.unlocked_block_key) {
          setStreamBlocksUnlocked((prev) => Math.max(prev, data.unlocked_block_key === 'block_02_audit_100' ? 2 : 1));
        }
        if (data.phase_code === 'completed') {
          setPolledStatus('ready');
          if (!readyTracked.current) {
            readyTracked.current = true;
            track('scan_ready', { projectId: project.id });
          }
          onEnterWorkspaceLive?.();
          router.refresh();
        }
      } catch {
        // Ignore malformed telemetry frame.
      }
    };
    const onTerminal = () => {
      stream.close();
      setPolledStatus('ready');
      onEnterWorkspaceLive?.();
      router.refresh();
    };
    stream.addEventListener('telemetry', onTelemetry);
    stream.addEventListener('terminal', onTerminal);
    return () => stream.close();
  }, [done, onEnterWorkspaceLive, project.id, router, streamManaged, useStream]);

  useEffect(() => {
    if (done || useStream || streamManaged) return;

    const poll = async () => {
      try {
        const res = await fetch(`/api/scan/status?projectId=${project.id}`, { cache: 'no-store' });
        if (!res.ok) {
          if (res.status === 401 || res.status === 404) {
            setPolledStatus('failed');
            setPolledError('Scan not found or your session expired. Sign in again.');
          }
          return;
        }
        const data = (await res.json()) as StatusResponse;
        setPolledStatus(data.status);
        setPolledStep(data.step);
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
        if (data.status === 'failed') {
          setPolledError(data.error ?? 'The scan failed. You were not charged.');
        }
      } catch {
        // Keep polling on transient network drops.
      }
    };

    void poll();
    const timer = setInterval(poll, 2000);
    return () => clearInterval(timer);
  }, [done, project.id, router, streamManaged, useStream]);

  const effectivePhase = externalTelemetry?.phaseCode ?? streamPhaseCode;
  const effectiveMessage = externalTelemetry?.message ?? streamMessage;
  const effectiveProgress = externalProgress && externalProgress > 0 ? externalProgress : streamProgress;
  const effectiveArtifact = externalTelemetry?.activeArtifact ?? streamArtifact;
  const effectiveAgentName = externalTelemetry?.agentName ?? streamAgentName;
  const effectiveToolName = externalTelemetry?.toolName ?? streamToolName;

  const isPendingQueue = status === 'pending' && !effectiveMessage && !step;
  const phaseStage = phaseToStageIndex(effectivePhase);
  const mappedIndex =
    status === 'ready'
      ? 6
      : phaseStage !== null
        ? phaseStage
        : step && step in V01_STAGE_INDEX
          ? V01_STAGE_INDEX[step]
          : 0;
  const activeTelemetry = TELEMETRY_SCRIPT[mappedIndex] ?? TELEMETRY_SCRIPT[0];
  const agentCards = resolveAgentSquadStates({
    status,
    isPendingQueue,
    phaseCode: effectivePhase,
    agentName: effectiveAgentName,
    toolName: effectiveToolName,
    activeArtifact: effectiveArtifact,
    mappedIndex,
  });
  const displayMessage =
    effectiveMessage ??
    (isPendingQueue
      ? elapsed >= 25
        ? 'Still queued — waiting for background scan worker (/api/inngest).'
        : 'Queued — connecting to background scan worker...'
      : activeTelemetry.message);
  const unlockedThreshold = Math.max(
    externalBlocksUnlocked,
    streamBlocksUnlocked,
    mappedIndex >= 3 ? 6 : mappedIndex >= 2 ? 2 : 0,
  );
  const progressDisplay =
    effectiveProgress ?? (isPendingQueue ? 5 : activeTelemetry.progressPct);
  const elapsedFormatted = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}s`;

  return (
    <div className="min-h-screen bg-background px-5 py-12">
      <div className="mx-auto max-w-[920px]">
        {/* Top Status Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 max-w-full items-center gap-3.5">
            <PipAgentFace
              mood={status === 'ready' ? 'success' : status === 'failed' ? 'idle' : 'working'}
              color={status === 'ready' ? 'emerald' : status === 'failed' ? 'coral' : 'cobalt'}
              size={68}
              interactive
            />
            <div className="min-w-0 space-y-2">
              <h1 className="type-h3 text-foreground">
                {status === 'failed' ? 'Scan interrupted' : project.name}
              </h1>
              <div className="flex flex-wrap gap-2">
                {project.githubRepo ? (
                  <span className="max-w-full truncate rounded-full bg-muted px-3 py-1 font-mono type-caption text-muted-foreground">
                    github.com/{project.githubRepo}
                  </span>
                ) : null}
                {project.liveUrl ? (
                  <span className="max-w-full truncate rounded-full bg-muted px-3 py-1 font-mono type-caption text-muted-foreground">
                    {project.liveUrl}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-muted px-3.5 py-1.5 font-mono type-label-sm tabular-nums text-foreground">
              {elapsedFormatted}
            </span>
            <span className="rounded-full bg-foreground px-3.5 py-1.5 type-label-sm tabular-nums text-card">
              {status === 'failed' ? 'Stopped' : `${progressDisplay}%`}
            </span>
          </div>
        </div>

        {/* Hero Animation Stage */}
        <div className="mb-6 rounded-[28px] bg-muted p-4">
          <div className="relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-[24px] bg-card p-6 pb-12 shadow-[inset_0_0_0_1px_var(--border)]">
            {status === 'failed' ? (
              <div className="max-w-md text-center space-y-3">
                <p role="alert" className="type-body-sm font-semibold text-foreground">
                  {error ?? 'The scan could not finish. Review your sources and try again.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Link href={`/app/new?projectId=${project.id}`} className="button-primary">
                    Retry Scan →
                  </Link>
                  <Link href="/app" className="button-ghost px-4">
                    Back to Dashboard
                  </Link>
                </div>
              </div>
            ) : (
              <AgentSquadStage cards={agentCards} isPendingQueue={isPendingQueue} />
            )}

            <p className="type-caption absolute bottom-4 left-5 right-5 truncate text-muted-foreground">
              {displayMessage}
            </p>
          </div>
        </div>

        {isPendingQueue && elapsed >= 25 ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[#F3DFAF] bg-warning-tint px-5 py-3.5">
            <p className="type-caption flex items-center gap-2 text-warning-text">
              <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
              <span>
                Background worker has not picked up this job yet. Ensure{' '}
                <code className="font-mono">/api/inngest</code> is synced in Inngest Cloud or retry.
              </span>
            </p>
            <Link href={`/app/new?projectId=${project.id}`} className="button-secondary h-8 px-3 text-xs">
              Retry Scan →
            </Link>
          </div>
        ) : null}

        {warnings.length > 0 ? (
          <div className="mb-6 rounded-[24px] bg-muted p-4 space-y-1.5">
            {warnings.map((w) => (
              <p key={w} className="type-caption flex items-center gap-2 text-foreground">
                <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{w}</span>
              </p>
            ))}
          </div>
        ) : null}

        {/* Two-Column Pipeline + Live Unlocking Block Chips */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* Left 5 Cols — 7-Stage Pipeline Branched Tree */}
          <div className="rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)] md:col-span-5">
            <h2 className="type-label-sm mb-4 text-foreground">7-Stage Pipeline</h2>
            <div aria-live="polite">
              <ScanPipelineTree
                stages={TELEMETRY_SCRIPT.map((item) => ({
                  value: `stage-${item.stageIndex}`,
                  label: item.stageLabel,
                }))}
                activeValue={`stage-${mappedIndex}`}
                width={380}
                className="w-full"
              />
            </div>
          </div>

          {/* Right 7 Cols — Live Unlocking Block Chips */}
          <div className="rounded-[24px] bg-muted p-6 md:col-span-7 flex flex-col justify-between gap-5">
            <div>
              <h2 className="type-label-sm mb-4 text-foreground">
                Progressive 12-Block Report
              </h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {WORKSPACE_BLOCK_METAS.map((meta, idx) => {
                  const unlocked = status === 'ready' || idx < unlockedThreshold;
                  return (
                    <motion.div
                      key={meta.key}
                      animate={unlocked ? { scale: 1, opacity: 1 } : { scale: 0.99, opacity: 0.7 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.01 }
                          : { duration: 0.25, ease: MOBBIN_EASE }
                      }
                      className={cn(
                        'flex items-center justify-between rounded-[16px] px-3.5 py-2.5',
                        unlocked
                          ? 'bg-card shadow-[inset_0_0_0_1px_var(--border)]'
                          : 'bg-card/50',
                      )}
                    >
                      <span className="truncate type-caption font-semibold text-foreground">
                        <span className="mr-1.5 font-mono text-ink-muted">{meta.key}</span>
                        {meta.shortTitle}
                      </span>
                      <span
                        className={cn(
                          'shrink-0 type-caption font-semibold',
                          unlocked ? 'text-success-text' : 'text-ink-muted',
                        )}
                      >
                        {unlocked ? 'Ready →' : 'Queued'}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 border-t border-foreground/[0.06] pt-4">
              {unlockedThreshold >= 2 && onEnterWorkspaceLive ? (
                <button
                  type="button"
                  onClick={onEnterWorkspaceLive}
                  className="button-primary w-full"
                >
                  Enter Workspace Live (Blocks 01–02 Ready) →
                </button>
              ) : null}
              <p className="type-caption text-center text-muted-foreground">
                You can close this tab—we will email your finished 12-block report.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
