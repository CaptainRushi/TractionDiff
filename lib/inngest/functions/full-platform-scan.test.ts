import { afterEach, expect, it, vi } from 'vitest';
import { BLOCKS } from '@/lib/blocks/catalog';

vi.mock('server-only', () => ({}));

const activeAgents = new Set<string>();
const agentTimeline: string[] = [];
const projectUpdates: Array<Record<string, unknown>> = [];

function recordAgent(name: string, delayMs = 5) {
  return async () => {
    expect(activeAgents.size).toBe(0);
    activeAgents.add(name);
    agentTimeline.push(`${name}:start`);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    agentTimeline.push(`${name}:end`);
    activeAgents.delete(name);
  };
}

vi.mock('@/lib/agents/evaluator-agent', () => ({
  evaluatePlatform: vi.fn(async () => {
    await recordAgent('evaluator_agent')();
    return {
      data: { inventory: { product_summary: 'App', price_point: 'unknown', detected_stack: [], features: [], micro_icps: [], radar_keywords: [] }, audit: null, artifactRefs: [] },
      cost: 0.01,
      warnings: [],
      blocks: ['block_01_xray', 'block_02_audit_100'],
    };
  }),
}));

vi.mock('@/lib/agents/competitor-agent', () => ({
  compareCompetitors: vi.fn(async () => {
    await recordAgent('competitor_agent')();
    return { data: { matrix: null, candidates: [], refs: [], searchBudget: {} }, cost: 0.01, warnings: [], blocks: ['block_12_competitor_matrix'] };
  }),
}));

vi.mock('@/lib/agents/tools-critic-agent', () => ({
  critiqueTools: vi.fn(async () => {
    await recordAgent('tools_critic_agent')();
    return { data: null, cost: 0.01, warnings: [], blocks: ['block_10_tools_stack'] };
  }),
}));

vi.mock('@/lib/agents/strategist-agent', () => ({
  planStrategy: vi.fn(async () => {
    await recordAgent('strategist_agent')();
    return {
      data: null,
      cost: 0,
      warnings: ['strategist agent failed soft'],
      blocks: [],
    };
  }),
}));

vi.mock('@/lib/agents/scraper-agent', () => ({
  findBuyerPain: vi.fn(async () => {
    await recordAgent('scraper_agent')();
    return { data: { quotes: [] }, cost: 0.01, warnings: [], blocks: ['block_09_radar_communities'] };
  }),
}));

vi.mock('@/lib/agents/copywriter-agent', () => ({
  writeConversionCopy: vi.fn(async () => {
    await recordAgent('copywriter_agent')();
    return { data: null, cost: 0.01, warnings: [], blocks: ['block_04_gaps_diff', 'block_07_ads_cold_dm', 'block_08_sample_posts'] };
  }),
}));

vi.mock('@/lib/inngest/functions/read-sources', () => ({
  readRepository: vi.fn(async () => ({
    text: 'README', refs: ['README.md'], gaps: [], warnings: [], facts: null,
    stack: [], manifest: null, paths: ['README.md'], artifacts: [], branch: 'main',
  })),
  readWebsite: vi.fn(async () => ({
    text: 'Home', refs: ['https://example.com'], gaps: [], warnings: [], probe: null, attempted: 1,
  })),
}));

vi.mock('@/lib/inngest/functions/project-blocks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/inngest/functions/project-blocks')>();
  return { ...actual, emitTelemetry: vi.fn(async () => {}) };
});

vi.mock('@/lib/auth/session', () => ({ getUserEmailById: vi.fn(async () => null) }));
vi.mock('@/lib/clients/posthog', () => ({ captureServerEvent: vi.fn(async () => {}) }));
vi.mock('@/lib/clients/resend', () => ({ auditReadyEmail: vi.fn(), sendEmail: vi.fn(async () => {}) }));

let savedEvidence: unknown = null;

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      if (table === 'projects') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: {
                    id: '00000000-0000-4000-8000-000000000001',
                    name: 'Demo',
                    github_repo: 'acme/demo',
                    live_url: 'https://example.com',
                    price_point: null,
                    scan_request_id: '00000000-0000-4000-8000-000000000002',
                    scan_status: 'pending',
                  },
                  error: null,
                }),
              }),
            }),
          }),
          update: (data: Record<string, unknown>) => {
            projectUpdates.push(data);
            const chain = {
              eq: () => chain,
              is: () => chain,
              then: (resolve: (value: { error: null }) => void) => resolve({ error: null }),
            };
            return chain;
          },
        };
      }
      if (table === 'project_intake_answers') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: null, error: null }),
              }),
            }),
          }),
        };
      }
      if (table === 'project_scan_context') {
        return {
          upsert: async (row: { evidence: unknown }) => {
            savedEvidence = row.evidence;
            return { error: null };
          },
          select: () => ({
            eq: () => ({
              single: async () => ({ data: { evidence: savedEvidence }, error: null }),
            }),
          }),
        };
      }
      return {
        upsert: async () => ({ error: null }),
      };
    },
  }),
}));

import { fullPlatformScan } from './full-platform-scan';

afterEach(() => {
  activeAgents.clear();
  agentTimeline.length = 0;
  projectUpdates.length = 0;
  savedEvidence = null;
  vi.clearAllMocks();
});

it('executes all specialized AI agents strictly sequentially and recovers fail-soft across all 12 blocks', async () => {
  const stepNames: string[] = [];
  const fn = (fullPlatformScan as unknown as { fn: (ctx: unknown) => Promise<unknown> }).fn;
  const result = await fn({
    event: {
      data: {
        projectId: '00000000-0000-4000-8000-000000000001',
        userId: 'user_1',
        requestId: '00000000-0000-4000-8000-000000000002',
      },
    },
    step: {
      run: async (id: string, work: () => Promise<unknown>) => {
        stepNames.push(id);
        return work();
      },
    },
  });

  expect(BLOCKS).toHaveLength(12);
  expect(stepNames).toEqual([
    'load-project-and-intake',
    'collect-platform-blackboard',
    'agent-evaluator',
    'agent-competitor',
    'agent-tools-critic',
    'agent-strategist',
    'agent-scraper',
    'agent-copywriter',
    'finish-agent-report',
    'report-notifications',
  ]);
  expect(agentTimeline).toEqual([
    'evaluator_agent:start', 'evaluator_agent:end',
    'competitor_agent:start', 'competitor_agent:end',
    'tools_critic_agent:start', 'tools_critic_agent:end',
    'strategist_agent:start', 'strategist_agent:end',
    'scraper_agent:start', 'scraper_agent:end',
    'copywriter_agent:start', 'copywriter_agent:end',
  ]);
  expect(result).toEqual({ status: 'ready', warnings: 1 });
  expect(projectUpdates.at(-1)).toMatchObject({
    scan_status: 'ready',
    scan_warnings: ['strategist agent failed soft'],
  });
});

it('sets projects.scan_status to failed in onFailure', async () => {
  const opts = (fullPlatformScan as unknown as { opts: { onFailure: (ctx: unknown) => Promise<void> } }).opts;
  await opts.onFailure({
    event: {
      data: {
        event: {
          data: {
            projectId: '00000000-0000-4000-8000-000000000001',
            userId: 'user_1',
            requestId: '00000000-0000-4000-8000-000000000002',
          },
        },
      },
    },
  });
  expect(projectUpdates.at(-1)).toMatchObject({
    scan_status: 'failed',
    scan_step: null,
  });
});
