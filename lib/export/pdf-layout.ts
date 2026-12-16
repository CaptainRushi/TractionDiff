import { readFile } from 'node:fs/promises';
import path from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, type PDFFont, type PDFPage, type RGB } from 'pdf-lib';
import {
  A4_HEIGHT,
  A4_WIDTH,
  PDF_COLORS,
  PDF_CONTENT_WIDTH,
  PDF_FOOTER_CLEARANCE,
  PDF_HEADER_CLEARANCE,
  PDF_MARGIN,
} from './pdf-theme';
import { sanitizeTextForPdf } from './sanitize';

export interface PdfFontSet {
  sansRegular: PDFFont;
  sansSemiBold: PDFFont;
  sansBold: PDFFont;
  monoRegular: PDFFont;
  monoMedium: PDFFont;
}

interface FontBytes {
  sansRegular: Uint8Array;
  sansSemiBold: Uint8Array;
  sansBold: Uint8Array;
  monoRegular: Uint8Array;
  monoMedium: Uint8Array;
}

let cachedFontBytes: Promise<FontBytes> | null = null;

function loadFontBytes(): Promise<FontBytes> {
  if (cachedFontBytes) return cachedFontBytes;
  const dir = path.join(process.cwd(), 'lib', 'export', 'fonts');
  cachedFontBytes = Promise.all([
    readFile(path.join(dir, 'PlusJakartaSans-Regular.ttf')),
    readFile(path.join(dir, 'PlusJakartaSans-SemiBold.ttf')),
    readFile(path.join(dir, 'PlusJakartaSans-Bold.ttf')),
    readFile(path.join(dir, 'JetBrainsMono-Regular.ttf')),
    readFile(path.join(dir, 'JetBrainsMono-Medium.ttf')),
  ]).then(([sansRegular, sansSemiBold, sansBold, monoRegular, monoMedium]) => ({
    sansRegular,
    sansSemiBold,
    sansBold,
    monoRegular,
    monoMedium,
  }));
  return cachedFontBytes;
}

export class PdfDocumentBuilder {
  readonly doc: PDFDocument;
  readonly fonts: PdfFontSet;
  page: PDFPage;
  y: number;
  private pageIndex = 0;

  private constructor(doc: PDFDocument, fonts: PdfFontSet) {
    this.doc = doc;
    this.fonts = fonts;
    this.page = doc.addPage([A4_WIDTH, A4_HEIGHT]);
    this.y = A4_HEIGHT - PDF_MARGIN;
  }

  static async create(): Promise<PdfDocumentBuilder> {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const bytes = await loadFontBytes();
    const [sansRegular, sansSemiBold, sansBold, monoRegular, monoMedium] = await Promise.all([
      doc.embedFont(bytes.sansRegular, { subset: true }),
      doc.embedFont(bytes.sansSemiBold, { subset: true }),
      doc.embedFont(bytes.sansBold, { subset: true }),
      doc.embedFont(bytes.monoRegular, { subset: true }),
      doc.embedFont(bytes.monoMedium, { subset: true }),
    ]);
    return new PdfDocumentBuilder(doc, {
      sansRegular,
      sansSemiBold,
      sansBold,
      monoRegular,
      monoMedium,
    });
  }

  newPage(): void {
    this.page = this.doc.addPage([A4_WIDTH, A4_HEIGHT]);
    this.pageIndex += 1;
    this.y = A4_HEIGHT - PDF_HEADER_CLEARANCE;
  }

  ensureSpace(neededHeight: number): boolean {
    if (this.y - neededHeight < PDF_FOOTER_CLEARANCE) {
      this.newPage();
      return true;
    }
    return false;
  }

  wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
    const safe = sanitizeTextForPdf(text, font);
    const paragraphs = safe.split('\n');
    const lines: string[] = [];

