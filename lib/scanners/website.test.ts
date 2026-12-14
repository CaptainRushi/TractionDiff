import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/utils/url', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/utils/url')>();
  return { ...actual, isPublicHttpUrl: vi.fn(async (url: string) => url.startsWith('https://')) };
});
vi.mock('@/lib/clients/website-probe', () => ({
  probeWebsite: vi.fn(async (url: string) => ({
    url,
    hostname: 'example.com',
    https: true,
    status: 200,
    headers: { 'strict-transport-security': 'max-age=31536000', 'content-security-policy': "default-src 'self'", 'x-frame-options': 'DENY', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' },
    missingCriticalHeaders: [],
    domainSignals: { hostnameLength: 11, tld: 'com', hasHyphens: false, hasNumbers: false, hostedSubdomain: false },
    title: 'Example',
    heading: 'Example',
    metaDescription: null,
    ogTitle: null,
    h2s: [],
    ctaLabels: [],
    pricingSnippets: [],
    linked_pages: [],
  })),
  probeUrlExists: vi.fn(async (url: string) => url === 'https://example.com/terms' || url === 'https://example.com/privacy-policy'),
}));
vi.mock('@/lib/clients/agent-web', () => ({
  fetchJinaReader: vi.fn(async () => '# Example\n[Legal](/legal-note)'),
}));

import { buildRepoManifest } from './github';
import { readWebsiteMultiTier, scanWebsite } from './website';

afterEach(() => vi.clearAllMocks());

describe('readWebsiteMultiTier fallback chain', () => {
  it('falls back cleanly from Firecrawl -> Agent Reach -> Jina Reader for missing pages', async () => {
    const firecrawlSpy = vi.fn(async () => {
      throw new Error('402 quota exceeded');
    });
    const bridgeSpy = vi.fn(async (url: string) =>
      url.endsWith('/pricing') ? '# Pricing\n$29 Validation Pass' : null,
    );
    const jinaSpy = vi.fn(async (url: string) =>
      url === 'https://example.com' ? '# Hero\nShip faster' : null,
    );

    const result = await readWebsiteMultiTier(
      ['https://example.com', 'https://example.com/pricing'],
      5,
      {
        hasFirecrawl: () => true,
        mapSite: async () => [],
        scrapeFirecrawl: firecrawlSpy,
        hasBridge: () => true,
        readBridge: bridgeSpy,
        readJina: jinaSpy,
        checkPublicUrl: async () => true,
      },
    );

    expect(firecrawlSpy).toHaveBeenCalledTimes(1);
    expect(bridgeSpy).toHaveBeenCalledTimes(2);
    expect(jinaSpy).toHaveBeenCalledWith('https://example.com');
    expect(jinaSpy).not.toHaveBeenCalledWith('https://example.com/pricing');
    expect(result.pages).toEqual([
      { url: 'https://example.com', markdown: '# Hero\nShip faster', source: 'jina' },
      {
        url: 'https://example.com/pricing',
        markdown: '# Pricing\n$29 Validation Pass',
        source: 'agent-reach',
      },
    ]);
  });

  it('drops private/internal SSRF candidate URLs before invoking any reader tier', async () => {
    const jinaSpy = vi.fn(async () => 'should not run');
    const result = await readWebsiteMultiTier(
      ['http://127.0.0.1:3000', 'http://169.254.169.254/latest/meta-data'],
      5,
      {
        hasFirecrawl: () => false,
        mapSite: async () => [],
        scrapeFirecrawl: async () => [],
        hasBridge: () => false,
        readBridge: async () => null,
        readJina: jinaSpy,
        checkPublicUrl: async () => false,
      },
    );

    expect(result.attempted).toBe(0);
    expect(result.pages).toEqual([]);
    expect(jinaSpy).not.toHaveBeenCalled();
  });
});

describe('buildRepoManifest', () => {
  it('extracts routes, SQL/Prisma tables, and package scripts/deps cleanly', () => {
    const manifest = buildRepoManifest(
      [
        'README.md',
        'package.json',
        'app/page.tsx',
        'app/api/scans/route.ts',
        'supabase/migrations/0001_init.sql',
        'prisma/schema.prisma',
      ],
      [
        {
          path: 'package.json',
          content: JSON.stringify({
            scripts: { dev: 'next dev', test: 'vitest run' },
            dependencies: { next: '16.5.1', ai: '7.1.3' },
            devDependencies: { vitest: '5.1.2' },
          }),
        },
        {
          path: 'supabase/migrations/0001_init.sql',
          content: 'create table if not exists public.projects (id uuid);',
        },
        {
          path: 'prisma/schema.prisma',
          content: 'model ScanTelemetry {\n  id Int @id\n}',
        },
      ],
      {
        description: 'GTM audit platform',
        topics: ['saas', 'gtm'],
        stargazersCount: 42,
        language: 'TypeScript',
        homepage: 'https://tractiondiff.dev',
      },
    );

    expect(manifest.appRoutes).toEqual(['app/page.tsx']);
    expect(manifest.apiRoutes).toEqual(['app/api/scans/route.ts']);
    expect(manifest.databaseTables).toEqual(['projects', 'ScanTelemetry']);
    expect(manifest.packageScripts).toEqual(['dev', 'test']);
    expect(manifest.packageDependencies).toEqual(['next', 'ai', 'vitest']);
    expect(manifest.metadata?.stargazersCount).toBe(42);
  });
});

describe('scanWebsite legal probing', () => {
  it('probes /terms and /privacy fallback paths before flagging missing legal pages', async () => {
    const result = await scanWebsite('https://example.com', 2);
    expect(result.gaps).toEqual([]);
    expect(result.refs).toContain('https://example.com/terms');
    expect(result.refs).toContain('https://example.com/privacy-policy');
  });
});
