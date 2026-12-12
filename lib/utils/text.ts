const SECRET_PATTERNS: [RegExp, string][] = [
  [
    /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
    '[REDACTED PRIVATE KEY]',
  ],
  [
    /\b(sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AIza[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g,
    '[REDACTED SECRET]',
  ],
  [/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, '[REDACTED JWT]'],
  [
    /((?:api[_-]?key|secret|token|password)\s*[:=]\s*["'])[^"'\s]{8,}(["'])/gi,
    '$1[REDACTED]$2',
  ],
];

export function redactSecrets(text: string): string {
  let result = text;
  for (const [pattern, replacement] of SECRET_PATTERNS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

export function truncate(text: string, maxChars: number): string {
  if (maxChars <= 0) return '';
  if (text.length <= maxChars) return text;
  const marker = '\n…[truncated]';
  if (maxChars <= marker.length) return text.slice(0, maxChars);
  return text.slice(0, maxChars - marker.length) + marker;
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

function firstHeading(lines: string[]): { hero: string | null; subheadline: string | null } {
  const heroIndex = lines.findIndex((line) => /^#{1,2}\s+\S/.test(line));
  const hero =
    heroIndex >= 0 ? lines[heroIndex].replace(/^#{1,2}\s+/, '').trim() : (lines[0] ?? '');
  if (!hero) return { hero: null, subheadline: null };
  const sub =
    lines
      .slice(heroIndex + 1)
      .find((line) => !line.startsWith('#') && !line.startsWith('![') && line.length >= 20) ?? null;
  return { hero: hero.slice(0, 200), subheadline: sub ? sub.slice(0, 300) : null };
}

// Original hero/subheadline from already-fetched context: homepage first, README fallback.
export function deriveHeroCopy(
  webContext: string,
  repoContext: string,
): { hero: string | null; subheadline: string | null } {
  const firstWebPage = webContext.split(/\n\n(?=### )/)[0] ?? '';
  const webBody = firstWebPage.replace(/^###\s+\S+\n/, '');
  const readme = repoContext.match(/### README(?:\.(?:md|mdx|txt))?\n([\s\S]*?)(?=\n### |$)/i)?.[1] ?? '';

  for (const source of [webBody, readme]) {
    const lines = source
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;
    const result = firstHeading(lines);
    if (result.hero) return result;
  }
  return { hero: null, subheadline: null };
}
