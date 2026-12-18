import { afterEach, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/session', () => ({ getGitHubOAuthToken: vi.fn(async () => null) }));
vi.mock('@/lib/clients/github', () => ({
  GitHubAuthError: class extends Error {},
  isSafeRepoArtifact: (path: string) => !path.startsWith('.env'),
  listRepoTree: vi.fn(async (token: string | null) => {
    expect(token).toBeNull();
    return {
      defaultBranch: 'main',
      paths: ['README.md', 'package.json', 'tests/app.test.ts'],
      truncated: false,
      repoMeta: null,
    };
  }),
  selectRepoFiles: vi.fn((paths: string[]) => paths),
  fetchRepoFiles: vi.fn(async () => ({
    files: [
      { path: 'package.json', content: '{"dependencies":{"next":"16.5.1"}}' },
      { path: 'tests/app.test.ts', content: 'expect(1).toBe(1);' },
    ],
    readme: '# Public Demo',
    truncated: false,
  })),
}));

import { fetchRepoFiles, listRepoTree } from '@/lib/clients/github';
import { scanRepository } from './github';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it('scans public repositories via unauthenticated Octokit when SUPABASE_SERVICE_ROLE_KEY is unset', async () => {
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
  const result = await scanRepository('acme/public-demo', 'user_1');
  expect(result.refs).toContain('package.json');
  expect(result.facts?.hasTests).toBe(true);
  expect(result.warnings).toEqual([]);
});

it('normalizes full GitHub URLs to owner/repo before querying GitHub', async () => {
  const result = await scanRepository('https://github.com/acme/public-demo.git', 'user_1');
  expect(listRepoTree).toHaveBeenCalledWith(null, 'acme/public-demo');
  expect(fetchRepoFiles).toHaveBeenCalledWith(null, 'acme/public-demo', expect.any(Array), 'main');
  expect(result.refs).toContain('package.json');
});
