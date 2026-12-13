import { LIMITS } from '@/lib/config/limits';
import { redactSecrets, truncate } from '@/lib/utils/text';
import { Octokit } from '@octokit/rest';

export class GitHubAuthError extends Error {}

export interface RepoFile {
  path: string;
  content: string;
}

const SKIP_PATH =
  /(^|\/)(node_modules|\.next|dist|build|coverage|vendor|\.git)\/|(^|\/)(credentials?|secrets?)(\/|$)|(^|\/)id_(rsa|dsa|ecdsa|ed25519)(\.|$)|(^|\/)\.[^/]+(\/|$)|(^|\/)(license|licence|copying|changelog|contributing|code_of_conduct)(\.[a-z]+)?$|(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?)$|\.(lock|lockb|map|min\.js|min\.css)$|\.(env|pem|key|p12|pfx|crt|cer)(\.|$)|\.(png|jpe?g|gif|svg|ico|webp|mp4|mp3|pdf|zip|tar|gz|woff2?|ttf|eot)$/i;

const PATH_SCORES: [RegExp, number][] = [
  [/^readme(\.(md|mdx|txt))?$/i, 100],
  [/^package\.json$/i, 95],
  [/(^|\/)(schema|migrations?)\/|\.sql$|prisma/i, 90],
  [/(^|\/)app\/|(^|\/)src\/|(^|\/)lib\/|(^|\/)server\//i, 70],
  [/(^|\/)pages\/|route\.(ts|tsx|js)$/i, 65],
  [/(^|\/)components?\/|(^|\/)ui\//i, 50],
  [/\.(md|mdx)$/i, 40],
  [/\.(test|spec)\.(ts|tsx|js|jsx)$/i, 20],
  [/\.(json|ya?ml|toml)$/i, 60],
];

export function selectRepoFiles(
  paths: string[],
  limit: number = LIMITS.MAX_REPO_FILES,
): string[] {
  return paths
    .filter((path) => !SKIP_PATH.test(path))
    .map((path) => {
      let score = 10;
      for (const [pattern, value] of PATH_SCORES) {
        if (pattern.test(path)) score = Math.max(score, value);
      }
      score -= Math.min(15, path.split('/').length - 1);
      return { path, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.path);
}

export function isSafeRepoArtifact(path: string) {
  return !path.includes('\\') && !path.includes('%') && !/[\p{Cc}:]/u.test(path)
    && path.split('/').every((part) => part && part !== '.' && part !== '..')
    && !SKIP_PATH.test(path)
    && !/(?:^|[./_-])(?:secrets?|credentials?|tokens?|private[-_]?keys?)(?:[./_-]|$)/i.test(path);
}

function isAuthError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error as { status?: unknown }).status === 401
  );
}

function parseRepo(repo: string): { owner: string; name: string } {
  const [owner, name, extra] = repo.split('/');
  if (!owner || !name || extra) throw new Error('Repo must be owner/name');
  return { owner, name };
}

function client(token: string | null) {
  return new Octokit(token ? { auth: token } : {});
}

export interface RepoMetadata {
  description: string | null;
  topics: string[];
  stargazersCount: number;
  language: string | null;
  homepage: string | null;
}

export async function listRepoTree(
  token: string | null,
  repo: string,
): Promise<{
  paths: string[];
  defaultBranch: string;
  truncated: boolean;
  repoMeta: RepoMetadata;
}> {
  const { owner, name } = parseRepo(repo);
  const octokit = client(token);
  try {
    const { data: meta } = await octokit.repos.get({ owner, repo: name });
    const { data: tree } = await octokit.git.getTree({
      owner,
      repo: name,
      tree_sha: meta.default_branch,
      recursive: 'true',
    });
    const allPaths = tree.tree
      .filter(
        (entry) =>
          entry.type === 'blob' &&
          entry.path &&
          (entry.size ?? 0) <= LIMITS.MAX_REPO_CONTEXT_CHARS,
      )
      .map((entry) => entry.path as string);
    // Safety cap on the Inngest step payload; selection only needs the top files.
    const maxTreePaths = 5_000;
    const paths = allPaths.slice(0, maxTreePaths);
    return {
      paths,
      defaultBranch: meta.default_branch,
      truncated: Boolean(tree.truncated) || allPaths.length > paths.length,
      repoMeta: {
        description: meta.description ?? null,
        topics: Array.isArray(meta.topics) ? meta.topics.slice(0, 12) : [],
        stargazersCount: meta.stargazers_count ?? 0,
        language: meta.language ?? null,
        homepage: meta.homepage ?? null,
      },
    };
  } catch (error) {
    if (isAuthError(error)) throw new GitHubAuthError('GitHub token expired');
    throw error;
  }
}

export async function fetchRepoFiles(
  token: string | null,
  repo: string,
  paths: string[],
  ref: string,
): Promise<{ files: RepoFile[]; readme: string | null; truncated: boolean }> {
  const { owner, name } = parseRepo(repo);
  const octokit = client(token);
  let truncated = false;

  const results = await Promise.allSettled(
    paths.slice(0, LIMITS.MAX_REPO_FILES).map(async (path) => {
      const { data } = await octokit.repos.getContent({ owner, repo: name, path, ref });
      if (Array.isArray(data) || !('content' in data)) throw new Error(`Not a file: ${path}`);
      const content = redactSecrets(Buffer.from(data.content, 'base64').toString('utf8'));
      if (content.length > LIMITS.MAX_FILE_CHARS) truncated = true;
      return { path, content: truncate(content, LIMITS.MAX_FILE_CHARS) };
    }),
  );

  const files: RepoFile[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') files.push(result.value);
  }

  const readmeFile = files.find((file) => /^readme(\.(md|mdx|txt))?$/i.test(file.path));
  return {
    files: files.filter((file) => file !== readmeFile),
    readme: readmeFile?.content ?? null,
    truncated,
  };
}
