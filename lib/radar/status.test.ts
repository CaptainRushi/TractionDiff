import { describe, expect, it } from 'vitest';
import { canTransition } from './status';

describe('canTransition', () => {
  it('allows the documented transitions', () => {
    expect(canTransition('new', 'copied')).toBe(true);
    expect(canTransition('new', 'replied')).toBe(true);
    expect(canTransition('new', 'dismissed')).toBe(true);
    expect(canTransition('copied', 'replied')).toBe(true);
    expect(canTransition('copied', 'dismissed')).toBe(true);
  });

  it('rejects backwards and terminal moves', () => {
    expect(canTransition('copied', 'new')).toBe(false);
    expect(canTransition('replied', 'new')).toBe(false);
    expect(canTransition('dismissed', 'copied')).toBe(false);
  });
});
