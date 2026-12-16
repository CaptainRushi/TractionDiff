import { rgb, type PDFPage, type RGB } from 'pdf-lib';

// A4 geometry in PostScript points (595.28 x 841.89 pt)
export const A4_WIDTH = 595.28;
export const A4_HEIGHT = 841.89;
export const PDF_MARGIN = 44;
export const PDF_HEADER_CLEARANCE = 56;
export const PDF_FOOTER_CLEARANCE = 46;
export const PDF_CONTENT_WIDTH = A4_WIDTH - PDF_MARGIN * 2; // 507.28pt

export const PDF_COLORS = {
  ivory: rgb(0.980, 0.973, 0.961), // #FAF8F5
  white: rgb(1.000, 1.000, 1.000), // #FFFFFF
  stone: rgb(0.945, 0.937, 0.918), // #F1EFEA
  border: rgb(0.898, 0.878, 0.847), // #E5E0D8
  espresso: rgb(0.110, 0.106, 0.094), // #1C1B18
  slate: rgb(0.361, 0.345, 0.310), // #5C584F
  taupe: rgb(0.541, 0.518, 0.475), // #8A8479
  cobalt: rgb(0.208, 0.345, 0.659), // #3558A8
  cobaltTint: rgb(0.933, 0.949, 0.980), // #EEF2FA
  teal: rgb(0.165, 0.482, 0.435), // #2A7B6F
  tealTint: rgb(0.918, 0.957, 0.949), // #EAF4F2
  marigold: rgb(0.898, 0.663, 0.231), // #E5A93B
  marigoldTint: rgb(0.992, 0.965, 0.906), // #FDF6E7
  marigoldText: rgb(0.537, 0.376, 0.078), // #896014
  coral: rgb(0.878, 0.353, 0.227), // #E05A3A
  coralTint: rgb(0.988, 0.933, 0.922), // #FCEEEB
  coralText: rgb(0.706, 0.255, 0.157), // #B44128
} as const;

export function scoreColors(score: number): { fg: RGB; tint: RGB } {
  if (score >= 75) return { fg: PDF_COLORS.teal, tint: PDF_COLORS.tealTint };
  if (score >= 50) return { fg: PDF_COLORS.marigoldText, tint: PDF_COLORS.marigoldTint };
  return { fg: PDF_COLORS.coralText, tint: PDF_COLORS.coralTint };
}

/**
 * Draws the exact 2x2 TractionDiff Swiss geometric brand mark natively using vector primitives.
 * Top-left (x, y) is the visual top-left of the `size x size` square.
 */
export function drawTractionDiffMark(page: PDFPage, x: number, yTop: number, size: number) {
  const s = size / 40;
  // Note: pdf-lib drawSvgPath uses (x, y) as top-left of SVG coordinate space when y increases downward in SVG path.
  // 1. Top-left Cobalt D-shape: M19 1H10a9 9 0 0 0 0 18h9V1Z
  page.drawSvgPath('M 19 1 H 10 A 9 9 0 0 0 10 19 H 19 V 1 Z', {
    x,
    y: yTop,
    scale: s,
    color: PDF_COLORS.cobalt,
  });

  // 2. Top-right Teal circle (cx=30, cy=10, r=9)
  page.drawCircle({
    x: x + 30 * s,
    y: yTop - 10 * s,
    size: 9 * s,
    color: PDF_COLORS.teal,
  });

  // 3. Bottom-left Marigold circle (cx=10, cy=30, r=9)
  page.drawCircle({
    x: x + 10 * s,
    y: yTop - 30 * s,
    size: 9 * s,
    color: PDF_COLORS.marigold,
  });

  // 4. Bottom-right Terracotta Coral rounded square (x=21, y=21, w=18, h=18, rx=5)
  page.drawSvgPath(
    'M 26 21 H 34 A 5 5 0 0 1 39 26 V 34 A 5 5 0 0 1 34 39 H 26 A 5 5 0 0 1 21 34 V 26 A 5 5 0 0 1 26 21 Z',
    {
      x,
      y: yTop,
      scale: s,
      color: PDF_COLORS.coral,
    },
  );
}
