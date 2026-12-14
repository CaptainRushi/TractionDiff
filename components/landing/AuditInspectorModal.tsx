'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import type { InspectorBlockId, SampleAuditItem } from './sample-audits';

interface AuditInspectorModalProps {
  item: SampleAuditItem | null;
  items: SampleAuditItem[];
  onClose: () => void;
  onSelectItem: (item: SampleAuditItem) => void;
}

const INSPECTOR_BLOCKS: Array<{ id: InspectorBlockId; label: string }> = [
  { id: '01', label: '01 X-Ray' },
  { id: '02', label: '02 100-Pt Audit' },
  { id: '03', label: '03 Required vs Waste' },
  { id: '04', label: '04 Copy Diff' },
  { id: '08', label: '08 Sample Posts' },
  { id: '09', label: '09 Live Buyers' },
  { id: '10', label: '10 Tools Stack' },
];

type PostChannel = 'xThread' | 'threads' | 'reddit' | 'showHn' | 'productHunt';

const POST_TABS: Array<{ id: PostChannel; label: string }> = [
  { id: 'xThread', label: 'X Thread' },
  { id: 'threads', label: 'Threads' },
  { id: 'reddit', label: 'Reddit' },
  { id: 'showHn', label: 'Show HN' },
  { id: 'productHunt', label: 'Product Hunt' },
];

function defaultBlockForVariant(variant: SampleAuditItem['variant']): InspectorBlockId {
  switch (variant) {
    case 'copy':
      return '04';
    case 'radar':
      return '09';
    case 'tools':
      return '10';
    default:
      return '02';
  }
}

