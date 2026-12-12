import { TOOLS_CATALOG } from './tools-catalog';
import type {
  ShowcaseSampleCard,
  TelemetryEvent,
  TwelveBlockReport,
  WorkspaceBlockMeta,
} from './v2-types';

export const WORKSPACE_BLOCK_METAS: WorkspaceBlockMeta[] = [
  {
    key: '01',
    title: 'Product & Codebase X-Ray',
    shortTitle: 'Product X-Ray',
    freeTier: true,
    locked: false,
    deliverables: ['Tech stack & product summary', 'Source-cited features', '3 Micro-ICPs'],
  },
  {
    key: '02',
    title: '100-Point Platform Audit & Failure Autopsy',
    shortTitle: '100-Pt Audit',
    freeTier: true,
    locked: false,
    deliverables: ['8 weighted score bars', 'Security & legal checks', 'Failure autopsy cards'],
  },
  {
    key: '03',
    title: 'Required vs. Waste Features',
    shortTitle: 'Required vs. Waste',
    freeTier: false,
    locked: true,
    deliverables: ['Critical must-build list', 'Hours saved cutting bloat'],
  },
  {
    key: '04',
    title: 'Platform Gaps & Hero Copy Diff',
    shortTitle: 'Copy Diff',
    freeTier: false,
    locked: true,
    deliverables: ['Before/after hero rewrite', '1-click JSX export', 'Jargon replacement table'],
  },
  {
    key: '05',
    title: 'Marketing & Product Improvement Strategy',
    shortTitle: 'GTM Strategy',
    freeTier: false,
    locked: true,
    deliverables: ['Positioning statement', 'Weekly tactics', 'Free side-car lead magnet'],
  },
  {
    key: '06',
    title: 'Get Users, Increase Sales & Long-Term Retention',
    shortTitle: 'Growth & Retention',
    freeTier: false,
    locked: true,
    deliverables: ['0→10→100 users plan', 'Sales conversion levers', 'Day 1/7/30 retention loop'],
  },
  {
    key: '07',
    title: 'Free/Paid Ads & Cold DM Playbook',
    shortTitle: 'Ads & Cold DMs',
    freeTier: false,
    locked: true,
    deliverables: ['Free ad plays', 'Paid stop-loss rules', '4-platform cold DM scripts'],
  },
  {
    key: '08',
    title: 'Platform-Ready Sample Launch Posts',
    shortTitle: 'Sample Posts',
    freeTier: false,
    locked: true,
    deliverables: ['X Thread & Threads', 'Reddit mod-safe post', 'Show HN & Product Hunt plan'],
  },
  {
    key: '09',
    title: 'Live Pain-Point Posts & Niche Communities',
    shortTitle: 'Live Pain Radar',
    freeTier: true,
    locked: false,
    deliverables: ['Matched communities', 'Live buyer threads', 'Peer replies & 3-line DMs'],
  },
  {
    key: '10',
    title: 'Recommended SaaS & Creative Tools Stack',
    shortTitle: 'Tools Stack',
    freeTier: true,
    locked: false,
    deliverables: ['Matched tools with icons', 'Free-first stack picks', 'Detected repo gaps'],
  },
  {
    key: '11',
    title: 'How to Use AI Properly for This Platform',
    shortTitle: 'AI Playbook',
    freeTier: false,
    locked: true,
    deliverables: ['.cursorrules guardrails', 'Security traps', 'Human-in-the-loop marketing'],
  },
  {
    key: '12',
    title: 'Competitor Discovery & Side-by-Side Matrix',
    shortTitle: 'Competitor Matrix',
    freeTier: false,
    locked: true,
    deliverables: ['Side-by-side feature matrix', 'Rival UX/complaint breakdown', 'Blue-ocean wedge'],
  },
];

export const TELEMETRY_SCRIPT: TelemetryEvent[] = [
  {
    stageIndex: 0,
    stageLabel: 'Syncing founder discovery answers',
    progressPct: 14,
    animationType: 'intake_sync',
    activeArtifact: 'intake.profile',
    message: 'Aligning business model, current stage, and $0 bootstrap constraints.',
  },
  {
    stageIndex: 1,
    stageLabel: 'Reading repo & probing site security/legal',
    progressPct: 28,
    animationType: 'code_beam',
    activeArtifact: 'app/api/checkout/route.ts',
    message: 'Scanning 14 source files & 5 scraped landing pages.',
  },
  {
    stageIndex: 2,
    stageLabel: 'Extracting X-Ray & 100-point audit',
    progressPct: 44,
    animationType: 'shield_pulse',
    activeArtifact: 'HSTS · CSP · /terms · /privacy',
    message: 'Checking security response headers, legal routes, and conversion friction.',
  },
  {
    stageIndex: 3,
    stageLabel: 'Discovering competitors & side-by-side matrix',
    progressPct: 58,
    animationType: 'competitor_diff',
    activeArtifact: 'mixpanel.com · posthog.com · amplitude.com',
    message: 'Mapping rival capabilities, 1-star complaints, and missing wedges.',
  },
  {
    stageIndex: 4,
    stageLabel: 'Rewriting positioning & growth playbooks',
    progressPct: 74,
    animationType: 'diff_morph',
    activeArtifact: 'app/(marketing)/page.tsx',
    message: 'Removing vague adjectives and replacing hero copy with buyer outcomes.',
  },
  {
    stageIndex: 5,
    stageLabel: 'Sweeping X, Reddit, HN & Threads for live pain',
    progressPct: 88,
    animationType: 'radar_sweep',
    activeArtifact: 'r/SaaS · news.ycombinator.com · x.com',
    message: 'Scoring recent buyer threads above 75/100 intent.',
  },
  {
    stageIndex: 6,
    stageLabel: 'Matching SaaS & creative tools stack',
    progressPct: 100,
    animationType: 'tool_orbit',
    activeArtifact: 'Sentry · PostHog · Resend · Ideogram',
    message: 'Finalizing matched free-first SaaS & creative tools.',
  },
];

