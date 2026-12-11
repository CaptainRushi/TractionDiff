import { expect, it } from 'vitest';
import { listRepoTree, selectRepoFiles, fetchRepoFiles } from '@/lib/clients/github';
import { probeWebsite } from '@/lib/clients/website-probe';
import { LIMITS } from '@/lib/config/limits';

it.skipIf(process.env.RUN_LIVE_SCANNER !== '1')('reads a real public repo and probes a real HTTPS URL', async () => {
  const [repo, website] = await Promise.all([
    (async () => {
      const repo = 'sindresorhus/is';
      const tree = await listRepoTree(null, repo);
      const paths = selectRepoFiles(tree.paths);
      const result = await fetchRepoFiles(null, repo, paths, tree.defaultBranch);
      expect(paths.length).toBeLessThanOrEqual(LIMITS.MAX_REPO_FILES);
      expect(result.files.length).toBeGreaterThan(0);
      return { selected: paths.length, readable: result.files.length + (result.readme ? 1 : 0) };
    })(),
    probeWebsite('https://example.com'),
  ]);
  expect(website.status).toBe(200);
  expect(website.https).toBe(true);
  console.log({ repo, website: { url: website.url, status: website.status, https: website.https } });
}, 45_000);
