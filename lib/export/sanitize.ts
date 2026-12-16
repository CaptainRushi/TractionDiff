import type { PDFFont } from 'pdf-lib';

const GLYPH_REPLACEMENTS: Record<string, string> = {
  '\u2018': "'",
  '\u2019': "'",
  '\u201A': ',',
  '\u201C': '"',
  '\u201D': '"',
  '\u201E': '"',
  '\u2013': '-',
  '\u2014': '--',
  '\u2015': '--',
  '\u2026': '...',
  '\u2022': '*',
  '\u00B7': '*',
  '\u2192': '[->]',
  '\u2190': '[<-]',
  '\u2194': '[<->]',
  '\u2713': '[OK]',
  '\u2714': '[OK]',
  '\u2705': '[OK]',
  '\u2717': '[X]',
  '\u2718': '[X]',
  '\u274C': '[X]',
  '\u26A0': '[!]',
  '\u2757': '[!]',
  '\u00A0': ' ',
  '\u200B': '',
  '\u200D': '',
  '\uFE0F': '',
};

const EMOJI_LABELS: Array<[RegExp, string]> = [
  [/[\u{1F680}\u{1F525}\u{26A1}\u{2728}]/gu, '[!]'],
  [/[\u{1F44D}\u{1F389}\u{1F7E2}]/gu, '[OK]'],
  [/[\u{1F6A8}\u{1F534}\u{26D4}]/gu, '[!]'],
];

export function buildSafeExportFilename(projectName: string, ext: 'pdf' | 'md' | 'json'): string {
  const safeSlug = projectName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'report';
  const dateStamp = new Date().toISOString().slice(0, 10);
  return `tractiondiff-${safeSlug}-${dateStamp}.${ext}`;
}

export function sanitizeTextForPdf(input: string, font?: PDFFont): string {
  let normalized = input.replace(/\r\n?/g, '\n').replace(/\t/g, '  ');
  for (const [pattern, replacement] of EMOJI_LABELS) {
    normalized = normalized.replace(pattern, replacement);
  }

  let out = '';
  for (const ch of normalized) {
    if (ch === '\n') {
      out += ch;
      continue;
    }
    const mapped = GLYPH_REPLACEMENTS[ch];
    if (mapped !== undefined) {
      out += mapped;
      continue;
    }
    const code = ch.codePointAt(0) ?? 0;
    // Replace remaining surrogate-pair emojis (> U+FFFF) with clean space/ASCII marker.
    if (code > 0xffff) {
      continue;
    }
    if (code < 0x20 || (code >= 0x7f && code <= 0x9f)) {
      continue;
    }
    if (font) {
      try {
        font.encodeText(ch);
        out += ch;
      } catch {
        // Skip glyphs absent from the embedded font subset so pdf-lib never throws.
      }
      continue;
    }
    if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa1 && code <= 0xff)) {
      out += ch;
    }
  }
  return out.replace(/[ ]{2,}\n/g, '\n');
}

export const sanitizePdfText = sanitizeTextForPdf;
