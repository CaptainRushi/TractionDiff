'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, GitBranch, Globe } from 'lucide-react';
import { toast } from 'sonner';

interface MobbinEditorialHeroProps {
  onScanSubmit?: (source: string) => void;
}

const SAMPLE_SOURCES = [
  'vercel/ai-chatbot',
  'calcom/cal.com',
  'supabase/supabase',
] as const;

function detectSourceKind(value: string): 'repo' | 'url' {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return 'repo';
  if (trimmed.includes('github.com/')) return 'repo';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return 'url';
  if (/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i.test(trimmed)) return 'repo';
  if (trimmed.includes('.')) return 'url';
  return 'repo';
}

export function MobbinEditorialHero({ onScanSubmit }: MobbinEditorialHeroProps) {
  const [sourceInput, setSourceInput] = useState('');
  const router = useRouter();
  const sourceKind = detectSourceKind(sourceInput);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = sourceInput.trim();
    if (!cleaned) {
      toast.info('Paste a GitHub repo (owner/repo) or SaaS URL first.');
      return;
    }
    if (onScanSubmit) {
      onScanSubmit(cleaned);
      return;
    }
    router.push(`/app/new?source=${encodeURIComponent(cleaned)}`);
  };

  return (
    <section id="scan-bar" className="pt-32 pb-12 px-4 max-w-[1120px] mx-auto text-center">
      {/* Top eyebrow pill */}
      <div className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-1 text-[12.5px] font-medium text-[#52525B] mb-6">
        <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
        <span>Built for founders stuck after shipping</span>
      </div>

      {/* Main editorial headline */}
      <h1 className="text-[38px] sm:text-[54px] md:text-[64px] font-semibold tracking-[-0.04em] leading-[1.04] text-[#09090B] max-w-[840px] mx-auto">
        Your code is done.
        <br />
        Your distribution is not.
      </h1>

      {/* Editorial subheadline */}
      <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.55] text-[#52525B] max-w-[600px] mx-auto">
        Paste your GitHub repo or SaaS URL. Get a 100-point GTM audit, jargon-free copy diff, and live complaining buyers.
      </p>

      {/* Inline pill scan bar */}
      <form onSubmit={handleSubmit} className="mt-9 max-w-[620px] mx-auto">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl sm:rounded-full bg-white border border-[#D4D4D8] focus-within:border-[#09090B] focus-within:ring-4 focus-within:ring-[#09090B]/5 transition-[border-color,box-shadow] duration-150">
          <div className="flex items-center flex-1 min-w-0">
            <span
              className="ml-3 mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[#52525B]"
              title={sourceKind === 'repo' ? 'GitHub Repository' : 'Live Website URL'}
            >
              {sourceKind === 'repo' ? (
                <GitBranch className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Globe className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <label htmlFor="hero-scan-input" className="sr-only">
              GitHub repository or live SaaS URL
            </label>
            <input
              id="hero-scan-input"
              type="text"
              value={sourceInput}
              onChange={(e) => setSourceInput(e.target.value)}
              placeholder="github.com/founder/saas-app"
              autoComplete="off"
              spellCheck={false}
              className="flex-1 min-w-0 bg-transparent px-2.5 py-2.5 text-[14.5px] font-mono text-[#09090B] placeholder:text-[#A1A1AA] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#09090B] text-white text-[14px] font-medium px-6 py-3 hover:bg-[#27272A] active:scale-[0.98] transition-[background-color,transform] duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <span>Scan my SaaS</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick-fill sample chips */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[12px] text-[#71717A]">
          <span>Try sample:</span>
          {SAMPLE_SOURCES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setSourceInput(sample)}
              className="rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] px-3 py-1 font-mono text-[#3F3F46] transition-colors duration-150 cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Trust micro-copy */}
        <p className="mt-3 text-[12px] text-[#71717A]">
          Read-only scan · Nothing is ever auto-posted · Delete your data anytime
        </p>
      </form>

      {/* Monochrome stack strip */}
      <div className="mt-14 pt-8 border-t border-[#F4F4F5] flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
        <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#A1A1AA]">
          BUILT FOR STACKS:
        </span>
        <StackLogo label="GitHub">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 1.5C4.41 1.5 1.5 4.41 1.5 8C1.5 10.87 3.36 13.3 5.95 14.16C6.27 14.22 6.39 14.02 6.39 13.85C6.39 13.7 6.38 13.21 6.38 12.69C4.75 12.99 4.33 12.29 4.2 11.93C4.13 11.75 3.81 11.18 3.53 11.03C3.31 10.91 2.99 10.61 3.52 10.6C4.02 10.59 4.38 11.06 4.5 11.25C5.08 12.22 6 11.95 6.42 11.78C6.48 11.36 6.65 11.08 6.83 10.92C5.38 10.76 3.86 10.2 3.86 7.71C3.86 7 4.11 6.41 4.52 5.96C4.46 5.8 4.23 5.13 4.59 4.24C4.59 4.24 5.13 4.07 6.38 4.91C6.9 4.77 7.45 4.7 8 4.7C8.55 4.7 9.1 4.77 9.62 4.91C10.87 4.06 11.41 4.24 11.41 4.24C11.77 5.13 11.54 5.8 11.48 5.96C11.89 6.41 12.14 6.99 12.14 7.71C12.14 10.21 10.61 10.76 9.16 10.92C9.39 11.12 9.59 11.5 9.59 12.1C9.59 12.95 9.58 13.64 9.58 13.85C9.58 14.02 9.7 14.23 10.02 14.16C12.64 13.3 14.5 10.87 14.5 8C14.5 4.41 11.59 1.5 8 1.5Z"
            fill="currentColor"
          />
        </StackLogo>
        <StackLogo label="Next.js">
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M5.75 10.5V5.5L11.2 12.3M10.25 5.5V8.75" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </StackLogo>
        <StackLogo label="Supabase">
          <path d="M8.9 14.1C8.5 14.6 7.7 14.3 7.7 13.7V9.3H3.4C2.7 9.3 2.3 8.4 2.8 7.9L7.6 1.9C8 1.4 8.8 1.7 8.8 2.3V6.7H13.1C13.8 6.7 14.2 7.6 13.7 8.1L8.9 14.1Z" fill="currentColor" />
        </StackLogo>
        <StackLogo label="Vercel">
          <path d="M8 2.2L14.2 13H1.8L8 2.2Z" fill="currentColor" />
        </StackLogo>
        <StackLogo label="Stripe">
          <rect x="2" y="2" width="12" height="12" rx="3" fill="currentColor" />
          <path d="M6.2 9.9C6.2 10.5 6.8 10.8 7.8 10.8C9.1 10.8 9.9 10.2 9.9 9.2C9.9 7.6 6.4 8.1 6.4 6.6C6.4 5.9 7.1 5.4 8.1 5.4C8.9 5.4 9.5 5.6 9.8 5.9" stroke="#FFFFFF" strokeWidth="1.25" strokeLinecap="round" />
        </StackLogo>
        <StackLogo label="Sentry">
          <path d="M8.8 2.5C8.4 1.8 7.4 1.8 7 2.5L2.2 10.9C1.8 11.6 2.3 12.5 3.1 12.5H5.2C5.2 10.1 6.6 8 8.7 7.1L7.6 5.2L8.8 2.5ZM10.4 7.7C8.2 8.2 6.6 10.2 6.6 12.5H12.9C13.7 12.5 14.2 11.6 13.8 10.9L10.4 7.7Z" fill="currentColor" />
        </StackLogo>
        <StackLogo label="PostHog">
          <path d="M2.5 11.5L5.5 5.5L8.2 9L10.8 4.2L13.5 11.5H2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </StackLogo>
      </div>
    </section>
  );
}

function StackLogo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52525B] opacity-75 hover:opacity-100 transition-opacity">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        {children}
      </svg>
      <span>{label}</span>
    </span>
  );
}
