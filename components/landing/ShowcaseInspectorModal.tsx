'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Layers, X } from 'lucide-react';
import { Block01XRay } from '@/components/workspace/blocks/Block01XRay';
import { Block02Audit } from '@/components/workspace/blocks/Block02Audit';
import { Block03RequiredWaste } from '@/components/workspace/blocks/Block03RequiredWaste';
import { Block04CopyDiff } from '@/components/workspace/blocks/Block04CopyDiff';
import { Block05Strategy } from '@/components/workspace/blocks/Block05Strategy';
import { Block06GrowthRetention } from '@/components/workspace/blocks/Block06GrowthRetention';
import { Block07AdsColdDms } from '@/components/workspace/blocks/Block07AdsColdDms';
import { Block08SamplePosts } from '@/components/workspace/blocks/Block08SamplePosts';
import { Block09LivePainRadar } from '@/components/workspace/blocks/Block09LivePainRadar';
import { Block10ToolsStack } from '@/components/workspace/blocks/Block10ToolsStack';
import { Block11AiPlaybook } from '@/components/workspace/blocks/Block11AiPlaybook';
import { Block12Competitors } from '@/components/workspace/blocks/Block12Competitors';
import { WORKSPACE_BLOCK_METAS } from '@/lib/design/sample-v2';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import type { BlockKey, ShowcaseSampleCard } from '@/lib/design/v2-types';
import { cn } from '@/lib/utils';

export function ShowcaseInspectorModal({
  card,
  activeBlock,
  onSelectBlock,
  onClose,
  onPrevCard,
  onNextCard,
}: {
  card: ShowcaseSampleCard;
  activeBlock: BlockKey;
  onSelectBlock: (key: BlockKey) => void;
  onClose: () => void;
  onPrevCard: () => void;
  onNextCard: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onPrevCard();
      if (event.key === 'ArrowRight') onNextCard();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onPrevCard, onNextCard]);

  const { report } = card;
  const activeMeta =
    WORKSPACE_BLOCK_METAS.find((m) => m.key === activeBlock) ?? WORKSPACE_BLOCK_METAS[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${card.blockTitle} sample audit inspector`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/35 backdrop-blur-xs p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
        transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 0.2, ease: MOBBIN_EASE }}
        className="flex h-[86vh] w-[94vw] max-w-[1200px] flex-col overflow-hidden rounded-[32px] bg-card shadow-[inset_0_0_0_1px_var(--border)]"
      >
        <div className="border-b border-border px-5 py-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-foreground text-card">
                <Layers className="size-4" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-muted px-2.5 py-0.5 type-caption font-semibold text-muted-foreground">
                Sample
              </span>
              <h3 className="type-h4 truncate text-foreground">{card.blockTitle}</h3>
              <span className="hidden sm:inline type-caption text-muted-foreground">
                {card.category} · {card.score}/100
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onPrevCard}
                aria-label="Previous sample audit"
                className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground hover:bg-foreground/10 cursor-pointer"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onNextCard}
                aria-label="Next sample audit"
                className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground hover:bg-foreground/10 cursor-pointer"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspector"
                className="flex size-9 items-center justify-center rounded-full bg-foreground text-card hover:opacity-90 cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {WORKSPACE_BLOCK_METAS.map((meta) => (
              <button
                key={meta.key}
                type="button"
                onClick={() => onSelectBlock(meta.key)}
                className={cn(
                  'h-8 shrink-0 rounded-full px-3 type-caption font-semibold transition duration-150 cursor-pointer',
                  activeBlock === meta.key
                    ? 'bg-foreground text-card'
                    : 'bg-muted text-muted-foreground hover:text-foreground',
                )}
              >
                {meta.key} · {meta.shortTitle}
              </button>
            ))}
          </div>
        </div>

        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12">
          <div className="overflow-y-auto p-6 lg:col-span-8">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono type-caption font-semibold text-foreground">
                  {activeMeta.key}
                </span>
                <h4 className="type-h4 text-foreground">{activeMeta.title}</h4>
              </div>
            </div>

            {activeBlock === '01' ? (
              <Block01XRay data={report.blocks['01']} />
            ) : activeBlock === '02' ? (
              <Block02Audit data={report.blocks['02']} />
            ) : activeBlock === '03' && report.blocks['03'] ? (
              <Block03RequiredWaste data={report.blocks['03']} />
            ) : activeBlock === '04' && report.blocks['04'] ? (
              <Block04CopyDiff data={report.blocks['04']} />
            ) : activeBlock === '05' && report.blocks['05'] ? (
              <Block05Strategy data={report.blocks['05']} />
            ) : activeBlock === '06' && report.blocks['06'] ? (
              <Block06GrowthRetention data={report.blocks['06']} />
            ) : activeBlock === '07' && report.blocks['07'] ? (
              <Block07AdsColdDms data={report.blocks['07']} />
            ) : activeBlock === '08' && report.blocks['08'] ? (
              <Block08SamplePosts data={report.blocks['08']} />
            ) : activeBlock === '09' ? (
              <Block09LivePainRadar data={report.blocks['09']} />
            ) : activeBlock === '10' ? (
              <Block10ToolsStack data={report.blocks['10']} />
            ) : activeBlock === '11' && report.blocks['11'] ? (
              <Block11AiPlaybook data={report.blocks['11']} />
            ) : activeBlock === '12' && report.blocks['12'] ? (
              <Block12Competitors data={report.blocks['12']} />
            ) : null}
          </div>

          <aside className="border-t border-border bg-muted/50 p-6 lg:col-span-4 lg:border-l lg:border-t-0 flex flex-col justify-between gap-6 overflow-y-auto">
            <div className="space-y-5">
              <div>
                <span className="type-caption uppercase tracking-[0.06em] text-ink-muted">
                  Sample Metadata
                </span>
                <h4 className="type-h4 mt-1.5 text-foreground">Sample findings</h4>
                <p className="type-body-sm mt-1 text-muted-foreground">{card.summary}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)]">
                  <span className="type-caption text-muted-foreground">Audit Score</span>
                  <p className="type-h3 mt-1 tabular-nums text-foreground">{card.score}/100</p>
                </div>
                <div className="rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)]">
                  <span className="type-caption text-muted-foreground">Buyer Intent</span>
                  <p className="type-h3 mt-1 tabular-nums text-foreground">{card.intentScore}/100</p>
                </div>
              </div>

              <div className="rounded-[20px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--border)] space-y-2">
                <span className="type-caption font-semibold text-foreground">
                  Included in this block
                </span>
                <ul className="space-y-1.5">
                  {activeMeta.deliverables.map((item) => (
                    <li key={item} className="type-caption text-muted-foreground">
                      + {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-5">
              <Link href="/app/new" className="button-primary w-full">
                Run this scan on your SaaS →
              </Link>
              <p className="type-caption text-center text-muted-foreground">
                Navigate cards with ← → · Press Esc to close
              </p>
            </div>
          </aside>
        </div>
      </motion.div>
    </div>
  );
}
