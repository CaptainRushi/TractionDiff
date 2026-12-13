'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { GitBranch, Globe, X } from 'lucide-react';
import { createProject } from '@/app/app/new/actions';
import { Logo } from '@/components/shared/logo';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import { cn } from '@/lib/utils';
import { normalizeGithubRepoInput, normalizeLiveUrlInput } from '@/lib/utils/source-input';

const CATEGORIES = [
  { value: 'b2b_saas', label: 'B2B SaaS' },
  { value: 'micro_saas', label: 'Micro-SaaS' },
  { value: 'devtool', label: 'DevTool / API' },
  { value: 'ai_agent', label: 'AI Agent' },
  { value: 'b2c_app', label: 'Consumer App' },
  { value: 'marketplace', label: 'Marketplace' },
] as const;

const STAGES = [
  { value: 'pre_launch', label: 'Building MVP' },
  { value: 'launched_zero_users', label: '0 Users' },
  { value: 'launched_low_users', label: '1–50 Users' },
  { value: 'early_revenue', label: '$1–$1k MRR' },
  { value: 'scaling', label: '$1k+ MRR' },
] as const;

const CHANNELS = [
  'X',
  'Reddit',
  'Product Hunt',
  'Hacker News',
  'Cold DM',
  'Paid Ads',
  'SEO',
  'None yet',
] as const;

function ScanSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn('button-primary px-6', pending && 'animate-pulse')}
    >
      {pending ? 'Starting 12-Block Scan…' : 'Save & Run 12-Block Scan →'}
    </button>
  );
}

interface AdaptiveQuestion {
  id: string;
  prompt: string;
  answer: string;
}

