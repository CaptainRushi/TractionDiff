import { mapSite, scrapePages } from '@/lib/clients/firecrawl';
import { fetchRepoFiles, listRepoTree, selectRepoFiles, GitHubAuthError } from '@/lib/clients/github';
import { probeWebsite } from '@/lib/clients/website-probe';
import { createAdminClient } from '@/lib/supabase/admin';
import { redactSecrets, truncate } from '@/lib/utils/text';
import { isPublicHttpUrl, rankPages } from '@/lib/utils/url';

const stackPatterns = [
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

export async function readRepository(repo: string | null, userId: string) {
  const empty = { text: '', refs: [] as string[], gaps: [] as string[], warnings: [] as string[], facts: null, stack: [] };
  if (!repo) return empty;
  const admin = createAdminClient();
  const { data, error } = await admin.from('user_integrations').select('provider_token,needs_reauth').eq('user_id', userId).maybeSingle();
  const warnings: string[] = error ? ['GitHub connection could not be read; tried public access.'] : [];
  let token = data?.needs_reauth ? null : data?.provider_token ?? null;
  try {
    let tree;
    try { tree = await listRepoTree(token, repo); }
    catch (error) {
      if (!(error instanceof GitHubAuthError) || !token) throw error;
      const { error: reauthError } = await admin.from('user_integrations').update({ needs_reauth: true }).eq('user_id', userId);
      warnings.push(reauthError ? 'GitHub access expired.' : 'GitHub access expired; tried public access.');
      token = null;
      tree = await listRepoTree(null, repo);
    }
    const selected = selectRepoFiles(tree.paths);
    const result = await fetchRepoFiles(token, repo, selected, tree.defaultBranch);
    const files = [...result.files];
    const readmePath = selected.find((path) => /^readme(\.(md|mdx|txt))?$/i.test(path));
    if (result.readme && readmePath) files.unshift({ path: readmePath, content: result.readme });
    if (tree.truncated || result.truncated) warnings.push('Repository evidence was truncated to the scan limits.');
    if (files.length < selected.length) warnings.push('Some selected GitHub files could not be read.');
    const text = files.map((file) => '### ' + file.path + '\n' + truncate(redactSecrets(file.content), 2_000)).join('\n\n');
    const hasSentry = /@sentry\/|sentry\.init|sentry-sdk/i.test(text);
    const hasAnalytics = /posthog|plausible|datafast|mixpanel/i.test(text);
    const hasTests = tree.paths.some((path) => /(?:\.(?:test|spec)\.|\/__tests__\/|^tests?\/)/i.test(path));
    const terms = tree.paths.some((path) => /(?:^|\/)(?:terms|terms-of-service)(?:[./]|$)/i.test(path));
    const privacy = tree.paths.some((path) => /(?:^|\/)(?:privacy|privacy-policy)(?:[./]|$)/i.test(path));
    const stack = stackPatterns.flatMap(([name, category, pattern]) => {
      const file = files.find((item) => pattern.test(item.path) || pattern.test(item.content));
      return file ? [{ name, category, source_ref: file.path }] : [];
    });
    const gaps = files.length ? [...(hasSentry ? [] : ['error_tracking']), ...(hasAnalytics ? [] : ['analytics'])] : [];
    return { text, refs: files.map(({ path }) => path), facts: { hasSentry, hasAnalytics, hasTests, terms, privacy }, stack, gaps, warnings };
  } catch {
    return { ...empty, warnings: [...warnings, 'GitHub repository could not be read. Check its URL and access.'] };
  }
}

export async function readWebsite(url: string | null, pageBudget: number) {
  const empty = { text: '', refs: [] as string[], warnings: [] as string[], gaps: [] as string[], probe: null, attempted: 0 };
  if (!url) return empty;
  if (!(await isPublicHttpUrl(url))) return { ...empty, warnings: ['Website address could not be verified as public.'] };
  const warnings: string[] = [];
  const probePromise = probeWebsite(url).catch(() => null);
  let attempted = 0;
  let pages: Awaited<ReturnType<typeof scrapePages>> = [];
  if (process.env.FIRECRAWL_API_KEY) {
    let mapped: string[] = [];
    try { mapped = await mapSite(url); }
    catch { warnings.push('Website mapping failed; tried the supplied page directly.'); }
    const ranked = rankPages([url, ...mapped], url, mapped.length + 1);
    const legal = ranked.filter((page) => /\/(terms|privacy)(?:[/?-]|$)/i.test(new URL(page).pathname));
    const candidates = [...new Set([url, ...legal.slice(0, 2), ...ranked])].slice(0, pageBudget);
    attempted = candidates.length;
    try {
      const allowed = await Promise.all(candidates.map(isPublicHttpUrl));
      pages = await scrapePages(candidates.filter((_, index) => allowed[index]));
      if (pages.length < attempted) warnings.push('Some website pages could not be scraped.');
    } catch { warnings.push('Page scraping was unavailable.'); }
  } else {
    warnings.push('Firecrawl is unconfigured; used the public page probe where available.');
  }
  const probe = await probePromise;
  const usable = probe && probe.status >= 200 && probe.status < 300 ? probe : null;
  if (!usable) warnings.push('Live website headers could not be verified.');
  const refs = [...new Set([...pages.map((page) => page.url), ...(usable ? [usable.url] : [])])];
  const text = pages.map(({ url, markdown }) => '### ' + url + '\n' + truncate(redactSecrets(markdown), 3_500)).join('\n\n');
  const gaps = usable && (!usable.headers['content-security-policy'] || (usable.https && !usable.headers['strict-transport-security'])) ? ['security_headers'] : [];
  const legal = [...refs, ...(usable?.linked_pages ?? [])];
  if (text && !legal.some((page) => /\/(terms|privacy)(?:[/?-]|$)/i.test(new URL(page).pathname))) gaps.push('legal_pages');
  return { text, refs, warnings, gaps, probe: usable, attempted };
}
