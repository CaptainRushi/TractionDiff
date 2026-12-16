'use client';

import { useState } from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import { CopyPillButton } from '@/components/shared/copy-pill-button';
import { PlatformIcon } from '@/components/shared/platform-icon';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import type { Block09Payload } from '@/lib/design/v2-types';
import { cn } from '@/lib/utils';

function platformIconProps(platform: string): {
  primarySvgUrl: string;
  fallbackFaviconUrl: string;
} {
  const key = platform.toLowerCase();
  if (key.includes('reddit')) {
    return {
      primarySvgUrl: 'https://cdn.simpleicons.org/reddit',
      fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=reddit.com&sz=128',
    };
  }
  if (key.includes('hn') || key.includes('hacker')) {
    return {
      primarySvgUrl: 'https://cdn.simpleicons.org/ycombinator',
      fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=news.ycombinator.com&sz=128',
    };
  }
  if (key.includes('threads')) {
    return {
      primarySvgUrl: 'https://cdn.simpleicons.org/threads',
      fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=threads.net&sz=128',
    };
  }
  if (key.includes('indie')) {
    return {
      primarySvgUrl: 'https://www.google.com/s2/favicons?domain=indiehackers.com&sz=128',
      fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=indiehackers.com&sz=128',
    };
  }
  return {
    primarySvgUrl: 'https://cdn.simpleicons.org/x',
    fallbackFaviconUrl: 'https://www.google.com/s2/favicons?domain=x.com&sz=128',
  };
}

const PLATFORM_PILLS = ['All Platforms', 'reddit', 'x', 'hn', 'threads', 'indiehackers'] as const;
const STATUS_PILLS = ['All', 'new', 'copied', 'replied', 'dismissed'] as const;

const PLATFORM_LABEL: Record<string, string> = {
  'All Platforms': 'All Platforms',
  reddit: 'Reddit',
  x: 'X',
  hn: 'Hacker News',
  threads: 'Threads',
  indiehackers: 'IndieHackers',
};

