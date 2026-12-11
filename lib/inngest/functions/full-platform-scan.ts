import { z } from 'zod';
import { BLOCKS } from '@/lib/blocks/catalog';
import { mapSite, scrapePages } from '@/lib/clients/firecrawl';
import { fetchRepoFiles, listRepoTree, selectRepoFiles, GitHubAuthError } from '@/lib/clients/github';
import { probeWebsite } from '@/lib/clients/website-probe';
import { auditReadyEmail, sendEmail } from '@/lib/clients/resend';
import { LIMITS } from '@/lib/config/limits';
import { inngest } from '@/lib/inngest/client';
import { createAdminClient } from '@/lib/supabase/admin';
import { deriveHeroCopy, redactSecrets, truncate } from '@/lib/utils/text';
import { isPublicHttpUrl, rankPages } from '@/lib/utils/url';
import { emitTelemetry, generateAndSaveBlock, type SavedContext } from './project-blocks';
import { refreshRadar } from './refresh-radar';

const ScanInput = z.object({ projectId: z.string().uuid(), userId: z.string().uuid() });
const SourceResult = z.object({ text: z.string(), refs: z.array(z.string()), warnings: z.array(z.string()) });
const emptySource = () => ({ text: '', refs: [] as string[], warnings: [] as string[] });

