import { inflateSync } from 'node:zlib';
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFRef } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { redactBlocks } from '@/lib/blocks/read';
import { sampleReport } from '@/lib/blocks/sample';
import { generateReportPdf } from '@/lib/export/pdf';
import type { Database, Json } from '@/lib/supabase/types';

function decodeUtf16Hex(hex: string): string {
  let out = '';
  for (let i = 0; i + 4 <= hex.length; i += 4) {
    const unit = Number.parseInt(hex.slice(i, i + 4), 16);
    if (Number.isFinite(unit)) out += String.fromCharCode(unit);
  }
  return out;
}

function inflateRawStream(stream: PDFRawStream): string {
  const bytes = stream.getContents();
  const filter = stream.dict.get(PDFName.of('Filter'));
  if (filter?.toString() === '/FlateDecode') {
    return inflateSync(Buffer.from(bytes)).toString('latin1');
  }
  return Buffer.from(bytes).toString('latin1');
}

function parseToUnicodeCMap(cmapBody: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const blk of cmapBody.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const p of blk[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      map.set(p[1].toUpperCase().padStart(4, '0'), decodeUtf16Hex(p[2]));
    }
  }
  for (const blk of cmapBody.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const r of blk[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      const start = Number.parseInt(r[1], 16);
      const end = Number.parseInt(r[2], 16);
      let uni = Number.parseInt(r[3], 16);
      for (let c = start; c <= end; c++) {
        map.set(c.toString(16).toUpperCase().padStart(4, '0'), String.fromCharCode(uni++));
      }
    }
  }
  return map;
}

/**
 * Extracts readable text from PDF pages in exact page & operator order
 * using each page font's embedded ToUnicode CMap.
 */
async function extractPdfReadableText(bytes: Uint8Array): Promise<string> {
  const doc = await PDFDocument.load(bytes);
  const output: string[] = [];

  for (const page of doc.getPages()) {
    const cmapByFontName = new Map<string, Map<string, string>>();
    const resources = page.node.Resources();
    const fontDict = resources?.get(PDFName.of('Font'));
    if (fontDict instanceof PDFDict) {
      for (const [key, ref] of fontDict.entries()) {
        const resolved = ref instanceof PDFRef ? doc.context.lookup(ref) : ref;
        if (!(resolved instanceof PDFDict)) continue;
        const toUniRef = resolved.get(PDFName.of('ToUnicode'));
        const toUniStream = toUniRef instanceof PDFRef ? doc.context.lookup(toUniRef) : toUniRef;
        if (toUniStream instanceof PDFRawStream) {
          cmapByFontName.set(key.asString().slice(1), parseToUnicodeCMap(inflateRawStream(toUniStream)));
        }
      }
    }

    const contentsRef = page.node.Contents();
    const contentRefs =
      contentsRef instanceof PDFRef
        ? [contentsRef]
        : contentsRef instanceof PDFArray
          ? contentsRef.asArray().filter((item): item is PDFRef => item instanceof PDFRef)
          : [];

    for (const cRef of contentRefs) {
      const cStream = doc.context.lookup(cRef);
      if (!(cStream instanceof PDFRawStream)) continue;
      const body = inflateRawStream(cStream);
      let activeMap: Map<string, string> | undefined;
      for (const op of body.matchAll(/\/([^\s]+)\s+[\d.]+\s+Tf|(?:<([0-9A-Fa-f]+)>|\(([^)]*)\))\s*Tj/g)) {
        if (op[1]) {
          activeMap = cmapByFontName.get(op[1]);
        } else if (op[2] && activeMap) {
          let line = '';
          for (let i = 0; i + 4 <= op[2].length; i += 4) {
            const cid = op[2].slice(i, i + 4).toUpperCase();
            line += activeMap.get(cid) ?? '';
          }
          if (line) output.push(line);
        } else if (op[3]) {
          output.push(op[3]);
        }
      }
    }
  }
  return output.join('\n');
}

const LOCKED_SENTINELS = [
  'SENTINEL_BLOCK03_REQUIRED',
  'SENTINEL_BLOCK04_HERO_COPY',
  'SENTINEL_BLOCK07_COLD_DM',
  'SENTINEL_BLOCK09_COMMUNITY',
  'SENTINEL_BLOCK12_COMPETITOR',
  'SENTINEL_RADAR2_SNIPPET',
];

