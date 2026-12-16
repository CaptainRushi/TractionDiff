import { inflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { sampleReport } from '@/lib/blocks/sample';
import { redactBlocks } from '@/lib/blocks/read';
import { formatReportAsJson } from '@/lib/export/json';
import { formatReportAsMarkdown } from '@/lib/export/markdown';
import { generateReportPdf } from '@/lib/export/pdf';
import { buildSafeExportFilename } from '@/lib/export/sanitize';
import type { Database, Json } from '@/lib/supabase/types';

vi.mock('@/lib/auth/session', () => ({
  getAuthUserId: vi.fn(async () => null),
}));

import { GET as exportGet } from '@/app/api/scans/[projectId]/export/route';

function decodePdfText(bytes: Uint8Array): string {
  const raw = Buffer.from(bytes).toString('latin1');
  const chunks: string[] = [raw];
  const regex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    try {
      const inflated = inflateSync(Buffer.from(match[1], 'latin1')).toString('latin1');
      chunks.push(inflated);
    } catch {
      // Non-flate stream; keep raw.
    }
  }
  return chunks.join('\n');
}

const LOCKED_SENTINELS = [
  'SENTINEL_BLOCK04_REWRITTEN_HERO',
  'SENTINEL_BLOCK07_COLD_DM',
  'SENTINEL_BLOCK12_COMPETITOR',
  'SENTINEL_RADAR2_SNIPPET',
  'SENTINEL_RADAR2_REPLY',
];

function buildFreeSnapshotWithSentinels() {
  const ready = sampleReport('ready');
  const metadata: Database['public']['Tables']['project_blocks']['Row'][] = ready.blocks.map(
    (block) => ({
      project_id: ready.project.id,
      block_key: block.key,
      status: 'ready',
      model_used: 'openai/gpt-4o-mini',
      generation_ms: 1200,
      updated_at: '2026-12-16T12:00:00Z',
    }),
  );

  const payloads: { block_key: string; payload: Json }[] = ready.blocks.map((block) => {
    if (block.key === 'block_04_gaps_diff') {
      const p = structuredClone(block.payload) as Record<string, unknown>;
      p.rewritten_hero = LOCKED_SENTINELS[0];
      return { block_key: block.key, payload: p as Json };
    }
    if (block.key === 'block_07_ads_cold_dm') {
      const p = structuredClone(block.payload) as {
        scripts: Array<{ opening_lines: string[] }>;
      };
      p.scripts[0].opening_lines[0] = LOCKED_SENTINELS[1];
      return { block_key: block.key, payload: p as unknown as Json };
    }
    if (block.key === 'block_12_competitor_matrix') {
      const p = structuredClone(block.payload) as {
        competitors: Array<{ name: string }>;
      };
      p.competitors[0].name = LOCKED_SENTINELS[2];
      return { block_key: block.key, payload: p as unknown as Json };
    }
    return { block_key: block.key, payload: block.payload as Json };
  });

  const redactedBlocks = redactBlocks(metadata, payloads, false);
  return {
    ...ready,
    paid: false,
    blocks: redactedBlocks,
    radar: ready.radar.slice(0, 1),
    teasers: [
      {
        id: 'teaser-2',
        platform: 'reddit',
        community_name: 'r/SaaS',
        signal_type: 'pain_point',
        pain_intent_score: 88,
        locked: true as const,
      },
    ],
    hiddenCount: 3,
  };
}

describe('buildSafeExportFilename', () => {
  it('strips path traversal, quotes, newlines, and special characters', () => {
    const filename = buildSafeExportFilename('../../Evil\r\n"SaaS" <App>!', 'pdf');
    expect(filename).toMatch(/^tractiondiff-evil-saas-app-\d{4}-\d{2}-\d{2}\.pdf$/);
    expect(filename).not.toContain('..');
    expect(filename).not.toContain('/');
    expect(filename).not.toContain('"');
    expect(filename).not.toContain('\n');
  });
});

