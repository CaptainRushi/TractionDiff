export function truncate(text: string, maxChars: number): string {
  if (maxChars <= 0) return '';
  if (text.length <= maxChars) return text;
  const marker = '\n…[truncated]';
  return text.slice(0, Math.max(0, maxChars - marker.length)) + marker;
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
