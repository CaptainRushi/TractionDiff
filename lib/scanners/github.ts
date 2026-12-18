import { z } from 'zod';
import { getGitHubOAuthToken } from '@/lib/auth/session';
import {
  fetchRepoFiles,
  GitHubAuthError,
  isSafeRepoArtifact,
  listRepoTree,
  selectRepoFiles,
  type RepoFile,
  type RepoMetadata,
} from '@/lib/clients/github';
import { LIMITS } from '@/lib/config/limits';
import { createAdminClient, isAdminConfigured } from '@/lib/supabase/admin';
import { normalizeGithubRepoInput } from '@/lib/utils/source-input';
import { redactSecrets, truncate } from '@/lib/utils/text';

const STACK_PATTERNS = [
  ['Next.js', 'framework', /["']next["']|next\.config/i],
  ['React', 'framework', /["']react["']|from ['"]react/i],
  ['Supabase', 'database', /@supabase\/|supabase\/migrations/i],
  ['PostgreSQL', 'database', /postgres(?:ql)?/i],
  ['Prisma', 'database', /@prisma\/client|schema\.prisma/i],
  ['Auth.js', 'auth', /next-auth|@auth\/core/i],
  ['Clerk', 'auth', /@clerk\//i],
  ['Django', 'framework', /\bdjango(?:[=~<>\s"']|$)/i],
  ['FastAPI', 'framework', /\bfastapi\b/i],
] as const;

const PackageJsonSchema = z
  .object({
    name: z.string().optional(),
    scripts: z.record(z.string(), z.string()).optional(),
    dependencies: z.record(z.string(), z.string()).optional(),
    devDependencies: z.record(z.string(), z.string()).optional(),
  })
  .passthrough();

export interface RepoArchitectureManifest {
  metadata: RepoMetadata | null;
  topLevelEntries: string[];
  appRoutes: string[];
  apiRoutes: string[];
  schemaFiles: string[];
  databaseTables: string[];
  packageScripts: string[];
  packageDependencies: string[];
}

function extractDatabaseTables(files: RepoFile[]): string[] {
  const tables = new Set<string>();
  for (const file of files) {
    if (/\.sql$/i.test(file.path)) {
      for (const match of file.content.matchAll(
        /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:[a-zA-Z0-9_"]+\.)?([a-zA-Z0-9_"]+)/gi,
      )) {
        const name = match[1]?.replace(/"/g, '').trim();
        if (name) tables.add(name);
      }
    }
    if (/schema\.prisma$/i.test(file.path)) {
      for (const match of file.content.matchAll(/^\s*model\s+([A-Za-z0-9_]+)\s*\{/gm)) {
        if (match[1]) tables.add(match[1]);
      }
    }
  }
  return [...tables].slice(0, 40);
}

function extractPackageSummary(files: RepoFile[]): {
  scripts: string[];
  dependencies: string[];
} {
  const pkgFile = files.find((file) => /^package\.json$/i.test(file.path));
  if (!pkgFile) return { scripts: [], dependencies: [] };
  try {
    const parsed = PackageJsonSchema.safeParse(JSON.parse(pkgFile.content));
    if (!parsed.success) return { scripts: [], dependencies: [] };
    const scripts = Object.keys(parsed.data.scripts ?? {}).slice(0, 20);
    const deps = [
      ...Object.keys(parsed.data.dependencies ?? {}),
      ...Object.keys(parsed.data.devDependencies ?? {}),
    ].slice(0, 50);
    return { scripts, dependencies: deps };
  } catch {
    return { scripts: [], dependencies: [] };
  }
}

export function buildRepoManifest(
  paths: string[],
  files: RepoFile[],
  metadata: RepoMetadata | null = null,
): RepoArchitectureManifest {
  const topLevelEntries = [
    ...new Set(paths.map((path) => path.split('/')[0]).filter(Boolean)),
  ].slice(0, 25);

  const appRoutes = paths
    .filter((path) => /(?:^|\/)(?:app|pages)\/.*\bpage\.(?:tsx|ts|jsx|js)$|(?:^|\/)pages\/[^/]+\.(?:tsx|ts|jsx|js)$/i.test(path))
    .slice(0, 30);

  const apiRoutes = paths
    .filter((path) => /(?:^|\/)(?:app\/api|pages\/api)\/.*\broute\.(?:ts|js)$|(?:^|\/)pages\/api\//i.test(path))
    .slice(0, 30);

  const schemaFiles = paths
    .filter((path) => /(?:^|\/)(?:migrations?|prisma)\/|\.sql$|schema\.prisma$/i.test(path))
    .slice(0, 20);

  const { scripts, dependencies } = extractPackageSummary(files);

  return {
    metadata,
    topLevelEntries,
    appRoutes,
    apiRoutes,
    schemaFiles,
    databaseTables: extractDatabaseTables(files),
    packageScripts: scripts,
    packageDependencies: dependencies,
  };
}

function hasAdminClient() {
  return isAdminConfigured();
}

async function githubAccess(userId: string) {
  const clerkToken = await getGitHubOAuthToken(userId);
  if (clerkToken) return { token: clerkToken, warning: null };
  if (!hasAdminClient()) return { token: null, warning: null };
  const { data, error } = await createAdminClient().from('user_integrations')
    .select('provider_token,needs_reauth').eq('user_id', userId).maybeSingle();
  return {
    token: data?.needs_reauth ? null : data?.provider_token ?? null,
    warning: error ? 'GitHub connection could not be read; tried public access.' : null,
  };
}

export async function readAdditionalRepoArtifact(repo: string, userId: string, path: string, ref: string) {
  const normalizedRepo = normalizeGithubRepoInput(repo);
  if (!normalizedRepo || !isSafeRepoArtifact(path)) return null;
  const { token } = await githubAccess(userId);
  const result = await fetchRepoFiles(token, normalizedRepo, [path], ref);
  return result.files[0] ?? (result.readme ? { path, content: result.readme } : null);
}

export async function scanRepository(repo: string | null, userId: string, reserve = 0) {
  const empty = {
    text: '',
    refs: [] as string[],
    gaps: [] as string[],
    warnings: [] as string[],
    facts: null,
    stack: [] as {
      name: string;
      category: 'framework' | 'database' | 'auth' | 'other';
      source_ref: string;
    }[],
    manifest: null as RepoArchitectureManifest | null,
    paths: [] as string[],
    artifacts: [] as { path: string; content: string }[],
    branch: null as string | null,
  };
  const normalizedRepo = normalizeGithubRepoInput(repo ?? undefined);
  if (!normalizedRepo) return empty;

  const access = await githubAccess(userId);
  const warnings: string[] = access.warning ? [access.warning] : [];
  let token = access.token;

  try {
    let tree;
    try {
      tree = await listRepoTree(token, normalizedRepo);
    } catch (err) {
      if (!(err instanceof GitHubAuthError) || !token) throw err;
      let reauthError = false;
      if (hasAdminClient()) {
        const result = await createAdminClient()
          .from('user_integrations')
          .update({ needs_reauth: true })
          .eq('user_id', userId);
        reauthError = Boolean(result.error);
      }
      warnings.push(
        reauthError ? 'GitHub access expired.' : 'GitHub access expired; tried public access.',
      );
      token = null;
      tree = await listRepoTree(null, normalizedRepo);
    }

    const paths = tree.paths.filter(isSafeRepoArtifact);
    const selected = selectRepoFiles(paths, LIMITS.MAX_REPO_FILES - reserve);
    const result = await fetchRepoFiles(token, normalizedRepo, selected, tree.defaultBranch);
    const files = [...result.files];
    const readmePath = selected.find((path) => /^readme(\.(md|mdx|txt))?$/i.test(path));
    if (result.readme && readmePath) {
      files.unshift({ path: readmePath, content: result.readme });
    }
    if (tree.truncated || result.truncated) {
      warnings.push('Repository evidence was truncated to the scan limits.');
    }
    if (files.length < selected.length) {
      warnings.push('Some selected GitHub files could not be read.');
    }

    const manifest = buildRepoManifest(paths, files, tree.repoMeta);
    const artifacts = files.map(({ path, content }) => ({ path, content: truncate(redactSecrets(content), 2_000) }));
    const text = artifacts.map(({ path, content }) => '### ' + path + '\n' + content).join('\n\n');
    const hasSentry = /@sentry\/|sentry\.init|sentry-sdk/i.test(text);
    const hasAnalytics = /posthog|plausible|datafast|mixpanel/i.test(text);
    const hasTests = tree.paths.some((path) =>
      /(?:\.(?:test|spec)\.|\/__tests__\/|^tests?\/)/i.test(path),
    );
    const terms = tree.paths.some((path) =>
      /(?:^|\/)(?:terms|terms-of-service)(?:[./]|$)/i.test(path),
    );
    const privacy = tree.paths.some((path) =>
      /(?:^|\/)(?:privacy|privacy-policy)(?:[./]|$)/i.test(path),
    );

    const stack = STACK_PATTERNS.flatMap(([name, category, pattern]) => {
      const file = files.find((item) => pattern.test(item.path) || pattern.test(item.content));
      return file ? [{ name, category, source_ref: file.path }] : [];
    });
    const gaps = files.length
      ? [...(hasSentry ? [] : ['error_tracking']), ...(hasAnalytics ? [] : ['analytics'])]
      : [];

    return {
      text,
      refs: files.map(({ path }) => path),
      facts: { hasSentry, hasAnalytics, hasTests, terms, privacy },
      stack,
      gaps,
      warnings,
      manifest,
      paths,
      artifacts,
      branch: tree.defaultBranch,
    };
  } catch {
    return {
      ...empty,
      warnings: [...warnings, 'GitHub repository could not be read. Check its URL and access.'],
    };
  }
}