export function SaasDiscoveryWizard({
  initialUrl,
  initialRepo,
  initialError,
}: {
  initialUrl?: string;
  initialRepo?: string;
  initialError?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [step, setStep] = useState<1 | 2>(1);
  const [liveUrl, setLiveUrl] = useState(initialUrl ?? '');
  const [githubRepo, setGithubRepo] = useState(
    normalizeGithubRepoInput(initialRepo) ?? initialRepo ?? '',
  );

  // Step 1
  const [pitch, setPitch] = useState('');
  const [targetUsers, setTargetUsers] = useState('');
  const [painProblem, setPainProblem] = useState('');
  const [category, setCategory] = useState<string>('b2b_saas');
  const [stage, setStage] = useState<string>('launched_low_users');

  // Step 2
  const [pricingText, setPricingText] = useState('');
  const [competitorInput, setCompetitorInput] = useState('');
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [bottleneck, setBottleneck] = useState('');
  const [channelsTried, setChannelsTried] = useState<string[]>(['None yet']);
  const [budgetUsd, setBudgetUsd] = useState<string>('0');

  // Optional Adaptive AI Follow-Ups
  const [adaptiveQuestions, setAdaptiveQuestions] = useState<AdaptiveQuestion[]>([]);
  const [loadingAdaptive, setLoadingAdaptive] = useState(false);

  const hasCompleteIntake = Boolean(
    pitch.trim() && targetUsers.trim() && painProblem.trim() && bottleneck.trim(),
  );

  const addCompetitor = () => {
    const cleaned = competitorInput.trim();
    if (!cleaned || competitors.includes(cleaned)) return;
    setCompetitors((prev) => [...prev, cleaned]);
    setCompetitorInput('');
  };

  const toggleChannel = (channel: string) => {
    setChannelsTried((prev) => {
      if (channel === 'None yet') return ['None yet'];
      const withoutNone = prev.filter((c) => c !== 'None yet');
      return withoutNone.includes(channel)
        ? withoutNone.filter((c) => c !== channel)
        : [...withoutNone, channel];
    });
  };

  const handleGenerateAdaptive = async () => {
    setLoadingAdaptive(true);
    try {
      const res = await fetch('/api/projects/draft/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          includeAdaptiveFollowUps: true,
          category,
          stage,
          pitch,
          targetUsers,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { followUps?: Array<{ id: string; prompt: string }> };
        if (Array.isArray(json.followUps) && json.followUps.length > 0) {
          setAdaptiveQuestions(
            json.followUps.map((q) => ({ id: q.id, prompt: q.prompt, answer: '' })),
          );
          return;
        }
      }
    } catch {
      // Fall back cleanly when v2 intake endpoint is not yet provisioned.
    } finally {
      setLoadingAdaptive(false);
    }

    setAdaptiveQuestions([
      {
        id: 'af-1',
        prompt: `What single integration or setup step causes ${targetUsers || 'new users'} to stall in the first 5 minutes?`,
        answer: '',
      },
      {
        id: 'af-2',
        prompt: `If ${competitors[0] || 'your top rival'} disappeared tomorrow, what specific task would buyers miss most?`,
        answer: '',
      },
      {
        id: 'af-3',
        prompt: `What proof (metric, screenshot, or free check) convinces a ${category} buyer before signup?`,
        answer: '',
      },
    ]);
  };

  const mapPricingEnum = (): '' | 'free' | 'under_20' | '20_60' | '60_200' | 'enterprise' => {
    const num = Number.parseFloat(pricingText.replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(num)) return '';
    if (num === 0) return 'free';
    if (num < 20) return 'under_20';
    if (num <= 60) return '20_60';
    if (num <= 200) return '60_200';
    return 'enterprise';
  };

  const normalizedRepo = normalizeGithubRepoInput(githubRepo);
  const normalizedUrl = normalizeLiveUrlInput(liveUrl);

  const derivedName =
    normalizedRepo?.split('/').pop() ||
    (() => {
      try {
        return normalizedUrl ? new URL(normalizedUrl).hostname.replace(/^www\./, '') : '';
      } catch {
        return '';
      }
    })();

  const stepLabel =
    adaptiveQuestions.length > 0
      ? 'AI Follow-Ups'
      : step === 1
        ? 'Step 1 of 2'
        : 'Step 2 of 2';

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col">
      {/* Top Sticky Minimal Bar */}
      <header className="sticky top-0 z-40 h-[64px] bg-[#FFFFFFE6] backdrop-blur-md shadow-[inset_0_-1px_0_0_rgba(20,20,20,0.08)] px-5">
        <div className="mx-auto flex h-full max-w-[1120px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/app" aria-label="Back to workspace">
              <Logo />
            </Link>
            <span className="rounded-full bg-[#4040400F] px-3 py-1 type-caption font-semibold text-[#141414]">
              {stepLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              const formEl = document.getElementById('wizard-submit-form') as HTMLFormElement | null;
              if (formEl) formEl.requestSubmit();
            }}
            className="button-ghost h-9 px-3.5 type-caption"
          >
            Skip questions &amp; scan directly
          </button>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-[780px] flex-1 px-5 py-12">
        {initialError ? (
          <p
            role="alert"
            className="mb-6 rounded-[24px] bg-[#4040400F] px-5 py-3.5 type-body-sm font-semibold text-[#141414]"
          >
            ! {initialError}
          </p>
        ) : null}

        <form
          id="wizard-submit-form"
          action={createProject}
          className="space-y-6"
        >
          <input type="hidden" name="name" value={derivedName} />
          <input type="hidden" name="pricePoint" value={mapPricingEnum()} />
          {hasCompleteIntake ? (
            <>
              <input type="hidden" name="pitch" value={pitch.trim()} />
              <input type="hidden" name="targetUsers" value={targetUsers.trim()} />
              <input type="hidden" name="problem" value={painProblem.trim()} />
              <input type="hidden" name="businessModel" value={category} />
              <input type="hidden" name="stage" value={stage} />
              <input type="hidden" name="bottleneck" value={bottleneck.trim()} />
              {pricingText.trim() ? (
                <input type="hidden" name="pricing" value={pricingText.trim()} />
              ) : null}
              {budgetUsd.trim() ? <input type="hidden" name="budget" value={budgetUsd.trim()} /> : null}
            </>
          ) : null}

          {/* Source Attachment Card */}
          <section className="rounded-[32px] bg-[#4040400F] p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="liveUrl" className="type-caption font-semibold text-[#141414] pl-1">
                  Live Website URL
                </label>
                <div className="flex items-center rounded-full bg-[#FFFFFF] px-4 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] focus-within:shadow-[inset_0_0_0_1.5px_#141414]">
                  <Globe className="size-5 shrink-0 text-[#707070]" aria-hidden="true" />
                  <input
                    id="liveUrl"
                    name="liveUrl"
                    type="text"
                    inputMode="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://yourapp.com"
                    className="h-[44px] w-full bg-transparent px-3 type-body-sm text-[#141414] placeholder:text-[#707070] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="githubRepo"
                  className="type-caption font-semibold text-[#141414] pl-1"
                >
                  GitHub Repository
                </label>
                <div className="flex items-center rounded-full bg-[#FFFFFF] px-4 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] focus-within:shadow-[inset_0_0_0_1.5px_#141414]">
                  <GitBranch className="size-5 shrink-0 text-[#707070]" aria-hidden="true" />
                  <input
                    id="githubRepo"
                    name="githubRepo"
                    type="text"
                    value={githubRepo}
                    onChange={(e) => setGithubRepo(e.target.value)}
                    placeholder="owner/repo"
                    className="h-[44px] w-full bg-transparent px-3 type-body-sm text-[#141414] placeholder:text-[#707070] focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <p className="type-caption mt-3 pl-1 text-[#707070]">
              Provide a URL, a GitHub repo, or both for maximum accuracy.
            </p>
          </section>

          {/* Questions Container */}
          <section className="rounded-[32px] bg-[#FFFFFF] p-8 sm:p-10 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step-1"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -8 }}
                  transition={
                    shouldReduceMotion ? { duration: 0.01 } : { duration: 0.25, ease: MOBBIN_EASE }
                  }
                  className="space-y-6"
                >
                  <div>
                    <h1 className="type-h3 text-[#141414]">Product Discovery (1–5)</h1>
                    <p className="type-body-sm mt-1 text-[#707070]">
                      Ground the 12-block scan in who you built this for and what hurts today.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q1-pitch" className="type-label-sm text-[#141414]">
                      1. Platform elevator pitch
                    </label>
                    <textarea
                      id="q1-pitch"
                      rows={3}
                      value={pitch}
                      onChange={(e) => setPitch(e.target.value)}
                      placeholder="What does your SaaS do in two plain sentences?"
                      className="w-full rounded-[24px] bg-[#4040400F] p-4 type-body-sm text-[#141414] placeholder:text-[#707070] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q2-users" className="type-label-sm text-[#141414]">
                      2. Exact target users
                    </label>
                    <input
                      id="q2-users"
                      type="text"
                      value={targetUsers}
                      onChange={(e) => setTargetUsers(e.target.value)}
                      placeholder="e.g., Solo B2B SaaS founders at $1k–$10k MRR"
                      className="h-[44px] w-full rounded-full bg-[#4040400F] px-4 type-body-sm text-[#141414] placeholder:text-[#707070] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q3-pain" className="type-label-sm text-[#141414]">
                      3. Core painful problem solved
                    </label>
                    <textarea
                      id="q3-pain"
                      rows={3}
                      value={painProblem}
                      onChange={(e) => setPainProblem(e.target.value)}
                      placeholder="What breaks or costs money if they ignore this problem?"
                      className="w-full rounded-[24px] bg-[#4040400F] p-4 type-body-sm text-[#141414] placeholder:text-[#707070] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <span className="block type-label-sm text-[#141414]">4. Category</span>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setCategory(item.value)}
                          className={cn(
                            'h-9 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
                            category === item.value
                              ? 'bg-[#141414] text-[#FFFFFF]'
                              : 'bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10',
                          )}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="block type-label-sm text-[#141414]">5. Current stage</span>
                    <div className="flex flex-wrap gap-2">
                      {STAGES.map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setStage(item.value)}
                          className={cn(
                            'h-9 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
                            stage === item.value
                              ? 'bg-[#141414] text-[#FFFFFF]'
                              : 'bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10',
                          )}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="step-2"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 8 }}
                  transition={
                    shouldReduceMotion ? { duration: 0.01 } : { duration: 0.25, ease: MOBBIN_EASE }
                  }
                  className="space-y-6"
                >
                  <div>
                    <h1 className="type-h3 text-[#141414]">Traction &amp; Budget (6–10)</h1>
                    <p className="type-body-sm mt-1 text-[#707070]">
                      Tailor competitor comparisons, paid stop-loss rules, and free tool picks.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q6-pricing" className="type-label-sm text-[#141414]">
                      6. Current or planned pricing
                    </label>
                    <input
                      id="q6-pricing"
                      type="text"
                      value={pricingText}
                      onChange={(e) => setPricingText(e.target.value)}
                      placeholder="e.g., $29 one-time or $19/mo"
                      className="h-[44px] w-full rounded-full bg-[#4040400F] px-4 type-body-sm text-[#141414] placeholder:text-[#707070] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <label htmlFor="q7-rivals" className="type-label-sm text-[#141414]">
                      7. Known competitors
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="q7-rivals"
                        type="text"
                        value={competitorInput}
                        onChange={(e) => setCompetitorInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCompetitor();
                          }
                        }}
                        placeholder="Type rival name and press Enter"
                        className="h-[44px] flex-1 rounded-full bg-[#4040400F] px-4 type-body-sm text-[#141414] placeholder:text-[#707070] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
                      />
                      <button type="button" onClick={addCompetitor} className="button-tonal px-4">
                        Add
                      </button>
                    </div>
                    {competitors.length > 0 ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {competitors.map((comp) => (
                          <span
                            key={comp}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#141414] px-3 type-caption font-semibold text-[#FFFFFF]"
                          >
                            {comp}
                            <button
                              type="button"
                              aria-label={`Remove ${comp}`}
                              onClick={() =>
                                setCompetitors((prev) => prev.filter((item) => item !== comp))
                              }
                              className="hover:opacity-75 cursor-pointer"
                            >
                              <X className="size-3.5" aria-hidden="true" />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q8-bottleneck" className="type-label-sm text-[#141414]">
                      8. Biggest growth bottleneck
                    </label>
                    <textarea
                      id="q8-bottleneck"
                      rows={2}
                      value={bottleneck}
                      onChange={(e) => setBottleneck(e.target.value)}
                      placeholder="e.g., Traffic converts under 2%, or zero awareness outside X"
                      className="w-full rounded-[24px] bg-[#4040400F] p-4 type-body-sm text-[#141414] placeholder:text-[#707070] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <span className="block type-label-sm text-[#141414]">
                      9. Channels already tried
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {CHANNELS.map((ch) => {
                        const active = channelsTried.includes(ch);
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => toggleChannel(ch)}
                            className={cn(
                              'h-9 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
                              active
                                ? 'bg-[#141414] text-[#FFFFFF]'
                                : 'bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10',
                            )}
                          >
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label htmlFor="q10-budget" className="type-label-sm text-[#141414]">
                      10. Monthly marketing &amp; tool budget (USD)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBudgetUsd('0')}
                        className={cn(
                          'h-[44px] rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
                          budgetUsd === '0'
                            ? 'bg-[#141414] text-[#FFFFFF]'
                            : 'bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10',
                        )}
                      >
                        $0 Bootstrap (Free tools first)
                      </button>
                      <input
                        id="q10-budget"
                        type="number"
                        min={0}
                        value={budgetUsd}
                        onChange={(e) => setBudgetUsd(e.target.value)}
                        className="h-[44px] w-36 rounded-full bg-[#4040400F] px-4 type-body-sm tabular-nums text-[#141414] focus:bg-[#FFFFFF] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Optional Adaptive AI Follow-Ups */}
                  <div className="border-t border-[#141414]/[0.08] pt-6 space-y-4">
                    <button
                      type="button"
                      onClick={handleGenerateAdaptive}
                      disabled={loadingAdaptive}
                      className="button-tonal w-full"
                    >
                      {loadingAdaptive
                        ? 'Generating 3 custom follow-ups…'
                        : 'Generate 3 custom follow-up questions for my SaaS'}
                    </button>

                    <AnimatePresence>
                      {adaptiveQuestions.length > 0 ? (
                        <motion.div
                          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={
                            shouldReduceMotion
                              ? { duration: 0.01 }
                              : { duration: 0.3, ease: MOBBIN_EASE }
                          }
                          className="space-y-3"
                        >
                          {adaptiveQuestions.map((aq, idx) => (
                            <div key={aq.id} className="rounded-[24px] bg-[#4040400F] p-5 space-y-2">
                              <p className="type-label-sm text-[#141414]">
                                Follow-up {idx + 1}: {aq.prompt}
                              </p>
                              <input
                                type="text"
                                value={aq.answer}
                                onChange={(e) =>
                                  setAdaptiveQuestions((prev) =>
                                    prev.map((item) =>
                                      item.id === aq.id ? { ...item, answer: e.target.value } : item,
                                    ),
                                  )
                                }
                                placeholder="Short answer (optional)"
                                className="h-[42px] w-full rounded-full bg-[#FFFFFF] px-4 type-body-sm text-[#141414] placeholder:text-[#707070] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] focus:shadow-[inset_0_0_0_1.5px_#141414] focus:outline-none"
                              />
                            </div>
                          ))}
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Bottom Sticky Action Footer */}
          {initialError ? (
            <p
              role="alert"
              className="rounded-[20px] bg-[#4040400F] px-4 py-3 type-caption font-semibold text-[#141414]"
            >
              ! {initialError}
            </p>
          ) : null}
          <div className="sticky bottom-4 z-30 flex items-center justify-between gap-3 rounded-full bg-[#FFFFFFE6] backdrop-blur-md p-2.5 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="button-ghost h-[44px] px-5"
              >
                ← Back
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="button-tonal h-[44px] px-5"
              >
                Next: Step 2 of 2 →
              </button>
            )}

            <ScanSubmitButton />
          </div>
        </form>
      </main>
    </div>
  );
}
