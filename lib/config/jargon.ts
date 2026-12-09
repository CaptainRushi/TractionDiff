// Words the product itself must never use (docs/05 shared preamble).
export const BANNED_TERMS = [
  'seamless',
  'ai-powered',
  'streamline',
  'all-in-one',
  'revolutionary',
  'cutting-edge',
  'next-gen',
  'leverage',
  'unlock',
  'elevate',
  'game-changing',
  'robust',
  'powerful',
  'effortless',
  'supercharge',
  'empower',
  'journey',
] as const;

export function flagJargon(text: string): string[] {
  const lower = text.toLowerCase();
  return BANNED_TERMS.filter((term) => lower.includes(term));
}
