/**
 * Mobbin-inspired light editorial design system tokens for TractionDiff.
 * Pure white canvas, Zinc-100 card stages, Zinc-950 pill CTAs, and strict semantic badges.
 */

export const MOBBIN_COLORS = {
  canvas: '#FFFFFF',
  stage: '#F4F4F5',
  stageHover: '#EFEFF1',
  subtleSurface: '#FAFAFA',
  interactiveHover: '#E4E4E7',
  border: '#E4E4E7',
  borderActive: '#D4D4D8',
  ink: '#09090B',
  body: '#52525B',
  muted: '#71717A',
  placeholder: '#A1A1AA',
} as const;

export const PILL_PRIMARY =
  'rounded-full bg-[#09090B] text-white text-[13.5px] font-medium px-4 py-2 hover:bg-[#27272A] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out inline-flex items-center justify-center gap-2 cursor-pointer';

export const PILL_SECONDARY =
  'rounded-full bg-white border border-[#E4E4E7] text-[#09090B] text-[13.5px] font-medium px-4 py-2 hover:bg-[#F4F4F5] hover:border-[#D4D4D8] active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 ease-out inline-flex items-center justify-center gap-2 cursor-pointer';

export const MOBBIN_CARD_STAGE =
  'rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7]/80 p-3.5 relative group cursor-pointer transition-[background-color,border-color] duration-200 ease-out hover:bg-[#EFEFF1] hover:border-[#D4D4D8]';

export const MOBBIN_INNER_FRAME =
  'rounded-xl bg-white border border-[#E4E4E7] p-4 flex flex-col justify-between overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]';

export const SEMANTIC_BADGE = {
  positive:
    'inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#047857] tabular-nums',
  warning:
    'inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#B45309] tabular-nums',
  critical:
    'inline-flex items-center gap-1 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#B91C1C] tabular-nums',
  neutral:
    'inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#52525B] tabular-nums',
} as const;

export const MOBBIN_EASE = [0.23, 1, 0.32, 1] as const;
