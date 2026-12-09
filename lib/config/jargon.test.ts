import { describe, expect, it } from 'vitest';
import { flagJargon } from './jargon';

describe('flagJargon', () => {
  it('finds banned terms case-insensitively', () => {
    expect(flagJargon('A Seamless and POWERFUL tool')).toEqual(['seamless', 'powerful']);
  });

  it('leaves plain copy alone', () => {
    expect(flagJargon('Find the buyers who already have this problem.')).toEqual([]);
  });
});
