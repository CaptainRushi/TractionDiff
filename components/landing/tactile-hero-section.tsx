'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { PaperSculpture } from '@/components/brand/paper-sculpture';
import { SymClipLine, SymFadeUp, SymWashButton } from '@/components/landing/symmetry-motion';
import { normalizeGithubRepoInput, normalizeLiveUrlInput } from '@/lib/utils/source-input';
import { TactileRadarCard } from './tactile-radar-card';

export function TactileHeroSection() {
  const router = useRouter();
  const [source, setSource] = useState('');

  function startScan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = source.trim();
    if (!value) { router.push('/app/new'); return; }
    const repo = /^(?:https?:\/\/)?(?:www\.)?github\.com\//i.test(value) || /^[\w-]+\/[\w.-]+$/.test(value);
    const normalized = repo ? normalizeGithubRepoInput(value) : normalizeLiveUrlInput(value);
    router.push(`/app/new?${repo ? 'repo' : 'url'}=${encodeURIComponent(normalized ?? value)}`);
  }

  return (
    <section className="overflow-hidden border-b border-border bg-background pt-14 sm:pt-20 lg:pt-24">
      <div className="mx-auto max-w-[800px] px-4 text-center">
        <h1 className="text-[42px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[58px] lg:text-[68px]">
          <SymClipLine immediate delay={0.15}>Your code is shipped.</SymClipLine>
          <SymClipLine immediate delay={0.24}>Now get buyers.</SymClipLine>
        </h1>
        <SymFadeUp immediate delay={0.42} distance={16}>
          <p className="mx-auto mt-6 max-w-[580px] text-[16px] leading-[1.6] text-muted-foreground sm:text-[18px]">
            Paste your GitHub repo or SaaS URL. Six sequential AI agents audit 100 points, compare rivals, and find live buyers.
          </p>
        </SymFadeUp>
        <SymFadeUp immediate delay={0.54} distance={14}>
          <form onSubmit={startScan} className="mx-auto mt-7 flex max-w-[540px] items-center gap-1 rounded-full border border-border bg-card p-1.5 transition-colors focus-within:border-foreground">
            <label htmlFor="quick-start-source" className="sr-only">GitHub repository or SaaS website URL</label>
            <input
              id="quick-start-source"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              placeholder="https://yourapp.com or owner/repo"
              autoComplete="url"
              className="min-w-0 flex-1 bg-transparent py-2 pl-3 pr-1 font-mono text-[11px] text-foreground outline-none placeholder:text-ink-muted sm:pl-4 sm:text-[12px]"
            />
            <SymWashButton
              type="submit"
              washClassName="bg-white/15"
              className="shrink-0 rounded-full bg-primary px-3.5 py-3 text-[12px] font-semibold whitespace-nowrap text-primary-foreground sm:px-5 sm:text-[13px]"
            >
              Start free scan
            </SymWashButton>
          </form>
          <Link href="/app/new?mode=questions" className="mt-3 inline-flex min-h-9 items-center text-[12px] text-muted-foreground underline-offset-4 hover:underline">
            Or answer 10 SaaS discovery questions first →
          </Link>
        </SymFadeUp>
      </div>

      <div id="radar" className="relative mx-auto mt-1 max-w-[1040px] px-4 pb-14 pt-24 sm:mt-0 sm:pb-20 sm:pt-28 lg:pt-32">
        <PaperSculpture />
        <div className="sym-hero-arrive">
          <TactileRadarCard />
        </div>
      </div>
    </section>
  );
}
