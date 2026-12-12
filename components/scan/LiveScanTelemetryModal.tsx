'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Circle, Lock, ShieldCheck, X } from 'lucide-react';
import { z } from 'zod';
import { MOBBIN_EASE } from '@/lib/design/tokens';

export type TelemetryAnimationType =
  | 'code_beam'
  | 'shield_pulse'
  | 'diff_morph'
  | 'radar_sweep'
  | 'tool_orbit';

const ScanTelemetryEventSchema = z.object({
  progress_pct: z.number().min(0).max(100),
  animation_type: z.enum([
    'code_beam',
    'shield_pulse',
    'diff_morph',
    'radar_sweep',
    'tool_orbit',
  ]),
  active_artifact: z.string().optional().default('src/app/page.tsx'),
  current_stage: z.number().int().min(1).max(6).optional().default(1),
  unlocked_blocks: z.array(z.string()).optional().default([]),
  status: z.enum(['running', 'ready', 'failed']).optional().default('running'),
});

export type ScanTelemetryEvent = z.infer<typeof ScanTelemetryEventSchema>;

interface LiveScanTelemetryModalProps {
  projectId: string;
  projectName: string;
  open: boolean;
  onClose?: () => void;
  onBlocksUnlocked?: (unlockedBlocks: string[]) => void;
}

const PIPELINE_STAGES = [
  'Reading repository files & live pages',
  'Running 100-point trust, security & legal checks',
  'Separating required features from waste',
  'Rewriting jargon into outcome copy diffs',
  'Sweeping Reddit, X & HN for live buyer pain',
  'Matching free & freemium growth stack',
] as const;

