import type { ShowcaseCategory } from './GalleryFilterToolbar';

export type AuditCardVariant = 'audit' | 'copy' | 'radar' | 'tools';

export type InspectorBlockId =
  | '01'
  | '02'
  | '03'
  | '04'
  | '08'
  | '09'
  | '10';

export interface SampleAuditItem {
  id: string;
  name: string;
  tagline: string;
  repo: string;
  url: string;
  category: Exclude<ShowcaseCategory, 'All SaaS'>;
  variant: AuditCardVariant;
  scoreBefore: number;
  scoreAfter: number;
  intentScore: number;
  recencyOrder: number;
  verdictLabel: string;
  footerMetric: string;
  iconBg: string;
  iconText: string;
  iconGlyph: string;
  stack: string[];
  rootCauseSummary: string;
  auditPillars: Array<{
    label: string;
    score: number;
    max: number;
    critical?: boolean;
  }>;
  auditFailureNote: string;
  xrayFeatures: Array<{
    name: string;
    kind: 'differentiator' | 'table_stakes' | 'missing_gap';
    sourceRef: string;
    outcome: string;
  }>;
  requiredFeatures: Array<{ title: string; impact: string }>;
  wasteFeatures: Array<{ title: string; hoursSaved: string; reason: string }>;
  copyDiff: {
    beforeHeadline: string;
    afterHeadline: string;
    bullets: [string, string, string];
    jargonTerms: string[];
    jsxSnippet: string;
  };
  samplePosts: {
    xThread: string;
    threads: string;
    reddit: string;
    showHn: string;
    productHunt: string;
  };
  radarLeads: Array<{
    platform: 'Reddit' | 'Hacker News' | 'X';
    community: string;
    intent: number;
    age: string;
    title: string;
    quote: string;
    ruleWarning: string;
    peerReply: string;
    coldDm: string;
  }>;
  matchedTools: Array<{
    name: string;
    category: string;
    tier: 'FREE' | 'FREEMIUM' | 'PAID';
    reason: string;
    mark: string;
  }>;
  totalMatchedTools: number;
  activeLeadsCount: number;
}

