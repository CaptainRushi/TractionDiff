import { describe, expect, it } from 'vitest';
import { selectRepoFiles } from './github';

describe('selectRepoFiles', () => {
  const paths = [
    'README.md',
    'package.json',
    'node_modules/x/index.js',
    'package-lock.json',
    '.env.local',
    'src/app.ts',
    'app/page.tsx',
    'public/logo.png',
    'src/app.test.ts',
    'docs/guide.md',
  ];

  it('ranks high-signal files first and skips secrets, lockfiles, deps and binaries', () => {
    const selected = selectRepoFiles(paths, 5);
    expect(selected.slice(0, 2)).toEqual(['README.md', 'package.json']);
    expect(selected).toContain('src/app.ts');
    for (const skipped of ['node_modules/x/index.js', 'package-lock.json', '.env.local', 'public/logo.png']) {
      expect(selected).not.toContain(skipped);
    }
  });

  it('respects the limit', () => {
    expect(selectRepoFiles(paths, 3)).toHaveLength(3);
  });
});
