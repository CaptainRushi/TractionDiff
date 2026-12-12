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