export function createSampleReport(overrides?: Partial<TwelveBlockReport>): TwelveBlockReport {
  const baseTools = TOOLS_CATALOG.slice(0, 16).map((tool) => ({
    ...tool,
    missingInRepo: ['sentry', 'posthog', 'cloudflare', 'termly'].includes(tool.id),
  }));

  return {
    projectId: 'sample-trialmetrics',
    projectName: 'Trialmetrics',
    sourceLabel: 'github.com/founder/trialmetrics · trialmetrics.dev',
    overallScore: 62,
    paid: true,
    blocksReadyCount: 12,
    checkoutUrl: null,
    blocks: {
      '01': {
        techStack: ['Next.js 16', 'Supabase', 'Stripe', 'Tailwind v4', 'TypeScript'],
        summary:
          'Trialmetrics ingests session and billing events from SaaS apps to pinpoint the exact onboarding step where trial users drop off before upgrading.',
        features: [
          {
            name: 'Session-to-billing funnel trace',
            category: 'differentiator',
            sourceRef: 'app/analytics/funnel.ts',
            buyerOutcome: 'Spot the exact step where 60% of trial signups abandon setup.',
            technicalDetail: 'Joins Stripe trial_start webhooks with first-week event sequences.',
            confidence: 92,
          },
          {
            name: 'Automated drop-off digest',
            category: 'differentiator',
            sourceRef: 'lib/inngest/digest.ts',
            buyerOutcome: 'Receive one weekly fix priority instead of checking 12 charts.',
            technicalDetail: 'Ranks highest-churn activation step by revenue impact.',
            confidence: 86,
          },
          {
            name: 'Workspace billing & team invite',
            category: 'table_stakes',
            sourceRef: 'app/api/team/route.ts',
            buyerOutcome: 'Share trial findings across product and growth.',
            technicalDetail: 'Standard role-scoped team invite and Stripe seat checkout.',
            confidence: 95,
          },
          {
            name: 'Self-serve legal & security trust headers',
            category: 'missing_gap',
            sourceRef: 'https://trialmetrics.dev/pricing',
            buyerOutcome: 'Reassure B2B buyers before they paste production webhook keys.',
            technicalDetail: 'No /terms, /privacy, or CSP header detected on public domain.',
            confidence: 90,
          },
        ],
        microIcps: [
          {
            role: 'Technical B2B SaaS Founder ($1k–$15k MRR)',
            painTrigger: 'Getting 40+ trials/month but fewer than 2 convert to paid.',
            budgetBand: '$29–$79/mo',
            wateringHoles: ['r/SaaS', 'Hacker News', 'X'],
            searchPhrase: 'why do free trial users sign up and never convert',
          },
          {
            role: 'Head of Product at Seed Startup',
            painTrigger: 'Mixpanel dashboards exist, but nobody knows which step hurts activation.',
            budgetBand: '$99–$250/mo',
            wateringHoles: ['IndieHackers', 'Product Hunt', 'Threads'],
            searchPhrase: 'onboarding funnel drop off tool without manual tagging',
          },
          {
            role: 'Solo DevTool Maker',
            painTrigger: 'CLI installs spike after launch, paid seats stay flat.',
            budgetBand: '$0–$49/mo',
            wateringHoles: ['Show HN', 'r/SideProject', 'Dev.to'],
            searchPhrase: 'track developer activation from cli to paid plan',
          },
        ],
      },
      '02': {
        overallScore: 62,
        verdict: 'Leaky Bucket',
        categories: [
          {
            id: 'domain',
            label: 'Domain Name',
            score: 8,
            max: 10,
            finding: 'Short, memorable .dev domain aligned with developer buyers.',
            fixAction: 'Keep primary domain; add a clean redirect from .com if available.',
          },
          {
            id: 'ui',
            label: 'UI/UX Design',
            score: 12,
            max: 15,
            finding: 'Clean dashboard spacing, but hero CTA competes with secondary docs link.',
            fixAction: 'Keep one primary pill CTA above the fold.',
          },
          {
            id: 'features',
            label: 'Feature Strength',
            score: 12,
            max: 15,
            finding: 'Stripe-to-event funnel join is genuinely differentiated for small teams.',
            fixAction: 'Feature the 1-line webhook snippet directly on the homepage.',
          },
          {
            id: 'security',
            label: 'Security HSTS/CSP',
            score: 6,
            max: 15,
            finding: 'Missing Strict-Transport-Security and Content-Security-Policy headers.',
            fixAction: 'Add response headers in next.config.ts or Cloudflare Transform Rules.',
          },
          {
            id: 'terms',
            label: 'Terms & Conditions',
            score: 0,
            max: 10,
            finding: 'GET /terms returned 404 during live site check.',
            fixAction: 'Publish plain-English /terms linked in footer before running paid checkout.',
          },
          {
            id: 'privacy',
            label: 'Privacy Policy',
            score: 0,
            max: 10,
            finding: 'GET /privacy returned 404; blocks EU and B2B buyer trust.',
            fixAction: 'Generate baseline /privacy via Termly or iubenda free tier.',
          },
          {
            id: 'positioning',
            label: 'Positioning Clarity',
            score: 14,
            max: 15,
            finding: 'Hero uses vague "insights" phrasing instead of naming trial conversion.',
            fixAction: 'Swap hero headline with Block 04 outcome copy.',
          },
          {
            id: 'distribution',
            label: 'Distribution Readiness',
            score: 10,
            max: 10,
            finding: 'Fast signup path and clear self-serve demo data.',
            fixAction: 'Pair with Block 09 live buyer threads weekly.',
          },
        ],
        failureAutopsy: [
          {
            pattern: 'Zero Legal Routes (0/20)',
            evidence: 'Both /terms and /privacy returned HTTP 404 on trialmetrics.dev.',
            consequence: 'B2B buyers abandon Stripe checkout when pasting webhook secrets.',
            remedy: 'Publish /terms and /privacy routes today using Termly free tier.',
          },
          {
            pattern: 'Vague Analytics Positioning',
            evidence: 'Homepage H1 says "product insights" instead of trial-to-paid drop-off.',
            consequence: 'Visitors lump Trialmetrics into crowded GA4/Mixpanel clones.',
            remedy: 'Lead with "Find out why trials don’t convert before next month’s churn."',
          },
          {
            pattern: 'No Crash Monitoring in Repo',
            evidence: 'package.json lacks @sentry/nextjs or error boundary reporting.',
            consequence: 'Broken onboarding webhooks go unnoticed for days.',
            remedy: 'Install Sentry free tier (5k errors/mo) in 10 minutes.',
          },
        ],
      },
      '03': {
        required: [
          {
            title: '1-click Stripe + Segment read-only onboarding test',
            priority: 'Critical',
            reason: 'Cuts time-to-aha from 25 minutes to under 90 seconds.',
          },
          {
            title: 'Public /terms, /privacy, and HSTS/CSP headers',
            priority: 'Critical',
            reason: 'Unblocks cautious SaaS buyers before connecting billing data.',
          },
          {
            title: 'Weekly Slack/email "Top Blocked Step" digest',
            priority: 'High',
            reason: 'Creates recurring retention without requiring daily dashboard logins.',
          },
        ],
        waste: [
          {
            title: 'Custom SQL query builder',
            hoursSaved: 40,
            reason: 'Founders want the answer, not another query language to learn.',
          },
          {
            title: 'Multi-region SSO & SAML settings',
            hoursSaved: 26,
            reason: 'Zero enterprise demand at current $1k–$15k MRR ICP stage.',
          },
          {
            title: 'Dark-mode theme customizer for embeds',
            hoursSaved: 14,
            reason: 'Zero effect on first 100 paying customers.',
          },
        ],
      },
      '04': {
        clarityBefore: 38,
        clarityAfter: 91,
        angle: 'Cost of inaction',
        beforeHero: 'The AI-powered all-in-one platform for seamless product insights.',
        beforeSubheadline:
          'Empower your team with next-gen analytics to streamline growth and unlock retention.',
        jargonFlags: [
          {
            term: 'AI-powered',
            whyItFails: 'Describes implementation hype instead of what problem disappears.',
            replacement: 'Pinpoints exact blocked trial step',
          },
          {
            term: 'all-in-one',
            whyItFails: 'Signals bloated generalist software rather than a sharp fix.',
            replacement: 'Built specifically for trial-to-paid funnels',
          },
          {
            term: 'seamless',
            whyItFails: 'Unverifiable adjective buyers scroll past.',
            replacement: '2-minute Stripe webhook setup',
          },
        ],
        afterHero: 'Find out why trials don’t convert—before next month’s churn report.',
        afterSubheadline:
          'Connect Stripe and your app events in two minutes. See the exact setup step where trial users stall and which fix recovers revenue first.',
        outcomeBullets: [
          'Pinpoint the exact onboarding step where trial users quit.',
          'Rank fixes by lost trial MRR instead of vanity pageviews.',
          'Receive one weekly plain-English priority in your inbox.',
        ],
        platformGaps: [
          'Add live 3-step interactive preview above the fold.',
          'Show read-only Stripe permissions badge directly under CTA.',
          'Link /terms and /privacy in footer to clear compliance checks.',
        ],
        jsxSnippet: `<section className="mx-auto max-w-4xl py-24 text-center">
  <h1 className="text-5xl font-semibold tracking-tight text-[#141414]">
    Find out why trials don&apos;t convert—before next month&apos;s churn report.
  </h1>
  <p className="mx-auto mt-5 max-w-2xl text-base text-[#707070]">
    Connect Stripe and your app events in two minutes. See the exact setup step where trial users stall.
  </p>
</section>`,
      },
      '05': {
        positioningStatement:
          'For B2B SaaS founders losing free trials silently, Trialmetrics is the conversion diagnostic that connects Stripe trials to app steps in 2 minutes—without building Mixpanel funnels.',
        weeklyTactics: [
          {
            tactic: 'Publish 1 real anonymized trial drop-off teardown on X & Reddit',
            cadence: 'Every Tuesday',
            expectedSignal: '15–30 founder profile clicks & 3–5 trial signups',
          },
          {
            tactic: 'Reply to 5 "low trial conversion" threads using Block 09',
            cadence: 'Mon / Wed / Fri',
            expectedSignal: '20%+ peer reply-to-DM conversion',
          },
          {
            tactic: 'Send 10 Loom teardown DMs to recently launched PH tools',
            cadence: 'Weekly',
            expectedSignal: '3–4 booked 15-min onboarding audits',
          },
        ],
        productUpgrades: [
          {
            upgrade: 'Add sample sandbox mode with zero signup',
            impact: '+35% visitor-to-signup completion',
            sourceHint: 'app/app/new/page.tsx',
          },
          {
            upgrade: 'Surface "Lost MRR" dollar estimate per broken step',
            impact: 'Justifies $29–$49/mo price immediately',
            sourceHint: 'app/analytics/funnel.ts',
          },
        ],
        leadMagnet: {
          title: 'Free 5-Minute Trial Leak Calculator',
          format: 'No-login web calculator',
          whyItConverts:
            'Founders enter monthly trials, activation %, and ACV to see exact monthly revenue leaking—then click "Trace my funnel" to connect Stripe.',
          firstStep: 'Ship a single-page calculator at /calculator using existing funnel math.',
        },
      },
      '06': {
        userPhases: [
          {
            phase: '0 → 10 Users',
            goal: 'Manual white-glove trial teardowns',
            actions: [
              'Reply to 15 Reddit/HN threads complaining about trial conversion.',
              'Record a 60-second Loom showing their funnel leak before pitching.',
              'Onboard first 10 founders on a 15-minute call to watch friction live.',
            ],
          },
          {
            phase: '10 → 50 Users',
            goal: 'Repeatable weekly pain-radar + side-car magnet',
            actions: [
              'Launch the Free Trial Leak Calculator on Show HN and X.',
              'Publish 3 comparison pages ("Trialmetrics vs Mixpanel for small teams").',
              'Collect 3 short metric-backed testimonials ("Cut drop-off 28%").',
            ],
          },
          {
            phase: '50 → 100 Users',
            goal: 'Self-serve expansion & referral loop',
            actions: [
              'Add shareable read-only audit links for co-founders.',
              'Trigger upgrade prompt when weekly lost-MRR exceeds $500.',
              'Start $150/wk high-intent search ads only after 8%+ trial-to-paid.',
            ],
          },
        ],
        conversionLevers: [
          {
            lever: 'Sandbox preview before OAuth',
            change: 'Let visitors inspect one real sample funnel before connecting Stripe.',
            metric: '+32% signup start rate',
          },
          {
            lever: 'First-week email summary',
            change: 'Email top 1 blocked setup step 24h after install.',
            metric: '+18% Day-7 retention',
          },
        ],
        retentionTimeline: [
          {
            milestone: 'Day 1 Aha Moment',
            target: '< 3 min to first blocked-step chart',
            action: 'Auto-seed last 7 days of Stripe trial webhooks on connect.',
          },
          {
            milestone: 'Day 7 Habit Loop',
            target: 'Weekly Monday Fix Digest opened',
            action: 'Send single-metric email with 1 recommended UI/copy tweak.',
          },
          {
            milestone: 'Day 30 Lock-In',
            target: 'Before/after conversion lift verified',
            action: 'Show 30-day cohort delta proving Trialmetrics paid for itself.',
          },
        ],
        churnTriggers: [
          'No event data received 48 hours after account creation -> send 1-click setup nudge.',
          'Zero dashboard logins for 14 days -> deliver concise PDF/email digest instead.',
        ],
      },
      '07': {
        organicPlays: [
          {
            channel: 'r/SaaS & r/EntrepreneurRideAlong',
            hook: 'Breakdown: We audited 40 SaaS trials — 68% quit on step 2.',
            frequency: '1 post/week',
            stopRule: 'Zero outbound links in post body; answer every comment in full.',
          },
          {
            channel: 'X / Threads Build-in-Public',
            hook: 'Before/After screenshot of fixing a 4% trial conversion funnel.',
            frequency: '3x/week',
            stopRule: 'Use 1 crisp image + 4 short lines; skip hashtag spam.',
          },
        ],
        paidBlueprints: [
          {
            network: 'Google Search (Exact Match)',
            prerequisiteGate: 'Organic landing page converts >= 8% visitor-to-signup',
            maxStarterBudget: '$150 / week',
            sampleHeadline: 'Find Out Why SaaS Trials Don’t Convert | 2-Min Stripe Setup',
            stopLossRule: 'Pause immediately if CAC exceeds 1.5x $29 pass after $100 spend.',
          },
          {
            network: 'Reddit Promoted Posts (r/SaaS)',
            prerequisiteGate: 'At least 2 organic posts achieved >20 upvotes',
            maxStarterBudget: '$100 / week',
            sampleHeadline: '40 trials/mo and 2 paid? Trace the exact setup step where they stall.',
            stopLossRule: 'Kill creative if CTR < 0.6% after 5,000 impressions.',
          },
        ],
        coldDms: [
          {
            platform: 'X',
            openingDm:
              'Saw your post on trial signups lagging behind traffic. Looked at your onboarding flow — step 2 asks for an API key before showing sample output. Want a 45s Loom on how two dev tools fixed that?',
            day4FollowUp:
              'Quick nudge — recorded that 45s breakdown anyway in case it helps your activation rate this week. Happy to drop the link if useful.',
            antiSpamRule: 'Never send a signup link in DM #1. Earn permission first.',
          },
          {
            platform: 'Reddit',
            openingDm:
              'Helpful comment you wrote on r/SaaS about trial drop-off. We built a small diagnostic around that exact Stripe-to-step gap — happy to run your URL for free and send the top 3 leaks.',
            day4FollowUp:
              'No rush at all — if you already sorted out the onboarding drop-off, curious what ended up moving the needle?',
            antiSpamRule: 'Only DM users who replied to your public thread first.',
          },
          {
            platform: 'LinkedIn',
            openingDm:
              'Noticed you shipped self-serve trials at {{company}} last month. How are Day-1 activation numbers looking compared to demo calls?',
            day4FollowUp:
              'Sharing one quick pattern we saw across 12 B2B seed teams: deferring team invites until after first report lifted paid conversion 19%.',
            antiSpamRule: 'Under 3 sentences; zero calendar links in first message.',
          },
          {
            platform: 'IndieHackers',
            openingDm:
              'Congrats on hitting 30 signups this week. If you want a fresh pair of eyes on why only 2 converted to paid, happy to send over a quick 3-bullet teardown.',
            day4FollowUp:
              'Still rooting for the launch — let me know if you want to compare onboarding notes anytime.',
            antiSpamRule: 'Reference a real milestone from their IH post.',
          },
        ],
      },
      '08': {
        posts: [
          {
            channel: 'X Thread',
            title: 'Why 90% of SaaS trial analytics lie to solo founders',
            body: `Most founders install analytics, see 400 pageviews, get 35 trials, and still convert 1.\n\nThe leak is almost never traffic. It is the 90 seconds between "Create account" and "First real output".\n\nWe mapped 50 early-stage SaaS funnels:\n1. Empty dashboards kill Day-1 momentum.\n2. Asking for credit cards or team invites too early drops completion 42%.\n3. Pageviews hide which setup step stalled.\n\nSo I built Trialmetrics: connect Stripe + app events in 2 minutes and see the exact step costing you MRR.\n\nTry a sample report (no signup) →`,
            safetyNote: 'Thread format: keep tweet 1 free of external links; put URL in final reply.',
          },
          {
            channel: 'Threads',
            title: 'Short conversational hook for Threads',
            body: `Unpopular SaaS take: you don't have a marketing problem if 40 people start a trial every month and only 2 pay.\n\nYou have an invisible step-2 wall.\n\nHere's the 3-question check we run on every onboarding flow before touching paid ads:`,
            safetyNote: 'Conversational tone performs better than rigid bullet lists on Threads.',
          },
          {
            channel: 'Reddit',
            title: 'r/SaaS · Lessons from auditing 30 onboarding funnels that got <5% trial-to-paid',
            body: `I kept seeing founders post "we get 50 signups/week and zero upgrades." After auditing 30 flows side-by-side, three fixes showed up every time:\n\n1. Replace blank onboarding states with one realistic sample dataset.\n2. Move API key / webhook setup after the first preview.\n3. Flag missing /privacy and /terms before asking for billing info.\n\nHappy to share the full checklist or look at anyone's landing page in the comments.`,
            safetyNote: 'Mod-safe: zero direct self-promo link in body. Offer value in comments first.',
          },
          {
            channel: 'Show HN',
            title: 'Show HN: Trialmetrics – Trace which onboarding step kills Stripe trial conversions',
            body: `Hey HN — I built Trialmetrics after watching free trials sign up for my last SaaS and disappear within 3 minutes.\n\nInstead of building generic charts, it joins Stripe trial webhooks with first-session app steps to rank the exact friction point by lost MRR.\n\nStack: Next.js, Supabase RLS, Inngest. Live sample report works without an account. Would love blunt feedback on the diagnostic accuracy.`,
            safetyNote: 'Keep tone technical, concise, and direct; invite honest critique.',
          },
          {
            channel: 'Product Hunt',
            title: 'Trialmetrics — Find out why SaaS trials don’t convert',
            body: `Tagline: Pinpoint the exact setup step killing your trial-to-paid conversion.\n\nFirst comment: Hey PH! Technical founders don't need 40 charts—they need to know which onboarding step broke yesterday. Connect Stripe + events in 2 mins.`,
            safetyNote: 'Follows 4-slide visual narrative below.',
            extraDetail:
              'Gallery Plan: Slide 1 (Hero Outcome) · Slide 2 (Before/After Funnel Diff) · Slide 3 (Lost MRR Breakdown) · Slide 4 (2-Min Stripe Connect).',
          },
        ],
      },
      '09': {
        communities: [
          {
            platform: 'Reddit',
            name: 'r/SaaS',
            why: 'Daily threads from founders stuck at 2–5% trial conversion.',
            nonSpamAngle: 'Diagnose their step-2 friction with concrete copy tweaks.',
          },
          {
            platform: 'Hacker News',
            name: 'Ask HN / Show HN',
            why: 'Technical founders actively comparing lightweight PostHog/Mixpanel setups.',
            nonSpamAngle: 'Share architectural trade-offs and webhook-join benchmarks.',
          },
          {
            platform: 'X',
            name: '#buildinpublic',
            why: 'Solo makers posting weekly Stripe revenue & churn screenshots.',
            nonSpamAngle: 'Reply with specific onboarding UX fixes rather than links.',
          },
          {
            platform: 'Threads',
            name: 'SaaS Founders',
            why: 'Short candid discussions on early-stage pricing and user retention.',
            nonSpamAngle: 'Share 1-paragraph lessons from real onboarding teardowns.',
          },
        ],
        signals: [
          {
            id: 'sig-1',
            platform: 'reddit',
            community: 'r/SaaS',
            intentScore: 94,
            ageLabel: '4h ago',
            status: 'new',
            quote:
              'We get ~45 trial signups a month and maybe 2 convert to paid. Mixpanel shows people log in once and bounce — how do I tell which setup step is actually broken?',
            requestedFeature: 'Step-by-step trial drop-off attribution',
            ruleWarning: 'r/SaaS bans cold product links without a full diagnostic answer.',
            peerReply:
              'Compare the first 5 minutes of the 2 users who paid against the 43 who bounced. Almost always there is one integration step (API key or webhook) where 70% stall. Deferring that step behind sample data usually lifts conversion immediately.',
            dmDraft:
              'Saw your r/SaaS post on getting 45 trials and 2 paid. Happy to trace your onboarding flow for free and send a 3-bullet teardown of where step 2 is leaking—want me to take a look?',
            externalUrl: 'https://reddit.com/r/SaaS',
          },
          {
            id: 'sig-2',
            platform: 'hn',
            community: 'Hacker News',
            intentScore: 88,
            ageLabel: '1d ago',
            status: 'new',
            quote:
              'Every analytics suite wants me to instrument 40 custom events just to see why self-serve trials fail to activate.',
            requestedFeature: 'Zero-boilerplate trial conversion tracing',
            ruleWarning: 'Keep HN replies strictly factual and technical; avoid marketing slogans.',
            peerReply:
              'You can get 80% of the answer by joining Stripe trial_created webhooks with just 3 server-side checkpoints (auth, first artifact created, invite sent). No client SDK bloat needed.',
            dmDraft:
              'Read your HN comment on heavy event instrumentation. We built a lightweight Stripe-to-step trace around that exact complaint—happy to share the schema if helpful.',
            externalUrl: 'https://news.ycombinator.com',
          },
          {
            id: 'sig-3',
            platform: 'x',
            community: 'X · @solofounder',
            intentScore: 84,
            ageLabel: '2d ago',
            status: 'copied',
            quote:
              'Traffic is up 3x from Show HN, trials are rolling in, MRR barely moved. Onboarding is definitely leaking somewhere.',
            requestedFeature: 'Post-launch activation leak detection',
            ruleWarning: 'Public reply works best with a screenshot or specific UX observation.',
            peerReply:
              'Check how many signups hit your empty state and close the tab in under 45 seconds. Pre-loading one realistic sample project usually fixes half of post-HN trial churn.',
            dmDraft:
              'Congrats on the Show HN traffic spike. If you want a quick outside read on why trials aren’t converting yet, I can send over 3 concrete fixes for your hero + step 1.',
            externalUrl: 'https://x.com',
          },
        ],
        hiddenCount: 0,
      },
      '10': {
        bootstrapBudgetLabel: 'Matched 16 tools · Free-First Bootstrap Mode',
        matchedTools: baseTools,
      },
      '11': {
        codingGuardrails: [
          {
            rule: 'Require Zod validation + explicit RLS check on every new server action',
            snippet: `// .cursorrules snippet\nAlways validate FormData/JSON with Zod before Supabase queries.\nNever import lib/supabase/admin.ts inside app/** client or RSC UI paths.`,
          },
          {
            rule: 'Keep AI outputs strictly schema-bound (no JSON.parse)',
            snippet: `import { generateText, Output } from 'ai';\n// Always pass output: Output.object({ schema })`,
          },
        ],
        securityTraps: [
          {
            trap: 'Leaking paid blocks via CSS blur-sm in DOM',
            check: 'Ensure server-side redaction returns payload: null for unpaid entitlements.',
          },
          {
            trap: 'Missing HSTS & CSP headers on production Next.js routes',
            check: 'Verify headers() in next.config.ts before accepting Stripe checkout.',
          },
        ],
        humanLoopComparison: [
          {
            wrongAiWay: 'Auto-posting templated AI replies to 50 Reddit threads per hour.',
            rightHumanWay: 'Review 3 high-intent threads/day, edit the peer reply with real specifics, and post manually.',
          },
          {
            wrongAiWay: 'Generating generic "AI-powered seamless insights" landing headlines.',
            rightHumanWay: 'Use real customer complaint language extracted from verified buyer threads.',
          },
        ],
      },
      '12': {
        competitors: [
          {
            id: 'mixpanel',
            name: 'Mixpanel',
            domain: 'mixpanel.com',
            type: 'Direct',
            pricingSummary: 'Free up to 20M events; Growth from $24/mo',
            howBestFeatureWorks:
              'Event-driven funnel builder slices conversion steps by arbitrary user properties.',
            whatTheyDoPoorly:
              'Requires extensive manual event tagging and setup before solo founders see trial-to-paid attribution.',
            missingFeatures: [
              { feature: 'Zero-config Stripe trial MRR join', verdict: 'Must Match' },
              { feature: 'Session replay natively bundled', verdict: 'Later' },
              { feature: 'Enterprise warehouse reverse-ETL', verdict: 'Skip Bloat' },
            ],
          },
          {
            id: 'posthog-comp',
            name: 'PostHog',
            domain: 'posthog.com',
            type: 'Open Source',
            pricingSummary: '1M events free; usage-based above threshold',
            howBestFeatureWorks:
              'All-in-one developer suite bundling product analytics, feature flags, and session replay.',
            whatTheyDoPoorly:
              'Overwhelming UI surface area when a solo founder simply wants to know why trials did not pay.',
            missingFeatures: [
              { feature: 'Plain-English weekly fix digest', verdict: 'Must Match' },
              { feature: 'Feature flag SDKs', verdict: 'Skip Bloat' },
            ],
          },
          {
            id: 'june',
            name: 'June.so',
            domain: 'june.so',
            type: 'Direct',
            pricingSummary: 'Starts at $149/mo for B2B teams',
            howBestFeatureWorks:
              'Instant B2B company-level templates connected to Segment and HubSpot.',
            whatTheyDoPoorly:
              'Priced out of reach for bootstrapped founders under $5k MRR.',
            missingFeatures: [
              { feature: 'Account-level CRM sync', verdict: 'Later' },
              { feature: 'Custom SQL workbench', verdict: 'Skip Bloat' },
            ],
          },
        ],
        matrixByCompetitorId: {
          mixpanel: [
            {
              capability: 'Stripe trial-to-paid drop-off',
              yourSaas: 'Native 2-min webhook join',
              competitor: 'Manual custom event setup',
              winner: 'You',
            },
            {
              capability: 'Weekly plain-English priority',
              yourSaas: 'Automated 1-action digest',
              competitor: 'Self-serve charts only',
              winner: 'You',
            },
            {
              capability: 'Cohort slicing at 10M+ events',
              yourSaas: 'Focused on <500k events',
              competitor: 'Enterprise scale',
              winner: 'Rival',
            },
            {
              capability: 'Starter price for solo founders',
              yourSaas: '$29 one-time / $19 mo',
              competitor: 'Free tier then steep jump',
              winner: 'Tie',
            },
          ],
          'posthog-comp': [
            {
              capability: 'Time to first conversion answer',
              yourSaas: '< 3 minutes',
              competitor: '45–90 minutes configuration',
              winner: 'You',
            },
            {
              capability: 'Session replay & feature flags',
              yourSaas: 'Focused diagnostics only',
              competitor: 'Full developer suite',
              winner: 'Rival',
            },
            {
              capability: 'Lost-MRR impact ranking',
              yourSaas: 'Built-in by step',
              competitor: 'Requires manual revenue setup',
              winner: 'You',
            },
          ],
          june: [
            {
              capability: 'Solo founder affordability',
              yourSaas: '$29 validation pass',
              competitor: '$149/mo minimum',
              winner: 'You',
            },
            {
              capability: 'B2B company-level CRM sync',
              yourSaas: 'Lightweight user focus',
              competitor: 'Deep HubSpot/Attio sync',
              winner: 'Rival',
            },
          ],
        },
        blueOceanFeatures: [
          {
            title: 'Lost-MRR Step Ranker',
            whyNoRivalOffersIt:
              'Analytics tools show percentage drop-offs, never the dollar cost of a broken onboarding step.',
            blueprint: 'Multiply step drop-off delta × Stripe plan price inside app/analytics/funnel.ts.',
            buildDays: '2 days',
          },
          {
            title: '2-Minute Read-Only Funnel Audit Link',
            whyNoRivalOffersIt:
              'Rivals require complex SDK installs before showing a single useful number.',
            blueprint: 'Accept read-only Stripe key + 3 server events and emit shareable diagnostic link.',
            buildDays: '3 days',
          },
          {
            title: 'Automatic Legal & Trust Header Pre-Check',
            whyNoRivalOffersIt:
              'Analytics vendors ignore trust/compliance blockers that stop buyers before trial signup.',
            blueprint: 'Probe /terms, /privacy, HSTS, and CSP headers on project domain scan.',
            buildDays: '1 day',
          },
        ],
      },
    },
    ...overrides,
  };
}