function buildFreeSnapshotWithSentinels() {
  const ready = sampleReport('ready');
  const metadata: Database['public']['Tables']['project_blocks']['Row'][] = ready.blocks.map(
    (block) => ({
      project_id: ready.project.id,
      block_key: block.key,
      status: 'ready',
      model_used: 'openai/gpt-4o-mini',
      generation_ms: 950,
      updated_at: '2026-12-16T12:00:00Z',
    }),
  );

  const payloads: { block_key: string; payload: Json }[] = ready.blocks.map((block) => {
    if (block.key === 'block_03_feature_triage') {
      const p = structuredClone(block.payload) as { required_to_win: Array<{ title: string }> };
      p.required_to_win[0].title = LOCKED_SENTINELS[0];
      return { block_key: block.key, payload: p as unknown as Json };
    }
    if (block.key === 'block_04_gaps_diff') {
      const p = structuredClone(block.payload) as { rewritten_hero: string };
      p.rewritten_hero = LOCKED_SENTINELS[1];
      return { block_key: block.key, payload: p as unknown as Json };
    }
    if (block.key === 'block_07_ads_cold_dm') {
      const p = structuredClone(block.payload) as { scripts: Array<{ opening_lines: string[] }> };
      p.scripts[0].opening_lines[0] = LOCKED_SENTINELS[2];
      return { block_key: block.key, payload: p as unknown as Json };
    }
    if (block.key === 'block_09_radar_communities') {
      const p = structuredClone(block.payload) as { recommended_communities: Array<{ name: string }> };
      p.recommended_communities[0].name = LOCKED_SENTINELS[3];
      return { block_key: block.key, payload: p as unknown as Json };
    }
    if (block.key === 'block_12_competitor_matrix') {
      const p = structuredClone(block.payload) as { competitors: Array<{ name: string }> };
      p.competitors[0].name = LOCKED_SENTINELS[4];
      return { block_key: block.key, payload: p as unknown as Json };
    }
    return { block_key: block.key, payload: block.payload as Json };
  });

  return {
    ...ready,
    paid: false,
    blocks: redactBlocks(metadata, payloads, false),
    radar: ready.radar.slice(0, 1),
    teasers: [
      {
        id: 'teaser-2',
        platform: 'reddit',
        community_name: 'r/SaaS',
        signal_type: 'pain_point',
        pain_intent_score: 94,
        locked: true as const,
      },
    ],
    hiddenCount: 4,
  };
}

