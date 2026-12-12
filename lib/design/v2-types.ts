import type { ToolCatalogItem } from './tools-catalog';

export type ScanAnimationType =
  | 'intake_sync'
  | 'code_beam'
  | 'shield_pulse'
  | 'competitor_diff'
  | 'diff_morph'
  | 'radar_sweep'
  | 'tool_orbit';

export interface TelemetryEvent {
  stageIndex: number;
  stageLabel: string;
  progressPct: number;
  animationType: ScanAnimationType;
  activeArtifact: string;
  message: string;
}

export interface MicroIcpItem {
  role: string;
  painTrigger: string;
  budgetBand: string;
  wateringHoles: string[];
  searchPhrase: string;
}

export interface ExtractedFeatureItem {
  name: string;
  category: 'differentiator' | 'table_stakes' | 'missing_gap';
  sourceRef: string;
  buyerOutcome: string;
  technicalDetail: string;
  confidence: number;
}

export interface AuditCategoryBar {
  id: string;
  label: string;
  score: number;
  max: number;
  finding: string;
  fixAction: string;
}

export interface FailureAutopsyItem {
  pattern: string;
  evidence: string;
  consequence: string;
  remedy: string;
}

export interface Block01Payload {
  techStack: string[];
  summary: string;
  features: ExtractedFeatureItem[];
  microIcps: MicroIcpItem[];
}

export interface Block02Payload {
  overallScore: number;
  verdict: string;
  categories: AuditCategoryBar[];
  failureAutopsy: FailureAutopsyItem[];
}

export interface Block03Payload {
  required: Array<{ title: string; priority: 'Critical' | 'High'; reason: string }>;
  waste: Array<{ title: string; hoursSaved: number; reason: string }>;
}

export interface Block04Payload {
  clarityBefore: number;
  clarityAfter: number;
  angle: string;
  beforeHero: string;
  beforeSubheadline: string;
  jargonFlags: Array<{ term: string; whyItFails: string; replacement: string }>;
  afterHero: string;
  afterSubheadline: string;
  outcomeBullets: string[];
  platformGaps: string[];
  jsxSnippet: string;
}

export interface Block05Payload {
  positioningStatement: string;
  weeklyTactics: Array<{ tactic: string; cadence: string; expectedSignal: string }>;
  productUpgrades: Array<{ upgrade: string; impact: string; sourceHint: string }>;
  leadMagnet: {
    title: string;
    format: string;
    whyItConverts: string;
    firstStep: string;
  };
}

export interface Block06Payload {
  userPhases: Array<{ phase: string; goal: string; actions: string[] }>;
  conversionLevers: Array<{ lever: string; change: string; metric: string }>;
  retentionTimeline: Array<{ milestone: string; target: string; action: string }>;
  churnTriggers: string[];
}

export interface Block07Payload {
  organicPlays: Array<{ channel: string; hook: string; frequency: string; stopRule: string }>;
  paidBlueprints: Array<{
    network: string;
    prerequisiteGate: string;
    maxStarterBudget: string;
    sampleHeadline: string;
    stopLossRule: string;
  }>;
  coldDms: Array<{
    platform: 'X' | 'Reddit' | 'LinkedIn' | 'IndieHackers';
    openingDm: string;
    day4FollowUp: string;
    antiSpamRule: string;
  }>;
}

export interface Block08Payload {
  posts: Array<{
    channel: 'X Thread' | 'Threads' | 'Reddit' | 'Show HN' | 'Product Hunt';
    title: string;
    body: string;
    safetyNote: string;
    extraDetail?: string;
  }>;
}

export interface PainSignalCard {
  id: string;
  platform: 'reddit' | 'x' | 'hn' | 'threads' | 'indiehackers';
  community: string;
  intentScore: number;
  ageLabel: string;
  status: 'new' | 'copied' | 'replied' | 'dismissed';
  locked?: boolean;
  quote: string | null;
  requestedFeature: string | null;
  ruleWarning: string | null;
  peerReply: string | null;
  dmDraft: string | null;
  externalUrl: string | null;
}

export interface Block09Payload {
  communities: Array<{ platform: string; name: string; why: string; nonSpamAngle: string }>;
  signals: PainSignalCard[];
  hiddenCount: number;
}

export interface Block10Payload {
  bootstrapBudgetLabel: string;
  matchedTools: Array<ToolCatalogItem & { missingInRepo: boolean }>;
}

export interface Block11Payload {
  codingGuardrails: Array<{ rule: string; snippet: string }>;
  securityTraps: Array<{ trap: string; check: string }>;
  humanLoopComparison: Array<{ wrongAiWay: string; rightHumanWay: string }>;
}

export interface CompetitorProfile {
  id: string;
  name: string;
  domain: string;
  type: 'Direct' | 'Indirect' | 'Open Source';
  pricingSummary: string;
  howBestFeatureWorks: string;
  whatTheyDoPoorly: string;
  missingFeatures: Array<{ feature: string; verdict: 'Must Match' | 'Later' | 'Skip Bloat' }>;
}

export interface MatrixRow {
  capability: string;
  yourSaas: string;
  competitor: string;
  winner: 'You' | 'Rival' | 'Tie';
}

export interface Block12Payload {
  competitors: CompetitorProfile[];
  matrixByCompetitorId: Record<string, MatrixRow[]>;
  blueOceanFeatures: Array<{
    title: string;
    whyNoRivalOffersIt: string;
    blueprint: string;
    buildDays: string;
  }>;
}

export type BlockKey =
  | '01'
  | '02'
  | '03'
  | '04'
  | '05'
  | '06'
  | '07'
  | '08'
  | '09'
  | '10'
  | '11'
  | '12';

export interface WorkspaceBlockMeta {
  key: BlockKey;
  title: string;
  shortTitle: string;
  freeTier: boolean;
  locked: boolean;
  deliverables: string[];
}

export interface TwelveBlockReport {
  projectId: string;
  projectName: string;
  sourceLabel: string;
  overallScore: number;
  paid: boolean;
  blocksReadyCount: number;
  checkoutUrl: string | null;
  blocks: {
    '01': Block01Payload;
    '02': Block02Payload;
    '03': Block03Payload | null;
    '04': Block04Payload | null;
    '05': Block05Payload | null;
    '06': Block06Payload | null;
    '07': Block07Payload | null;
    '08': Block08Payload | null;
    '09': Block09Payload;
    '10': Block10Payload;
    '11': Block11Payload | null;
    '12': Block12Payload | null;
  };
}

export interface ShowcaseSampleCard {
  id: string;
  blockKey: BlockKey;
  blockTitle: string;
  appName: string;
  category: 'AI DevTools' | 'Micro-SaaS' | 'B2B SaaS' | 'Creator Tools' | 'Developer APIs' | 'Marketplace';
  score: number;
  intentScore: number;
  segment: 'All 12 Blocks' | '100-Pt Audit' | 'Competitors' | 'Copy Diff' | 'Live Buyers' | 'Tools & Posts';
  summary: string;
  report: TwelveBlockReport;
}