export const fullPlatformScan = inngest.createFunction({
  id: 'tractiondiff-full-platform-scan', name: 'Full product report',
  triggers: [{ event: 'tractiondiff/scan.requested' }],
  idempotency: 'event.data.projectId', concurrency: [{ limit: 2, key: 'event.data.userId' }, { limit: 10 }], retries: 2,
  onFailure: async ({ event }) => {
    const parsed = ScanInput.safeParse(event.data.event.data);
    if (!parsed.success) return;
    const admin = createAdminClient();
    const { error } = await admin.from('projects').update({ scan_status: 'failed', scan_step: null, scan_error: 'The scan stopped. Completed sections are saved.', scan_completed_at: new Date().toISOString() }).eq('id', parsed.data.projectId).eq('user_id', parsed.data.userId);
    if (error) throw new Error(error.message);
  },
}, async ({ event, step }) => {
  const { projectId, userId } = ScanInput.parse(event.data);
  const project = await step.run('load-project', async () => {
    const admin = createAdminClient();
    const { data, error } = await admin.from('projects').select('id,user_id,name,live_url,github_repo').eq('id', projectId).eq('user_id', userId).single();
    if (error || !data) throw new Error('Project not found');
    const { error: updateError } = await admin.from('projects').update({ scan_status: 'scanning', scan_step: 'Reading sources', scan_started_at: new Date().toISOString(), scan_error: null, scan_warnings: [] }).eq('id', projectId);
    if (updateError) throw new Error(updateError.message);
    const { error: blocksError } = await admin.from('project_blocks').upsert(BLOCKS.map((block) => ({ project_id: projectId, block_key: block.key, status: 'pending' as const })));
    if (blocksError) throw new Error(blocksError.message);
    await emitTelemetry(projectId, 'INGEST_START', 'code_beam', 'Reading product sources', 0);
    return data;
  });

  const sources = await Promise.all([
    step.run('ingest-github', async () => {
      if (!project.github_repo) return emptySource();
      const admin = createAdminClient();
      const { data: integration } = await admin.from('user_integrations').select('provider_token').eq('user_id', userId).maybeSingle();
      try {
        const tree = await listRepoTree(integration?.provider_token ?? null, project.github_repo);
        const selected = selectRepoFiles(tree.paths);
        const result = await fetchRepoFiles(integration?.provider_token ?? null, project.github_repo, selected, tree.defaultBranch);
        const files = [...result.files];
        const readmePath = selected.find((path) => /^readme(\.(md|mdx|txt))?$/i.test(path));
        if (result.readme && readmePath) files.unshift({ path: readmePath, content: result.readme });
        for (const file of files) await emitTelemetry(projectId, 'INGEST_GITHUB', 'code_beam', 'Read source file', 0, file.path);
        const warnings = tree.truncated || result.truncated ? ['Repository evidence was truncated to the scan limits.'] : [];
        if (files.length < selected.length) warnings.push('Some repository files could not be read.');
        return { text: truncate(redactSecrets(files.map((file) => `### ${file.path}\n${file.content}`).join('\n\n')), LIMITS.MAX_REPO_CONTEXT_CHARS), refs: files.map((file) => file.path), warnings };
      } catch (error) {
        if (error instanceof GitHubAuthError) await admin.from('user_integrations').update({ needs_reauth: true }).eq('user_id', userId);
        return { ...emptySource(), warnings: ['GitHub could not be read. Reconnect GitHub if access expired.'] };
      }
    }),
    step.run('ingest-website', async () => {
      if (!project.live_url) return emptySource();
      try {
        if (!(await isPublicHttpUrl(project.live_url))) throw new Error('Public URL required');
        const warnings: string[] = [];
        let mapped: string[];
        try { mapped = await mapSite(project.live_url); }
        catch { mapped = []; warnings.push('Website mapping failed; attempted the supplied page directly.'); }
        // Legal pages share the same five-page budget as the rest of the site.
        const legal = mapped.filter((url) => {
          try { return /\/(terms|privacy)(\/|$|[-_])/i.test(new URL(url).pathname); }
          catch { return false; }
        });
        const ranked = rankPages([project.live_url, ...mapped], project.live_url, LIMITS.MAX_WEB_PAGES);
        const candidates = [...new Set([project.live_url, ...legal.slice(0, 2), ...ranked])].slice(0, LIMITS.MAX_WEB_PAGES);
        const safe: string[] = [];
        for (const url of candidates) if (new URL(url).hostname === new URL(project.live_url).hostname && await isPublicHttpUrl(url)) safe.push(url);
        const pages = await scrapePages(safe);
        for (const page of pages) await emitTelemetry(projectId, 'INGEST_WEB', 'code_beam', 'Read website page', 0, page.url);
        if (pages.length < safe.length) warnings.push('Some website pages could not be read. Unsampled legal pages remain unknown.');
        return { text: truncate(redactSecrets(pages.map((page) => `### ${page.url}\n${page.markdown}`).join('\n\n')), LIMITS.MAX_WEB_CONTEXT_CHARS), refs: pages.map((page) => page.url), warnings };
      } catch { return { ...emptySource(), warnings: ['Website reader failed. Repository evidence remains available.'] }; }
    }),
    step.run('probe-security', async () => {
      if (!project.live_url) return emptySource();
      try {
        const probe = await probeWebsite(project.live_url);
        await emitTelemetry(projectId, 'PROBE_SECURITY', 'shield_pulse', 'Checked live response headers', 0, probe.url);
        return { text: `Live HTTP HEAD observation (not a full security audit): ${JSON.stringify(probe)}`, refs: [probe.url], warnings: probe.status >= 400 ? ['Website probe was blocked; security posture is unknown.'] : [] };
      } catch { return { ...emptySource(), warnings: ['Live header probe failed; security posture is unknown.'] }; }
    }),
  ]);
  const parsedSources = SourceResult.array().parse(sources);
  const warnings = parsedSources.flatMap((source) => source.warnings);
  if (!parsedSources[0].text && !parsedSources[1].text) {
    await step.run('no-sources', async () => {
      const { error } = await createAdminClient().from('projects').update({ scan_status: 'failed', scan_step: null, scan_error: 'We could not read either source. Check the URL or reconnect GitHub.', scan_warnings: warnings, scan_completed_at: new Date().toISOString() }).eq('id', projectId);
      if (error) throw new Error(error.message);
      await emitTelemetry(projectId, 'FAILED', 'warning', 'No readable product sources', 0);
    });
    return { status: 'failed' };
  }
  const hero = deriveHeroCopy(parsedSources[1].text, parsedSources[0].text).hero ?? project.name;
  const context: SavedContext = {
    // Each source has a reserved budget so repository data cannot crowd out the live site.
    evidence: JSON.stringify({ product_name: project.name, original_hero: hero, sources: parsedSources.map((source) => ({ ...source, text: truncate(source.text, Math.floor(LIMITS.MAX_BLOCK_CONTEXT_CHARS / parsedSources.length)) })) }),
    source_refs: [...new Set(parsedSources.flatMap((source) => source.refs))], original_hero: hero,
  };
  await step.run('save-context', async () => {
    const { error } = await createAdminClient().from('project_scan_context').upsert({ project_id: projectId, evidence: context });
    if (error) throw new Error(error.message);
    await emitTelemetry(projectId, 'INGEST_COMPLETE', 'shield_pulse', 'Product sources ready', Math.floor(3 / (BLOCKS.length + 3) * 100));
  });
  for (const block of BLOCKS) {
    const result = await step.run(block.key, () => generateAndSaveBlock(projectId, block.key, context));
    if (result.warning) warnings.push(result.warning);
    if (block.key === 'block_09_radar_communities') {
      try {
        const radar = await step.invoke('find-live-buyers', { function: refreshRadar, data: { projectId, userId } });
        if (radar && 'warnings' in radar) warnings.push(...radar.warnings);
      }
      catch { warnings.push('Live buyer search failed. The rest of the report is saved.'); }
    }
  }
  await step.run('finish-report', async () => {
    const { error } = await createAdminClient().from('projects').update({ scan_status: 'ready', scan_step: null, scan_error: null, scan_warnings: warnings, scan_completed_at: new Date().toISOString() }).eq('id', projectId);
    if (error) throw new Error(error.message);
    await emitTelemetry(projectId, 'COMPLETE', 'complete', warnings.length ? 'Report ready with warnings' : 'Report ready', 100);
  });
  await step.run('email-report', async () => {
    const { data } = await createAdminClient().auth.admin.getUserById(userId);
    if (data.user?.email) await sendEmail({ to: data.user.email, ...auditReadyEmail({ projectName: project.name, projectUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/app/p/${projectId}` }), idempotencyKey: `audit-ready-${projectId}` });
  });
  return { status: 'ready', warnings: warnings.length };
});
