'use client';

import { useState } from 'react';
import {
  CursorPointer01Icon,
  Download04Icon,
  Layers01Icon,
  Notification03Icon,
  PaintBoardIcon,
  Rocket01Icon,
  Settings02Icon,
  TextFontIcon,
} from '@hugeicons/core-free-icons';
import BranchedMenu, { type BranchedMenuItem } from '@/components/ui/BranchedMenu';
import { BLOCKS } from '@/lib/blocks/catalog';

const STAGE_ICONS = [
  Download04Icon,
  Settings02Icon,
  CursorPointer01Icon,
  Layers01Icon,
  TextFontIcon,
  Notification03Icon,
  PaintBoardIcon,
  Rocket01Icon,
];

const BLOCK_ICONS = [
  Download04Icon,
  Settings02Icon,
  CursorPointer01Icon,
  TextFontIcon,
  Rocket01Icon,
  PaintBoardIcon,
  Notification03Icon,
  Layers01Icon,
  Notification03Icon,
  Settings02Icon,
  Rocket01Icon,
  Layers01Icon,
];

export interface ScanPipelineStage {
  value: string;
  label: string;
}

export function ScanPipelineTree({
  stages,
  activeValue,
  width = 360,
  color = 'var(--foreground)',
  accentColor = 'var(--info)',
  lineColor = 'var(--border)',
  className = '',
}: {
  stages: readonly ScanPipelineStage[];
  activeValue: string;
  width?: number;
  color?: string;
  accentColor?: string;
  lineColor?: string;
  className?: string;
}) {
  const [manualOverride, setManualOverride] = useState<{ base: string; picked: string } | null>(null);
  const currentActive = manualOverride?.base === activeValue ? manualOverride.picked : activeValue;

  const splitIndex = Math.ceil(stages.length / 2);
  const items: BranchedMenuItem[] = [
    {
      label: 'AI Scan & Scrape',
      children: stages.slice(0, splitIndex).map((stage, idx) => ({
        value: stage.value,
        label: stage.label,
        icon: STAGE_ICONS[idx % STAGE_ICONS.length],
      })),
    },
    {
      label: '12-Block Synthesis',
      children: stages.slice(splitIndex).map((stage, idx) => ({
        value: stage.value,
        label: stage.label,
        icon: STAGE_ICONS[(splitIndex + idx) % STAGE_ICONS.length],
      })),
    },
  ];

  return (
    <BranchedMenu
      items={items}
      defaultOpen={[0, 1]}
      active={currentActive}
      onSelect={(value) => setManualOverride({ base: activeValue, picked: value })}
      color={color}
      accentColor={accentColor}
      lineColor={lineColor}
      width={width}
      rowHeight={34}
      indent={36}
      trunk={12}
      radius={9}
      lineWidth={1.5}
      fontSize={13}
      drawDuration={400}
      foldDuration={300}
      className={className}
    />
  );
}

export function TwelveBlockStepsTree({
  activeBlockKey,
  blockStatuses,
  onSelectBlock,
  width = 380,
  className = '',
}: {
  activeBlockKey: string;
  blockStatuses?: ReadonlyMap<string, string>;
  onSelectBlock?: (key: string) => void;
  width?: number;
  className?: string;
}) {
  const [manualOverride, setManualOverride] = useState<{ base: string; picked: string } | null>(null);
  const currentActive = manualOverride?.base === activeBlockKey ? manualOverride.picked : activeBlockKey;

  const formatLabel = (idx: number, short: string, key: string) => {
    const num = String(idx + 1).padStart(2, '0');
    const st = blockStatuses?.get(key);
    const suffix = st === 'running' ? ' · running' : st === 'ready' ? ' · ready' : '';
    return `${num} · ${short}${suffix}`;
  };

  const groups: Array<{ label: string; start: number; end: number }> = [
    { label: '01–04 · Scan & Copy', start: 0, end: 4 },
    { label: '05–08 · Strategy & Posts', start: 4, end: 8 },
    { label: '09–12 · Radar, Tools & Rivals', start: 8, end: 12 },
  ];

  const items: BranchedMenuItem[] = groups.map((group) => ({
    label: group.label,
    children: BLOCKS.slice(group.start, group.end).map((block, offset) => {
      const idx = group.start + offset;
      return {
        value: block.key,
        label: formatLabel(idx, block.short, block.key),
        icon: BLOCK_ICONS[idx % BLOCK_ICONS.length],
      };
    }),
  }));

  return (
    <BranchedMenu
      items={items}
      defaultOpen={[0, 1, 2]}
      active={currentActive}
      onSelect={(value) => {
        setManualOverride({ base: activeBlockKey, picked: value });
        onSelectBlock?.(value);
      }}
      color="var(--foreground)"
      accentColor="var(--success)"
      lineColor="var(--border)"
      width={width}
      rowHeight={34}
      indent={36}
      trunk={12}
      radius={9}
      lineWidth={1.5}
      fontSize={13}
      drawDuration={400}
      foldDuration={300}
      className={className}
    />
  );
}
