import { describe, expect, it } from 'vitest';
import { deriveHeroCopy, redactSecrets, truncate } from './text';

describe('truncate', () => {
  it('keeps short text unchanged', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('cuts long text to the budget and marks it', () => {
    const result = truncate('x'.repeat(500), 100);
    expect(result.length).toBeLessThanOrEqual(100);
    expect(result.endsWith('…[truncated]')).toBe(true);
  });

  it('never exceeds a budget smaller than the marker', () => {
    expect(truncate('x'.repeat(500), 3)).toBe('xxx');
    expect(truncate('hello', 0)).toBe('');
  });
});

describe('redactSecrets', () => {  it('removes common key shapes', () => {
    const openai = `sk-${'a'.repeat(24)}`;
    const github = `ghp_${'b'.repeat(24)}`;
    const aws = 'AKIAABCDEFGHIJKLMNOP';
    const text = redactSecrets(`a ${openai} b ${github} c ${aws}`);
    expect(text).not.toContain(openai);
    expect(text).not.toContain(github);
    expect(text).not.toContain(aws);
    expect(text).toContain('[REDACTED SECRET]');
  });

  it('removes private key blocks and assignment values', () => {
    const pem = '-----BEGIN RSA PRIVATE KEY-----\nabc\n-----END RSA PRIVATE KEY-----';
    expect(redactSecrets(pem)).toBe('[REDACTED PRIVATE KEY]');
    expect(redactSecrets('api_key = "abcdefgh1234"')).toBe('api_key = "[REDACTED]"');
  });

  it('leaves ordinary prose alone', () => {
    expect(redactSecrets('The token bucket limits requests.')).toBe(
      'The token bucket limits requests.',
    );
  });
});

describe('deriveHeroCopy', () => {
  it('prefers the first homepage heading and its first paragraph', () => {
    const web = '### https://acme.dev/\n# Ship faster\nWe help founders find buyers.\n';
    expect(deriveHeroCopy(web, '')).toEqual({
      hero: 'Ship faster',
      subheadline: 'We help founders find buyers.',
    });
  });

  it('falls back to the README when there is no web context', () => {
    const repo = '### README\n# TractionDiff\nFind what buyers complain about.\n### src/x.ts\ncode';
    expect(deriveHeroCopy('', repo)).toEqual({
      hero: 'TractionDiff',
      subheadline: 'Find what buyers complain about.',
    });
  });

  it('returns nulls when nothing is readable', () => {
    expect(deriveHeroCopy('', '')).toEqual({ hero: null, subheadline: null });
  });

  it('reads the actual README filename emitted by modular scans', () => {
    expect(deriveHeroCopy('', '### readme.md\n# Actual product heading\nA concrete description of the product.')).toEqual({
      hero: 'Actual product heading', subheadline: 'A concrete description of the product.',
    });
  });
});

