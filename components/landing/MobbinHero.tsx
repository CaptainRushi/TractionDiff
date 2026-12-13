'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { GitBranch, Globe } from 'lucide-react';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button';
import { ECOSYSTEM_PLATFORMS, TOOLS_CATALOG } from '@/lib/design/tools-catalog';

const STRIP_LINE_ONE_EXTRA_IDS = [
  'cloudflare',
  'resend',
  'plausible',
  'lemonsqueezy',
  'snyk',
  'notion',
] as const;

const STRIP_LINE_TWO_IDS = [
  'meta-ad-library',
  'figma',
  'canva',
  'foreplay',
  'typefully',
  'beehiiv',
  'substack',
  'ideogram',
  'recraft',
  'midjourney',
  'screen-studio',
  'loom',
  'runway',
  'kling-ai',
  'hubspot',
  'calcom',
] as const;

function looksLikeRepo(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes('github.com/')) return true;
  return /^[\w.-]+\/[\w.-]+$/.test(trimmed) && !trimmed.includes('.');
}

export function MobbinHero() {
  const router = useRouter();
  const [sourceInput, setSourceInput] = useState('');
  const isRepo = looksLikeRepo(sourceInput);
  const stripLineOneExtras = TOOLS_CATALOG.filter((tool) =>
    STRIP_LINE_ONE_EXTRA_IDS.includes(tool.id as (typeof STRIP_LINE_ONE_EXTRA_IDS)[number]),
  );
  const stripLineOneLogos = [
    ...ECOSYSTEM_PLATFORMS.map((item) => ({
      id: item.name.toLowerCase().replace(/\s+/g, '-'),
      name: item.name,
      primarySvgUrl: item.primarySvgUrl,
      fallbackFaviconUrl: item.fallbackFaviconUrl,
    })),
    ...stripLineOneExtras.map((tool) => ({
      id: tool.id,
      name: tool.name,
      primarySvgUrl: tool.icon.primarySvgUrl,
      fallbackFaviconUrl: tool.icon.fallbackFaviconUrl,
    })),
  ];
  const stripLineTwoTools = TOOLS_CATALOG.filter((tool) =>
    STRIP_LINE_TWO_IDS.includes(tool.id as (typeof STRIP_LINE_TWO_IDS)[number]),
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = sourceInput.trim();
    if (!cleaned) {
      router.push('/app/new');
      return;
    }
    const param = isRepo ? 'repo' : 'url';
    router.push(`/app/new?${param}=${encodeURIComponent(cleaned)}`);
  };

  return (
    <section className="mx-auto max-w-[1120px] px-5 pt-[148px] pb-[80px] text-center">
      <div className="mb-6 inline-flex h-8 items-center gap-2 rounded-full bg-[#F5F5F5]/95 px-3.5 type-caption text-[#141414] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.06)]">
        <span>12-block GTM &amp; competitor audit for solo SaaS founders</span>
      </div>

      <h1 className="type-display mx-auto max-w-[920px] text-[#141414]">
        Your code is done.
        <br />
        Your distribution is not.
      </h1>

      <p className="type-body-md mx-auto mt-6 max-w-[580px] text-[#707070]">
        Paste your GitHub repo or live SaaS URL—or answer 10 quick product questions. Get a
        100-point audit, side-by-side competitor matrix, matched SaaS &amp; creative tools, and live
        complaining buyers.
      </p>

      <form onSubmit={handleSubmit} className="mx-auto mt-10 max-w-[640px]">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-[32px] sm:rounded-full bg-[#F5F5F5] p-1.5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] focus-within:bg-[#FFFFFF] focus-within:shadow-[inset_0_0_0_1.5px_#141414] transition duration-150">
          <div className="flex flex-1 items-center pl-3.5">
            {isRepo ? (
              <GitBranch className="size-5 shrink-0 text-[#141414]" aria-hidden="true" />
            ) : (
              <Globe className="size-5 shrink-0 text-[#707070]" aria-hidden="true" />
            )}
            <label htmlFor="hero-source-input" className="sr-only">
              Website URL or GitHub repository
            </label>
            <input
              id="hero-source-input"
              type="text"
              value={sourceInput}
              onChange={(e) => setSourceInput(e.target.value)}
              placeholder="https://yourapp.com or github.com/owner/repo"
              className="h-[44px] w-full flex-1 bg-transparent px-3 type-body-md text-[#141414] placeholder:text-[#707070] focus:outline-none"
            />
          </div>
          <LiquidMetalButton
            type="submit"
            label="Start free scan →"
            width={168}
            height={44}
            className="mx-auto sm:mx-0"
          />
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/app/new?mode=questions"
          className="type-body-sm text-[#707070] hover:text-[#141414] transition duration-150"
        >
          Or start with 10 SaaS discovery questions →
        </Link>
      </div>
      <p className="type-caption mt-3 text-[#707070]">
        Read-only scan · Zero auto-posting · Delete project data anytime
      </p>

      {/* Mobbin-style 2-Line Running App Logos Strip */}
      <div className="mt-16 border-t border-[#141414]/[0.06] pt-10">
        <p className="type-caption mb-6 uppercase tracking-[0.06em] text-[#ADADAD]">
          Audits codebases, websites, and live buyer signals across
        </p>

        <div className="mobbin-marquee-mask relative overflow-hidden py-1">
          <div className="space-y-4">
            {/* Line 1: Codebase, Infra & Buyer Signal Logos */}
            <div className="animate-mobbin-marquee flex w-max motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-4">
              {[0, 1].map((copyIdx) => (
                <div
                  key={`line-1-${copyIdx}`}
                  aria-hidden={copyIdx === 1 ? true : undefined}
                  className={
                    copyIdx === 1
                      ? 'flex shrink-0 items-center gap-4 pr-4 motion-reduce:hidden'
                      : 'flex shrink-0 items-center gap-4 pr-4 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0'
                  }
                >
                  {stripLineOneLogos.map((item) => (
                    <div
                      key={`${copyIdx}-${item.id}`}
                      title={item.name}
                      className="shrink-0"
                    >
                      <ToolBrandIcon
                        name={item.name}
                        primarySvgUrl={item.primarySvgUrl}
                        fallbackFaviconUrl={item.fallbackFaviconUrl}
                        size={56}
                        className="bg-[#FFFFFF] transition-colors duration-150 ease-out hover:bg-[#4040400F]"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Line 2: Matched SaaS & Creative App Logos */}
            <div className="animate-mobbin-marquee-reverse flex w-max motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-4">
              {[0, 1].map((copyIdx) => (
                <div
                  key={`line-2-${copyIdx}`}
                  aria-hidden={copyIdx === 1 ? true : undefined}
                  className={
                    copyIdx === 1
                      ? 'flex shrink-0 items-center gap-4 pr-4 motion-reduce:hidden'
                      : 'flex shrink-0 items-center gap-4 pr-4 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0'
                  }
                >
                  {stripLineTwoTools.map((tool) => (
                    <Link
                      key={`${copyIdx}-${tool.id}`}
                      href="/tools"
                      aria-label={tool.name}
                      tabIndex={copyIdx === 1 ? -1 : undefined}
                      title={tool.name}
                      className="group shrink-0 rounded-[16px] transition-transform duration-150 ease-out active:scale-[0.96]"
                    >
                      <ToolBrandIcon
                        name={tool.name}
                        primarySvgUrl={tool.icon.primarySvgUrl}
                        fallbackFaviconUrl={tool.icon.fallbackFaviconUrl}
                        size={56}
                        className="bg-[#FFFFFF] transition-colors duration-150 ease-out group-hover:bg-[#4040400F]"
                      />
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
