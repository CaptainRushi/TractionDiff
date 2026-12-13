'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowRight, GitBranch, Globe } from 'lucide-react';
import { LandingIconRail } from './landing-icon-rail';

function looksLikeRepo(value: string) {
  return /^(?:https?:\/\/)?(?:www\.)?github\.com\//i.test(value) || /^[\w-]+\/[\w.-]+$/.test(value);
}

export function MobbinHero() {
  const router = useRouter();
  const [source, setSource] = useState('');
  const isRepo = looksLikeRepo(source.trim());

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = source.trim();
    router.push(cleaned ? `/app/new?${isRepo ? 'repo' : 'url'}=${encodeURIComponent(cleaned)}` : '/app/new');
  }

  return (
    <section className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pb-12 pt-12 sm:px-8 sm:pb-20 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-24">
      <div className="min-w-0">
        <h1 className="max-w-[11ch] text-[clamp(2.875rem,6vw,5.5rem)] font-[650] leading-[0.98] tracking-[-0.065em] text-[#141414]">
          Find what’s holding your SaaS back.
        </h1>
        <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-[#666] sm:text-lg">
          Scan your website or repository. Get a 12-section report on conversion gaps, competitors, and live buyer complaints.
        </p>
        <form onSubmit={handleSubmit} className="mt-7 max-w-[35rem]">
          <label htmlFor="hero-source-input" className="mb-2 block text-sm font-semibold text-[#141414]">Website or GitHub repository</label>
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex h-12 min-w-0 items-center gap-2.5 rounded-full bg-[#f5f5f5] px-4 ring-1 ring-inset ring-[#141414]/10 focus-within:ring-2 focus-within:ring-[#006eff]">
              {isRepo ? <GitBranch className="size-4 shrink-0 text-[#141414]" aria-hidden="true" /> : <Globe className="size-4 shrink-0 text-[#666]" aria-hidden="true" />}
              <input
                id="hero-source-input"
                type="text"
                value={source}
                onChange={(event) => setSource(event.target.value)}
                autoCapitalize="none"
                spellCheck={false}
                placeholder="yourapp.com or owner/repo"
                className="min-w-0 flex-1 bg-transparent text-base text-[#141414] outline-none placeholder:text-[#666] sm:text-sm"
              />
            </div>
            <button type="submit" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#141414] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#292929]">
              Start free scan <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </form>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <Link href="/app/new?mode=questions" className="inline-flex min-h-11 items-center text-[#666] underline-offset-4 hover:text-[#141414] hover:underline">Discovery questions</Link>
          <Link href="/design-check/report" className="inline-flex min-h-11 items-center gap-1.5 font-medium text-[#141414] underline-offset-4 hover:underline">View sample report <ArrowRight className="size-3.5" aria-hidden="true" /></Link>
        </div>
      </div>
      <LandingIconRail />
    </section>
  );
}