export function AuditInspectorModal({
  item,
  items,
  onClose,
  onSelectItem,
}: AuditInspectorModalProps) {
  const [blockOverride, setBlockOverride] = useState<{
    itemId: string;
    block: InspectorBlockId;
  } | null>(null);
  const [activePostTab, setActivePostTab] = useState<PostChannel>('xThread');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [ownRepoInput, setOwnRepoInput] = useState('');
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const activeBlock: InspectorBlockId = item
    ? blockOverride?.itemId === item.id
      ? blockOverride.block
      : defaultBlockForVariant(item.variant)
    : '02';

  const setActiveBlock = (block: InspectorBlockId) => {
    if (!item) return;
    setBlockOverride({ itemId: item.id, block });
  };

  useEffect(() => {
    if (!item) return;
    const currentIndex = items.findIndex((candidate) => candidate.id === item.id);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'ArrowLeft' && items.length > 1) {
        const prevIndex = (currentIndex - 1 + items.length) % items.length;
        onSelectItem(items[prevIndex]);
      } else if (event.key === 'ArrowRight' && items.length > 1) {
        const nextIndex = (currentIndex + 1) % items.length;
        onSelectItem(items[nextIndex]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, items, onClose, onSelectItem]);

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`${label} copied to clipboard`);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1500);
    } catch {
      toast.error('Clipboard access blocked by browser.');
    }
  };

  const handleOwnScan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = ownRepoInput.trim();
    const destination = cleaned
      ? `/app/new?source=${encodeURIComponent(cleaned)}`
      : '/app/new';
    onClose();
    router.push(destination);
  };

  const currentIndex = item ? items.findIndex((c) => c.id === item.id) : -1;
  const goPrev = () => {
    if (!item || items.length < 2) return;
    onSelectItem(items[(currentIndex - 1 + items.length) % items.length]);
  };
  const goNext = () => {
    if (!item || items.length < 2) return;
    onSelectItem(items[(currentIndex + 1) % items.length]);
  };

  return (
    <AnimatePresence>
      {item ? (
        <motion.div
          key="inspector-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: MOBBIN_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${item.name} sample audit inspector`}
        >
          <motion.div
            key="inspector-shell"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18, ease: MOBBIN_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="max-w-[1160px] w-[95vw] h-[88vh] rounded-2xl bg-white border border-border flex flex-col overflow-hidden shadow-[0_24px_48px_rgba(9,9,11,0.12)]"
          >
            {/* Top Inspector Toolbar */}
            <div className="min-h-14 px-4 sm:px-5 py-2 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-white">
              <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
                <span
                  style={{ backgroundColor: item.iconBg, color: item.iconText }}
                  className="h-7 w-7 rounded-lg text-[10px] font-mono font-semibold flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {item.iconGlyph}
                </span>
                <span className="text-[14px] font-semibold text-foreground">
                  {item.name}
                </span>
                <span className="text-[11px] font-mono text-ink-muted bg-muted px-2 py-0.5 rounded-full">
                  Sample Audit
                </span>

                <div className="hidden xl:flex items-center gap-1 ml-2 pl-3 border-l border-border">
                  {INSPECTOR_BLOCKS.map((block) => {
                    const active = activeBlock === block.id;
                    return (
                      <button
                        key={block.id}
                        type="button"
                        onClick={() => setActiveBlock(block.id)}
                        className={`px-2.5 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-foreground text-white'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`}
                      >
                        {block.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={items.length < 2}
                  aria-label="Previous sample audit"
                  className="h-8 w-8 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={items.length < 2}
                  aria-label="Next sample audit"
                  className="h-8 w-8 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push('/app/new');
                  }}
                  className="hidden sm:inline-flex rounded-full bg-foreground text-white text-[12.5px] font-medium px-3.5 py-1.5 hover:bg-foreground/90 transition-colors cursor-pointer"
                >
                  Scan Your Own Repo →
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close inspector"
                  className="h-8 w-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mobile/tablet block switcher strip */}
            <div className="xl:hidden px-4 py-2 border-b border-border bg-background flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {INSPECTOR_BLOCKS.map((block) => {
                const active = activeBlock === block.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => setActiveBlock(block.id)}
                    className={`px-3 py-1 rounded-full text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-foreground text-white'
                        : 'bg-white border border-border text-muted-foreground'
                    }`}
                  >
                    {block.label}
                  </button>
                );
              })}
            </div>

            {/* Split Content Body */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              {/* Left Interactive Stage */}
              <div className="lg:col-span-8 bg-background p-5 sm:p-6 overflow-y-auto space-y-5">
                {activeBlock === '01' ? (
                  <div className="rounded-2xl bg-white border border-border p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[15px] font-semibold text-foreground">
                        Block 01 · Product X-Ray
                      </h3>
                      <span className="text-[11px] font-mono text-ink-muted">{item.repo}</span>
                    </div>
                    <p className="text-[13.5px] text-muted-foreground">{item.tagline}</p>
                    <div className="space-y-3">
                      {item.xrayFeatures.map((feat) => (
                        <div
                          key={feat.name}
                          className="rounded-xl border border-border bg-background p-4 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13.5px] font-semibold text-foreground">
                              {feat.name}
                            </span>
                            <span className="rounded-full border border-border bg-white px-2 py-0.5 text-[10.5px] font-mono text-muted-foreground">
                              {feat.kind.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-[13px] text-muted-foreground">{feat.outcome}</p>
                          <p className="text-[11px] font-mono text-muted-foreground">
                            source: {feat.sourceRef}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {activeBlock === '02' ? (
                  <div className="rounded-2xl bg-white border border-border p-5 space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-[15px] font-semibold text-foreground">
                          Block 02 · 100-Point GTM Audit
                        </h3>
                        <p className="text-[12.5px] text-ink-muted mt-0.5">
                          Evidence-backed breakdown across trust, security, and clarity
                        </p>
                      </div>
                      <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-[12px] font-mono font-medium text-warning-text tabular-nums">
                        {item.scoreBefore} / 100
                      </span>
                    </div>

                    <div className="space-y-3">
                      {item.auditPillars.map((pillar) => {
                        const pct = Math.max(4, Math.round((pillar.score / pillar.max) * 100));
                        return (
                          <div key={pillar.label} className="space-y-1.5">
                            <div className="flex items-center justify-between text-[13px]">
                              <span className="font-medium text-foreground">{pillar.label}</span>
                              <span
                                className={`font-mono tabular-nums ${
                                  pillar.critical ? 'text-danger-text font-medium' : 'text-muted-foreground'
                                }`}
                              >
                                {pillar.score} / {pillar.max}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-muted overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  pillar.critical ? 'bg-danger-text' : 'bg-foreground'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-xl border border-[#F5C6BC] bg-danger-tint p-4 flex items-start gap-2.5">
                      <AlertTriangle className="h-4 w-4 text-danger-text shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[12px] font-mono font-semibold text-danger-text">
                          ROOT-CAUSE FAILURE AUTOPSY
                        </p>
                        <p className="text-[13px] text-danger-text mt-1">{item.rootCauseSummary}</p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeBlock === '03' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-white border border-[#B8DDD7] p-5 space-y-3">
                      <span className="inline-flex rounded-full bg-success-tint border border-[#B8DDD7] px-2.5 py-0.5 text-[11px] font-mono font-medium text-success-text">
                        + REQUIRED TO WIN
                      </span>
                      {item.requiredFeatures.map((req) => (
                        <div
                          key={req.title}
                          className="rounded-xl border border-border bg-background p-3.5 space-y-1"
                        >
                          <p className="text-[13px] font-medium text-foreground">{req.title}</p>
                          <span className="inline-block text-[11px] font-mono text-success-text">
                            {req.impact}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-2xl bg-white border border-[#F5C6BC] p-5 space-y-3">
                      <span className="inline-flex rounded-full bg-danger-tint border border-[#F5C6BC] px-2.5 py-0.5 text-[11px] font-mono font-medium text-danger-text">
                        - WASTE TO BUILD NOW
                      </span>
                      {item.wasteFeatures.map((waste) => (
                        <div
                          key={waste.title}
                          className="rounded-xl border border-border bg-background p-3.5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[13px] font-medium text-foreground">{waste.title}</p>
                            <span className="rounded-full bg-danger-tint border border-[#F5C6BC] px-2 py-0.5 text-[10.5px] font-mono text-danger-text shrink-0">
                              {waste.hoursSaved}
                            </span>
                          </div>
                          <p className="text-[12px] text-muted-foreground">{waste.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {activeBlock === '04' ? (
                  <div className="rounded-2xl bg-white border border-border p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="text-[15px] font-semibold text-foreground">
                        Block 04 · Zero-Buzzword Copy Diff
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy('jsx-hero', item.copyDiff.jsxSnippet, 'JSX Hero')
                        }
                        className="rounded-full bg-foreground text-white text-[12px] font-medium px-3.5 py-1.5 inline-flex items-center gap-1.5 hover:bg-foreground/90 cursor-pointer"
                      >
                        {copiedKey === 'jsx-hero' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Copied ✓</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy JSX Hero</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-xl border border-[#F5C6BC] bg-danger-tint p-4 space-y-2">
                        <span className="text-[11px] font-mono font-semibold text-danger-text">
                          - BEFORE
                        </span>
                        <p className="text-[14px] leading-relaxed text-danger-text line-through decoration-danger-text/60">
                          {item.copyDiff.beforeHeadline}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.copyDiff.jargonTerms.map((term) => (
                            <span
                              key={term}
                              className="rounded-full bg-white border border-[#F5C6BC] px-2 py-0.5 text-[10.5px] font-mono text-danger-text"
                            >
                              {term}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#B8DDD7] bg-success-tint p-4 space-y-2">
                        <span className="text-[11px] font-mono font-semibold text-success-text">
                          + AFTER
                        </span>
                        <p className="text-[15px] font-semibold leading-snug text-success-text">
                          {item.copyDiff.afterHeadline}
                        </p>
                        <ul className="space-y-1 text-[12.5px] text-success-text pt-1">
                          {item.copyDiff.bullets.map((bullet) => (
                            <li key={bullet}>• {bullet}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <pre className="rounded-xl border border-border bg-background p-4 text-[12px] font-mono text-foreground overflow-x-auto">
                      {item.copyDiff.jsxSnippet}
                    </pre>
                  </div>
                ) : null}

                {activeBlock === '08' ? (
                  <div className="rounded-2xl bg-white border border-border p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="text-[15px] font-semibold text-foreground">
                        Block 08 · Tailored Launch Posts
                      </h3>
                      <div className="flex items-center gap-1 flex-wrap">
                        {POST_TABS.map((tab) => {
                          const active = activePostTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setActivePostTab(tab.id)}
                              className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'bg-foreground text-white'
                                  : 'bg-muted text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-background p-4 space-y-3">
                      <p className="text-[13.5px] leading-relaxed text-foreground whitespace-pre-line">
                        {item.samplePosts[activePostTab]}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <span className="text-[11px] font-mono text-ink-muted tabular-nums">
                          {item.samplePosts[activePostTab].length} chars
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              `post-${activePostTab}`,
                              item.samplePosts[activePostTab],
                              'Post draft',
                            )
                          }
                          className="rounded-full bg-foreground text-white text-[12px] font-medium px-3.5 py-1.5 inline-flex items-center gap-1.5 hover:bg-foreground/90 cursor-pointer"
                        >
                          {copiedKey === `post-${activePostTab}` ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied ✓</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Post</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeBlock === '09' ? (
                  <div className="space-y-4">
                    {item.radarLeads.map((lead) => (
                      <div
                        key={lead.title}
                        className="rounded-2xl bg-white border border-border p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#FFF7ED] border border-[#FED7AA] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#C2410C]">
                              {lead.community}
                            </span>
                            <span className="rounded-full bg-success-tint border border-[#B8DDD7] px-2.5 py-0.5 text-[11px] font-mono font-medium text-success-text tabular-nums">
                              {lead.intent}/100 Intent
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-ink-muted">{lead.age}</span>
                        </div>
                        <h4 className="text-[14.5px] font-semibold text-foreground">
                          {lead.title}
                        </h4>
                        <p className="text-[13px] text-muted-foreground">&ldquo;{lead.quote}&rdquo;</p>
                        <p className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 text-[12px] text-warning-text">
                          Rule check: {lead.ruleWarning}
                        </p>
                        <div className="rounded-xl border border-border bg-background p-3.5 space-y-2">
                          <span className="text-[10.5px] font-mono uppercase tracking-[0.06em] text-ink-muted">
                            Drafted Peer Reply
                          </span>
                          <p className="text-[13px] text-foreground">{lead.peerReply}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(`reply-${lead.title}`, lead.peerReply, 'Peer reply')
                            }
                            className="rounded-full bg-foreground text-white text-[12.5px] font-medium px-4 py-1.5 inline-flex items-center gap-1.5 hover:bg-foreground/90 cursor-pointer"
                          >
                            {copiedKey === `reply-${lead.title}` ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Copied ✓</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy Peer Reply</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(`dm-${lead.title}`, lead.coldDm, 'Cold DM')
                            }
                            className="rounded-full border border-border bg-white text-foreground text-[12.5px] font-medium px-4 py-1.5 hover:bg-muted cursor-pointer"
                          >
                            {copiedKey === `dm-${lead.title}` ? 'Copied ✓' : 'Copy DM'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {activeBlock === '10' ? (
                  <div className="rounded-2xl bg-white border border-border p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[15px] font-semibold text-foreground">
                        Block 10 · Matched Tools Stack
                      </h3>
                      <span className="text-[11px] font-mono text-ink-muted">
                        {item.totalMatchedTools} tools matched
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {item.matchedTools.map((tool) => (
                        <div
                          key={tool.name}
                          className="rounded-xl border border-border bg-background p-4 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 font-semibold text-[13.5px] text-foreground">
                              <span className="h-6 w-6 rounded-md bg-foreground text-white text-[10px] font-mono flex items-center justify-center">
                                {tool.mark}
                              </span>
                              {tool.name}
                            </span>
                            <span className="rounded-full border border-border bg-white px-2 py-0.5 text-[10px] font-mono text-muted-foreground">
                              {tool.tier}
                            </span>
                          </div>
                          <p className="text-[12.5px] text-muted-foreground">{tool.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Right Metadata Sidebar */}
              <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-border p-5 sm:p-6 overflow-y-auto bg-white space-y-5">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-[0.06em] text-ink-muted">
                    Audit Score Breakdown
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[32px] font-mono font-semibold tracking-tight text-foreground tabular-nums">
                      {item.scoreBefore}
                    </span>
                    <span className="text-[14px] font-mono text-ink-muted">/ 100</span>
                    <span className="ml-auto rounded-full border border-[#B8DDD7] bg-success-tint px-2.5 py-0.5 text-[11px] font-mono text-success-text">
                      Projected {item.scoreAfter}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-[0.06em] text-ink-muted">
                    Detected Tech Stack
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-muted border border-border px-2.5 py-1 text-[11.5px] font-mono text-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-[0.06em] text-ink-muted">
                    Root-Cause Summary
                  </span>
                  <p className="text-[13px] leading-relaxed text-muted-foreground">
                    {item.rootCauseSummary}
                  </p>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-[12px] text-ink-muted">
                  <span className="font-mono truncate">{item.repo}</span>
                  <span className="inline-flex items-center gap-1 font-mono shrink-0">
                    <ExternalLink className="h-3 w-3" />
                    Sample
                  </span>
                </div>

                {/* Inline conversion card */}
                <form
                  onSubmit={handleOwnScan}
                  className="rounded-2xl border border-border bg-background p-4 space-y-3"
                >
                  <p className="text-[13.5px] font-semibold text-foreground">
                    Want this exact 11-block report for your own repo?
                  </p>
                  <input
                    type="text"
                    value={ownRepoInput}
                    onChange={(e) => setOwnRepoInput(e.target.value)}
                    placeholder="github.com/owner/repo"
                    className="w-full h-9 rounded-full border border-border bg-white px-3.5 text-[12.5px] font-mono text-foreground placeholder:text-[#A1A1AA] focus:outline-none focus:border-foreground"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-foreground text-white text-[13px] font-medium py-2.5 hover:bg-foreground/90 active:scale-[0.98] transition-[background-color,transform] cursor-pointer"
                  >
                    Scan my SaaS free →
                  </button>
                </form>
              </aside>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