    for (const para of paragraphs) {
      if (!para.trim()) {
        lines.push('');
        continue;
      }
      const words = para.split(/\s+/);
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
          current = candidate;
          continue;
        }
        if (current) {
          lines.push(current);
          current = '';
        }
        if (font.widthOfTextAtSize(word, size) <= maxWidth) {
          current = word;
        } else {
          let slice = '';
          for (const ch of word) {
            const next = slice + ch;
            if (font.widthOfTextAtSize(next, size) > maxWidth && slice) {
              lines.push(slice);
              slice = ch;
            } else {
              slice = next;
            }
          }
          current = slice;
        }
      }
      if (current) lines.push(current);
    }
    return lines;
  }

  drawTextLines(
    lines: string[],
    opts: { x?: number; font: PDFFont; size: number; color: RGB; lineHeight?: number },
  ): void {
    const x = opts.x ?? PDF_MARGIN;
    const lh = opts.lineHeight ?? opts.size * 1.42;
    for (const line of lines) {
      this.ensureSpace(lh);
      if (line) {
        this.page.drawText(sanitizeTextForPdf(line, opts.font), {
          x,
          y: this.y - opts.size,
          size: opts.size,
          font: opts.font,
          color: opts.color,
        });
      }
      this.y -= lh;
    }
  }

  drawParagraph(
    text: string,
    opts?: { font?: PDFFont; size?: number; color?: RGB; maxWidth?: number; gapAfter?: number },
  ): void {
    const font = opts?.font ?? this.fonts.sansRegular;
    const size = opts?.size ?? 9.5;
    const color = opts?.color ?? PDF_COLORS.espresso;
    const maxWidth = opts?.maxWidth ?? PDF_CONTENT_WIDTH;
    const lines = this.wrapText(text, font, size, maxWidth);
    this.drawTextLines(lines, { font, size, color });
    this.y -= opts?.gapAfter ?? 5;
  }

  drawSectionHeader(tagLine: string, title: string, accentColor: RGB = PDF_COLORS.cobalt): void {
    const titleLines = this.wrapText(title, this.fonts.sansBold, 13.5, PDF_CONTENT_WIDTH - 14);
    const headerHeight = 14 + titleLines.length * 18 + 8;
    // Never orphan a section heading at the bottom of a page (keepWithNext >= 90pt).
    this.ensureSpace(Math.max(92, headerHeight + 36));
    this.y -= 6;

    const topY = this.y;
    this.page.drawRectangle({
      x: PDF_MARGIN,
      y: topY - (headerHeight - 6),
      width: 3,
      height: headerHeight - 6,
      color: accentColor,
    });

    this.page.drawText(sanitizeTextForPdf(tagLine, this.fonts.monoMedium), {
      x: PDF_MARGIN + 10,
      y: topY - 8,
      size: 8,
      font: this.fonts.monoMedium,
      color: PDF_COLORS.taupe,
    });
    this.y -= 14;

    for (const line of titleLines) {
      this.page.drawText(sanitizeTextForPdf(line, this.fonts.sansBold), {
        x: PDF_MARGIN + 10,
        y: this.y - 13,
        size: 13.5,
        font: this.fonts.sansBold,
        color: PDF_COLORS.espresso,
      });
      this.y -= 18;
    }
    this.y -= 6;
  }

  drawSubHeading(title: string, color: RGB = PDF_COLORS.cobalt): void {
    const lines = this.wrapText(title, this.fonts.sansSemiBold, 10.5, PDF_CONTENT_WIDTH);
    this.ensureSpace(lines.length * 15 + 24);
    this.y -= 4;
    this.drawTextLines(lines, { font: this.fonts.sansSemiBold, size: 10.5, color, lineHeight: 15 });
    this.y -= 2;
  }

  drawCalloutCard(opts: {
    title?: string;
    lines: string[];
    accentColor?: RGB;
    fillColor?: RGB;
    borderColor?: RGB;
    monoPrefix?: string;
  }): void {
    const padX = 12;
    const padY = 10;
    const innerWidth = PDF_CONTENT_WIDTH - padX * 2 - 4;
    const wrappedRows: { text: string; bold: boolean }[] = [];

    if (opts.monoPrefix) {
      for (const l of this.wrapText(opts.monoPrefix, this.fonts.monoMedium, 8, innerWidth)) {
        wrappedRows.push({ text: l, bold: false });
      }
    }
    if (opts.title) {
      for (const l of this.wrapText(opts.title, this.fonts.sansSemiBold, 10, innerWidth)) {
        wrappedRows.push({ text: l, bold: true });
      }
    }
    for (const raw of opts.lines) {
      for (const l of this.wrapText(raw, this.fonts.sansRegular, 9, innerWidth)) {
        wrappedRows.push({ text: l, bold: false });
      }
    }

    const lineH = 13;
    const cardHeight = padY * 2 + wrappedRows.length * lineH;
    const maxSinglePage = A4_HEIGHT - PDF_HEADER_CLEARANCE - PDF_FOOTER_CLEARANCE - 12;

    if (cardHeight <= maxSinglePage) {
      this.ensureSpace(cardHeight + 8);
      const topY = this.y;
      this.page.drawRectangle({
        x: PDF_MARGIN,
        y: topY - cardHeight,
        width: PDF_CONTENT_WIDTH,
        height: cardHeight,
        color: opts.fillColor ?? PDF_COLORS.white,
        borderColor: opts.borderColor ?? PDF_COLORS.border,
        borderWidth: 0.75,
      });
      if (opts.accentColor) {
        this.page.drawRectangle({
          x: PDF_MARGIN,
          y: topY - cardHeight,
          width: 3,
          height: cardHeight,
          color: opts.accentColor,
        });
      }
      let cursor = topY - padY;
      for (let i = 0; i < wrappedRows.length; i++) {
        const row = wrappedRows[i];
        const isMono = Boolean(opts.monoPrefix && i === 0);
        const font = isMono
          ? this.fonts.monoMedium
          : row.bold
            ? this.fonts.sansSemiBold
            : this.fonts.sansRegular;
        const size = isMono ? 8 : row.bold ? 10 : 9;
        const color = isMono ? PDF_COLORS.taupe : PDF_COLORS.espresso;
        if (row.text) {
          this.page.drawText(sanitizeTextForPdf(row.text, font), {
            x: PDF_MARGIN + padX + 2,
            y: cursor - size,
            size,
            font,
            color,
          });
        }
        cursor -= lineH;
      }
      this.y -= cardHeight + 8;
      return;
    }

    // Fallback for oversized cards: split cleanly as sequential lines.
    if (opts.title) this.drawSubHeading(opts.title, opts.accentColor ?? PDF_COLORS.espresso);
    for (const line of opts.lines) this.drawParagraph(line, { size: 9 });
  }

  drawLockedBlockCard(blockNum: string, title: string): void {
    const tag = `[BLOCK ${blockNum} | ${title.toUpperCase()} | STATUS: LOCKED]`;
    const msg =
      'Locked on Free Teaser. Unlock Validation Pass ($29 one-time) in TractionDiff to include full data in PDF/Markdown exports.';
    const tagLines = this.wrapText(tag, this.fonts.monoMedium, 8, PDF_CONTENT_WIDTH - 24);
    const msgLines = this.wrapText(msg, this.fonts.sansRegular, 8.8, PDF_CONTENT_WIDTH - 24);
    const height = Math.max(54, 18 + tagLines.length * 11 + msgLines.length * 12);

    this.ensureSpace(height + 8);
    const topY = this.y;
    this.page.drawRectangle({
      x: PDF_MARGIN,
      y: topY - height,
      width: PDF_CONTENT_WIDTH,
      height,
      color: PDF_COLORS.stone,
      borderColor: PDF_COLORS.border,
      borderWidth: 0.75,
    });
    this.page.drawRectangle({
      x: PDF_MARGIN,
      y: topY - height,
      width: 3,
      height,
      color: PDF_COLORS.taupe,
    });

    let cursor = topY - 10;
    for (const l of tagLines) {
      this.page.drawText(sanitizeTextForPdf(l, this.fonts.monoMedium), {
        x: PDF_MARGIN + 12,
        y: cursor - 8,
        size: 8,
        font: this.fonts.monoMedium,
        color: PDF_COLORS.taupe,
      });
      cursor -= 11;
    }
    cursor -= 3;
    for (const l of msgLines) {
      this.page.drawText(sanitizeTextForPdf(l, this.fonts.sansRegular), {
        x: PDF_MARGIN + 12,
        y: cursor - 8.8,
        size: 8.8,
        font: this.fonts.sansRegular,
        color: PDF_COLORS.slate,
      });
      cursor -= 12;
    }
    this.y -= height + 8;
  }

  drawCodeBlock(lang: string, code: string): void {
    const innerWidth = PDF_CONTENT_WIDTH - 24;
    const rawCodeLines = code.split('\n');
    const wrapped: string[] = [];
    for (const rawLine of rawCodeLines) {
      const parts = this.wrapText(rawLine, this.fonts.monoRegular, 8.5, innerWidth);
      wrapped.push(...(parts.length ? parts : ['']));
    }
    const lineH = 11.5;
    const fenceLineH = 12;

    let idx = 0;
    let isFirstSlice = true;

    while (idx < wrapped.length || isFirstSlice) {
      const available = this.y - PDF_FOOTER_CLEARANCE - 16;
      const minNeeded = (isFirstSlice ? fenceLineH : 0) + lineH + 22;
      if (available < minNeeded) {
        this.newPage();
      }
      const usable = this.y - PDF_FOOTER_CLEARANCE - 16;
      const overhead = (isFirstSlice ? fenceLineH : 0) + fenceLineH + 14;
      const fitCount = Math.max(1, Math.floor((usable - overhead) / lineH));
      const slice = wrapped.slice(idx, idx + fitCount);
      const isLastSlice = idx + slice.length >= wrapped.length;

      const boxHeight =
        14 +
        (isFirstSlice ? fenceLineH : 0) +
        slice.length * lineH +
        (isLastSlice ? fenceLineH : 0);

      const topY = this.y;
      this.page.drawRectangle({
        x: PDF_MARGIN,
        y: topY - boxHeight,
        width: PDF_CONTENT_WIDTH,
        height: boxHeight,
        color: PDF_COLORS.stone,
        borderColor: PDF_COLORS.border,
        borderWidth: 0.75,
      });

      let cursor = topY - 8;
      if (isFirstSlice) {
        this.page.drawText(sanitizeTextForPdf(`\`\`\`${lang}`, this.fonts.monoMedium), {
          x: PDF_MARGIN + 12,
          y: cursor - 8,
          size: 8,
          font: this.fonts.monoMedium,
          color: PDF_COLORS.taupe,
        });
        cursor -= fenceLineH;
      }

      for (const line of slice) {
        if (line) {
          this.page.drawText(sanitizeTextForPdf(line, this.fonts.monoRegular), {
            x: PDF_MARGIN + 12,
            y: cursor - 8.5,
            size: 8.5,
            font: this.fonts.monoRegular,
            color: PDF_COLORS.espresso,
          });
        }
        cursor -= lineH;
      }

      if (isLastSlice) {
        this.page.drawText('```', {
          x: PDF_MARGIN + 12,
          y: cursor - 8,
          size: 8,
          font: this.fonts.monoMedium,
          color: PDF_COLORS.taupe,
        });
      }

      this.y -= boxHeight + 8;
      idx += slice.length;
      isFirstSlice = false;
      if (!isLastSlice) this.newPage();
    }
  }

  drawTable(
    headers: string[],
    rows: string[][],
    colFractions: number[],
    accentColor: RGB = PDF_COLORS.cobalt,
  ): void {
    if (!rows.length) return;
    const colWidths = colFractions.map((f) => f * PDF_CONTENT_WIDTH);
    const cellPadX = 6;
    const cellPadY = 5;
    const fontSize = 8.2;
    const lineH = 11;

    const drawHeaderRow = () => {
      const headerHeight = 22;
      this.ensureSpace(headerHeight + 24);
      const topY = this.y;
      this.page.drawRectangle({
        x: PDF_MARGIN,
        y: topY - headerHeight,
        width: PDF_CONTENT_WIDTH,
        height: headerHeight,
        color: PDF_COLORS.stone,
        borderColor: PDF_COLORS.border,
        borderWidth: 0.75,
      });
      this.page.drawRectangle({
        x: PDF_MARGIN,
        y: topY - 2,
        width: PDF_CONTENT_WIDTH,
        height: 2,
        color: accentColor,
      });
      let x = PDF_MARGIN;
      headers.forEach((h, i) => {
        const txt = this.wrapText(h, this.fonts.sansSemiBold, 8, colWidths[i] - cellPadX * 2)[0] ?? '';
        this.page.drawText(sanitizeTextForPdf(txt, this.fonts.sansSemiBold), {
          x: x + cellPadX,
          y: topY - 14,
          size: 8,
          font: this.fonts.sansSemiBold,
          color: PDF_COLORS.espresso,
        });
        x += colWidths[i];
      });
      this.y -= headerHeight;
    };

    drawHeaderRow();

    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const row = rows[rIdx];
      const wrappedCells = row.map((cell, cIdx) =>
        this.wrapText(cell, this.fonts.sansRegular, fontSize, colWidths[cIdx] - cellPadX * 2),
      );
      const maxLines = Math.max(1, ...wrappedCells.map((c) => c.length));
      const rowHeight = cellPadY * 2 + maxLines * lineH;

      if (this.ensureSpace(rowHeight)) {
        drawHeaderRow();
      }

      const topY = this.y;
      this.page.drawRectangle({
        x: PDF_MARGIN,
        y: topY - rowHeight,
        width: PDF_CONTENT_WIDTH,
        height: rowHeight,
        color: rIdx % 2 === 0 ? PDF_COLORS.white : PDF_COLORS.ivory,
        borderColor: PDF_COLORS.border,
        borderWidth: 0.5,
      });

      // Linear extraction order: draw every cell of row sequentially.
      let x = PDF_MARGIN;
      wrappedCells.forEach((cellLines, cIdx) => {
        let cellY = topY - cellPadY;
        for (const line of cellLines) {
          if (line) {
            this.page.drawText(sanitizeTextForPdf(line, this.fonts.sansRegular), {
              x: x + cellPadX,
              y: cellY - fontSize,
              size: fontSize,
              font: this.fonts.sansRegular,
              color: cIdx === 0 ? PDF_COLORS.espresso : PDF_COLORS.slate,
            });
          }
          cellY -= lineH;
        }
        x += colWidths[cIdx];
      });

      this.y -= rowHeight;
    }

    this.y -= 8;
  }

  /**
   * Draws 2-up or 3-up metric pills horizontally while emitting ALL text instructions
   * of Box 1 completely before Box 2 for unambiguous linear PDF text extraction.
   */
  drawMetricBoxesRow(
    boxes: Array<{ label: string; value: string; accentColor?: RGB; fillColor?: RGB }>,
  ): void {
    const gap = 10;
    const boxWidth = (PDF_CONTENT_WIDTH - gap * (boxes.length - 1)) / boxes.length;
    const boxHeight = 52;
    this.ensureSpace(boxHeight + 10);

    const topY = this.y;
    boxes.forEach((box, idx) => {
      const x = PDF_MARGIN + idx * (boxWidth + gap);
      this.page.drawRectangle({
        x,
        y: topY - boxHeight,
        width: boxWidth,
        height: boxHeight,
        color: box.fillColor ?? PDF_COLORS.white,
        borderColor: PDF_COLORS.border,
        borderWidth: 0.75,
      });
      if (box.accentColor) {
        this.page.drawRectangle({
          x,
          y: topY - 2.5,
          width: boxWidth,
          height: 2.5,
          color: box.accentColor,
        });
      }
      const labelLine = this.wrapText(`${box.label.toUpperCase()}:`, this.fonts.monoMedium, 7.5, boxWidth - 18)[0] ?? '';
      const valLine = this.wrapText(box.value, this.fonts.sansBold, 13, boxWidth - 18)[0] ?? '';
      this.page.drawText(sanitizeTextForPdf(labelLine, this.fonts.monoMedium), {
        x: x + 9,
        y: topY - 17,
        size: 7.5,
        font: this.fonts.monoMedium,
        color: PDF_COLORS.taupe,
      });
      this.page.drawText(sanitizeTextForPdf(valLine, this.fonts.sansBold), {
        x: x + 9,
        y: topY - 38,
        size: 13,
        font: this.fonts.sansBold,
        color: box.accentColor ?? PDF_COLORS.espresso,
      });
    });

    this.y -= boxHeight + 10;
  }

  finalize(meta: { projectName: string; scanDate: string; detectedStack: string[] }): Promise<Uint8Array> {
    this.doc.setTitle(sanitizeTextForPdf(`${meta.projectName} — 12-Block TractionDiff Dossier`, this.fonts.sansBold));
    this.doc.setAuthor('TractionDiff');
    this.doc.setSubject('12-Block SaaS GTM & Codebase Audit');
    this.doc.setKeywords(['TractionDiff', 'SaaS Audit', ...meta.detectedStack.slice(0, 12)]);
    this.doc.setCreationDate(new Date());

    const pages = this.doc.getPages();
    const total = pages.length;

    pages.forEach((p, idx) => {
      // Pages 2+: running hairline header
      if (idx > 0) {
        p.drawLine({
          start: { x: PDF_MARGIN, y: A4_HEIGHT - 36 },
          end: { x: A4_WIDTH - PDF_MARGIN, y: A4_HEIGHT - 36 },
          thickness: 0.5,
          color: PDF_COLORS.border,
        });
        const leftText = sanitizeTextForPdf(`TractionDiff Audit Report  |  ${meta.projectName}`, this.fonts.monoRegular);
        const rightText = sanitizeTextForPdf(meta.scanDate, this.fonts.monoRegular);
        p.drawText(leftText, {
          x: PDF_MARGIN,
          y: A4_HEIGHT - 28,
          size: 8,
          font: this.fonts.monoRegular,
          color: PDF_COLORS.taupe,
        });
        const rightW = this.fonts.monoRegular.widthOfTextAtSize(rightText, 8);
        p.drawText(rightText, {
          x: A4_WIDTH - PDF_MARGIN - rightW,
          y: A4_HEIGHT - 28,
          size: 8,
          font: this.fonts.monoRegular,
          color: PDF_COLORS.taupe,
        });
      }

      // All pages: hairline footer
      p.drawLine({
        start: { x: PDF_MARGIN, y: 34 },
        end: { x: A4_WIDTH - PDF_MARGIN, y: 34 },
        thickness: 0.5,
        color: PDF_COLORS.border,
      });
      p.drawText('CONFIDENTIAL · READ-ONLY AUDIT', {
        x: PDF_MARGIN,
        y: 20,
        size: 8,
        font: this.fonts.monoRegular,
        color: PDF_COLORS.taupe,
      });
      const pageLabel = `Page ${idx + 1} of ${total}`;
      const labelW = this.fonts.monoRegular.widthOfTextAtSize(pageLabel, 8);
      p.drawText(pageLabel, {
        x: A4_WIDTH - PDF_MARGIN - labelW,
        y: 20,
        size: 8,
        font: this.fonts.monoRegular,
        color: PDF_COLORS.taupe,
      });
    });

    return this.doc.save();
  }
}
