import { z } from 'zod';
import { MODELS } from '@/lib/ai/models';
import { buildReplyPrompt, REPLY_SYSTEM } from '@/lib/ai/prompts/draft-replies';
import { buildIntentPrompt, INTENT_SYSTEM } from '@/lib/ai/prompts/score-intent';
import { runStructured } from '@/lib/ai/run';
import {
  IntentScoresSchema,
  MicroICPSchema,
  ReplyDraftBatchSchema,
} from '@/lib/ai/schemas';
import { searchHN } from '@/lib/clients/hackernews';
import { searchRecent } from '@/lib/clients/serper';
import { LIMITS } from '@/lib/config/limits';
import { inngest } from '@/lib/inngest/client';
import { dedupeHits, buildRadarQueries } from '@/lib/radar/search';
import { selectQualified } from '@/lib/radar/score';
import { createAdminClient } from '@/lib/supabase/admin';
import type { SearchHit } from '@/lib/radar/types';

const RadarRequestedSchema = z.object({
  projectId: z.string().uuid(),
  userId: z.string().uuid(),
});

const RADAR_WINDOW_DAYS = 7;

async function logEvent(
  projectId: string,
  step: string,
  status: 'started' | 'ok' | 'warn' | 'error',
  durationMs?: number,
  detail?: string,
) {
  await createAdminClient()
    .from('scan_events')
    .insert({
      project_id: projectId,
      step,
      status,
      duration_ms: durationMs ?? null,
      detail: detail ?? null,
    });
}

