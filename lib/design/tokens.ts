export const MOBBIN_COLORS = {
  bgCanvas: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceLow: '#FFFFFFF5',
  surfaceContainer: '#FFFFFFE6',
  overlay: '#F1EFEA',
  overlayStrong: '#FFFFFF14',
  inkPrimary: '#1C1B18',
  inkSecondary: '#5C584F',
  inkMuted: '#8A8479',
  onPrimary: '#FFFFFF',
  hairlineRing: 'inset 0 0 0 1px rgba(20, 20, 20, 0.08)',
  hairlineFocus: 'inset 0 0 0 1.5px #1C1B18',
  canvas: '#FAF8F5',
  stage: '#F1EFEA',
  stageHover: '#E5E0D8',
  subtleSurface: '#FAF8F5',
  interactiveHover: '#E5E0D8',
  border: '#E5E0D8',
  borderActive: '#CFC7BB',
  ink: '#1C1B18',
  body: '#5C584F',
  muted: '#8A8479',
  placeholder: '#5C584F',
} as const;

export const MOBBIN_RADII = {
  pill: '9999px',
  md: '32px',
  sm: '24px',
  inner: '20px',
  tile: '12px',
} as const;

export const MOBBIN_SPACING = {
  xs: 2,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 40,
  section: 160,
  containerMax: 1728,
} as const;

export const MOBBIN_EASE = [0, 0, 0.2, 1] as const;

export const SYMMETRY_EASE_EXPO = [0.16, 1, 0.3, 1] as const;
export const SYMMETRY_EASE_QUINT = [0.22, 1, 0.36, 1] as const;
export const SYMMETRY_EASE_OVERSHOOT = [0.34, 1.56, 0.64, 1] as const;
export const SYMMETRY_EASE_POINTER = [0.45, 0, 0.2, 1] as const;

export const MOBBIN_MOTION = {
  fast: { duration: 0.15, ease: MOBBIN_EASE },
  snap: { duration: 0.16, ease: MOBBIN_EASE },
  segment: { duration: 0.25, ease: MOBBIN_EASE },
  base: { duration: 0.3, ease: MOBBIN_EASE },
  slow: { duration: 0.5, ease: MOBBIN_EASE },
} as const;

export const MOBBIN_TYPOGRAPHY = {
  fontFamily: 'var(--font-saans), saans, "saans Fallback", system-ui, sans-serif',
  monoFamily: 'var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace',
} as const;

export const PILL_PRIMARY =
  'rounded-full bg-[#1C1B18] text-white text-[13.5px] font-medium px-4 py-2 hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out inline-flex items-center justify-center gap-2 cursor-pointer';

export const PILL_SECONDARY =
  'rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] text-[#1C1B18] text-[13.5px] font-medium px-4 py-2 hover:bg-[#F1EFEA] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out inline-flex items-center justify-center gap-2 cursor-pointer';

export const MOBBIN_CARD_STAGE =
  'rounded-[24px] bg-[#F1EFEA] p-3 relative group cursor-pointer transition-[background-color] duration-150 ease-out hover:bg-[#1C1B18]/[0.09]';

export const MOBBIN_INNER_FRAME =
  'rounded-[20px] bg-white shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] p-5 flex flex-col justify-between overflow-hidden';

export const SEMANTIC_BADGE = {
  positive:
    'inline-flex items-center gap-1 rounded-full bg-success-tint px-2.5 py-0.5 text-[11px] font-mono font-medium text-success-text tabular-nums',
  warning:
    'inline-flex items-center gap-1 rounded-full bg-[#F1EFEA] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#1C1B18] tabular-nums',
  critical:
    'inline-flex items-center gap-1 rounded-full bg-[#F1EFEA] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#1C1B18] tabular-nums',
  neutral:
    'inline-flex items-center gap-1 rounded-full bg-[#F1EFEA] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#5C584F] tabular-nums',
} as const;
