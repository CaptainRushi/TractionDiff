import { describe, expect, it } from 'vitest';
import { normalizeGithubRepoInput, normalizeLiveUrlInput } from './source-input';

describe('source input normalization', () => {
  it('normalizes full GitHub URLs and .git suffixes into owner/repo', () => {
    expect(normalizeGithubRepoInput('https://github.com/CaptainRushi/TractionDiff')).toBe(
      'CaptainRushi/TractionDiff',
    );
    expect(normalizeGithubRepoInput('https://github.com/CaptainRushi/TractionDiff.git/')).toBe(
      'CaptainRushi/TractionDiff',
    );
    expect(normalizeGithubRepoInput('github.com/CaptainRushi/TractionDiff/tree/main')).toBe(
      'CaptainRushi/TractionDiff',
    );
    expect(normalizeGithubRepoInput('CaptainRushi/TractionDiff')).toBe('CaptainRushi/TractionDiff');
    expect(normalizeGithubRepoInput('   ')).toBeUndefined();
  });

  it('adds https:// to bare hostnames cleanly', () => {
    expect(normalizeLiveUrlInput('tractiondiff.dev')).toBe('https://tractiondiff.dev');
    expect(normalizeLiveUrlInput('https://tractiondiff.dev/pricing')).toBe(
      'https://tractiondiff.dev/pricing',
    );
    expect(normalizeLiveUrlInput('')).toBeUndefined();
  });
});
