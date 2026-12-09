import { describe, expect, it } from 'vitest';
import { isWithinDays } from './recency';

const now = Date.parse('2026-12-09T12:00:00Z');

describe('isWithinDays', () => {
  it('keeps an unknown date', () => {
    expect(isWithinDays(null, 7, now)).toBe(true);
  });

  it('keeps a recent date and drops an old one', () => {
    expect(isWithinDays('2026-12-08T12:00:00Z', 7, now)).toBe(true);
    expect(isWithinDays('2026-11-01T12:00:00Z', 7, now)).toBe(false);
  });

  it('drops an unparseable date', () => {
    expect(isWithinDays('not a date', 7, now)).toBe(false);
  });
});
