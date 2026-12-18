'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { TriangleAlert } from 'lucide-react';
import { PipAgentFace } from '@/components/brand/pip-agent-face';
import { ScanPipelineTree } from '@/components/scan/ScanBranchedTree';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { track } from '@/lib/analytics/client';
import { TELEMETRY_SCRIPT, WORKSPACE_BLOCK_METAS } from '@/lib/design/sample-v2';
import { TOOLS_CATALOG } from '@/lib/design/tools-catalog';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import type { ScanAnimationType } from '@/lib/design/v2-types';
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
  if (phaseCode.startsWith('agent.evaluator')) return 2;
  if (phaseCode.startsWith('agent.competitor')) return 3;
  if (phaseCode.startsWith('agent.copywriter') || phaseCode.startsWith('agent.strategist')) return 4;
  if (phaseCode.startsWith('agent.scraper')) return 5;
  if (phaseCode.startsWith('agent.tools') || phaseCode === 'completed') return 6;
  return null;
}

const VALID_ANIMATIONS = new Set<ScanAnimationType>([
  'intake_sync',
  'code_beam',
  'shield_pulse',
  'competitor_diff',
  'diff_morph',
  'radar_sweep',
  'tool_orbit',
]);

function normalizeAnimation(raw: string | undefined | null): ScanAnimationType | null {
  if (!raw) return null;
  return VALID_ANIMATIONS.has(raw as ScanAnimationType) ? (raw as ScanAnimationType) : null;
}

