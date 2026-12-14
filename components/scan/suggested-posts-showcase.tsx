'use client';

import { useState } from 'react';
import {
  BarChart2,
  Bookmark,
  Check,
  ChevronUp,
  Copy,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Share,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { Block08SamplePostsSchema } from '@/lib/ai/schemas';
import type { ReportSnapshot } from '@/lib/blocks/view';

interface SuggestedPostsShowcaseProps {
  projectName: string;
  blocks: ReportSnapshot['blocks'];
  sample?: boolean;
}

function CopyDraftButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      label={copied ? 'Copied' : label}
      variant="secondary"
      size="sm"
      icon={
        copied ? (
          <Check className="size-3.5 text-[#059669]" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )
      }
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        });
      }}
    />
  );
}

function VerifiedBadgeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-label="Verified"
      className="size-4 shrink-0 text-[#1D9BF0]"
      fill="currentColor"
    >
      <path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z" />
    </svg>
  );
}

export function SuggestedPostsShowcase({
  projectName,
  blocks,
  sample = false,
}: SuggestedPostsShowcaseProps) {
  const cleanName = projectName.replace(/\s*[—-]\s*sample report$/i, '').trim() || 'Your SaaS';
  const handleSlug = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'founder';
  const block08 = blocks.find((b) => b.key === 'block_08_sample_posts');
  const parsedLive = block08?.payload ? Block08SamplePostsSchema.safeParse(block08.payload) : null;
  const live = parsedLive?.success ? parsedLive.data : null;

  const redditSub = live?.reddit.subreddits[0] ?? 'r/SaaS';
  const redditTitle = live?.reddit.title ?? 'One support reply took 19 hours.';
  const redditParagraphs = live
    ? live.reddit.body.split(/\n+/).filter(Boolean).slice(0, 2)
    : [
        'A solo founder handled support for a salon scheduling app with about 240 paying users.',
        'While the founder fixed a bug, a salon owner waited 19 hours for a reply about moving a recurring appointment. The owner cancelled the next day.',
      ];
  const redditTestSteps = [
    'Check the inbox at two fixed times each day.',
    'Flag requests that block a booking.',
    'Compare time to first human reply with the prior week.',
  ];
  const redditCopyText = `${redditSub}\n\n${redditTitle}\n\n${redditParagraphs.join('\n\n')}`;

  const xParagraphs = live
    ? [live.x.hook, ...live.x.posts.slice(0, 3)]
    : [
        'Why do 45 trial signups turn into 2 paid teams?',
        `Most solo founders fix bugs all week while onboarding stalls in the first 5 minutes.`,
        `We ran ${cleanName} through a 12-block audit to isolate the exact drop-off step and rewrite the hero in plain English.`,
        'Want to see the one-page checklist we used to cut trial churn in half?',
      ];
  const xCopyText = xParagraphs.join('\n\n');

  const phTagline =
    live?.product_hunt.tagline ?? 'Pinpoint the trial step that leaks paying customers';
  const phDescription =
    live?.product_hunt.maker_comment ??
    `We built ${cleanName} so small product teams can see which workflow stalls new signups and fix positioning before buying ads.`;
  const phHighlights =
    live?.product_hunt.gallery_titles.slice(0, 3) ?? [
      'Source-cited audit',
      'Plain copy diff',
      'Live buyer pain',
    ];
  const phCopyText = `${cleanName} — ${phTagline}\n\n${phDescription}`;

  return (
    <VStack gap={4}>
      <HStack hAlign="between" vAlign="end" gap={3} wrap="wrap">
        <VStack gap={1}>
          <HStack gap={2} vAlign="center" wrap="wrap">
            <Heading level={3} className="font-display text-xl tracking-tight text-[#0F172A]">
              Suggested launch posts
            </Heading>
            <Badge
              variant={live ? 'success' : 'info'}
              label={live ? 'Live project drafts' : sample ? 'Sample drafts' : 'Preview drafts'}
            />
          </HStack>
          <Text type="supporting" className="font-serif italic text-[15px] text-[#475569]">
            Drafted across Reddit, X, and Product Hunt while your remaining blocks finish.
          </Text>
        </VStack>

        <Text type="code" size="xsm" color="secondary">
          Human review required before posting
        </Text>
      </HStack>

      <Grid columns={{ minWidth: 300, repeat: 'fit' }} gap={4} align="stretch">
        {/* 1. Reddit Editorial Thread Card (inspired by uploaded image 1) */}
        <Card variant="default" padding={5} elevation="none">
          <VStack gap={4} vAlign="between" height="100%">
            <VStack gap={3}>
              <HStack hAlign="between" vAlign="center" gap={2}>
                <HStack gap={3} vAlign="center">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FF4500] font-display text-sm font-bold text-white"
                  >
                    r/
                  </span>
                  <VStack gap={0}>
                    <span className="font-display text-sm font-bold text-[#141414]">
                      {redditSub}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      Thread by u/Due_Foot111
                    </span>
                  </VStack>
                </HStack>
                <Badge variant="orange" label="Reddit" />
              </HStack>

              <h4 className="font-display text-[21px] font-bold leading-snug tracking-tight text-[#0F172A]">
                {redditTitle}
              </h4>

              <VStack gap={2}>
                {redditParagraphs.map((para) => (
                  <p key={para} className="font-sans text-[13.5px] leading-relaxed text-[#334155]">
                    {para}
                  </p>
                ))}
              </VStack>

              {!live ? (
                <VStack gap={1.5}>
                  <h5 className="font-display text-[15px] font-bold text-[#0F172A]">
                    A one-week test
                  </h5>
                  <ul className="list-disc space-y-1 pl-5 font-sans text-[13px] leading-snug text-[#334155]">
                    {redditTestSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </VStack>
              ) : (
                <p className="rounded-xl bg-[#FFF5F2] px-3 py-2 font-sans text-xs text-[#9A3412]">
                  {live.reddit.mod_safety_note}
                </p>
              )}
            </VStack>

            <VStack gap={3}>
              <Divider variant="subtle" />
              <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                <span className="font-serif italic text-xs text-[#64748B]">
                  Summary for @{handleSlug}
                </span>
                <CopyDraftButton text={redditCopyText} label="Copy post" />
              </HStack>
            </VStack>
          </VStack>
        </Card>

        {/* 2. X (Twitter) Micro-Post Card (inspired by uploaded image 2) */}
        <Card variant="default" padding={5} elevation="none">
          <VStack gap={4} vAlign="between" height="100%">
            <VStack gap={3}>
              <HStack hAlign="between" vAlign="center" gap={2}>
                <HStack gap={3} vAlign="center">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1D9BF0] font-display text-xs font-bold text-white"
                  >
                    {cleanName.slice(0, 2).toUpperCase()}
                  </span>
                  <VStack gap={0}>
                    <HStack gap={1} vAlign="center">
                      <span className="font-sans text-sm font-bold text-[#0F1419]">
                        {cleanName}
                      </span>
                      <VerifiedBadgeIcon />
                    </HStack>
                    <span className="font-sans text-xs text-[#536471]">@{handleSlug}</span>
                  </VStack>
                </HStack>

                <HStack gap={1.5} vAlign="center">
                  <span className="rounded-full bg-[#0F1419] px-3 py-1 font-sans text-xs font-semibold text-white">
                    Draft
                  </span>
                  <MoreHorizontal className="size-4 text-[#536471]" aria-hidden="true" />
                </HStack>
              </HStack>

              <VStack gap={2}>
                {xParagraphs.map((line, idx) => (
                  <p key={line} className="font-sans text-[13.5px] leading-relaxed text-[#0F1419]">
                    {idx === 2 ? (
                      <>
                        {line.split(`@${handleSlug}`)[0]}
                        <span className="font-medium text-[#1D9BF0]"> #{handleSlug}</span>
                      </>
                    ) : (
                      line
                    )}
                  </p>
                ))}
              </VStack>

              <p className="font-sans text-xs text-[#536471]">
                12:38 PM · Today · <span className="font-semibold text-[#0F1419]">756</span> Views
              </p>

              <Divider variant="subtle" />

              <HStack gap={1.5} vAlign="center">
                <BarChart2 className="size-3.5 text-[#536471]" aria-hidden="true" />
                <span className="font-sans text-xs font-medium text-[#536471]">
                  View post engagements
                </span>
              </HStack>

              <HStack hAlign="between" vAlign="center" className="text-[#536471]">
                <HStack gap={1} vAlign="center">
                  <MessageCircle className="size-3.5" aria-hidden="true" />
                  <span className="font-mono text-[11px] tabular-nums">2</span>
                </HStack>
                <HStack gap={1} vAlign="center">
                  <Repeat2 className="size-3.5" aria-hidden="true" />
                  <span className="font-mono text-[11px] tabular-nums">1</span>
                </HStack>
                <HStack gap={1} vAlign="center">
                  <Heart className="size-3.5" aria-hidden="true" />
                  <span className="font-mono text-[11px] tabular-nums">2</span>
                </HStack>
                <HStack gap={1} vAlign="center">
                  <Bookmark className="size-3.5" aria-hidden="true" />
                  <span className="font-mono text-[11px] tabular-nums">1</span>
                </HStack>
                <Share className="size-3.5" aria-hidden="true" />
              </HStack>
            </VStack>

            <VStack gap={3}>
              <Divider variant="subtle" />
              <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                <Badge variant="blue" label="X Thread" />
                <CopyDraftButton text={xCopyText} label="Copy thread" />
              </HStack>
            </VStack>
          </VStack>
        </Card>

        {/* 3. Product Hunt Maker Launch Card (3rd app) */}
        <Card variant="default" padding={5} elevation="none">
          <VStack gap={4} vAlign="between" height="100%">
            <VStack gap={3}>
              <HStack hAlign="between" vAlign="start" gap={2}>
                <HStack gap={3} vAlign="center">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#FF6154] font-display text-base font-bold text-white"
                  >
                    P
                  </span>
                  <VStack gap={0}>
                    <span className="font-display text-sm font-bold text-[#0F172A]">
                      Product Hunt
                    </span>
                    <span className="text-xs text-[#64748B]">Launch day maker note</span>
                  </VStack>
                </HStack>

                <span className="inline-flex flex-col items-center rounded-xl border border-[#FF6154]/30 bg-[#FFF5F4] px-2.5 py-1 text-[#C23B2B]">
                  <ChevronUp className="size-3.5" aria-hidden="true" />
                  <span className="font-mono text-[11px] font-bold tabular-nums">142</span>
                </span>
              </HStack>

              <h4 className="font-display text-[19px] font-bold leading-snug tracking-tight text-[#0F172A]">
                {phTagline}
              </h4>

              <blockquote className="rounded-2xl border border-[#F1F5F9] bg-[#F8FAFC] p-3.5 font-serif italic text-[14px] leading-relaxed text-[#334155]">
                &ldquo;{phDescription}&rdquo;
              </blockquote>

              <HStack gap={1.5} wrap="wrap">
                {phHighlights.map((tag) => (
                  <Badge key={tag} variant="neutral" label={tag} />
                ))}
              </HStack>
            </VStack>

            <VStack gap={3}>
              <Divider variant="subtle" />
              <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                <Badge variant="red" label="Product Hunt" />
                <CopyDraftButton text={phCopyText} label="Copy launch" />
              </HStack>
            </VStack>
          </VStack>
        </Card>
      </Grid>
    </VStack>
  );
}
