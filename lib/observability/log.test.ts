import { describe, expect, it } from 'vitest';
import { sanitizeLogFields } from './log';

describe('sanitizeLogFields', () => {
  it('redacts sensitive keys', () => {
    const result = sanitizeLogFields({
      provider: 'stripe',
      email: 'buyer@example.com',
      apiToken: 'secret',
      projectContent: 'source code',
    });
    expect(result.provider).toBe('stripe');
    expect(JSON.stringify(result)).not.toContain('buyer@example.com');
    expect(JSON.stringify(result)).not.toContain('source code');
  });

  it('keeps primitives, truncates long strings and drops nested data', () => {
    const result = sanitizeLogFields({
      count: 2,
      ok: true,
      long: 'x'.repeat(500),
      nested: { secret: 'x' },
      list: [1, 2],
    });
    expect(result.count).toBe(2);
    expect(result.ok).toBe(true);
    expect(String(result.long)).toHaveLength(203);
    expect(result.nested).toBe('[omitted]');
    expect(result.list).toBe('[omitted]');
  });
});