function AnimationStage({
  type,
  activeArtifact,
  projectName,
  liveUrl,
  githubRepo,
  isPendingQueue,
}: {
  type: ScanAnimationType;
  activeArtifact: string;
  projectName: string;
  liveUrl: string | null;
  githubRepo: string | null;
  isPendingQueue: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (isPendingQueue) {
    const primarySource = liveUrl ?? (githubRepo ? `github.com/${githubRepo}` : projectName);
    return (
      <div className="flex flex-col items-center justify-center gap-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          <motion.span
            initial={shouldReduceMotion ? false : { scale: 0.96, opacity: 0.7 }}
            animate={{ scale: [0.98, 1.02, 0.98], opacity: 1 }}
            transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="max-w-[260px] truncate rounded-full bg-[var(--scan-tint)] px-3.5 py-1.5 font-mono type-caption font-semibold text-[var(--scan-accent)]"
          >
            {primarySource}
          </motion.span>
          <span className="flex size-10 items-center justify-center rounded-[12px] bg-[var(--scan-accent)] font-mono type-caption font-semibold text-card">
            Q
          </span>
          <span className="rounded-full bg-muted px-3.5 py-1.5 type-caption font-semibold text-foreground">
            6-Agent Pipeline
          </span>
        </div>
        <p className="type-caption text-muted-foreground">
          Queued for background worker — live evidence will stream as soon as scraping starts.
        </p>
      </div>
    );
  }

  if (type === 'intake_sync') {
    const leftChip = githubRepo ?? liveUrl ?? projectName;
    const rightChip = githubRepo && liveUrl ? 'repo + live url' : githubRepo ? 'github_repo' : 'live_url';
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8">
        <motion.span
          initial={shouldReduceMotion ? false : { x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: MOBBIN_EASE }}
          className="max-w-[220px] truncate rounded-full bg-[var(--scan-tint)] px-3.5 py-1.5 type-caption font-semibold text-[var(--scan-accent)]"
        >
          {leftChip}
        </motion.span>
        <div className="flex size-12 items-center justify-center rounded-[14px] bg-[var(--scan-accent)] type-label-sm text-card">
          +/-
        </div>
        <motion.span
          initial={shouldReduceMotion ? false : { x: 24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: MOBBIN_EASE }}
          className="rounded-full bg-[var(--scan-tint)] px-3.5 py-1.5 type-caption font-semibold text-[var(--scan-accent)]"
        >
          {rightChip}
        </motion.span>
      </div>
    );
  }

  if (type === 'code_beam') {
    const targets = githubRepo
      ? [
          activeArtifact || `github.com/${githubRepo}`,
          `${githubRepo} — package.json & stack`,
          `${githubRepo} — routes & app structure`,
          liveUrl ? `${liveUrl} — headers & pages` : `${githubRepo} — README & config`,
        ]
      : [
          activeArtifact || liveUrl || projectName,
          'HTTPS · HSTS · CSP security headers',
          '/pricing & value proposition',
          '/terms & /privacy legal checks',
        ];
    return (
      <div className="relative w-full max-w-[440px] rounded-[16px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)]">
        <div className="space-y-1.5 font-mono text-xs text-muted-foreground tabular-nums">
          {targets.map((target, idx) => (
            <div key={`${target}-${idx}`} className="truncate">
              {target}
            </div>
          ))}
        </div>
        {!shouldReduceMotion ? (
          <motion.div
            animate={{ y: [0, 88, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-x-3 top-3 h-[2px] bg-[var(--scan-accent)]"
          />
        ) : null}
      </div>
    );
  }

  if (type === 'shield_pulse') {
    const checks = [
      { label: 'HTTPS', ok: true },
      { label: 'HSTS', ok: false },
      { label: 'CSP', ok: false },
      { label: '/terms', ok: true },
      { label: '/privacy', ok: true },
    ];
    return (
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {checks.map((item) => (
          <span
            key={item.label}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 type-caption font-semibold',
              item.ok
                ? 'bg-[var(--scan-accent)] text-card'
                : 'bg-card text-muted-foreground shadow-[inset_0_0_0_1px_rgba(20,20,20,0.16)]',
            )}
          >
            <span>{item.ok ? '✓' : '!'}</span>
            <span>{item.label}</span>
          </span>
        ))}
      </div>
    );
  }

  if (type === 'competitor_diff') {
    return (
      <div className="grid w-full max-w-[460px] grid-cols-2 gap-3">
        <div className="rounded-[16px] bg-card p-3.5 shadow-[inset_0_0_0_1.5px_var(--foreground)] space-y-1.5">
          <p className="type-caption font-semibold text-[var(--scan-accent)]">Your SaaS</p>
          <p className="type-caption text-muted-foreground">+ 2-min setup</p>
          <p className="type-caption text-muted-foreground">+ Lost MRR trace</p>
        </div>
        <div className="rounded-[16px] bg-[var(--scan-tint)] p-3.5 space-y-1.5">
          <p className="type-caption font-semibold text-muted-foreground">Rival Domains</p>
          <p className="type-caption text-muted-foreground">- Heavy SDK config</p>
          <p className="type-caption text-muted-foreground">- $149/mo floor</p>
        </div>
      </div>
    );
  }

  if (type === 'diff_morph') {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex flex-wrap justify-center gap-2">
          {['Vague promise', 'Broad audience', 'Missing outcome'].map((word) => (
            <span
              key={word}
              className="rounded-full bg-[var(--scan-tint)] px-3 py-1 type-caption line-through text-ink-muted"
            >
              {word}
            </span>
          ))}
        </div>
        <div className="rounded-[16px] bg-card px-5 py-3 shadow-[inset_0_0_0_1.5px_var(--foreground)]">
          <p className="type-label-sm text-[var(--scan-accent)]">
            Find out why trials don’t convert before churn.
          </p>
        </div>
      </div>
    );
  }

  if (type === 'radar_sweep') {
    return (
      <div className="relative flex items-center justify-center">
        <div className="relative flex size-36 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_var(--border)]">
          <div className="size-24 rounded-full shadow-[inset_0_0_0_1px_var(--border)] flex items-center justify-center">
            <span className="size-2.5 rounded-full bg-[var(--scan-accent)]" />
          </div>
          {!shouldReduceMotion ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 flex items-start justify-center"
            >
              <span className="h-1/2 w-[1.5px] bg-[var(--scan-accent)]" />
            </motion.div>
          ) : null}
        </div>
        <div className="ml-6 flex flex-wrap gap-1.5 max-w-[200px]">
          {['Reddit', 'X', 'HN', 'Threads'].map((plat) => (
            <span
              key={plat}
              className="rounded-full bg-[var(--scan-tint)] px-2.5 py-0.5 type-caption font-semibold text-[var(--scan-accent)]"
            >
              {plat}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // tool_orbit
  const orbitTools = TOOLS_CATALOG.filter((t) =>
    [
      'sentry',
      'posthog',
      'cloudflare',
      'resend',
      'meta-ad-library',
      'ideogram',
      'screen-studio',
      'typefully',
    ].includes(t.id),
  );

  return (
    <div className="grid grid-cols-4 gap-3">
      {orbitTools.map((tool) => (
        <div
          key={tool.id}
          className="flex flex-col items-center gap-1.5 rounded-[16px] bg-[var(--scan-tint)] p-2.5"
        >
          <ToolBrandIcon
            name={tool.name}
            primarySvgUrl={tool.icon.primarySvgUrl}
            fallbackFaviconUrl={tool.icon.fallbackFaviconUrl}
            size={46}
            className="bg-card"
          />
          <span className="max-w-[72px] truncate text-[11px] font-semibold text-[var(--scan-accent)]">
            {tool.name}
          </span>
        </div>
      ))}
    </div>
  );
}

export interface LiveHudTelemetry {
  phaseCode?: string;
  message?: string;
  progressPct?: number;
  animationType?: string | null;
  activeArtifact?: string | null;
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
  const [streamAnimation, setStreamAnimation] = useState<ScanAnimationType | null>(null);
  const [streamArtifact, setStreamArtifact] = useState<string | null>(null);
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
          animation_type?: string | null;
          active_artifact?: string | null;
          unlocked_block_key?: string | null;
        };
        if (typeof data.phase_code === 'string') setStreamPhaseCode(data.phase_code);
        if (typeof data.message === 'string') setStreamMessage(data.message);
        const anim = normalizeAnimation(data.animation_type);
        if (anim) setStreamAnimation(anim);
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
  const effectiveAnim = normalizeAnimation(externalTelemetry?.animationType) ?? streamAnimation;
  const effectiveArtifact = externalTelemetry?.activeArtifact ?? streamArtifact;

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
  const displayAnim = effectiveAnim ?? (isPendingQueue ? 'intake_sync' : activeTelemetry.animationType);
  const displayArtifact =
    effectiveArtifact ?? project.liveUrl ?? project.githubRepo ?? project.name;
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
              <AnimatePresence mode="wait">
                <motion.div
                  key={isPendingQueue ? 'queued' : displayAnim}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={
                    shouldReduceMotion ? { duration: 0.01 } : { duration: 0.25, ease: MOBBIN_EASE }
                  }
                  className="flex w-full items-center justify-center"
                  style={{
                    '--scan-accent': displayAnim === 'radar_sweep' ? 'var(--warning)' : ['shield_pulse', 'competitor_diff', 'diff_morph'].includes(displayAnim) ? 'var(--danger)' : displayAnim === 'tool_orbit' ? 'var(--success)' : 'var(--info)',
                    '--scan-tint': displayAnim === 'radar_sweep' ? 'var(--warning-tint)' : ['shield_pulse', 'competitor_diff', 'diff_morph'].includes(displayAnim) ? 'var(--danger-tint)' : displayAnim === 'tool_orbit' ? 'var(--success-tint)' : 'var(--info-tint)',
                  } as import('react').CSSProperties}
                >
                  <AnimationStage
                    type={displayAnim}
                    activeArtifact={displayArtifact}
                    projectName={project.name}
                    liveUrl={project.liveUrl}
                    githubRepo={project.githubRepo}
                    isPendingQueue={isPendingQueue}
                  />
                </motion.div>
              </AnimatePresence>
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