describe('TractionDiff PDF Report Generator', () => {
  it('generates valid multi-page PDF and handles emojis, smart quotes, CJK, and 200-char URLs', async () => {
    const paid = sampleReport('ready');
    paid.project.name = 'QueryWatch — “Alpha” 🚀 日本語テスト';
    paid.radar = [
      {
        id: 'r1',
        platform: 'reddit',
        score: 94,
        status: 'new',
        title: '🚀 Slow Postgres queries “frustrating” — 日本語 needs fix → now',
        createdAt: '2026-12-16T10:00:00Z',
        publishedAt: '2026-12-16T09:00:00Z',
        externalUrl: `https://example.com/threads/${'a'.repeat(200)}`,
        snippet: 'Emoji 🔥 + curly quotes “hello” + em-dash — + non-Latin 日本語.',
        matchedPain: 'Postgres query latency',
        publicReply: 'Run EXPLAIN (ANALYZE, BUFFERS) on the slow query first.',
        dm: 'Happy to share a quick index checklist if useful.',
      },
    ];

    const bytes = await generateReportPdf(paid, {
      platform_elevator_pitch: 'Explains slow PostgreSQL queries in plain English.',
      target_users: 'Small SaaS teams without a DBA',
      core_problem_solved: 'Hidden sequential scans stall checkout and dashboard loads.',
      business_model: 'b2b_saas',
      current_stage: 'early_revenue',
      pricing_summary: '$29/mo',
      known_competitors: ['pganalyze'],
      biggest_bottleneck: 'Low trial-to-paid conversion',
      channels_tried: ['Reddit', 'HN'],
      monthly_marketing_budget_usd: 0,
    });

    expect(Buffer.from(bytes.slice(0, 5)).toString('ascii')).toBe('%PDF-');
    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBeGreaterThanOrEqual(2);
    expect(loaded.getAuthor()).toBe('TractionDiff');
  }, 15_000);

  it('leaks zero locked strings, omits agent-reading manifest, and preserves human-readable block order', async () => {
    const freeSnapshot = buildFreeSnapshotWithSentinels();
    const bytes = await generateReportPdf(freeSnapshot);
    const extracted = await extractPdfReadableText(bytes);

    for (const sentinel of LOCKED_SENTINELS) {
      expect(extracted).not.toContain(sentinel);
    }

    const idx01 = extracted.indexOf('Block 01:');
    const idx02 = extracted.indexOf('Block 02:');
    const idx10 = extracted.indexOf('Block 10:');

    expect(idx01).toBeGreaterThan(-1);
    expect(idx02).toBeGreaterThan(idx01);
    expect(idx10).toBeGreaterThan(idx02);

    expect(extracted).not.toContain('AI_AGENT_HANDOFF_SPEC');
    expect(extracted).not.toContain('AI Coding Agent Execution Manifest');
    expect(extracted).not.toContain('AGENT_INSTRUCTIONS');
    expect(extracted).not.toContain('[BLOCK ');
    expect(extracted).not.toContain('BLOCK 01 |');
    expect(extracted).not.toContain('| UNLOCKED');
    expect(extracted).not.toContain('| LOCKED');
    expect(extracted).not.toContain('| FREE');
    expect(extracted).not.toContain('.cursorrules');
    expect(extracted).not.toContain('CONFIDENTIAL');
    expect(extracted).not.toContain('```');
  }, 15_000);

  it('renders dense 40-tool Block 10 compactly without bloating pages', async () => {
    const freeSnapshot = buildFreeSnapshotWithSentinels();
    const makeTool = (i: number, category: 'analytics' | 'ads_making' | 'writing_platforms' | 'image_generation' | 'video_generation', priority: 'essential_now' | 'recommended_next' | 'scale_later') => ({
      slug: `tool-${category.replaceAll('_', '-')}-${i}`,
      name: `Tool ${category.replaceAll('_', ' ')} ${i}`,
      domain: `tool${i}.example.com`,
      icon_slug: '',
      category,
      pricing_model: (i % 2 === 0 ? 'freemium' : 'free') as 'freemium' | 'free',
      short_pitch: 'Fast diagnostic helper.',
      website_url: `https://tool${i}.example.com`,
      compatible_stacks: ['next.js'],
      solves_gaps: ['analytics'],
      verified_at: null,
      free_tier_summary: 'Free up to 10k events/mo',
      why_for_this_saas: 'Helps measure onboarding conversion without heavy setup.',
      priority,
    });

    const saasTools = Array.from({ length: 24 }, (_, i) =>
      makeTool(i + 1, 'analytics', i < 3 ? 'essential_now' : i < 12 ? 'recommended_next' : 'scale_later'),
    );
    const creativeShelves = {
      ads_making: Array.from({ length: 4 }, (_, i) => makeTool(100 + i, 'ads_making', 'recommended_next')),
      writing_platforms: Array.from({ length: 4 }, (_, i) => makeTool(200 + i, 'writing_platforms', 'recommended_next')),
      image_generation: Array.from({ length: 4 }, (_, i) => makeTool(300 + i, 'image_generation', 'recommended_next')),
      video_generation: Array.from({ length: 4 }, (_, i) => makeTool(400 + i, 'video_generation', 'recommended_next')),
    };

    const block10 = freeSnapshot.blocks.find((b) => b.key === 'block_10_tools_stack');
    if (block10) {
      block10.payload = {
        catalog_count: 66,
        matches: [...saasTools, ...Object.values(creativeShelves).flat()],
        saasImprovementTools: saasTools,
        creativePlatforms: creativeShelves,
        budgetMode: 'free_first_bootstrap',
        category_counts: [{ category: 'analytics', count: 24 }],
        matching_method: 'rules',
      };
    }

    const bytes = await generateReportPdf(freeSnapshot);
    const loaded = await PDFDocument.load(bytes);
    const extracted = await extractPdfReadableText(bytes);

    expect(loaded.getPageCount()).toBeLessThanOrEqual(4);
    expect(extracted).toContain('SaaS Building & Missing Gaps');
    expect(extracted).toContain('Also compatible (16):');
    expect(extracted).toContain('Creative & Growth Platforms');
  }, 15_000);
});
