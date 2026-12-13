import 'server-only';
import { MODELS } from '@/lib/ai/models';
import { buildReplyPrompt, REPLY_SYSTEM } from '@/lib/ai/prompts/draft-replies';
import { buildIntentPrompt } from '@/lib/ai/prompts/score-intent';
import { IntentScoresSchema, ReplyDraftBatchSchema, ScraperOutputSchema, type Block01XRaySchema } from '@/lib/ai/schemas';
import { LIMITS } from '@/lib/config/limits';
import { radarWindowStart } from '@/lib/radar/recency';
import { dedupeHits } from '@/lib/radar/search';
import { selectQualified } from '@/lib/radar/score';
import type { SearchHit } from '@/lib/radar/types';
import type { z } from 'zod';
import { type AgentJob, runSpecializedAgent } from './runtime';
import { type AgentToolName, type SearchBudget, untrusted } from './tools';

const key = 'block_09_radar_communities' as const;
const platforms = ['scrape_x_posts', 'scrape_reddit_posts', 'scrape_hn_posts', 'scrape_threads_posts', 'scrape_indiehackers_posts'] as const;

function recentCandidates(posts: SearchHit[]) {
  const cutoff = Date.parse(radarWindowStart());
  return dedupeHits(posts).filter(({ publishedAt }) => publishedAt && Date.parse(publishedAt) >= cutoff)
    .slice(0, LIMITS.MAX_SEARCH_HITS_FOR_SCORING);
}

export function findBuyerPain(job: AgentJob, input: {
  name: string; url: string; inventory: z.infer<typeof Block01XRaySchema> | null;
  pain?: string; rivals: string[]; searchBudget?: SearchBudget;
}) {
  const summary = [input.inventory?.product_summary, input.pain].filter(Boolean).join('\n');
  const tools: AgentToolName[] = [...platforms, 'read_reddit_thread'];
  return runSpecializedAgent({
    job, name: 'scraper_agent', model: MODELS.cheap, progress: 72, blocks: [key], schema: ScraperOutputSchema,
    tools, maxSteps: LIMITS.MAX_AGENT_STEPS_RESEARCH, toolOptions: { searchBudget: input.searchBudget },
    researchTask: 'Search each public source for high-intent complaints or requests from the last seven days. If you find fewer than eight strong buyer signals, use the last step to broaden or pivot the query. Otherwise read the strongest Reddit thread and top comments when available. Keep verified URLs and exact buyer wording.\n' +
      untrusted('buyer problems and rival names', JSON.stringify({ summary, keywords: input.inventory?.radar_keywords, rivals: input.rivals })),
    prepareStep: (research) => ({ stepNumber }) => {
      const toolName = platforms[stepNumber];
      if (toolName) return { toolChoice: { type: 'tool', toolName } };
      if (recentCandidates(research.posts).length < 8) return { activeTools: [...platforms], toolChoice: 'required' };
      return undefined;
    },
    synthesisPrompt: ({ posts }) => 'Return the community block and intent.scores keyed by exact zero-based candidate index. Score all supplied candidates. Treat community suggestions as leads to verify.\n' +
      buildIntentPrompt({ productSummary: summary, microIcps: input.inventory?.micro_icps ?? [], hits: recentCandidates(posts) }),
    validate: (result, { posts }) => {
      const hits = recentCandidates(posts);
      const unique = new Set(result.intent.scores.map(({ index }) => index));
      if (unique.size !== hits.length || result.intent.scores.length !== hits.length || [...unique].some((index) => index >= hits.length)) {
        throw new Error('Candidate scores must match the verified result indexes');
      }
      return result;
    },
    persist: async (result, { research, synthesize, save, warn }) => {
      const candidates = recentCandidates(research.posts);
      let scores = result?.intent.scores;
      if (!scores && candidates.length) {
        try {
          const output = await synthesize({
            schema: IntentScoresSchema,
            prompt: buildIntentPrompt({ productSummary: summary, microIcps: input.inventory?.micro_icps ?? [], hits: candidates }),
          });
          scores = output.scores;
        } catch { warn('Verified buyer posts could not be scored.'); }
      }
      const qualified = selectQualified(candidates, scores ?? []);
      const top = qualified.slice(0, LIMITS.MAX_REPLY_DRAFTS);
      const drafts = new Map<number, z.infer<typeof ReplyDraftBatchSchema>['drafts'][number]>();
      if (top.length) {
        try {
          const output = await synthesize({
            modelId: MODELS.copy(), schema: ReplyDraftBatchSchema, system: REPLY_SYSTEM,
            prompt: buildReplyPrompt({ productName: input.name, productUrl: input.url,
              featureOutcomes: input.inventory?.features.map(({ buyer_outcome }) => buyer_outcome) ?? [], signals: top }),
            validate: (batch) => {
              const indexes = new Set(batch.drafts.map(({ index }) => index));
              if (indexes.size !== top.length || batch.drafts.length !== top.length || batch.drafts.some(({ index, dm }) =>
                index >= top.length || dm.trim().split(/\r?\n/).filter((line) => line.trim()).length !== 3 ||
                dm.trim().split(/\s+/).length >= 50 || /https?:\/\//i.test(dm))) throw new Error('Buyer reply draft rules failed');
              return batch;
            },
          });
          for (const draft of output.drafts) if (draft.index < top.length) drafts.set(draft.index, draft);
          if (drafts.size < top.length) warn('Some buyer threads were saved without reply drafts.');
        } catch { warn('Buyer threads were saved without reply drafts.'); }
      } else warn('No recent buyer threads met the intent threshold.');
      const rows = qualified.map((signal, index) => {
        const draft = drafts.get(index);
        return {
          project_id: job.projectId, platform: signal.hit.platform, external_url: signal.hit.url,
          author_handle: signal.hit.author ?? null, post_title: signal.hit.title, post_snippet: signal.hit.snippet,
          published_at: signal.hit.publishedAt ?? null, pain_intent_score: signal.pain_intent_score, matched_pain: signal.matched_pain,
          signal_type: signal.signal_type ?? 'pain_point' as const, requested_feature: signal.requested_feature ?? null,
          community_name: signal.hit.platform === 'reddit' ? signal.hit.url.match(/\/r\/([^/]+)/i)?.[1] ?? null : null,
          community_rule_warning: draft?.safety_flags.join(' ').slice(0, 400) || 'Read the thread and community rules before replying.',
          drafted_public_reply: draft?.public_reply ?? null, drafted_dm: draft?.dm ?? null,
        };
      });
      if (rows.length) {
        const { error } = await job.db.from('radar_signals').upsert(rows, { onConflict: 'project_id,external_url', ignoreDuplicates: true });
        if (error) throw error;
      }
      if (result) await save(key, result[key]);
      return { quotes: qualified.slice(0, 8).map(({ hit }) => ({ url: hit.url, quote: hit.snippet })) };
    },
  });
}