describe('free-tier paywall redaction in exports', () => {
  it('leaks zero locked block or locked radar strings in Markdown, JSON, and PDF', async () => {
    const freeSnapshot = buildFreeSnapshotWithSentinels();

    const md = formatReportAsMarkdown(freeSnapshot);
    const json = formatReportAsJson(freeSnapshot);
    const pdfBytes = await generateReportPdf(freeSnapshot);
    const pdfText = decodePdfText(pdfBytes);

    expect(Buffer.from(pdfBytes.slice(0, 5)).toString('ascii')).toBe('%PDF-');
    expect(md).toContain('Block 01:');
    expect(md).toContain('Block 02:');
    expect(md).toContain('Block 10:');
    expect(md).toContain('Locked (Validation Pass');

    const parsedJson = JSON.parse(json) as {
      project: { planTier: string };
      blocks: Array<{ key: string; locked: boolean; payload: unknown }>;
    };
    expect(parsedJson.project.planTier).toBe('free');
    for (const block of parsedJson.blocks) {
      if (!['block_01_xray', 'block_02_audit_100', 'block_10_tools_stack'].includes(block.key)) {
        expect(block.locked).toBe(true);
        expect(block.payload).toBeNull();
      }
    }

    for (const sentinel of LOCKED_SENTINELS) {
      expect(md).not.toContain(sentinel);
      expect(json).not.toContain(sentinel);
      expect(pdfText).not.toContain(sentinel);
    }
  });
});

describe('paid-tier full 12-block exports & Unicode PDF safety', () => {
  it('includes all 12 blocks and handles emojis, smart quotes, and long URLs in PDF', async () => {
    const paidSnapshot = sampleReport('ready');
    paidSnapshot.project.name = 'QueryWatch — “Alpha” 🚀';
    paidSnapshot.radar = [
      {
        id: 'radar-unicode-1',
        platform: 'reddit',
        score: 88,
        status: 'new',
        title: '🚀 Slow Postgres queries “frustrating” → need index help',
        createdAt: '2026-12-16T10:00:00Z',
        publishedAt: '2026-12-16T09:00:00Z',
        externalUrl: `https://example.com/threads/${'x'.repeat(120)}`,
        snippet: 'Emoji 🔥 + em-dash — + curly quotes “test” — no WinAnsi crash.',
        matchedPain: 'Slow Postgres index diagnostics',
        publicReply: 'Check EXPLAIN ANALYZE first.',
        dm: null,
      },
    ];

    const md = formatReportAsMarkdown(paidSnapshot);
    const json = formatReportAsJson(paidSnapshot);
    const pdfBytes = await generateReportPdf(paidSnapshot);

    expect(Buffer.from(pdfBytes.slice(0, 5)).toString('ascii')).toBe('%PDF-');
    expect(pdfBytes.byteLength).toBeGreaterThan(2_000);
    for (let i = 1; i <= 12; i++) {
      expect(md).toContain(`## Block ${String(i).padStart(2, '0')}:`);
    }
    const parsedJson = JSON.parse(json) as { blocks: Array<{ locked: boolean }> };
    expect(parsedJson.blocks).toHaveLength(12);
    expect(parsedJson.blocks.every((b) => !b.locked)).toBe(true);
  });
});

describe('GET /api/scans/[projectId]/export', () => {
  it('returns 401 when unauthenticated', async () => {
    const res = await exportGet(
      new Request('http://localhost/api/scans/00000000-0000-4000-8000-000000000000/export?format=pdf'),
      { params: Promise.resolve({ projectId: '00000000-0000-4000-8000-000000000000' }) },
    );
    expect(res.status).toBe(401);
  });

  it('returns 400 on invalid UUID or invalid format', async () => {
    const { getAuthUserId } = await import('@/lib/auth/session');
    vi.mocked(getAuthUserId).mockResolvedValueOnce('user_123');
    const badId = await exportGet(
      new Request('http://localhost/api/scans/not-a-uuid/export?format=pdf'),
      { params: Promise.resolve({ projectId: 'not-a-uuid' }) },
    );
    expect(badId.status).toBe(400);

    vi.mocked(getAuthUserId).mockResolvedValueOnce('user_123');
    const badFormat = await exportGet(
      new Request('http://localhost/api/scans/00000000-0000-4000-8000-000000000000/export?format=docx'),
      { params: Promise.resolve({ projectId: '00000000-0000-4000-8000-000000000000' }) },
    );
    expect(badFormat.status).toBe(400);
  });
});
