export const MOBBIN_COLORS = {
  bgCanvas: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceLow: '#FFFFFFF5',
  surfaceContainer: '#FFFFFFE6',
  overlay: '#4040400F',
  overlayStrong: '#FFFFFF14',
  inkPrimary: '#141414',
  inkSecondary: '#707070',
  inkMuted: '#ADADAD',
  onPrimary: '#FFFFFF',
  hairlineRing: 'inset 0 0 0 1px rgba(20, 20, 20, 0.08)',
  hairlineFocus: 'inset 0 0 0 1.5px #141414',
  canvas: '#FFFFFF',
  stage: '#F4F4F5',
  stageHover: '#EFEFF1',
  subtleSurface: '#FAFAFA',
  interactiveHover: '#E4E4E7',
  border: '#E4E4E7',
  borderActive: '#D4D4D8',
  ink: '#141414',
  body: '#707070',
  muted: '#ADADAD',
  placeholder: '#707070',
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

export const MOBBIN_MOTION = {
  fast: { duration: 0.15, ease: MOBBIN_EASE },
  snap: { duration: 0.16, ease: MOBBIN_EASE },
  segment: { duration: 0.25, ease: MOBBIN_EASE },
  base: { duration: 0.3, ease: MOBBIN_EASE },
  slow: { duration: 0.5, ease: MOBBIN_EASE },
} as const;

export const MOBBIN_TYPOGRAPHY = {
  fontFamily: 'var(--font-saans), saans, "saans Fallback", system-ui, sans-serif',
  monoFamily: 'var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace',
} as const;

export const PILL_PRIMARY =
  'rounded-full bg-[#141414] text-white text-[13.5px] font-medium px-4 py-2 hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out inline-flex items-center justify-center gap-2 cursor-pointer';

export const PILL_SECONDARY =
  'rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] text-[#141414] text-[13.5px] font-medium px-4 py-2 hover:bg-[#4040400F] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out inline-flex items-center justify-center gap-2 cursor-pointer';

export const MOBBIN_CARD_STAGE =
  'rounded-[24px] bg-[#4040400F] p-3 relative group cursor-pointer transition-[background-color] duration-150 ease-out hover:bg-[#141414]/[0.09]';

export const MOBBIN_INNER_FRAME =
  'rounded-[20px] bg-white shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] p-5 flex flex-col justify-between overflow-hidden';

export const SEMANTIC_BADGE = {
  positive:
    'inline-flex items-center gap-1 rounded-full bg-[#141414] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#FFFFFF] tabular-nums',
  warning:
    'inline-flex items-center gap-1 rounded-full bg-[#4040400F] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#141414] tabular-nums',
  critical:
    'inline-flex items-center gap-1 rounded-full bg-[#4040400F] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#141414] tabular-nums',
  neutral:
    'inline-flex items-center gap-1 rounded-full bg-[#4040400F] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#707070] tabular-nums',
} as const;