export const SHOWCASE_SAMPLE_CARDS: ShowcaseSampleCard[] = [
  {
    id: 'sample-audit-02',
    blockKey: '02',
    blockTitle: '100-Pt Audit',
    appName: 'Trialmetrics',
    category: 'B2B SaaS',
    score: 62,
    intentScore: 94,
    segment: '100-Pt Audit',
    summary: '62/100 · Security HSTS/CSP & 0/20 Legal Gaps',
    report: createSampleReport({ projectName: 'Trialmetrics', overallScore: 62 }),
  },
  {
    id: 'sample-competitors-12',
    blockKey: '12',
    blockTitle: 'Side-by-Side Competitors',
    appName: 'ShipGuard',
    category: 'AI DevTools',
    score: 71,
    intentScore: 91,
    segment: 'Competitors',
    summary: 'Your SaaS vs. 3 Rivals · Blue-Ocean Wedge',
    report: createSampleReport({
      projectId: 'sample-shipguard',
      projectName: 'ShipGuard',
      sourceLabel: 'github.com/founder/shipguard · shipguard.io',
      overallScore: 71,
    }),
  },
  {
    id: 'sample-copy-04',
    blockKey: '04',
    blockTitle: 'Hero Copy Diff',
    appName: 'RelayNote',
    category: 'Micro-SaaS',
    score: 38,
    intentScore: 86,
    segment: 'Copy Diff',
    summary: 'Clarity 38 → 91 · Copy JSX Hero',
    report: createSampleReport({
      projectId: 'sample-relaynote',
      projectName: 'RelayNote',
      sourceLabel: 'relaynote.app',
      overallScore: 58,
    }),
  },
  {
    id: 'sample-radar-09',
    blockKey: '09',
    blockTitle: 'Live Pain-Point Radar',
    appName: 'InvoicePing',
    category: 'Micro-SaaS',
    score: 74,
    intentScore: 94,
    segment: 'Live Buyers',
    summary: 'r/SaaS · 94/100 Intent · Peer Reply Ready',
    report: createSampleReport({
      projectId: 'sample-invoiceping',
      projectName: 'InvoicePing',
      sourceLabel: 'invoiceping.com',
      overallScore: 74,
    }),
  },
  {
    id: 'sample-tools-10',
    blockKey: '10',
    blockTitle: 'SaaS & Creative Tools',
    appName: 'FrameStack',
    category: 'Creator Tools',
    score: 68,
    intentScore: 82,
    segment: 'Tools & Posts',
    summary: 'Sentry · PostHog · Ideogram · Screen Studio',
    report: createSampleReport({
      projectId: 'sample-framestack',
      projectName: 'FrameStack',
      sourceLabel: 'github.com/maker/framestack',
      overallScore: 68,
    }),
  },
  {
    id: 'sample-waste-03',
    blockKey: '03',
    blockTitle: 'Required vs. Waste',
    appName: 'WebhookDiff',
    category: 'Developer APIs',
    score: 66,
    intentScore: 89,
    segment: 'All 12 Blocks',
    summary: '+3 Critical Fixes · -80h Bloat Cut',
    report: createSampleReport({
      projectId: 'sample-webhookdiff',
      projectName: 'WebhookDiff',
      sourceLabel: 'webhookdiff.dev',
      overallScore: 66,
    }),
  },
  {
    id: 'sample-posts-08',
    blockKey: '08',
    blockTitle: 'Launch Sample Posts',
    appName: 'PromptVault',
    category: 'AI DevTools',
    score: 64,
    intentScore: 85,
    segment: 'Tools & Posts',
    summary: 'X · Threads · Reddit · Show HN · PH',
    report: createSampleReport({
      projectId: 'sample-promptvault',
      projectName: 'PromptVault',
      sourceLabel: 'promptvault.co',
      overallScore: 64,
    }),
  },
  {
    id: 'sample-ads-07',
    blockKey: '07',
    blockTitle: 'Ads & Cold DMs',
    appName: 'SlotMarket',
    category: 'Marketplace',
    score: 59,
    intentScore: 88,
    segment: 'All 12 Blocks',
    summary: 'Free Ad Plays · Paid Stop-Loss · 3-Line DM',
    report: createSampleReport({
      projectId: 'sample-slotmarket',
      projectName: 'SlotMarket',
      sourceLabel: 'slotmarket.io',
      overallScore: 59,
    }),
  },
];