const ORBIT_TOOLS = ['Sentry', 'PostHog', 'Supabase', 'Resend', 'HubSpot', 'Stripe'] as const;

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}s`;
}

export function LiveScanTelemetryModal({
  projectId,
  projectName,
  open,
  onClose,
  onBlocksUnlocked,
}: LiveScanTelemetryModalProps) {
  const sessionKey = `${open ? 'open' : 'closed'}:${projectId}`;
  const [timerState, setTimerState] = useState<{ key: string; seconds: number }>({
    key: sessionKey,
    seconds: 0,
  });
  const [telemetry, setTelemetry] = useState<ScanTelemetryEvent>({
    progress_pct: 12,
    animation_type: 'code_beam',
    active_artifact: 'app/page.tsx',
    current_stage: 1,
    unlocked_blocks: [],
    status: 'running',
  });
  const [streamErrorState, setStreamErrorState] = useState<{
    key: string;
    message: string | null;
  }>({ key: sessionKey, message: null });
  const shouldReduceMotion = useReducedMotion();

  const elapsedSeconds = timerState.key === sessionKey ? timerState.seconds : 0;
  const streamError = streamErrorState.key === sessionKey ? streamErrorState.message : null;

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => {
      setTimerState((prev) => ({
        key: sessionKey,
        seconds: (prev.key === sessionKey ? prev.seconds : 0) + 1,
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, sessionKey]);

  useEffect(() => {
    if (!open || !projectId) return;

    const source = new EventSource(`/api/scans/${encodeURIComponent(projectId)}/stream`);

    source.onopen = () => {
      setStreamErrorState({ key: sessionKey, message: null });
    };

    source.onmessage = (event) => {
      try {
        const raw: unknown = JSON.parse(event.data);
        const parsed = ScanTelemetryEventSchema.safeParse(raw);
        if (!parsed.success) return;

        setStreamErrorState({ key: sessionKey, message: null });
        setTelemetry(parsed.data);
        const hasCoreBlocks =
          parsed.data.unlocked_blocks.includes('block_01_xray') &&
          parsed.data.unlocked_blocks.includes('block_02_audit_100');

        if (hasCoreBlocks && onBlocksUnlocked) {
          onBlocksUnlocked(parsed.data.unlocked_blocks);
        }
        if (parsed.data.status === 'ready' || parsed.data.status === 'failed') {
          source.close();
        }
      } catch {
        // Ignore malformed heartbeat comments/events.
      }
    };

    source.onerror = () => {
      setStreamErrorState({
        key: sessionKey,
        message: 'Waiting for live telemetry stream...',
      });
    };

    return () => {
      source.close();
    };
  }, [open, projectId, sessionKey, onBlocksUnlocked]);

  const unlockedCount = useMemo(
    () => Math.min(11, telemetry.unlocked_blocks.length),
    [telemetry.unlocked_blocks.length],
  );

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="telemetry-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: MOBBIN_EASE }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Scanning ${projectName}`}
        >
          <motion.div
            key="telemetry-card"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18, ease: MOBBIN_EASE }}
            className="max-w-[680px] w-full rounded-2xl bg-white border border-[#E4E4E7] p-6 shadow-[0_24px_48px_rgba(9,9,11,0.12)]"
          >
            {/* Top Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] font-mono uppercase tracking-[0.06em] text-[#71717A]">
                  Live Telemetry Scan
                </span>
                <h2 className="text-[18px] font-semibold text-[#09090B] truncate">
                  {projectName}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 text-[12px] font-mono text-[#52525B] tabular-nums">
                  {formatElapsed(elapsedSeconds)}
                </span>
                <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[12px] font-mono font-medium text-[#047857] tabular-nums">
                  {Math.round(telemetry.progress_pct)}%
                </span>
                {onClose ? (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Minimize scan modal"
                    className="h-8 w-8 rounded-full border border-[#E4E4E7] flex items-center justify-center text-[#52525B] hover:text-[#09090B] hover:bg-[#F4F4F5] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Dynamic Animation Stage */}
            <div className="h-44 rounded-xl bg-[#FAFAFA] border border-[#E4E4E7] my-5 relative overflow-hidden flex items-center justify-center px-6">
              <AnimatePresence mode="wait">
                {telemetry.animation_type === 'code_beam' ? (
                  <motion.div
                    key="code_beam"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-full max-w-md space-y-2 relative font-mono text-[12px]"
                  >
                    {!shouldReduceMotion ? (
                      <motion.div
                        aria-hidden="true"
                        animate={{ transform: ['translateY(0px)', 'translateY(112px)', 'translateY(0px)'] }}
                        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute inset-x-0 top-0 h-[2px] bg-[#059669] shadow-[0_0_8px_rgba(5,150,105,0.45)] z-10"
                      />
                    ) : null}
                    <div className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#71717A] truncate">
                      package.json · dependencies & scripts
                    </div>
                    <div className="rounded-lg border border-[#09090B] bg-white px-3 py-2 text-[#09090B] font-medium truncate">
                      {telemetry.active_artifact}
                    </div>
                    <div className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[#71717A] truncate">
                      app/pricing/page.tsx · tier evidence
                    </div>
                  </motion.div>
                ) : null}

                {telemetry.animation_type === 'shield_pulse' ? (
                  <motion.div
                    key="shield_pulse"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="relative flex flex-col items-center justify-center gap-3"
                  >
                    {!shouldReduceMotion ? (
                      <>
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                          className="absolute h-24 w-24 rounded-full border border-[#059669]"
                        />
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [1, 1.6], opacity: [0.35, 0] }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
                          className="absolute h-24 w-24 rounded-full border border-[#B45309]"
                        />
                      </>
                    ) : null}
                    <div className="h-10 w-10 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center relative z-10">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-1.5 relative z-10">
                      {['HTTPS', 'HSTS', 'CSP', '/terms', '/privacy'].map((check) => (
                        <span
                          key={check}
                          className="rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 text-[11px] font-mono text-[#09090B]"
                        >
                          {check}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ) : null}

                {telemetry.animation_type === 'diff_morph' ? (
                  <motion.div
                    key="diff_morph"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-full max-w-md grid grid-cols-2 gap-3"
                  >
                    <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3">
                      <span className="text-[10px] font-mono font-semibold text-[#B91C1C]">
                        - JARGON
                      </span>
                      <p className="mt-1 text-[11.5px] text-[#7F1D1D] line-through">
                        Autonomous orchestration workflow engine
                      </p>
                    </div>
                    <motion.div
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, ease: MOBBIN_EASE }}
                      className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3"
                    >
                      <span className="text-[10px] font-mono font-semibold text-[#047857]">
                        + OUTCOME
                      </span>
                      <p className="mt-1 text-[11.5px] font-medium text-[#064E3B]">
                        Catch slow Postgres queries before prod outage
                      </p>
                    </motion.div>
                  </motion.div>
                ) : null}

                {telemetry.animation_type === 'radar_sweep' ? (
                  <motion.div
                    key="radar_sweep"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="relative flex items-center justify-center gap-6"
                  >
                    <div className="relative h-28 w-28 rounded-full border border-[#E4E4E7] bg-white flex items-center justify-center overflow-hidden">
                      <span className="absolute h-18 w-18 rounded-full border border-[#F4F4F5]" />
                      <span className="absolute h-9 w-9 rounded-full border border-[#F4F4F5]" />
                      {!shouldReduceMotion ? (
                        <motion.div
                          aria-hidden="true"
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, ease: 'linear', duration: 3 }}
                          style={{
                            background:
                              'conic-gradient(from 0deg, rgba(5,150,105,0.28) 0deg, transparent 70deg, transparent 360deg)',
                          }}
                          className="absolute inset-0 rounded-full"
                        />
                      ) : null}
                      <span className="h-2 w-2 rounded-full bg-[#059669] relative z-10" />
                    </div>
                    <div className="space-y-1.5 text-[11.5px] font-mono">
                      <span className="block rounded-full bg-white border border-[#E4E4E7] px-2.5 py-0.5 text-[#09090B]">
                        r/SaaS · 94 intent
                      </span>
                      <span className="block rounded-full bg-white border border-[#E4E4E7] px-2.5 py-0.5 text-[#52525B]">
                        Show HN · 86 intent
                      </span>
                      <span className="block rounded-full bg-white border border-[#E4E4E7] px-2.5 py-0.5 text-[#52525B]">
                        X · 82 intent
                      </span>
                    </div>
                  </motion.div>
                ) : null}

                {telemetry.animation_type === 'tool_orbit' ? (
                  <motion.div
                    key="tool_orbit"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-3 gap-2.5 w-full max-w-sm"
                  >
                    {ORBIT_TOOLS.map((tool, index) => (
                      <motion.div
                        key={tool}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 420, damping: 32, delay: index * 0.05 }
                        }
                        className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-center text-[12px] font-medium text-[#09090B]"
                      >
                        {tool}
                      </motion.div>
                    ))}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* 6-Stage Vertical Checklist */}
            <ol className="space-y-2.5" aria-live="polite">
              {PIPELINE_STAGES.map((label, idx) => {
                const stageNumber = idx + 1;
                const isDone =
                  telemetry.status === 'ready' || telemetry.current_stage > stageNumber;
                const isCurrent =
                  telemetry.status === 'running' && telemetry.current_stage === stageNumber;
                return (
                  <li key={label} className="flex items-center gap-3 text-[13px]">
                    {isDone ? (
                      <span className="h-5 w-5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center shrink-0">
                        <Check className="h-3 w-3" />
                      </span>
                    ) : isCurrent ? (
                      <span className="h-5 w-5 rounded-full bg-[#09090B] text-white flex items-center justify-center shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                      </span>
                    ) : (
                      <span className="h-5 w-5 rounded-full border border-[#E4E4E7] text-[#A1A1AA] flex items-center justify-center shrink-0">
                        <Circle className="h-2.5 w-2.5" />
                      </span>
                    )}
                    <span
                      className={
                        isDone
                          ? 'text-[#71717A]'
                          : isCurrent
                            ? 'font-medium text-[#09090B]'
                            : 'text-[#A1A1AA]'
                      }
                    >
                      {label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {/* Footer Status Pill */}
            <div className="mt-5 pt-4 border-t border-[#E4E4E7] flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1 text-[12px] font-mono text-[#09090B] tabular-nums">
                <Lock className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
                {unlockedCount} of 11 blocks ready — viewing workspace...
              </span>
              {streamError ? (
                <span className="text-[11.5px] font-mono text-[#71717A]">{streamError}</span>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
