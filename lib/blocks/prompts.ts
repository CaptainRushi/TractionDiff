import { SYSTEM_PREAMBLE } from '@/lib/ai/prompts/preamble';
import type { BlockKey } from '@/lib/ai/schemas';
import { wrapUntrusted } from '@/lib/ai/prompts/extract-features';

export const BLOCK_SYSTEM = `${SYSTEM_PREAMBLE}
Separate observations from hypotheses. Every source_ref must be an exact URL or path supplied in evidence.
Do not invent competitor comparisons, live posts, metrics, launch history, customers or spending results.
Code dependencies suggest capabilities; they do not prove security or deployed configuration.
Missing evidence means unknown, not missing. A text scrape cannot prove visual UI quality or authentication safety.
Plans, lift, hours saved, pricing and retention suggestions are estimates, never guarantees.
Avoid dark patterns, unsolicited bulk messaging, fake testimonials and automatic social posting.
Every recommendation with source_refs must refer to provided evidence. Community suggestions need manual rules checks.`;

const INSTRUCTIONS: Record<BlockKey, string> = {
  block_01_xray: 'Synthesize the full architecture manifest (routes, API endpoints, DB tables, dependencies), scraped website pages (headings, meta/OG tags, CTAs, pricing tiers), live HTTP security/legal probe, and founder intake into an architectural and GTM X-ray. Extract actual features with an exact verified source_ref from the provided evidence, detected stack, 3 narrow micro-ICPs, and buyer pain search keywords. Mark inferred features with lower confidence.',
  block_02_audit_100: 'Synthesize the repo manifest, scraped website copy/pricing/CTA hierarchy, HTTP security headers (HSTS/CSP/X-Frame-Options/nosniff), legal pages (/terms, /privacy), and founder intake to audit the eight weighted pillars. Score maxima: domain 10, UI/UX 15, features 15, security 15, terms 10, privacy 10, positioning 15, distribution 10. Sum them for overall_score. Use unknown confidence for unobserved pillars and explain uncertainty. Diagnose root causes supported by evidence; never claim the business always fails.',
  block_03_feature_triage: 'Split work into required revenue features, existing features to keep and polish, and work to defer. Explain each with evidence, action, and estimated hours saved for deferred work.',
  block_04_gaps_diff: 'Rewrite the supplied original hero without jargon. Preserve the original verbatim. Score current and proposed clarity as editorial estimates. Include the five-part score_breakdown for the current hero, the psychological_angle, three bullets, jargon replacements and evidenced conversion gaps. Never invent competitor findings.',
  block_05_strategy: 'Give positioning, weekly marketing actions, product iteration based on market signals, suggested pricing ladder, a feasible risk reversal and a small free lead magnet.',
  block_06_growth_retention: 'Give distinct 0 to 10 and 10 to 100 acquisition steps, sales conversion actions, and day 1/day 7/day 30 retention hooks and churn triggers. Use measurable experiments, not promised lift.',
  block_07_ads_cold_dm: 'Give organic plays and Google Search, Reddit Ads, X Ads and Meta Retargeting plans, each with prerequisites, maximum total test budget (0 if premature), targeting and stop-loss. Include one 3-line DM and day-4 follow-up for each of X, Reddit, LinkedIn and IndieHackers. Respect consent and community rules; no automatic sending.',
  block_08_sample_posts: 'Draft native X thread, Threads post, Reddit post with moderator safety note, Show HN title and first comment, and Product Hunt kit. Drafts are proposals; never claim launch, customers, results, or personal experiences that evidence does not establish.',
  block_09_radar_communities: 'Suggest 5 to 10 narrow communities relevant to the product, why buyers are there, useful contributions and rules to verify. These are suggestions, not verified live memberships. Do not fabricate live posts: those come exclusively from search clients.',
  block_10_tools_stack: 'Tools are matched deterministically from the catalog, never invented by the model.',
  block_11_ai_playbook: 'Tailor an AI coding workflow, security checks, evals and human-reviewed marketing workflow to the observed stack. Provide exact tasks and guardrails grounded in the supplied sources.',
  block_12_competitor_matrix: 'Compare only the supplied competitor candidates and cite evidence_urls from each candidate. Describe their strengths, observed complaints, how evidenced features work, and side-by-side capabilities. Leave unsupported arrays empty and use unknown when neither side can be verified. Suggest differentiated ideas as hypotheses with estimated build days.',
};

export function buildBlockPrompt(key: BlockKey, evidence: string) {
  return `${INSTRUCTIONS[key]}\n\n${wrapUntrusted('scan evidence', evidence)}`;
}
