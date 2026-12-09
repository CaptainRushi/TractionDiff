import { describe, expect, it } from 'vitest';
import { truncate } from './text';

describe('truncate', () => {
  it('keeps short text unchanged', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('cuts long text to the budget and marks it', () => {
    const result = truncate('x'.repeat(500), 100);
    expect(result.length).toBeLessThanOrEqual(100);
    expect(result.endsWith('…[truncated]')).toBe(true);
  });

  it('returns empty for a zero budget', () => {
    expect(truncate('hello', 0)).toBe('');
  });
});
