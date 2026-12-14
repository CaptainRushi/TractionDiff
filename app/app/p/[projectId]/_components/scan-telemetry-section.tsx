'use client';

import { useRef, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import type { z } from 'zod';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { List, ListItem } from '@astryxdesign/core/List';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Timer } from '@astryxdesign/core/Timer';
import { VStack } from '@astryxdesign/core/VStack';
import { HairlineScanbedCanvas } from '@/components/scan/hairline-scanbed-canvas';
import { SuggestedPostsShowcase } from '@/components/scan/suggested-posts-showcase';
import { BLOCKS } from '@/lib/blocks/catalog';
import type { BlockKey, TelemetrySchema } from '@/lib/ai/schemas';
import type { ReportSnapshot } from '@/lib/blocks/view';

type TelemetryFrame = z.infer<typeof TelemetrySchema>;

interface ScanTelemetrySectionProps {
  project: ReportSnapshot['project'];
  blocks: ReportSnapshot['blocks'];
  telemetry: TelemetryFrame | null;
  progress: number;
  paid: boolean;
  sample?: boolean;
  onSelectBlock?: (key: BlockKey) => void;
}

export function ScanTelemetrySection({
  project,
  blocks,
  telemetry,
  progress,
  paid,
  sample = false,
  onSelectBlock,
}: ScanTelemetrySectionProps) {
  const { forcedTheme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const readoutRef = useRef<HTMLSpanElement | null>(null);

  const activeTheme = forcedTheme ?? resolvedTheme;
  const mode: 'light' | 'dark' = mounted && activeTheme === 'dark' ? 'dark' : 'light';

  const blockByKey = new Map(blocks.map((block) => [block.key, block]));
  const finishedCount = blocks.filter((block) =>
    ['ready', 'partial', 'failed'].includes(block.status),
  ).length;
  const readyCount = blocks.filter(
    (block) => block.status === 'ready' || block.status === 'partial',
  ).length;
  const runningBlock = blocks.find((block) => block.status === 'running');
  const runningDefinition = runningBlock
    ? BLOCKS.find((item) => item.key === runningBlock.key)
    : undefined;

  const effectiveProgress = Math.max(
    progress,
    Math.round((finishedCount / BLOCKS.length) * 100),
  );

  const headlineMessage =
    telemetry?.message ??
    (runningDefinition
      ? `Preparing ${runningDefinition.title.toLowerCase()}`
      : 'Waiting for the scan worker');

  const sourceHost = (() => {
    if (project.live_url) {
      try {
        return new URL(project.live_url).hostname.replace(/^www\./, '');
      } catch {
        return project.live_url;
      }
    }
    return null;
  })();

  const artifactText =
    telemetry?.active_artifact ??
    sourceHost ??
    project.github_repo ??
    'Completed sections appear below as they finish.';

  const phaseLabel =
    telemetry?.phase_code ??
    (runningDefinition
      ? `BLOCK_${String(BLOCKS.findIndex((b) => b.key === runningDefinition.key) + 1).padStart(2, '0')}`
      : 'SCAN_INIT');

  const firstHalf = BLOCKS.slice(0, 6);
  const secondHalf = BLOCKS.slice(6);

  const renderBlockItem = (definition: (typeof BLOCKS)[number], index: number) => {
    const row = blockByKey.get(definition.key);
    const status = row?.status ?? 'pending';
    const num = String(index + 1).padStart(2, '0');
    const isReady = status === 'ready' || status === 'partial';
    const isLockedReady = isReady && Boolean(row?.locked);
    const isRunning = status === 'running';
    const isFailed = status === 'failed';

    const statusVariant = isLockedReady
      ? 'neutral'
      : isReady
        ? 'success'
        : isRunning
          ? 'accent'
          : isFailed
            ? 'error'
            : 'neutral';

    const statusLabel = isLockedReady
      ? 'Pass ready'
      : isReady
        ? 'Ready'
        : isRunning
          ? 'Active'
          : isFailed
            ? 'Failed'
            : 'Queued';

    return (
      <ListItem
        key={definition.key}
        itemKey={definition.key}
        label={definition.short}
        href={isReady ? `#${definition.key}` : undefined}
        onClick={isReady && onSelectBlock ? () => onSelectBlock(definition.key) : undefined}
        isSelected={isRunning}
        startContent={
          <Text type="code" size="xsm" color="secondary" hasTabularNumbers>
            {num}
          </Text>
        }
        endContent={
          <HStack gap={1.5} vAlign="center">
            <StatusDot
              variant={statusVariant}
              label={statusLabel}
              isPulsing={isRunning}
            />
            <Text
              type="supporting"
              color={isRunning || (isReady && !isLockedReady) ? 'primary' : 'secondary'}
            >
              {statusLabel}
            </Text>
          </HStack>
        }
      />
    );
  };

  return (
    <Theme theme={neutralTheme} mode={mode}>
      <Card variant="muted" padding={5} elevation="none">
        <VStack gap={5}>
          <Grid columns={{ minWidth: 460, repeat: 'fit' }} gap={4} align="stretch">
            {/* Left Panel: Cobalt Hairline Scanner Stage & Source Evidence */}
            <Card variant="default" padding={5} elevation="none">
              <VStack gap={4} vAlign="between" height="100%">
                <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                  <HStack gap={2} vAlign="center">
                    <StatusDot
                      variant="accent"
                      label={sample ? 'Sample scan' : 'Scanning live'}
                      isPulsing={!sample}
                    />
                    <Badge
                      variant="blue"
                      label={sample ? 'Sample Scan' : 'Scanning Live'}
                    />
                  </HStack>
                  <Badge variant="purple" label={phaseLabel} />
                </HStack>

                <Card variant="default" padding={3} elevation="none">
                  <VStack gap={1.5}>
                    <HStack hAlign="between" vAlign="center" paddingInline={1}>
                      <Text type="code" size="2xs" color="secondary">
                        scanbed · optical carriage
                      </Text>
                      <span
                        ref={readoutRef}
                        className="inline-flex h-5 w-[88px] items-center justify-center overflow-hidden rounded-full border border-slate-200/80 bg-slate-100/80 px-2 font-mono text-[10px] font-medium tabular-nums text-slate-700 [contain:strict]"
                      >
                        rest
                      </span>
                    </HStack>
                    <HairlineScanbedCanvas
                      mode={mode}
                      autoPlay
                      onReadoutChange={(next) => {
                        if (readoutRef.current) readoutRef.current.textContent = next;
                      }}
                    />
                  </VStack>
                </Card>

                <VStack gap={2}>
                  <Divider variant="subtle" />
                  <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                    <Text type="code" size="xsm" color="accent" maxLines={1}>
                      {artifactText}
                    </Text>
                    <Badge variant="green" label="Auto-saving" />
                  </HStack>
                  <Text type="supporting" className="font-serif italic text-[14px] text-[#475569]">
                    Hover the scanner platen to scrub passes while draft posts prepare below.
                  </Text>
                </VStack>
              </VStack>
            </Card>

            {/* Right Panel: Progress Bar, Telemetry Readout & 12-Block Pipeline List */}
            <Card variant="default" padding={5} elevation="none">
              <VStack gap={4} vAlign="between" height="100%">
                <VStack gap={3}>
                  <HStack hAlign="between" vAlign="start" gap={3} wrap="wrap">
                    <VStack gap={1} className="min-w-0 flex-1">
                      <Heading level={3} className="font-display text-[22px] font-bold tracking-tight text-[#0F172A]">
                        {headlineMessage}
                      </Heading>
                      <Text type="supporting" className="font-serif italic text-[15px] text-[#475569]" hasTabularNumbers>
                        {readyCount} of {BLOCKS.length} sections ready
                        {runningDefinition ? ` · Active: ${runningDefinition.short}` : ''}
                      </Text>
                    </VStack>

                    <HStack gap={2} vAlign="center">
                      {sample ? (
                        <Badge variant="teal" label="00:18" />
                      ) : (
                        <Timer type="code" size="xsm" color="secondary" />
                      )}
                      <Badge variant="success" label={`${readyCount}/${BLOCKS.length}`} />
                    </HStack>
                  </HStack>

                  <ProgressBar
                    label="Scan milestones completed"
                    value={effectiveProgress}
                    max={100}
                    hasValueLabel
                    variant="accent"
                  />
                </VStack>

                <Divider variant="subtle" />

                <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={3}>
                  <List density="compact" hasDividers edge="padded">
                    {firstHalf.map((definition, idx) => renderBlockItem(definition, idx))}
                  </List>
                  <List density="compact" hasDividers edge="padded">
                    {secondHalf.map((definition, idx) => renderBlockItem(definition, idx + 6))}
                  </List>
                </Grid>

                <VStack gap={2}>
                  <Divider variant="subtle" />
                  <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                    <Text type="supporting" color="secondary">
                      {!paid
                        ? 'Free sections (01, 02, 10) open as they finish.'
                        : 'All 12 report sections save progressively.'}
                    </Text>
                    <Text type="code" size="2xs" color="secondary" hasTabularNumbers>
                      {finishedCount}/{BLOCKS.length} processed
                    </Text>
                  </HStack>
                </VStack>
              </VStack>
            </Card>
          </Grid>

          <Divider variant="subtle" />

          {/* Suggested Launch Posts across Reddit, X, and Product Hunt */}
          <SuggestedPostsShowcase
            projectName={project.name}
            blocks={blocks}
            sample={sample}
          />
        </VStack>
      </Card>
    </Theme>
  );
}
