'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, Lock, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { ReportExportMenu } from '@/components/workspace/ReportExportMenu';
import { WORKSPACE_BLOCK_METAS } from '@/lib/design/sample-v2';
import type { BlockKey, TwelveBlockReport } from '@/lib/design/v2-types';
import { track } from '@/lib/analytics/client';
import { cn } from '@/lib/utils';
import { MobbinRedactedGate } from './MobbinRedactedGate';
import { Block01XRay } from './blocks/Block01XRay';
import { Block02Audit } from './blocks/Block02Audit';
import { Block03RequiredWaste } from './blocks/Block03RequiredWaste';
import { Block04CopyDiff } from './blocks/Block04CopyDiff';
import { Block05Strategy } from './blocks/Block05Strategy';
import { Block06GrowthRetention } from './blocks/Block06GrowthRetention';
import { Block07AdsColdDms } from './blocks/Block07AdsColdDms';
import { Block08SamplePosts } from './blocks/Block08SamplePosts';
import { Block09LivePainRadar } from './blocks/Block09LivePainRadar';
import { Block10ToolsStack } from './blocks/Block10ToolsStack';
import { Block11AiPlaybook } from './blocks/Block11AiPlaybook';
import { Block12Competitors } from './blocks/Block12Competitors';

export function TwelveBlockWorkspace({
  report,
  onSignalStatusUpdate,
}: {
  report: TwelveBlockReport;
  onSignalStatusUpdate?: (signalId: string, status: 'copied' | 'replied' | 'dismissed') => void;
}) {
  const [activeBlock, setActiveBlock] = useState<BlockKey>('01');
  const [regenCount, setRegenCount] = useState<number>(0);

  useEffect(() => {
    if (!report.paid) {
      track('paywall_viewed', { projectId: report.projectId });
    }
  }, [report.paid, report.projectId]);

  const scrollToBlock = (key: BlockKey) => {
    setActiveBlock(key);
    const el = document.getElementById(`block-${key}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRegenerate = (title: string) => {
    if (regenCount >= 3) {
      toast.error('Daily regeneration limit reached (3/day).');
      return;
    }
    setRegenCount((c) => c + 1);
    toast.success(`Queued refresh for ${title} (${3 - regenCount - 1} left today).`);
  };

  const isLocked = (key: BlockKey, freeTier: boolean): boolean => {
    if (report.paid || freeTier) return false;
    return report.blocks[key] === null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Workspace Header Bar (sits cleanly below app/app/layout navbar without collision) */}
      <header className="border-b border-border bg-background/90 px-5 py-3">
        <div className="mx-auto flex max-w-[1728px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/app" className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              All Audits
            </Link>
            <h1 className="type-h4 truncate text-foreground">{report.projectName}</h1>
            <span className="hidden sm:inline-flex rounded-full bg-success-tint px-3 py-1 type-caption tabular-nums text-success-text">
              {report.blocksReadyCount}/12 Ready
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <span className="max-w-[320px] truncate rounded-full bg-muted px-3.5 py-1.5 type-caption text-muted-foreground">
              {report.sourceLabel}
            </span>
            <Link href={`/app/new?projectId=${report.projectId}`} className="button-ghost h-8 px-3 type-caption">
              Edit Intake Answers
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ReportExportMenu projectId={report.projectId} paid={report.paid} compact />
            <span className="rounded-full bg-muted px-3.5 py-1.5 type-label-sm tabular-nums text-foreground">
              {report.overallScore} / 100
            </span>
            {!report.paid ? (
              <a
                href={report.checkoutUrl ?? '/pricing'}
                onClick={() => track('checkout_started', { projectId: report.projectId })}
                className="inline-flex min-h-9 max-w-[180px] items-center justify-center rounded-full bg-primary px-3 py-2 text-center text-[11px] leading-tight text-primary-foreground sm:max-w-none"
              >
                Get All 12 Blocks — $29
              </a>
            ) : null}
          </div>
        </div>
      </header>

      {/* Mobile horizontal scrollable block rail */}
      <nav
        aria-label="Report blocks"
        className="lg:hidden sticky top-[64px] z-30 flex gap-2 overflow-x-auto bg-background/95 backdrop-blur-md px-5 py-3 shadow-[inset_0_-1px_0_0_rgba(20,20,20,0.06)]"
      >
        {WORKSPACE_BLOCK_METAS.map((meta) => {
          const locked = isLocked(meta.key, meta.freeTier);
          return (
            <button
              key={meta.key}
              type="button"
              onClick={() => scrollToBlock(meta.key)}
              className={cn(
                'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 type-caption font-semibold transition duration-150 cursor-pointer',
                activeBlock === meta.key
                  ? 'bg-foreground text-card'
                  : 'bg-muted text-foreground',
              )}
            >
              <span className="tabular-nums">{meta.key}</span>
              <span>{meta.shortTitle}</span>
              {locked ? <Lock className="size-3" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </nav>

      {/* Two-Column Layout */}
      <div className="mx-auto grid max-w-[1728px] grid-cols-1 gap-10 px-5 py-10 lg:grid-cols-[260px_1fr]">
        {/* Left Sticky Block Rail */}
        <aside className="hidden lg:block sticky top-[88px] self-start space-y-1">
          {WORKSPACE_BLOCK_METAS.map((meta) => {
            const locked = isLocked(meta.key, meta.freeTier);
            const active = activeBlock === meta.key;
            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => scrollToBlock(meta.key)}
                className={cn(
                  'flex h-10 w-full items-center justify-between rounded-full px-3.5 type-body-sm transition duration-150 cursor-pointer text-left',
                  active
                    ? 'bg-muted text-foreground font-semibold'
                    : locked
                      ? 'text-muted-foreground hover:bg-muted'
                      : 'text-foreground hover:bg-muted',
                )}
              >
                <span className="truncate">
                  <span className={cn('mr-2 tabular-nums', active ? 'text-ink-muted' : 'text-ink-muted')}>
                    {meta.key}
                  </span>
                  {meta.shortTitle}
                </span>
                {locked ? <Lock className="size-3.5 shrink-0" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </aside>

        {/* Main 12 Modular Block Cards */}
        <main id="main-content" className="min-w-0 space-y-8">
          {WORKSPACE_BLOCK_METAS.map((meta) => {
            const locked = isLocked(meta.key, meta.freeTier);
            return (
              <section
                key={meta.key}
                id={`block-${meta.key}`}
                className="scroll-mt-[88px] rounded-[24px] bg-card p-6 sm:p-10 shadow-[inset_0_0_0_1px_var(--border)]"
              >
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-muted px-3 py-1 font-mono type-caption font-semibold tabular-nums text-foreground">
                      {meta.key}
                    </span>
                    <h2 className="type-h3 text-foreground">{meta.title}</h2>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 type-caption font-semibold text-muted-foreground">
                      {meta.freeTier ? 'FREE' : locked ? 'LOCKED' : 'AVAILABLE'}
                    </span>
                  </div>

                  {!meta.freeTier && !locked ? (
                    <button
                      type="button"
                      onClick={() => handleRegenerate(meta.shortTitle)}
                      className="button-ghost h-8 px-3 type-caption"
                    >
                      <RefreshCw className="size-3" aria-hidden="true" />
                      Regenerate
                    </button>
                  ) : null}
                </div>

                {locked ? (
                  <MobbinRedactedGate
                    blockTitle={meta.title}
                    deliverables={meta.deliverables}
                    checkoutUrl={report.checkoutUrl}
                    projectId={report.projectId}
                  />
                ) : meta.key === '01' ? (
                  <Block01XRay data={report.blocks['01']} />
                ) : meta.key === '02' ? (
                  <Block02Audit data={report.blocks['02']} />
                ) : meta.key === '03' && report.blocks['03'] ? (
                  <Block03RequiredWaste data={report.blocks['03']} />
                ) : meta.key === '04' && report.blocks['04'] ? (
                  <Block04CopyDiff data={report.blocks['04']} />
                ) : meta.key === '05' && report.blocks['05'] ? (
                  <Block05Strategy data={report.blocks['05']} />
                ) : meta.key === '06' && report.blocks['06'] ? (
                  <Block06GrowthRetention data={report.blocks['06']} />
                ) : meta.key === '07' && report.blocks['07'] ? (
                  <Block07AdsColdDms data={report.blocks['07']} />
                ) : meta.key === '08' && report.blocks['08'] ? (
                  <Block08SamplePosts data={report.blocks['08']} />
                ) : meta.key === '09' ? (
                  <Block09LivePainRadar
                    data={report.blocks['09']}
                    onStatusUpdate={onSignalStatusUpdate}
                    checkoutUrl={report.checkoutUrl}
                  />
                ) : meta.key === '10' ? (
                  <Block10ToolsStack data={report.blocks['10']} />
                ) : meta.key === '11' && report.blocks['11'] ? (
                  <Block11AiPlaybook data={report.blocks['11']} />
                ) : meta.key === '12' && report.blocks['12'] ? (
                  <Block12Competitors data={report.blocks['12']} />
                ) : null}
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}