export function Block09LivePainRadar({
  data,
  onStatusUpdate,
  checkoutUrl,
}: {
  data: Block09Payload;
  onStatusUpdate?: (signalId: string, status: 'copied' | 'replied' | 'dismissed') => void;
  checkoutUrl?: string | null;
}) {
  const [platform, setPlatform] = useState<string>('All Platforms');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(data.signals[0]?.id ?? null);

  const visible = data.signals.filter((item) => {
    if (platform !== 'All Platforms' && item.platform !== platform) return false;
    if (statusFilter !== 'All' && item.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Persistent non-auto-posting hairline banner */}
      <div className="rounded-[20px] bg-muted px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <p className="type-body-sm text-foreground">
          TractionDiff never posts automatically. Review the thread, personalize the draft, and reply as a peer.
        </p>
        <span className="type-caption font-semibold text-muted-foreground">Human-in-the-loop</span>
      </div>

      {/* Recommended Communities to Join */}
      <div className="space-y-2.5">
        <h4 className="type-label-sm text-muted-foreground">Recommended Communities to Join</h4>
        <div className="flex flex-wrap gap-2">
          {data.communities.map((comm) => {
            const pIcon = platformIconProps(comm.platform);
            return (
            <div
              key={`${comm.platform}-${comm.name}`}
              className="rounded-[20px] bg-card px-4 py-3 shadow-[inset_0_0_0_1px_var(--border)] max-w-xs"
            >
              <div className="flex items-center gap-2.5">
                <ToolBrandIcon
                  name={comm.platform}
                  primarySvgUrl={pIcon.primarySvgUrl}
                  fallbackFaviconUrl={pIcon.fallbackFaviconUrl}
                  size={32}
                />
                <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-semibold text-card">
                  {comm.platform}
                </span>
                <span className="type-label-sm text-foreground">{comm.name}</span>
              </div>
              <p className="type-caption mt-2 text-muted-foreground">{comm.why}</p>
              <p className="type-caption mt-1 font-semibold text-foreground">
                Angle: {comm.nonSpamAngle}
              </p>
            </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {PLATFORM_PILLS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPlatform(item)}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-full px-3 type-caption font-semibold transition duration-150 cursor-pointer',
                platform === item
                  ? 'bg-foreground text-card'
                  : 'bg-muted text-foreground hover:bg-foreground/10',
              )}
            >
              {item !== 'All Platforms' ? <PlatformIcon platform={item} inverted={platform === item} /> : null}
              <span>{PLATFORM_LABEL[item]}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_PILLS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cn(
                'h-8 rounded-full px-3 type-caption capitalize transition duration-150 cursor-pointer',
                statusFilter === status
                  ? 'bg-card font-semibold text-foreground shadow-[inset_0_0_0_1.5px_var(--foreground)]'
                  : 'bg-muted text-muted-foreground hover:text-foreground',
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Mobbin Card Grid */}
      {visible.length === 0 ? (
        <div className="rounded-[24px] bg-muted p-8 text-center">
          <p className="type-body-sm text-muted-foreground">No matching buyer threads for this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((signal) => {
            const pIcon = platformIconProps(signal.platform);
            return (
            <div key={signal.id} className="rounded-[24px] bg-muted p-2.5 flex flex-col">
              <div className="rounded-[18px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--border)] flex flex-1 flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ToolBrandIcon
                        name={signal.platform}
                        primarySvgUrl={pIcon.primarySvgUrl}
                        fallbackFaviconUrl={pIcon.fallbackFaviconUrl}
                        size={30}
                      />
                      <span className="rounded-full bg-muted px-2.5 py-0.5 type-caption font-semibold text-foreground">
                        {signal.community}
                      </span>
                    </div>
                    <span className="rounded-full border border-[#F3DFAF] bg-warning-tint px-2.5 py-0.5 type-caption font-semibold tabular-nums text-warning-text">
                      {signal.intentScore}/100 Intent
                    </span>
                  </div>

                  {signal.locked ? (
                    <div
                      aria-label="Locked buyer thread preview"
                      className="rounded-[16px] bg-muted p-4 space-y-2"
                    >
                      <div className="flex items-center gap-1.5 type-caption font-semibold text-foreground">
                        <Lock className="size-3.5" aria-hidden="true" />
                        <span>Metadata preview only</span>
                      </div>
                      <p className="type-caption text-muted-foreground">
                        {signal.ageLabel} · Get Validation Pass to view verbatim thread, peer reply, and 3-line DM.
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="type-body-sm text-foreground">“{signal.quote}”</p>
                      {signal.requestedFeature ? (
                        <p className="type-caption text-muted-foreground">
                          Requested: <span className="text-foreground">{signal.requestedFeature}</span>
                        </p>
                      ) : null}
                      {signal.ruleWarning ? (
                        <p className="type-caption rounded-[12px] bg-muted px-3 py-2 text-muted-foreground">
                          ! {signal.ruleWarning}
                        </p>
                      ) : null}
                    </>
                  )}
                </div>

                {!signal.locked ? (
                  <div className="space-y-3 border-t border-foreground/[0.06] pt-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expandedId === signal.id ? null : signal.id)}
                      className="type-caption font-semibold text-foreground hover:underline cursor-pointer"
                    >
                      {expandedId === signal.id ? 'Hide reply & DM draft ↑' : 'Inspect reply & DM draft ↓'}
                    </button>

                    {expandedId === signal.id ? (
                      <div className="space-y-3 rounded-[16px] bg-muted p-3.5">
                        {signal.peerReply ? (
                          <div>
                            <p className="type-caption font-semibold text-muted-foreground">Peer Reply</p>
                            <p className="type-caption mt-1 text-foreground">{signal.peerReply}</p>
                          </div>
                        ) : null}
                        {signal.dmDraft ? (
                          <div>
                            <p className="type-caption font-semibold text-muted-foreground">3-Line DM</p>
                            <p className="type-caption mt-1 text-foreground">{signal.dmDraft}</p>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2">
                      {signal.peerReply ? (
                        <CopyPillButton
                          text={signal.peerReply}
                          label="Copy Peer Reply"
                          variant="primary"
                          event="reply_copied"
                          signalId={signal.id}
                          onSignalCopied={(id) => onStatusUpdate?.(id, 'copied')}
                        />
                      ) : null}
                      {signal.dmDraft ? (
                        <CopyPillButton
                          text={signal.dmDraft}
                          label="Copy DM"
                          variant="ghost"
                          event="reply_copied"
                          signalId={signal.id}
                          onSignalCopied={(id) => onStatusUpdate?.(id, 'copied')}
                        />
                      ) : null}
                      {signal.externalUrl ? (
                        <a
                          href={signal.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="button-ghost h-9 px-3 type-caption"
                        >
                          Open Thread
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            );
          })}

          {data.hiddenCount > 0 ? (
            <div className="rounded-[24px] bg-foreground p-6 text-card flex flex-col justify-between gap-4">
              <div>
                <span className="rounded-full bg-[#FFFFFF14] px-3 py-1 type-caption font-semibold text-card">
                  +{data.hiddenCount} hidden live buyers
                </span>
                <h4 className="type-h4 mt-4 text-card">
                  See every matching thread & reply draft
                </h4>
              </div>
              <a
                href={checkoutUrl ?? '/pricing'}
                className="inline-flex h-10 items-center justify-center rounded-full bg-card px-4 type-label-sm text-foreground hover:opacity-90"
              >
                Get All 12 Blocks — $29
              </a>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
