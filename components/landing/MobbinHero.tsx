'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowUpRight, GitBranch, Globe } from 'lucide-react';
import { ToolBrandIcon } from '@/components/shared/tool-icon';
import { ECOSYSTEM_PLATFORMS, TOOLS_CATALOG } from '@/lib/design/tools-catalog';

const FEATURED_TOOL_IDS = [
  'sentry',
  'posthog',
  'cloudflare',
  'resend',
  'meta-ad-library',
  'figma',
  'ideogram',
  'recraft',
  'screen-studio',
  'typefully',
  'beehiiv',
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
  const featuredTools = TOOLS_CATALOG.filter((tool) =>
    FEATURED_TOOL_IDS.includes(tool.id as (typeof FEATURED_TOOL_IDS)[number]),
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
      <div className="mb-6 inline-flex h-8 items-center gap-2 rounded-full bg-[#4040400F] px-3.5 type-caption text-[#141414]">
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
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-[32px] sm:rounded-full bg-[#4040400F] p-1.5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] focus-within:bg-[#FFFFFF] focus-within:shadow-[inset_0_0_0_1.5px_#141414] transition duration-150">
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
          <button
            type="submit"
            className="button-primary px-5 whitespace-nowrap"
          >
            Start free scan →
          </button>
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

      {/* Mobbin-style Big Squircle Ecosystem Strip */}
      <div className="mt-16 border-t border-[#141414]/[0.06] pt-10">
        <p className="type-caption mb-6 uppercase tracking-[0.06em] text-[#ADADAD]">
          Audits codebases, websites, and live buyer signals across
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {ECOSYSTEM_PLATFORMS.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-3 rounded-[20px] bg-[#FFFFFF] p-2.5 text-left shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] transition duration-150 hover:bg-[#4040400F]"
            >
              <ToolBrandIcon
                name={item.name}
                primarySvgUrl={item.primarySvgUrl}
                fallbackFaviconUrl={item.fallbackFaviconUrl}
                size={44}
              />
              <div className="min-w-0">
                <p className="type-label-sm truncate text-[#141414]">{item.name}</p>
                <p className="type-caption truncate text-[#707070]">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobbin-style Featured Tools Wall */}
      <div className="mt-10 rounded-[32px] bg-[#4040400F] p-6 sm:p-8 text-left">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="type-label-sm text-[#141414]">
              Matched SaaS &amp; Creative Tools Stack (Block 10)
            </p>
            <p className="type-caption mt-0.5 text-[#707070]">
              Every scan checks your package dependencies and recommends free-first tools with
              official icons.
            </p>
          </div>
          <Link href="/tools" className="button-ghost h-9 bg-[#FFFFFF] px-4 type-caption">
            Browse all {TOOLS_CATALOG.length} tools
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-12">
          {featuredTools.map((tool) => (
            <Link
              key={tool.id}
              href="/tools"
              title={`${tool.name} — ${tool.pricingBadge}`}
              className="group flex flex-col items-center gap-2 rounded-[20px] bg-[#FFFFFF] p-3 text-center shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] transition duration-150 hover:bg-[#FFFFFFF5] hover:-translate-y-0.5"
            >
              <ToolBrandIcon
                name={tool.name}
                primarySvgUrl={tool.icon.primarySvgUrl}
                fallbackFaviconUrl={tool.icon.fallbackFaviconUrl}
                size={52}
              />
              <span className="w-full truncate text-[11px] font-semibold text-[#141414]">
                {tool.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
