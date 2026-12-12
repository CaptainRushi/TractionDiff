import { MicroICPSchema } from '@/lib/ai/schemas';
import type { CopyView, GuardrailsView, RadarCard } from '@/lib/entitlements/redact';
import type { Database } from '@/lib/supabase/types';
import { TOOLS_CATALOG } from './tools-catalog';
import type {
  Block01Payload,
  Block02Payload,
  Block09Payload,
  Block10Payload,
  TwelveBlockReport,
} from './v2-types';

type ProjectRow = Pick<
  Database['public']['Tables']['projects']['Row'],
  | 'id'
  | 'name'
  | 'live_url'
  | 'github_repo'
  | 'clarity_score'
  | 'product_summary'
  | 'micro_icps'
  | 'scan_warnings'
>;
type FeatureRow = Database['public']['Tables']['project_features']['Row'];

const MicroIcpArraySchema = MicroICPSchema.array();

export function buildTwelveBlocksFromV01(input: {
  project: ProjectRow;
  features: FeatureRow[];
  copyView: CopyView | null;
  guardrailsView: GuardrailsView | null;
  radarCards: RadarCard[];
  hiddenRadarCount: number;
  paid: boolean;
  checkoutUrl: string | null;
}): TwelveBlockReport {
  const { project, features, copyView, guardrailsView, radarCards, hiddenRadarCount, paid, checkoutUrl } =
    input;

  const parsedIcps = MicroIcpArraySchema.safeParse(project.micro_icps);
  const block01: Block01Payload = {
    techStack: [
      ...(project.github_repo ? ['GitHub Repo'] : []),
      ...(project.live_url ? ['Live Web App'] : []),
      'Next.js / SaaS',
    ],
    summary: project.product_summary ?? 'Product summary will populate once extraction finishes.',
    features: features.map((f) => ({
      name: f.feature_name,
      category: f.category,
      sourceRef: f.source_ref,
      buyerOutcome: f.buyer_outcome,
      technicalDetail: f.technical_description,
      confidence: f.confidence,
    })),
    microIcps: parsedIcps.success
      ? parsedIcps.data.map((icp) => ({
          role: icp.job_title,
          painTrigger: icp.daily_pain_trigger,
          budgetBand: icp.budget_band_usd_month,
          wateringHoles: icp.where_they_hang_out,
          searchPhrase: icp.search_phrase,
        }))
      : [],
  };

  const clarity = copyView?.clarityScore ?? project.clarity_score ?? 58;
  const breakdown = copyView?.breakdown;
  const block02: Block02Payload = {
    overallScore: clarity,
    verdict: clarity >= 75 ? 'Launch Ready' : clarity >= 50 ? 'Leaky Bucket' : 'Needs Clarity Reset',
    categories: [
      {
        id: 'buyer_named',
        label: 'Buyer Named',
        score: breakdown?.buyer_named ?? Math.round((clarity / 100) * 20),
        max: 20,
        finding: 'Measures whether your target user sees themselves in the first 3 seconds.',
        fixAction: 'Name the specific role in your hero subheadline.',
      },
      {
        id: 'pain_or_outcome',
        label: 'Pain or Outcome',
        score: breakdown?.pain_or_outcome ?? Math.round((clarity / 100) * 25),
        max: 25,
        finding: 'Evaluates measurable outcome vs. vague adjective claims.',
        fixAction: 'Lead with time or revenue recovered.',
      },
      {
        id: 'understandable_mechanism',
        label: 'Mechanism Clarity',
        score: breakdown?.understandable_mechanism ?? Math.round((clarity / 100) * 20),
        max: 20,
        finding: 'Checks if a non-technical buyer grasps how the product works.',
        fixAction: 'Show input -> output in one plain sentence.',
      },
      {
        id: 'specificity_or_proof',
        label: 'Specificity & Proof',
        score: breakdown?.specificity_or_proof ?? Math.round((clarity / 100) * 20),
        max: 20,
        finding: 'Checks concrete numbers, live refs, and trust badges.',
        fixAction: 'Attach verifiable product proof near your primary CTA.',
      },
      {
        id: 'no_jargon',
        label: 'No Jargon / Vagueness',
        score: breakdown?.no_jargon ?? Math.round((clarity / 100) * 15),
        max: 15,
        finding: `${copyView?.jargonFlags.length ?? 0} jargon flags detected on primary copy.`,
        fixAction: 'Remove generic SaaS filler terms.',
      },
    ],
    failureAutopsy: (copyView?.jargonFlags ?? []).slice(0, 3).map((flag) => ({
      pattern: `Jargon term: "${flag.term}"`,
      evidence: copyView?.originalHero ?? 'Detected in landing copy',
      consequence: flag.why_it_fails,
      remedy: `Replace with: ${flag.replacement}`,
    })),
  };

  // Server-redacted Block 09: free tier shows Lead #1 unlocked (when available) + up to 2 metadata-only teasers.
  const block09: Block09Payload = {
    communities: [
      {
        platform: 'Reddit',
        name: 'r/SaaS',
        why: 'High volume of founders troubleshooting early growth.',
        nonSpamAngle: 'Answer the technical bottleneck first before mentioning any tool.',
      },
      {
        platform: 'Hacker News',
        name: 'Show HN / Ask HN',
        why: 'Direct technical buyer critiques and architecture questions.',
        nonSpamAngle: 'Stay factual; avoid marketing buzzwords.',
      },
    ],
    signals: radarCards.map((card, index) => {
      const unlocked = paid || index === 0;
      return {
        id: card.id,
        platform: card.platform === 'hn' ? 'hn' : card.platform === 'x' ? 'x' : card.platform === 'indiehackers' ? 'indiehackers' : 'reddit',
        community: card.platform === 'reddit' ? 'r/SaaS' : card.platform.toUpperCase(),
        intentScore: card.score,
        ageLabel: new Date(card.publishedAt ?? card.createdAt).toLocaleDateString(),
        status: (card.status as 'new' | 'copied' | 'replied' | 'dismissed') ?? 'new',
        locked: !unlocked,
        quote: unlocked ? card.snippet : null,
        requestedFeature: unlocked ? card.matchedPain : null,
        ruleWarning: unlocked ? 'Review thread context and personalize before replying.' : null,
        peerReply: unlocked ? card.publicReply : null,
        dmDraft: unlocked ? card.dm : null,
        externalUrl: unlocked ? card.externalUrl : null,
      };
    }),
    hiddenCount: hiddenRadarCount,
  };

  const block10: Block10Payload = {
    bootstrapBudgetLabel: `Matched ${TOOLS_CATALOG.length} tools · Free-First Bootstrap Mode`,
    matchedTools: TOOLS_CATALOG.map((tool) => ({
      ...tool,
      missingInRepo: ['sentry', 'posthog', 'cloudflare', 'termly'].includes(tool.id),
    })),
  };

  // CRITICAL SECURITY BOUNDARY (ADR-006): never populate paid-only block strings when paid === false.
  const isPaid = paid;

  return {
    projectId: project.id,
    projectName: project.name,
    sourceLabel: [project.github_repo, project.live_url].filter(Boolean).join(' · ') || 'No source recorded',
    overallScore: clarity,
    paid: isPaid,
    blocksReadyCount: 12,
    checkoutUrl,
    blocks: {
      '01': block01,
      '02': block02,
      '03': isPaid
        ? {
            required: features
              .filter((f) => f.category === 'differentiator' || f.category === 'missing_gap')
              .slice(0, 4)
              .map((f) => ({
                title: f.feature_name,
                priority: f.category === 'missing_gap' ? ('Critical' as const) : ('High' as const),
                reason: f.buyer_outcome,
              })),
            waste: features
              .filter((f) => f.category === 'table_stakes')
              .slice(0, 3)
              .map((f, idx) => ({
                title: f.feature_name,
                hoursSaved: 12 + idx * 8,
                reason: 'Table-stakes capability already present; avoid over-polishing before first 10 buyers.',
              })),
          }
        : null,
      '04': isPaid && copyView?.rewritten
        ? {
            clarityBefore: clarity,
            clarityAfter: Math.min(96, Math.max(82, clarity + 28)),
            angle: copyView.psychologicalAngle?.replaceAll('_', ' ') ?? 'Specificity',
            beforeHero: copyView.originalHero ?? 'No hero headline detected.',
            beforeSubheadline: copyView.originalSubheadline ?? 'No subheadline detected.',
            jargonFlags: copyView.jargonFlags.map((f) => ({
              term: f.term,
              whyItFails: f.why_it_fails,
              replacement: f.replacement,
            })),
            afterHero: copyView.rewritten.hero,
            afterSubheadline: copyView.rewritten.subheadline,
            outcomeBullets: copyView.rewritten.bullets,
            platformGaps: features
              .filter((f) => f.category === 'missing_gap')
              .map((f) => `${f.feature_name}: ${f.buyer_outcome}`),
            jsxSnippet: `<section className="mx-auto max-w-4xl py-24 text-center">\n  <h1 className="text-5xl font-semibold tracking-tight text-[#141414]">\n    ${copyView.rewritten.hero}\n  </h1>\n  <p className="mx-auto mt-5 max-w-2xl text-base text-[#707070]">\n    ${copyView.rewritten.subheadline}\n  </p>\n</section>`,
          }
        : null,
      '05': isPaid && guardrailsView?.data
        ? {
            positioningStatement:
              project.product_summary ??
              `Clear outcome positioning built from ${project.name}'s verified capabilities.`,
            weeklyTactics: guardrailsView.data.go.map((item) => ({
              tactic: `${item.channel} — ${item.first_action}`,
              cadence: 'Weekly',
              expectedSignal: item.success_threshold,
            })),
            productUpgrades: features
              .filter((f) => f.category === 'missing_gap')
              .slice(0, 3)
              .map((f) => ({
                upgrade: f.feature_name,
                impact: f.buyer_outcome,
                sourceHint: f.source_ref,
              })),
            leadMagnet: {
              title: `Free ${project.name} Self-Diagnostic Checklist`,
              format: 'Interactive 3-minute calculator / checklist',
              whyItConverts: 'Gives cold visitors proof of the problem before asking for an account.',
              firstStep: 'Publish at /check and link from your top navigation.',
            },
          }
        : null,
      '06': isPaid && guardrailsView?.data
        ? {
            userPhases: [
              {
                phase: '0 → 10 Users',
                goal: 'Validate problem language in real buyer threads',
                actions: guardrailsView.data.go.slice(0, 3).map((g) => `${g.channel}: ${g.first_action}`),
              },
              {
                phase: '10 → 50 Users',
                goal: 'Convert repeatable pain threads into weekly signups',
                actions: guardrailsView.data.spend.map((s) => `${s.spend} (${s.prerequisite})`),
              },
              {
                phase: '50 → 100 Users',
                goal: 'Systematize retention and prevent wasted spend',
                actions: guardrailsView.data.traps.map((t) => `Avoid ${t.trap} → ${t.better_use_of_money}`),
              },
            ],
            conversionLevers: [
              {
                lever: 'Clarity-first Hero',
                change: copyView?.rewritten?.hero ?? 'Replace vague hero with concrete outcome',
                metric: '+20–35% visitor-to-signup lift',
              },
            ],
            retentionTimeline: [
              {
                milestone: 'Day 1 Aha Moment',
                target: 'First actionable result under 3 minutes',
                action: 'Remove setup friction before previewing output.',
              },
              {
                milestone: 'Day 7 Habit Loop',
                target: 'Weekly digest or status trigger opened',
                action: 'Summarize concrete progress in one plain email.',
              },
              {
                milestone: 'Day 30 Lock-In',
                target: 'Measurable workflow value proven',
                action: 'Show cumulative saved hours or recovered issues.',
              },
            ],
            churnTriggers: [
              'No activation event within 48h -> trigger concise setup guide.',
            ],
          }
        : null,
      '07': isPaid && guardrailsView?.data
        ? {
            organicPlays: guardrailsView.data.go.map((g) => ({
              channel: g.channel,
              hook: g.first_action,
              frequency: 'Weekly',
              stopRule: g.success_threshold,
            })),
            paidBlueprints: guardrailsView.data.spend.map((s) => ({
              network: s.spend,
              prerequisiteGate: s.prerequisite,
              maxStarterBudget: `$${s.budget_cap_usd}`,
              sampleHeadline: copyView?.rewritten?.hero ?? project.name,
              stopLossRule: s.stop_condition,
            })),
            coldDms: [
              {
                platform: 'X',
                openingDm: `Saw your thread about ${block01.microIcps[0]?.painTrigger ?? 'your current workflow bottleneck'}. I noted 2 concrete fixes based on your setup—want me to send them over?`,
                day4FollowUp: 'Quick follow-up in case that note is still useful this week.',
                antiSpamRule: 'Zero links in first message.',
              },
              {
                platform: 'Reddit',
                openingDm: 'Following up on your public thread—happy to share the exact checklist if useful.',
                day4FollowUp: 'Hope the issue got sorted! Let me know what worked.',
                antiSpamRule: 'Only DM after public reply engagement.',
              },
              {
                platform: 'LinkedIn',
                openingDm: `Noticed you are leading ${block01.microIcps[0]?.role ?? 'product'}—curious how you currently handle onboarding drop-offs?`,
                day4FollowUp: 'Happy to share a short 2-step benchmark if helpful.',
                antiSpamRule: 'Max 3 sentences, no calendar links.',
              },
              {
                platform: 'IndieHackers',
                openingDm: 'Congrats on shipping! Happy to swap honest landing page feedback anytime.',
                day4FollowUp: 'Rooting for your launch—let me know how Week 1 went.',
                antiSpamRule: 'Reference a specific detail from their post.',
              },
            ],
          }
        : null,
      '08': isPaid
        ? {
            posts: [
              {
                channel: 'X Thread',
                title: `${project.name} Launch Breakdown`,
                body: `${copyView?.rewritten?.hero ?? project.name}\n\n${copyView?.rewritten?.subheadline ?? block01.summary}\n\nKey things we built:\n${(copyView?.rewritten?.bullets ?? []).map((b) => `• ${b}`).join('\n')}`,
                safetyNote: 'Place external URL in final reply for higher organic reach.',
              },
              {
                channel: 'Threads',
                title: 'Short conversational hook',
                body: `${copyView?.rewritten?.hero ?? project.name} — built this because ${block01.microIcps[0]?.painTrigger ?? 'founders lose time on manual guesswork'}.`,
                safetyNote: 'Keep under 3 short paragraphs.',
              },
              {
                channel: 'Reddit',
                title: `r/SaaS · Lessons building ${project.name}`,
                body: `${block01.summary}\n\nHappy to share what worked and review anyone's setup in the comments.`,
                safetyNote: 'No raw promotional link in title/body; lead with lessons learned.',
              },
              {
                channel: 'Show HN',
                title: `Show HN: ${project.name}`,
                body: `${copyView?.rewritten?.subheadline ?? block01.summary}`,
                safetyNote: 'Be direct, technical, and invite honest criticism.',
              },
              {
                channel: 'Product Hunt',
                title: `${project.name} — Launch Plan`,
                body: `${copyView?.rewritten?.hero ?? project.name}`,
                safetyNote: 'Prepare 4 clean product gallery slides.',
                extraDetail: 'Slide 1: Outcome · Slide 2: Core Workflow · Slide 3: Before/After · Slide 4: Pricing.',
              },
            ],
          }
        : null,
      '09': block09,
      '10': block10,
      '11': isPaid
        ? {
            codingGuardrails: [
              {
                rule: 'Validate every boundary with Zod and keep service-role keys server-only',
                snippet: 'Use user-scoped Supabase clients in pages and actions; never expose tokens in client components.',
              },
            ],
            securityTraps: [
              {
                trap: 'Exposing unpaid report strings via CSS blur',
                check: 'Keep server-side redaction returning null payloads before render.',
              },
            ],
            humanLoopComparison: [
              {
                wrongAiWay: 'Bulk auto-posting generic comments across subreddits.',
                rightHumanWay: 'Read the thread, personalize the drafted reply, and post manually as a peer.',
              },
            ],
          }
        : null,
      '12': isPaid
        ? {
            competitors: [
              {
                id: 'incumbent',
                name: 'Legacy Suites',
                domain: 'example.com',
                type: 'Indirect',
                pricingSummary: '$99–$299/mo enterprise tiers',
                howBestFeatureWorks: 'Broad multi-team configuration dashboards.',
                whatTheyDoPoorly: 'High setup time and pricing misaligned with early-stage founders.',
                missingFeatures: [
                  { feature: 'Self-serve 2-minute setup', verdict: 'Must Match' },
                ],
              },
            ],
            matrixByCompetitorId: {
              incumbent: [
                {
                  capability: 'Time to first value',
                  yourSaas: 'Minutes',
                  competitor: 'Days / onboarding call',
                  winner: 'You',
                },
              ],
            },
            blueOceanFeatures: [
              {
                title: 'Zero-config diagnostic output',
                whyNoRivalOffersIt: 'Incumbents monetize complexity and seats.',
                blueprint: 'Deliver one verified priority list immediately on connect.',
                buildDays: '2 days',
              },
            ],
          }
        : null,
    },
  };
}
