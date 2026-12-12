import { describe, expect, it } from 'vitest';
import { buildTwelveBlocksFromV01 } from './v2-adapter';

const baseProject = {
  id: '00000000-0000-0000-0000-000000000001',
  name: 'Trialmetrics',
  live_url: 'https://trialmetrics.dev',
  github_repo: 'founder/trialmetrics',
  clarity_score: 62,
  product_summary: 'Pinpoints where trials drop off.',
  micro_icps: [],
  scan_warnings: [],
};

const baseSignals = [
  {
    id: 'sig-1',
    platform: 'reddit',
    score: 94,
    status: 'new',
    title: 'Thread 1',
    createdAt: '2026-12-10T00:00:00Z',
    publishedAt: '2026-12-10T00:00:00Z',
    snippet: 'Paid snippet 1',
    matchedPain: 'Trial drop-off',
    externalUrl: 'https://reddit.com/r/SaaS/1',
    publicReply: 'Reply 1',
    dm: 'DM 1',
  },
  {
    id: 'sig-2',
    platform: 'hn',
    score: 88,
    status: 'new',
    title: 'Thread 2',
    createdAt: '2026-12-10T00:00:00Z',
    publishedAt: '2026-12-10T00:00:00Z',
    snippet: 'Secret snippet 2',
    matchedPain: 'Secret pain 2',
    externalUrl: 'https://news.ycombinator.com/item?id=2',
    publicReply: 'Secret reply 2',
    dm: 'Secret DM 2',
  },
];

describe('buildTwelveBlocksFromV01', () => {
  it('redacts paid blocks and locks Block 09 leads beyond Lead #1 when unpaid', () => {
    const report = buildTwelveBlocksFromV01({
      project: baseProject,
      features: [],
      copyView: {
        clarityScore: 62,
        psychologicalAngle: 'cost_of_inaction',
        originalHero: 'Old hero',
        originalSubheadline: 'Old sub',
        jargonFlags: [],
        breakdown: null,
        rewritten: null,
      },
      guardrailsView: { counts: { go: 1, noGo: 1, spend: 1, traps: 1, tools: 1 }, data: null },
      radarCards: baseSignals,
      hiddenRadarCount: 3,
      paid: false,
      checkoutUrl: 'https://checkout.example/29',
    });

    expect(report.paid).toBe(false);
    expect(report.blocks['03']).toBeNull();
    expect(report.blocks['04']).toBeNull();
    expect(report.blocks['05']).toBeNull();
    expect(report.blocks['06']).toBeNull();
    expect(report.blocks['07']).toBeNull();
    expect(report.blocks['08']).toBeNull();
    expect(report.blocks['11']).toBeNull();
    expect(report.blocks['12']).toBeNull();

    // Free blocks remain available
    expect(report.blocks['01'].summary).toBe('Pinpoints where trials drop off.');
    expect(report.blocks['02'].overallScore).toBe(62);
    expect(report.blocks['10'].matchedTools.length).toBeGreaterThan(0);

    // Block 09 keeps Lead #1 unlocked and redacts Lead #2
    expect(report.blocks['09'].signals[0]?.locked).toBe(false);
    expect(report.blocks['09'].signals[0]?.quote).toBe('Paid snippet 1');
    expect(report.blocks['09'].signals[1]?.locked).toBe(true);
    expect(report.blocks['09'].signals[1]?.quote).toBeNull();
    expect(report.blocks['09'].signals[1]?.peerReply).toBeNull();
    expect(report.blocks['09'].signals[1]?.externalUrl).toBeNull();
    expect(report.blocks['09'].hiddenCount).toBe(3);
  });

  it('unlocks all 12 blocks when paid is true', () => {
    const report = buildTwelveBlocksFromV01({
      project: baseProject,
      features: [],
      copyView: {
        clarityScore: 62,
        psychologicalAngle: 'cost_of_inaction',
        originalHero: 'Old hero',
        originalSubheadline: 'Old sub',
        jargonFlags: [],
        breakdown: null,
        rewritten: { hero: 'New hero', subheadline: 'New sub', bullets: ['A', 'B', 'C'] },
      },
      guardrailsView: {
        counts: { go: 1, noGo: 0, spend: 0, traps: 0, tools: 0 },
        data: {
          go: [{ channel: 'r/SaaS', why: 'Active pain', first_action: 'Help', success_threshold: '3 replies' }],
          noGo: [],
          spend: [],
          traps: [],
          tools: [],
        },
      },
      radarCards: baseSignals,
      hiddenRadarCount: 0,
      paid: true,
      checkoutUrl: null,
    });

    expect(report.paid).toBe(true);
    expect(report.blocks['03']).not.toBeNull();
    expect(report.blocks['04']?.afterHero).toBe('New hero');
    expect(report.blocks['05']).not.toBeNull();
    expect(report.blocks['06']).not.toBeNull();
    expect(report.blocks['07']).not.toBeNull();
    expect(report.blocks['08']).not.toBeNull();
    expect(report.blocks['11']).not.toBeNull();
    expect(report.blocks['12']).not.toBeNull();
    expect(report.blocks['09'].signals[1]?.locked).toBe(false);
    expect(report.blocks['09'].signals[1]?.quote).toBe('Secret snippet 2');
  });
});