export const SAMPLE_AUDITS: SampleAuditItem[] = [
  {
    id: 'schemapulse',
    name: 'SchemaPulse',
    tagline: 'Postgres migration & slow query guard for SaaS teams',
    repo: 'schemapulse/cli',
    url: 'https://schemapulse.dev',
    category: 'AI DevTools',
    variant: 'audit',
    scoreBefore: 62,
    scoreAfter: 91,
    intentScore: 94,
    recencyOrder: 1,
    verdictLabel: '62/100 Leaky Bucket',
    footerMetric: '100-Pt Audit • 62/100 Leaky Bucket',
    iconBg: '#09090B',
    iconText: '#FFFFFF',
    iconGlyph: 'SP',
    stack: ['Next.js', 'Supabase', 'Postgres', 'Stripe', 'Resend'],
    rootCauseSummary:
      'Missing /terms and /privacy legal pages (-20 pts) and security headers (HSTS/CSP) combined with buzzword-heavy hero copy block enterprise trial signups.',
    auditPillars: [
      { label: 'Domain Name', score: 8, max: 10 },
      { label: 'UI Design', score: 11, max: 15 },
      { label: 'Security HSTS/CSP', score: 5, max: 15 },
      { label: 'Terms & Privacy', score: 0, max: 20, critical: true },
      { label: 'Positioning', score: 6, max: 15 },
    ],
    auditFailureNote: 'Missing legal trust pages & jargon hero kills cold signups',
    xrayFeatures: [
      {
        name: 'Zero-lock SQL migration analyzer',
        kind: 'differentiator',
        sourceRef: 'lib/pg/lock-check.ts',
        outcome: 'Catches table-locking ALTER statements in CI before production outage.',
      },
      {
        name: 'Index bloat detector',
        kind: 'differentiator',
        sourceRef: 'lib/pg/index-scan.ts',
        outcome: 'Flags unused indexes costing >20% write overhead.',
      },
      {
        name: 'SSO / SAML audit log',
        kind: 'missing_gap',
        sourceRef: 'app/pricing/page.tsx',
        outcome: 'Referenced on pricing tier with no implementation route.',
      },
    ],
    requiredFeatures: [
      { title: 'Add /privacy and /terms pages with plain data retention copy', impact: '+20 Audit Pts' },
      { title: 'Publish 1-command GitHub Action demo on homepage above fold', impact: '+2.4x Activation' },
    ],
    wasteFeatures: [
      { title: 'Custom AI SQL Copilot Chat Sidebar', hoursSaved: '-18h wasted', reason: 'Users want CI guardrails, not another chat box.' },
      { title: 'Multi-region Kubernetes Operator', hoursSaved: '-32h wasted', reason: 'Zero enterprise demand before 20 paying teams.' },
    ],
    copyDiff: {
      beforeHeadline: 'Autonomous multi-agent database optimization orchestration engine.',
      afterHeadline: 'Catch slow Postgres migrations before they lock production.',
      bullets: [
        'Saves 6 hours of manual EXPLAIN ANALYZE debugging per release',
        'Blocks lock-heavy ALTER TABLE PRs directly inside GitHub Checks',
        'Generates safe batched backfill SQL in one click',
      ],
      jargonTerms: ['Autonomous', 'multi-agent', 'orchestration'],
      jsxSnippet: `<section className="mx-auto max-w-3xl text-center">\n  <h1>Catch slow Postgres migrations before they lock production.</h1>\n  <p>Connect your GitHub repo to spot table locks and missing indexes on every PR.</p>\n</section>`,
    },
    samplePosts: {
      xThread:
        '1/ We audited 140 production Postgres outages from indie SaaS repos.\n\n71% came from one line: an unguarded ALTER TABLE migration.\n\nHere is the exact checklist to run in CI before merging schema changes:',
      threads:
        'If your Postgres app freezes during a deploy, check if your migration rewrote a live table with an AccessExclusiveLock. We built a free CLI check that catches it in GitHub Actions.',
      reddit:
        'We kept hitting production locks on 5M+ row tables during routine deploys, so we wrote a small GitHub check that runs EXPLAIN and lock-timeout simulation on every migration PR. Happy to share the ruleset.',
      showHn:
        'Show HN: SchemaPulse – Static + EXPLAIN check for Postgres migrations in GitHub PRs',
      productHunt:
        'Catch table-locking Postgres migrations and slow queries on every PR before your users notice.',
    },
    radarLeads: [
      {
        platform: 'Reddit',
        community: 'r/SaaS',
        intent: 94,
        age: '2h ago',
        title: 'Best tool to monitor Postgres query performance?',
        quote:
          'We are experiencing severe latency spikes on our production DB during peak traffic. Looking for an intuitive query analyzer that does not require complex Datadog setup.',
        ruleWarning: 'r/SaaS bans raw promo links — lead with the diagnostic SQL snippet first.',
        peerReply:
          'Before buying an APM, run pg_stat_statements sorted by total_exec_time and check for unindexed foreign keys on your heaviest join. If you want PR-level checks before deploys, happy to share the lightweight migration linter we use.',
        coldDm:
          'Saw your r/SaaS post on Postgres latency spikes. Wrote a quick 3-query diagnostic checklist for pg_stat_statements if you want me to send it over—no pitch.',
      },
      {
        platform: 'Hacker News',
        community: 'Show HN',
        intent: 86,
        age: '1d ago',
        title: 'How do small teams prevent bad migrations in CI?',
        quote:
          'Twice this quarter an innocent-looking index creation stalled checkout for 4 minutes. Looking for lightweight CI checks.',
        ruleWarning: 'HN flags marketing phrasing — stick to lock mechanics and Postgres internals.',
        peerReply:
          'CREATE INDEX CONCURRENTLY plus lock_timeout = 2s in a transaction wrapper catches 90% of this. We also run squawk-style AST checks on PR diffs.',
        coldDm:
          'Saw your HN thread on migration lock timeouts. Happy to share our GitHub Action config for catching non-concurrent index builds.',
      },
    ],
    matchedTools: [
      { name: 'Sentry', category: 'Missing', tier: 'FREE', reason: 'Track slow SQL spans in production.', mark: 'S' },
      { name: 'PostHog', category: 'Analytics', tier: 'FREE', reason: 'Measure CLI-to-checkout activation.', mark: 'PH' },
      { name: 'Resend', category: 'Email', tier: 'FREE', reason: 'Send weekly migration digest alerts.', mark: 'R' },
      { name: 'Stripe', category: 'Billing', tier: 'PAID', reason: 'Gate team seat billing past 3 repos.', mark: 'ST' },
    ],
    totalMatchedTools: 36,
    activeLeadsCount: 15,
  },
  {
    id: 'queryguard',
    name: 'QueryGuard',
    tagline: 'SQL injection & N+1 query detector for TypeScript APIs',
    repo: 'queryguard/core',
    url: 'https://queryguard.io',
    category: 'Dev APIs',
    variant: 'copy',
    scoreBefore: 38,
    scoreAfter: 91,
    intentScore: 89,
    recencyOrder: 2,
    verdictLabel: '38 → 91 Clarity',
    footerMetric: 'Hero Copy Diff • 38 → 91 Clarity',
    iconBg: '#18181B',
    iconText: '#FFFFFF',
    iconGlyph: 'QG',
    stack: ['TypeScript', 'Next.js', 'Prisma', 'Vercel', 'PostHog'],
    rootCauseSummary:
      'Original hero stacked 5 technical buzzwords without naming the buyer pain (slow API endpoints from N+1 Prisma loops).',
    auditPillars: [
      { label: 'Buyer Named', score: 4, max: 20, critical: true },
      { label: 'Outcome Clarity', score: 9, max: 25 },
      { label: 'Mechanism', score: 11, max: 20 },
      { label: 'Proof & Specifics', score: 8, max: 20 },
      { label: 'Zero Jargon', score: 6, max: 15 },
    ],
    auditFailureNote: 'Vague platform copy hides concrete N+1 query savings',
    xrayFeatures: [
      {
        name: 'AST Prisma loop scanner',
        kind: 'differentiator',
        sourceRef: 'src/ast/prisma-loops.ts',
        outcome: 'Finds nested queries inside map/for loops before merge.',
      },
    ],
    requiredFeatures: [
      { title: 'Show live Before/After latency benchmark on hero', impact: '+31 Clarity Pts' },
    ],
    wasteFeatures: [
      { title: 'Slack Emoji Alert Builder', hoursSaved: '-11h wasted', reason: 'Engineers fix issues inside GitHub PR comments.' },
    ],
    copyDiff: {
      beforeHeadline: 'AI-powered autonomous multi-agent schema optimization framework leveraging distributed vector intelligence.',
      afterHeadline: 'Find and fix slow database queries before they crash production.',
      bullets: [
        'Saves 6 hours of manual log-diving per sprint',
        'Highlights N+1 query bottlenecks in real-time',
        'Generates safe SQL migrations in one click',
      ],
      jargonTerms: ['AI-powered', 'autonomous', 'leveraging'],
      jsxSnippet: `<section className="mx-auto max-w-3xl text-center">\n  <h1>Find and fix slow database queries before they crash production.</h1>\n  <p>Scan TypeScript PRs for N+1 loops and unindexed joins in under 4 seconds.</p>\n</section>`,
    },
    samplePosts: {
      xThread:
        '1/ An N+1 Prisma query inside a billing webhook slowed one SaaS API from 40ms to 4.2s.\n\nHere is how to spot hidden query loops statically in TypeScript:',
      threads:
        'If your Next.js API route feels fast locally with 5 rows and times out in production, check for await calls inside Array.map.',
      reddit:
        'Built a static TypeScript analyzer that flags await-in-loop DB calls on PRs after we got burned by an N+1 query in production.',
      showHn: 'Show HN: QueryGuard – Catch N+1 Prisma & Drizzle queries in TypeScript PRs',
      productHunt: 'Spot slow N+1 database loops in TypeScript PRs before users feel the lag.',
    },
    radarLeads: [
      {
        platform: 'Reddit',
        community: 'r/nextjs',
        intent: 89,
        age: '5h ago',
        title: 'Prisma route taking 3.8s on Vercel with 200 users',
        quote: 'Local dev feels instant, prod Vercel logs show 80+ sequential queries per dashboard load.',
        ruleWarning: 'r/nextjs prefers direct code fixes over tool links.',
        peerReply:
          'You likely have a nested include or await inside a loop. Turn on Prisma query logging locally and count queries per request.',
        coldDm:
          'Saw your r/nextjs thread on 80+ sequential queries. Happy to run a quick static check on your route file if helpful.',
      },
    ],
    matchedTools: [
      { name: 'Sentry', category: 'Tracing', tier: 'FREE', reason: 'Verify N+1 fixes in production traces.', mark: 'S' },
      { name: 'Vercel', category: 'Runtime', tier: 'FREEMIUM', reason: 'Monitor edge function p95 latency.', mark: 'V' },
    ],
    totalMatchedTools: 24,
    activeLeadsCount: 11,
  },
  {
    id: 'mailmint',
    name: 'MailMint',
    tagline: 'Deliverability & DMARC guard for transactional SaaS email',
    repo: 'mailmint/dkim-watch',
    url: 'https://mailmint.app',
    category: 'Micro-SaaS',
    variant: 'radar',
    scoreBefore: 71,
    scoreAfter: 93,
    intentScore: 95,
    recencyOrder: 3,
    verdictLabel: '15 Active Leads',
    footerMetric: 'Live Buyer Radar • 15 Leads Found',
    iconBg: '#27272A',
    iconText: '#FFFFFF',
    iconGlyph: 'MM',
    stack: ['Next.js', 'Resend', 'Supabase', 'Cloudflare', 'Stripe'],
    rootCauseSummary:
      'Strong technical product, but founder spent 3 weeks building dark-mode settings instead of replying to Gmail 2024/2025 DMARC threads.',
    auditPillars: [
      { label: 'Domain Name', score: 9, max: 10 },
      { label: 'UI Design', score: 13, max: 15 },
      { label: 'Security HSTS/CSP', score: 12, max: 15 },
      { label: 'Terms & Privacy', score: 18, max: 20 },
      { label: 'Positioning', score: 9, max: 15 },
    ],
    auditFailureNote: 'Founder invisible in active Gmail/DMARC deliverability threads',
    xrayFeatures: [
      {
        name: 'DMARC XML report parser',
        kind: 'differentiator',
        sourceRef: 'lib/dns/dmarc-xml.ts',
        outcome: 'Turns raw ISP XML reports into plain-English DNS fixes.',
      },
    ],
    requiredFeatures: [
      { title: 'Free instant DNS + DMARC checker lead magnet on homepage', impact: '+3.1x Leads' },
    ],
    wasteFeatures: [
      { title: 'Drag-and-drop newsletter template studio', hoursSaved: '-28h wasted', reason: 'Saturated market; transactional monitoring is the wedge.' },
    ],
    copyDiff: {
      beforeHeadline: 'Next-gen email intelligence and deliverability hub.',
      afterHeadline: 'Stop your SaaS password resets from landing in Gmail spam.',
      bullets: [
        'Monitors SPF, DKIM, and DMARC drift every 15 minutes',
        'Alerts Slack the second a DNS record breaks after a registrar change',
        'Parses cryptic ISP bounce reports into one copy-paste TXT record',
      ],
      jargonTerms: ['Next-gen', 'intelligence hub'],
      jsxSnippet: `<section className="mx-auto max-w-3xl text-center">\n  <h1>Stop your SaaS password resets from landing in Gmail spam.</h1>\n  <p>Continuous SPF, DKIM, and DMARC checks with instant copy-paste DNS fixes.</p>\n</section>`,
    },
    samplePosts: {
      xThread:
        '1/ A founder changed Cloudflare nameservers on Friday and broke DKIM.\n\n1,400 signup verification emails went straight to spam before Monday.\n\nCheck these 3 DNS records right now:',
      threads:
        'Gmail silently drops transactional emails when DMARC alignment fails on a subdomain. Keep auth mail on mail.yourdomain.com with its own SPF.',
      reddit:
        'After losing 30% of onboarding emails to a broken SPF include limit (>10 lookups), we built a tiny monitor that checks DNS alignment every 15m.',
      showHn: 'Show HN: MailMint – Watch SPF/DKIM/DMARC alignment for SaaS transactional mail',
      productHunt: 'Keep signup & billing emails out of spam with continuous DNS alignment checks.',
    },
    radarLeads: [
      {
        platform: 'Reddit',
        community: 'r/SaaS',
        intent: 95,
        age: '2h ago',
        title: 'Best tool to monitor Postgres query performance?',
        quote:
          'Our onboarding verification emails keep landing in Gmail Promotions or Spam right after we switched domains. Need simple DMARC alignment check.',
        ruleWarning: 'r/SaaS requires non-promotional technical diagnosis in replies.',
        peerReply:
          'Check your SPF lookup count first (max 10) and ensure Return-Path matches your From domain. Happy to paste the exact dig command if helpful.',
        coldDm:
          'Saw your post about verification emails hitting Gmail spam—happy to run a quick SPF/DKIM header check on your domain if you want.',
      },
    ],
    matchedTools: [
      { name: 'Resend', category: 'Email', tier: 'FREE', reason: 'Clean webhook bounce & complaint events.', mark: 'R' },
      { name: 'PostHog', category: 'Funnel', tier: 'FREE', reason: 'Track DNS check to signup conversion.', mark: 'PH' },
    ],
    totalMatchedTools: 18,
    activeLeadsCount: 15,
  },
  {
    id: 'clipforge',
    name: 'ClipForge',
    tagline: 'Frame-accurate programmatic video cuts from transcript edits',
    repo: 'clipforge/render-api',
    url: 'https://clipforge.video',
    category: 'Creator Tools',
    variant: 'tools',
    scoreBefore: 67,
    scoreAfter: 88,
    intentScore: 84,
    recencyOrder: 4,
    verdictLabel: '36 Tools Matched',
    footerMetric: 'Matched Tools Stack • 36 Tools Found',
    iconBg: '#09090B',
    iconText: '#FFFFFF',
    iconGlyph: 'CF',
    stack: ['Next.js', 'Remotion', 'Cloudflare R2', 'Stripe', 'Sentry'],
    rootCauseSummary:
      'Product has no error telemetry on failed FFmpeg renders and no transactional email when long exports finish.',
    auditPillars: [
      { label: 'Domain Name', score: 9, max: 10 },
      { label: 'UI Design', score: 13, max: 15 },
      { label: 'Security HSTS/CSP', score: 9, max: 15 },
      { label: 'Terms & Privacy', score: 14, max: 20 },
      { label: 'Positioning', score: 10, max: 15 },
    ],
    auditFailureNote: 'Long FFmpeg jobs fail silently without Sentry or Resend alerts',
    xrayFeatures: [
      {
        name: 'Silence-trim FFmpeg pipeline',
        kind: 'differentiator',
        sourceRef: 'lib/media/silence-cut.ts',
        outcome: 'Removes dead air from 60-minute podcasts in 18 seconds.',
      },
    ],
    requiredFeatures: [
      { title: 'Add Resend export-ready email for renders > 45 seconds', impact: '+22% Retention' },
    ],
    wasteFeatures: [
      { title: 'Custom 3D transition shader editor', hoursSaved: '-24h wasted', reason: 'Creators want clean cuts, not flashy effects.' },
    ],
    copyDiff: {
      beforeHeadline: 'Seamless AI-powered creator media studio.',
      afterHeadline: 'Cut 60-minute podcast recordings into vertical clips in 20 seconds.',
      bullets: [
        'Deletes awkward pauses automatically from transcript timestamps',
        'Exports 1080x1920 MP4s with burned-in readable captions',
        'Emails your download link the moment rendering finishes',
      ],
      jargonTerms: ['Seamless', 'AI-powered'],
      jsxSnippet: `<section className="mx-auto max-w-3xl text-center">\n  <h1>Cut 60-minute podcast recordings into vertical clips in 20 seconds.</h1>\n  <p>Edit your video by deleting words in the transcript. Zero timeline scrubbing.</p>\n</section>`,
    },
    samplePosts: {
      xThread:
        '1/ Editing a 45-minute founder interview into 5 vertical clips used to take 3 hours.\n\nWe wired Whisper word timestamps directly into FFmpeg trim filters:',
      threads:
        'Delete a sentence in the transcript, the video cuts cleanly on the exact phoneme. Zero timeline scrubbing.',
      reddit:
        'We replaced timeline scrubbing with transcript-driven FFmpeg cuts for podcast editors. Happy to share how we keep audio sync frame-accurate.',
      showHn: 'Show HN: ClipForge – Text-based podcast video cutting via FFmpeg + Whisper',
      productHunt: 'Turn hour-long interviews into captioned vertical clips by editing text.',
    },
    radarLeads: [
      {
        platform: 'X',
        community: 'X · Video Creators',
        intent: 84,
        age: '6h ago',
        title: 'Fastest way to cut dead air from Loom & podcast clips?',
        quote: 'Descript lags on 2GB 4K files on my MacBook. Looking for something faster via browser.',
        ruleWarning: 'Keep X replies concise and link only if asked.',
        peerReply:
          'Server-side FFmpeg silence detection runs 10x faster than browser WASM on 4K files. Happy to share the exact ffmpeg silencedetect flags we use.',
        coldDm:
          'Saw your tweet about Descript lagging on 2GB files—we run server-side FFmpeg silence cuts if you want to test a clip.',
      },
    ],
    matchedTools: [
      { name: 'Sentry', category: 'Missing', tier: 'FREE', reason: 'Catch FFmpeg worker OOM crashes.', mark: 'S' },
      { name: 'PostHog', category: 'Analytics', tier: 'FREE', reason: 'Measure upload-to-export drop-off.', mark: 'PH' },
      { name: 'Resend', category: 'Email', tier: 'FREE', reason: 'Notify users when MP4 export finishes.', mark: 'R' },
      { name: 'Stripe', category: 'Billing', tier: 'PAID', reason: 'Meter export minutes cleanly.', mark: 'ST' },
    ],
    totalMatchedTools: 36,
    activeLeadsCount: 9,
  },
  {
    id: 'formpilot',
    name: 'FormPilot',
    tagline: 'Headless webhook & spam-guarded form backend for static sites',
    repo: 'formpilot/edge-forms',
    url: 'https://formpilot.dev',
    category: 'Micro-SaaS',
    variant: 'audit',
    scoreBefore: 58,
    scoreAfter: 89,
    intentScore: 81,
    recencyOrder: 5,
    verdictLabel: '58/100 Leaky Bucket',
    footerMetric: '100-Pt Audit • 58/100 Leaky Bucket',
    iconBg: '#18181B',
    iconText: '#FFFFFF',
    iconGlyph: 'FP',
    stack: ['Cloudflare Workers', 'Turnstile', 'Resend', 'Stripe'],
    rootCauseSummary:
      'Pricing page shows no free tier cap clearly, and /api/submit lacks CORS origin instructions in above-the-fold snippet.',
    auditPillars: [
      { label: 'Domain Name', score: 9, max: 10 },
      { label: 'UI Design', score: 12, max: 15 },
      { label: 'Security HSTS/CSP', score: 7, max: 15 },
      { label: 'Terms & Privacy', score: 8, max: 20, critical: true },
      { label: 'Positioning', score: 8, max: 15 },
    ],
    auditFailureNote: 'Missing GDPR DPA notice scares EU agency buyers',
    xrayFeatures: [
      {
        name: 'Zero-JS HTML form endpoint',
        kind: 'differentiator',
        sourceRef: 'workers/submit.ts',
        outcome: 'Accepts POST forms from Astro/HTML with Turnstile bot defense.',
      },
    ],
    requiredFeatures: [
      { title: 'Add GDPR data residency & DPA summary page', impact: '+16 Audit Pts' },
    ],
    wasteFeatures: [
      { title: 'Visual drag-and-drop form theme designer', hoursSaved: '-22h wasted', reason: 'Developers already style their own HTML.' },
    ],
    copyDiff: {
      beforeHeadline: 'Powerful form infrastructure for modern web experiences.',
      afterHeadline: 'Receive HTML form submissions in Slack & email without a backend.',
      bullets: [
        'Works with one HTML action URL on Astro, Next.js, or Hugo',
        'Blocks 99% of contact-form spam with Cloudflare Turnstile',
        'Stores submissions in EU/US with instant CSV export',
      ],
      jargonTerms: ['Powerful', 'modern web experiences'],
      jsxSnippet: `<section className="mx-auto max-w-3xl text-center">\n  <h1>Receive HTML form submissions in Slack & email without a backend.</h1>\n  <p>Paste one endpoint URL into your form tag. Spam filtered automatically.</p>\n</section>`,
    },
    samplePosts: {
      xThread: '1/ Never spin up an Express server just to send a contact form email.\n\nPoint your form action at one edge endpoint and filter spam cleanly.',
      threads: 'Static site agencies waste hours wiring AWS SES for every client contact form.',
      reddit: 'Built a tiny Cloudflare Worker form endpoint with Turnstile spam checks for static Astro client sites.',
      showHn: 'Show HN: FormPilot – Edge form endpoints for static HTML & Astro sites',
      productHunt: 'One endpoint URL for static site forms, spam filtering, and Slack alerts.',
    },
    radarLeads: [
      {
        platform: 'Reddit',
        community: 'r/webdev',
        intent: 81,
        age: '1d ago',
        title: 'Best lightweight Formspree alternative for client Astro sites?',
        quote: 'Formspree pricing jumped for multi-domain agencies. Just need reliable email + spam protection.',
        ruleWarning: 'Disclose affiliation cleanly on r/webdev.',
        peerReply:
          'If you already deploy on Cloudflare, a Worker + Turnstile + Resend handles 10k submissions nearly free. Happy to share our template.',
        coldDm: 'Saw your r/webdev question on Formspree agency pricing—happy to share an unlimited-domain setup.',
      },
    ],
    matchedTools: [
      { name: 'Resend', category: 'Email', tier: 'FREE', reason: 'Forward verified form alerts reliably.', mark: 'R' },
      { name: 'Sentry', category: 'Errors', tier: 'FREE', reason: 'Alert on webhook delivery failures.', mark: 'S' },
    ],
    totalMatchedTools: 21,
    activeLeadsCount: 8,
  },
  {
    id: 'invoicelite',
    name: 'InvoiceLite',
    tagline: 'Automated EU VAT & Stripe PDF receipts for solo SaaS',
    repo: 'invoicelite/vat-pdf',
    url: 'https://invoicelite.co',
    category: 'Fintech',
    variant: 'copy',
    scoreBefore: 44,
    scoreAfter: 90,
    intentScore: 87,
    recencyOrder: 6,
    verdictLabel: '44 → 90 Clarity',
    footerMetric: 'Hero Copy Diff • 44 → 90 Clarity',
    iconBg: '#09090B',
    iconText: '#FFFFFF',
    iconGlyph: 'IL',
    stack: ['Next.js', 'Stripe', 'Supabase', 'Resend'],
    rootCauseSummary:
      'Hero copy talks about "global revenue compliance" instead of the concrete pain: EU customers emailing founders asking for VAT PDFs.',
    auditPillars: [
      { label: 'Buyer Named', score: 6, max: 20 },
      { label: 'Outcome Clarity', score: 10, max: 25 },
      { label: 'Mechanism', score: 12, max: 20 },
      { label: 'Proof & Specifics', score: 9, max: 20 },
      { label: 'Zero Jargon', score: 7, max: 15 },
    ],
    auditFailureNote: 'Corporate compliance phrasing hides solo-founder VAT pain',
    xrayFeatures: [
      {
        name: 'Stripe webhook VAT ID stamp',
        kind: 'differentiator',
        sourceRef: 'app/api/stripe/invoice/route.ts',
        outcome: 'Lets buyers add company VAT IDs retroactively to past Stripe receipts.',
      },
    ],
    requiredFeatures: [
      { title: 'Embed interactive VAT PDF preview on homepage', impact: '+2.2x Trial Clicks' },
    ],
    wasteFeatures: [
      { title: 'Full double-entry bookkeeping ledger', hoursSaved: '-40h wasted', reason: 'Founders already use Xero/QuickBooks.' },
    ],
    copyDiff: {
      beforeHeadline: 'Streamline global financial invoicing and compliance workflows.',
      afterHeadline: 'Stop manually editing VAT PDFs for your Stripe customers.',
      bullets: [
        'Lets EU buyers add VAT numbers and re-download PDFs themselves',
        'Syncs retroactively with every paid Stripe invoice in 30 seconds',
        'Saves 4 hours of support emails every month-end',
      ],
      jargonTerms: ['Streamline', 'workflows'],
      jsxSnippet: `<section className="mx-auto max-w-3xl text-center">\n  <h1>Stop manually editing VAT PDFs for your Stripe customers.</h1>\n  <p>Give every buyer a self-serve link to update company details and download compliant PDFs.</p>\n</section>`,
    },
    samplePosts: {
      xThread: '1/ Every solo SaaS founder gets the same email on the 1st of the month:\n\n"Hey, can you add our VAT number to last month\'s invoice?"\n\nAutomate the self-serve link:',
      threads: 'Never edit a Stripe PDF in Figma again. Let customers update their own billing address.',
      reddit: 'Automated retroactive VAT updates on Stripe receipts after getting 15 support emails a month from EU companies.',
      showHn: 'Show HN: InvoiceLite – Self-serve VAT & company edits for Stripe receipts',
      productHunt: 'Let Stripe customers add VAT IDs and download updated PDFs without emailing you.',
    },
    radarLeads: [
      {
        platform: 'X',
        community: 'X · Indie Founders',
        intent: 87,
        age: '9h ago',
        title: 'How do you handle EU buyers asking to edit paid Stripe invoices?',
        quote: 'Stripe locks finalized invoices so I end up making PDFs in Google Docs.',
        ruleWarning: 'Reply with helpful workflow tip before mentioning product.',
        peerReply:
          'Stripe locks finalized PDFs, so you have to generate a credit note or render your own PDF from invoice metadata. Happy to share how we map Stripe webhook payloads.',
        coldDm: 'Saw your tweet about editing finalized Stripe PDFs—built a 30-second self-serve link for exactly that.',
      },
    ],
    matchedTools: [
      { name: 'Stripe', category: 'Billing', tier: 'PAID', reason: 'Sync invoice.paid webhooks cleanly.', mark: 'ST' },
      { name: 'Resend', category: 'Email', tier: 'FREE', reason: 'Send updated PDF receipts instantly.', mark: 'R' },
    ],
    totalMatchedTools: 14,
    activeLeadsCount: 12,
  },
  {
    id: 'docusync',
    name: 'DocuSync',
    tagline: 'Keep API docs matched to OpenAPI & TypeScript route diffs',
    repo: 'docusync/openapi-bot',
    url: 'https://docusync.dev',
    category: 'B2B',
    variant: 'radar',
    scoreBefore: 64,
    scoreAfter: 89,
    intentScore: 91,
    recencyOrder: 7,
    verdictLabel: '12 Active Leads',
    footerMetric: 'Live Buyer Radar • 12 Leads Found',
    iconBg: '#27272A',
    iconText: '#FFFFFF',
    iconGlyph: 'DS',
    stack: ['Next.js', 'GitHub App', 'Vercel', 'PostHog'],
    rootCauseSummary:
      'Targeting generic "engineering orgs" instead of seed-stage API teams whose customers complain about stale docs.',
    auditPillars: [
      { label: 'Domain Name', score: 8, max: 10 },
      { label: 'UI Design', score: 12, max: 15 },
      { label: 'Security HSTS/CSP', score: 10, max: 15 },
      { label: 'Terms & Privacy', score: 16, max: 20 },
      { label: 'Positioning', score: 8, max: 15 },
    ],
    auditFailureNote: 'Broad B2B positioning misses urgent API drift buyer pain',
    xrayFeatures: [
      {
        name: 'PR schema drift detector',
        kind: 'differentiator',
        sourceRef: 'lib/github/pr-diff.ts',
        outcome: 'Opens a doc-fix PR whenever a Zod API schema changes.',
      },
    ],
    requiredFeatures: [
      { title: 'Target Zod + FastAPI teams explicitly in hero', impact: '+26% Reply Rate' },
    ],
    wasteFeatures: [
      { title: 'WYSIWYG blog CMS', hoursSaved: '-19h wasted', reason: 'Developers edit Markdown inside Git.' },
    ],
    copyDiff: {
      beforeHeadline: 'Elevate developer documentation across your enterprise.',
      afterHeadline: 'Keep your API docs in sync with every Zod and OpenAPI PR.',
      bullets: [
        'Flags undocumented request fields right inside GitHub PR checks',
        'Drafts clean Markdown endpoint examples from your TypeScript types',
        'Cuts customer support tickets caused by stale curl examples',
      ],
      jargonTerms: ['Elevate', 'across your enterprise'],
      jsxSnippet: `<section className="mx-auto max-w-3xl text-center">\n  <h1>Keep your API docs in sync with every Zod and OpenAPI PR.</h1>\n  <p>Detect route schema drift on merge and open a ready-to-review Markdown diff.</p>\n</section>`,
    },
    samplePosts: {
      xThread: '1/ Stale API docs cause 30% of B2B developer onboarding churn.\n\nTie your Zod route schemas directly to your Markdown docs in CI:',
      threads: 'If your API docs live in a separate repo from your route handlers, they are already out of date.',
      reddit: 'Built a GitHub bot that diffs Zod schemas on PRs and updates our Markdown API reference automatically.',
      showHn: 'Show HN: DocuSync – Sync TypeScript Zod schemas with Markdown API docs',
      productHunt: 'Never ship undocumented API breaking changes again.',
    },
    radarLeads: [
      {
        platform: 'Hacker News',
        community: 'Ask HN',
        intent: 91,
        age: '4h ago',
        title: 'How do you stop OpenAPI / Markdown docs from drifting?',
        quote: 'Every sprint someone adds a required field in Zod and forgets to update our Mintlify docs.',
        ruleWarning: 'Keep HN replies strictly technical and code-first.',
        peerReply:
          'Generate OpenAPI JSON from Zod at build time and fail CI if the diff against committed docs is non-empty.',
        coldDm: 'Saw your Ask HN on Zod-to-Mintlify drift—happy to share our GitHub Action check.',
      },
    ],
    matchedTools: [
      { name: 'PostHog', category: 'Analytics', tier: 'FREE', reason: 'Track doc PR merge rates.', mark: 'PH' },
      { name: 'Sentry', category: 'Errors', tier: 'FREE', reason: 'Monitor GitHub webhook retries.', mark: 'S' },
    ],
    totalMatchedTools: 22,
    activeLeadsCount: 12,
  },
  {
    id: 'pingnest',
    name: 'PingNest',
    tagline: 'Cron & heartbeat monitoring for background jobs & webhooks',
    repo: 'pingnest/heartbeat',
    url: 'https://pingnest.io',
    category: 'AI DevTools',
    variant: 'tools',
    scoreBefore: 74,
    scoreAfter: 94,
    intentScore: 86,
    recencyOrder: 8,
    verdictLabel: '28 Tools Matched',
    footerMetric: 'Matched Tools Stack • 28 Tools Found',
    iconBg: '#09090B',
    iconText: '#FFFFFF',
    iconGlyph: 'PN',
    stack: ['Next.js', 'Inngest', 'Supabase', 'Resend', 'Stripe'],
    rootCauseSummary:
      'Strong technical architecture; needs PostHog funnel tracking and Sentry edge instrumentation before scaling paid acquisition.',
    auditPillars: [
      { label: 'Domain Name', score: 9, max: 10 },
      { label: 'UI Design', score: 13, max: 15 },
      { label: 'Security HSTS/CSP', score: 11, max: 15 },
      { label: 'Terms & Privacy', score: 17, max: 20 },
      { label: 'Positioning', score: 11, max: 15 },
    ],
    auditFailureNote: 'Ready for growth after adding funnel telemetry & status RSS',
    xrayFeatures: [
      {
        name: '1-line cron heartbeat ping',
        kind: 'differentiator',
        sourceRef: 'app/api/ping/[id]/route.ts',
        outcome: 'Alerts within 60s when a nightly backup or billing cron silently stops.',
      },
    ],
    requiredFeatures: [
      { title: 'Add public status badge generator for solo devs', impact: '+1.8x Virality' },
    ],
    wasteFeatures: [
      { title: 'Custom mobile iOS pager app', hoursSaved: '-45h wasted', reason: 'Email + Slack/Discord webhooks cover 98% of solo founders.' },
    ],
    copyDiff: {
      beforeHeadline: 'Robust observability platform for distributed cron ecosystems.',
      afterHeadline: 'Know within 60 seconds when a nightly cron job silently fails.',
      bullets: [
        'Drop one curl ping at the end of any cron or Inngest worker',
        'Alerts Slack, Discord, or email if a scheduled run misses its window',
        'Keeps 90-day duration logs to catch jobs slowing down before timeout',
      ],
      jargonTerms: ['Robust', 'ecosystems'],
      jsxSnippet: `<section className="mx-auto max-w-3xl text-center">\n  <h1>Know within 60 seconds when a nightly cron job silently fails.</h1>\n  <p>Append one heartbeat URL to your script. Get alerted the minute a run skips.</p>\n</section>`,
    },
    samplePosts: {
      xThread: '1/ Silent cron failures are worse than 500 errors because nobody reports them.\n\nAdd a 1-line dead-man switch ping to every billing & backup job:',
      threads: 'Never assume a Vercel Cron ran just because no error fired in Sentry.',
      reddit: 'Built a lightweight dead-man switch monitor for background jobs after a backup cron silently stopped for 11 days.',
      showHn: 'Show HN: PingNest – Dead-man switch monitoring for cron jobs & workers',
      productHunt: 'Instant alerts when your cron jobs, backups, or webhooks silently skip.',
    },
    radarLeads: [
      {
        platform: 'Reddit',
        community: 'r/selfhosted',
        intent: 86,
        age: '7h ago',
        title: 'Simplest dead-man switch to watch nightly pg_dump cron?',
        quote: 'Discovered our nightly backup script broke 2 weeks ago due to an expired S3 token.',
        ruleWarning: 'Respect r/selfhosted preference for transparent self-host/free tiers.',
        peerReply:
          'Append `&& curl -fsS https://your-ping-url` to the crontab command so it only pings on exit 0.',
        coldDm: 'Saw your pg_dump cron post—happy to share a free dead-man switch endpoint if useful.',
      },
    ],
    matchedTools: [
      { name: 'Sentry', category: 'Errors', tier: 'FREE', reason: 'Capture worker crash stack traces.', mark: 'S' },
      { name: 'PostHog', category: 'Analytics', tier: 'FREE', reason: 'Track heartbeat creation activation.', mark: 'PH' },
      { name: 'Resend', category: 'Email', tier: 'FREE', reason: 'Deliver instant missed-cron alerts.', mark: 'R' },
      { name: 'Stripe', category: 'Billing', tier: 'PAID', reason: 'Bill teams needing 100+ monitors.', mark: 'ST' },
    ],
    totalMatchedTools: 28,
    activeLeadsCount: 10,
  },
];