export const refreshRadar = inngest.createFunction(
  {
    id: 'refresh-radar',
    name: 'Refresh buyer radar',
    triggers: [{ event: 'tractiondiff/radar.refresh' }],
    concurrency: [{ limit: 2, key: 'event.data.userId' }],
    retries: 2,
    onFailure: async ({ event }) => {
      const projectId = (event.data.event.data as { projectId?: unknown } | undefined)?.projectId;
      if (typeof projectId !== 'string') return;
      await logEvent(projectId, 'radar.fail', 'error', undefined, 'Buyer search failed after retries');
    },
  },
  async ({ event, step }) => {
    const input = RadarRequestedSchema.parse(event.data);
    const { projectId } = input;

    const project = await step.run('radar.load.project', async () => {
      const admin = createAdminClient();
      const { data, error } = await admin
        .from('projects')
        .select('id, user_id, name, live_url, github_repo, product_summary, micro_icps, radar_keywords, scan_warnings')
        .eq('id', projectId)
        .eq('user_id', input.userId)
        .single();
      if (error || !data) throw new Error('Project not found');
      const { data: features } = await admin
        .from('project_features')
        .select('buyer_outcome')
        .eq('project_id', projectId)
        .eq('category', 'differentiator')
        .limit(8);
      await logEvent(projectId, 'radar.start', 'started');
      return {
        ...data,
        feature_outcomes: (features ?? []).map((feature) => feature.buyer_outcome),
      };
    });

    if (!project.product_summary || project.radar_keywords.length === 0) {
      await step.run('radar.skip', async () => {
        await logEvent(
          projectId,
          'radar.finish',
          'warn',
          undefined,
          'No product summary or radar keywords stored',
        );
      });
      return { status: 'skipped' as const, warnings: ['Buyer search needs a product summary and search keywords. Refresh the Product X-ray first.'] };
    }

    const queries = buildRadarQueries(project.radar_keywords);

    const webHits = await step.run(
      'radar.search.web',
      async (): Promise<{ hits: SearchHit[]; failures: number }> => {
        const started = Date.now();
        const results = await Promise.allSettled(
          queries.serper.map((query) => searchRecent(query.query, query.site)),
        );
        const hits = results.flatMap((result) =>
          result.status === 'fulfilled' ? result.value : [],
        );
        const failures = results.filter((result) => result.status === 'rejected').length;
        await logEvent(
          projectId,
          'radar.search.web',
          failures === queries.serper.length ? 'warn' : 'ok',
          Date.now() - started,
          `${hits.length} hits, ${failures}/${queries.serper.length} queries failed`,
        );
        return { hits, failures };
      },
    );

    const hnHits = await step.run(
      'radar.search.hn',
      async (): Promise<{ hits: SearchHit[]; failures: number }> => {
        const started = Date.now();
        const results = await Promise.allSettled(
          queries.hn.map((query) => searchHN(query, RADAR_WINDOW_DAYS)),
        );
        const hits = results.flatMap((result) =>
          result.status === 'fulfilled' ? result.value : [],
        );
        const failures = results.filter((result) => result.status === 'rejected').length;
        await logEvent(
          projectId,
          'radar.search.hn',
          failures === queries.hn.length && queries.hn.length > 0 ? 'warn' : 'ok',
          Date.now() - started,
          `${hits.length} hits, ${failures}/${queries.hn.length} queries failed`,
        );
        return { hits, failures };
      },
    );

    const candidates = await step.run('radar.prepare', async () => {
      const all = dedupeHits([...webHits.hits, ...hnHits.hits]).slice(
        0,
        LIMITS.MAX_SEARCH_HITS_FOR_SCORING,
      );
      await logEvent(
        projectId,
        'radar.prepare',
        'ok',
        undefined,
        `${webHits.hits.length + hnHits.hits.length} raw, ${all.length} deduped and capped`,
      );
      return all;
    });

    const warnings: string[] = [];
    if (webHits.failures || hnHits.failures) warnings.push('Some buyer search queries failed; results may be incomplete.');
    if (warnings.length) {
      await step.run('radar.persist-search-warnings', async () => {
        const existing = z.array(z.string()).safeParse(project.scan_warnings);
        const { error } = await createAdminClient().from('projects').update({ scan_warnings: [...new Set([...(existing.success ? existing.data : []), ...warnings])] }).eq('id', projectId);
        if (error) throw new Error(error.message);
      });
    }

    if (candidates.length === 0) {
      await step.run('radar.empty', async () => {
        await logEvent(projectId, 'radar.finish', 'warn', undefined, 'No search results');
      });
      return { status: 'empty' as const, warnings };
    }

    const icps = MicroICPSchema.array().safeParse(project.micro_icps);

    const scores = await step.run('radar.score', async () => {
      const started = Date.now();
      const output = await runStructured({
        modelId: MODELS.cheap(),
        schema: IntentScoresSchema,
        system: INTENT_SYSTEM,
        prompt: buildIntentPrompt({
          productSummary: project.product_summary ?? '',
          microIcps: icps.success ? icps.data : [],
          hits: candidates,
        }),
      });
      await logEvent(
        projectId,
        'radar.score',
        'ok',
        Date.now() - started,
        `${output.scores.length} scored`,
      );
      return output.scores;
    });

    const qualified = selectQualified(candidates, scores);

    const drafts = await step.run('radar.draft', async () => {
      const top = qualified.slice(0, LIMITS.MAX_REPLY_DRAFTS);
      if (top.length === 0) return [];
      const started = Date.now();
      try {
        const output = await runStructured({
          modelId: MODELS.copy(),
          schema: ReplyDraftBatchSchema,
          system: REPLY_SYSTEM,
          prompt: buildReplyPrompt({
            productName: project.name,
            productUrl:
              project.live_url ??
              (project.github_repo ? `https://github.com/${project.github_repo}` : 'not available'),
            featureOutcomes: project.feature_outcomes,
            signals: top,
          }),
        });
        await logEvent(
          projectId,
          'radar.draft',
          'ok',
          Date.now() - started,
          `${output.drafts.length} drafts`,
        );
        return output.drafts;
      } catch {
        await logEvent(
          projectId,
          'radar.draft',
          'warn',
          Date.now() - started,
          'Reply drafting failed; signals kept without drafts',
        );
        return [];
      }
    });
    if (qualified.length > 0 && drafts.length === 0) warnings.push('Buyer threads were saved without reply drafts.');

    const stored = await step.run('radar.persist', async () => {
      const started = Date.now();
      const draftByIndex = new Map(drafts.map((draft) => [draft.index, draft]));
      const rows = qualified.map((signal, index) => {
        const draft = draftByIndex.get(index);
        return {
          project_id: projectId,
          platform: signal.hit.platform,
          external_url: signal.hit.url,
          author_handle: signal.hit.author ?? null,
          post_title: signal.hit.title,
          post_snippet: signal.hit.snippet,
          pain_intent_score: signal.pain_intent_score,
          matched_pain: signal.matched_pain,
          drafted_public_reply: draft?.public_reply ?? null,
          drafted_dm: draft?.dm ?? null,
          published_at: signal.hit.publishedAt ?? null,
        };
      });
      if (rows.length > 0) {
        // Idempotent: a rerun never overwrites a copied/replied status or an edited draft.
        const { error } = await createAdminClient()
          .from('radar_signals')
          .upsert(rows, { onConflict: 'project_id,external_url', ignoreDuplicates: true });
        if (error) throw new Error(error.message);
      }
      await logEvent(
        projectId,
        'radar.persist',
        'ok',
        Date.now() - started,
        `${rows.length} signals upserted`,
      );
      return rows.length;
    });

    await step.run('radar.finish', async () => {
      await logEvent(
        projectId,
        'radar.finish',
        'ok',
        undefined,
        `${candidates.length} candidates, ${qualified.length} qualified, ${stored} stored`,
      );
    });

    return { status: 'ready' as const, qualified: qualified.length, stored, warnings };
  },
);
