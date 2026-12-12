'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Lock, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '@/components/shared/logo';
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
    <div className="min-h-screen bg-[#FFFFFF]">
      {/* Sticky Workspace Bar */}
      <header className="sticky top-0 z-40 h-[64px] bg-[#FFFFFFE6] backdrop-blur-md shadow-[inset_0_-1px_0_0_rgba(20,20,20,0.08)] px-5">
        <div className="mx-auto flex h-full max-w-[1728px] items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/app" aria-label="Back to audits">
              <Logo showText={false} />
            </Link>
            <h1 className="type-h4 truncate text-[#141414]">{report.projectName}</h1>
            <span className="hidden sm:inline-flex rounded-full bg-[#4040400F] px-3 py-1 type-caption tabular-nums text-[#141414]">
              {report.blocksReadyCount}/12 Ready
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <span className="max-w-[320px] truncate rounded-full bg-[#4040400F] px-3.5 py-1.5 type-caption text-[#707070]">
              {report.sourceLabel}
            </span>
            <Link href="/app/new" className="button-ghost h-8 px-3 type-caption">
              Edit Answers
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-full bg-[#4040400F] px-3.5 py-1.5 type-label-sm tabular-nums text-[#141414]">
              {report.overallScore} / 100
            </span>
            {!report.paid ? (
              <a
                href={report.checkoutUrl ?? '/pricing'}
                onClick={() => track('checkout_started', { projectId: report.projectId })}
                className="button-primary h-9 px-4 type-caption font-semibold"
              >
                Unlock All 12 Blocks — $29
              </a>
            ) : null}
          </div>
        </div>
      </header>

      {/* Mobile horizontal scrollable block rail */}
      <nav
        aria-label="Report blocks"
        className="lg:hidden sticky top-[64px] z-30 flex gap-2 overflow-x-auto bg-[#FFFFFFF5] backdrop-blur-md px-5 py-3 shadow-[inset_0_-1px_0_0_rgba(20,20,20,0.06)]"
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
                  ? 'bg-[#141414] text-[#FFFFFF]'
                  : 'bg-[#4040400F] text-[#141414]',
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
                    ? 'bg-[#141414] text-[#FFFFFF] font-semibold'
                    : locked
                      ? 'text-[#707070] hover:bg-[#4040400F]'
                      : 'text-[#141414] hover:bg-[#4040400F]',
                )}
              >
                <span className="truncate">
                  <span className={cn('mr-2 tabular-nums', active ? 'text-[#ADADAD]' : 'text-[#ADADAD]')}>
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
                className="scroll-mt-[88px] rounded-[32px] bg-[#FFFFFF] p-6 sm:p-10 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]"
              >
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-[#4040400F] px-3 py-1 font-mono type-caption font-semibold tabular-nums text-[#141414]">
                      {meta.key}
                    </span>
                    <h2 className="type-h3 text-[#141414]">{meta.title}</h2>
                    <span className="rounded-full bg-[#4040400F] px-2.5 py-0.5 type-caption font-semibold text-[#707070]">
                      {meta.freeTier ? 'FREE' : locked ? 'LOCKED' : 'UNLOCKED'}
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
