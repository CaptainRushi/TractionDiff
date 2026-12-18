'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { GitBranch, Globe, X } from 'lucide-react';
import { createProject } from '@/app/app/new/actions';
import { MOBBIN_EASE } from '@/lib/design/tokens';
import type { Intake } from '@/lib/intake/questions';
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

function ScanSubmitButton({ primary }: { primary: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(primary ? 'button-primary' : 'button-tonal', 'min-h-11 px-5 text-sm')}
    >
      {pending ? 'Starting scan…' : primary ? 'Save & Run 6 Agents →' : 'Scan sources'}
    </button>
  );
}

interface AdaptiveQuestion {
  id: string;
  prompt: string;
  answer: string;
}

export function SaasDiscoveryWizard({
  initialProjectId,
  initialUrl,
  initialRepo,
  initialIntake,
  initialError,
  startWithQuestions = false,
}: {
  initialProjectId?: string;
  initialUrl?: string;
  initialRepo?: string;
  initialIntake?: Partial<Intake>;
  initialError?: string;
  startWithQuestions?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();
  const questions = useRef<HTMLElement>(null);
  useEffect(() => {
    if (startWithQuestions) {
      questions.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      questions.current?.focus();
    }
  }, [startWithQuestions]);
  const [step, setStep] = useState<1 | 2>(1);
  const [liveUrl, setLiveUrl] = useState(initialUrl ?? '');
  const [githubRepo, setGithubRepo] = useState(
    normalizeGithubRepoInput(initialRepo) ?? initialRepo ?? '',
  );

  // Step 1
  const [pitch, setPitch] = useState(initialIntake?.platform_elevator_pitch ?? '');
  const [targetUsers, setTargetUsers] = useState(initialIntake?.target_users ?? '');
  const [painProblem, setPainProblem] = useState(initialIntake?.core_problem_solved ?? '');
  const [category, setCategory] = useState<string>(initialIntake?.business_model ?? 'b2b_saas');
  const [stage, setStage] = useState<string>(initialIntake?.current_stage ?? 'launched_low_users');

  // Step 2
  const [pricingText, setPricingText] = useState(initialIntake?.pricing_summary ?? '');
  const [competitorInput, setCompetitorInput] = useState('');
  const [competitors, setCompetitors] = useState<string[]>(initialIntake?.known_competitors ?? []);
  const [bottleneck, setBottleneck] = useState(initialIntake?.biggest_bottleneck ?? '');
  const [channelsTried, setChannelsTried] = useState<string[]>(
    initialIntake?.channels_tried?.length ? initialIntake.channels_tried : ['None yet'],
  );
  const [budgetUsd, setBudgetUsd] = useState<string>(
    initialIntake?.monthly_marketing_budget_usd !== undefined
      ? String(initialIntake.monthly_marketing_budget_usd)
      : '0',
  );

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
      if (initialProjectId) {
        const res = await fetch(`/api/projects/${initialProjectId}/intake`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'follow-up' }),
        });
        if (res.ok) {
          const json = (await res.json()) as {
            questions?: Array<{ question_id: string; question: string }>;
          };
          if (Array.isArray(json.questions) && json.questions.length > 0) {
            setAdaptiveQuestions(
              json.questions.map((q) => ({ id: q.question_id, prompt: q.question, answer: '' })),
            );
            return;
          }
        }
      }
    } catch {
      // Fall back cleanly when intake follow-up is not yet provisioned.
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
    <div className="min-h-screen bg-background flex flex-col">
      <main id="main-content" className="mx-auto w-full max-w-[880px] flex-1 px-4 py-8 sm:px-8 sm:py-12">
        <Link href="/app" className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Back to audits</Link>
        <h1 className="mt-2 text-3xl font-[650] tracking-[-0.04em] text-foreground sm:text-4xl">Set up your scan</h1>
        <p className="mb-7 mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">Add a source to scan. Answer the optional discovery questions for more targeted recommendations.</p>
        {initialError ? (
          <p
            role="alert"
            className="mb-6 rounded-[24px] bg-muted px-5 py-3.5 type-body-sm font-semibold text-foreground"
          >
            ! {initialError}
          </p>
        ) : null}

        <form
          id="wizard-submit-form"
          action={createProject}
          className="space-y-6"
        >
          {initialProjectId ? <input type="hidden" name="projectId" value={initialProjectId} /> : null}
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
          <section className="rounded-[28px] border border-border bg-card p-4 sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-foreground">Scan sources</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="liveUrl" className="type-caption font-semibold text-foreground pl-1">
                  Live Website URL
                </label>
                <div className="flex items-center rounded-full bg-card px-4 shadow-[inset_0_0_0_1px_var(--border)] focus-within:shadow-[inset_0_0_0_1.5px_var(--foreground)]">
                  <Globe className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="liveUrl"
                    name="liveUrl"
                    type="text"
                    inputMode="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://yourapp.com"
                    className="h-[44px] min-w-0 w-full bg-transparent px-3 type-body-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="githubRepo"
                  className="type-caption font-semibold text-foreground pl-1"
                >
                  GitHub Repository
                </label>
                <div className="flex items-center rounded-full bg-card px-4 shadow-[inset_0_0_0_1px_var(--border)] focus-within:shadow-[inset_0_0_0_1.5px_var(--foreground)]">
                  <GitBranch className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="githubRepo"
                    name="githubRepo"
                    type="text"
                    value={githubRepo}
                    onChange={(e) => setGithubRepo(e.target.value)}
                    placeholder="owner/repo"
                    className="h-[44px] min-w-0 w-full bg-transparent px-3 type-body-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
              </div>
            </div>
            <p className="type-caption mt-3 pl-1 text-muted-foreground">
              Provide a URL, a GitHub repo, or both for maximum accuracy.
            </p>
          </section>

          {/* Questions Container */}
          <section ref={questions} tabIndex={-1} aria-label="Discovery questions" className="scroll-mt-24 rounded-[28px] border border-border bg-white p-4 focus:outline-none sm:p-6">
            <p className="mb-4 inline-flex rounded-full border border-[#F3DFAF] bg-warning-tint px-3 py-1.5 font-mono text-xs font-medium text-warning-text">{stepLabel}</p>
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
                    <h2 className="type-h3 text-foreground">Product discovery</h2>
                    <p className="type-body-sm mt-1 text-muted-foreground">
                      Ground the 12-block scan in who you built this for and what hurts today.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q1-pitch" className="type-label-sm text-foreground">
                      1. Platform elevator pitch
                    </label>
                    <textarea
                      id="q1-pitch"
                      rows={3}
                      value={pitch}
                      onChange={(e) => setPitch(e.target.value)}
                      placeholder="What does your SaaS do in two plain sentences?"
                      className="w-full rounded-[24px] bg-muted p-4 type-body-sm text-foreground placeholder:text-muted-foreground focus:bg-card focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q2-users" className="type-label-sm text-foreground">
                      2. Exact target users
                    </label>
                    <input
                      id="q2-users"
                      type="text"
                      value={targetUsers}
                      onChange={(e) => setTargetUsers(e.target.value)}
                      placeholder="e.g., Solo B2B SaaS founders at $1k–$10k MRR"
                      className="h-[44px] w-full rounded-full bg-muted px-4 type-body-sm text-foreground placeholder:text-muted-foreground focus:bg-card focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q3-pain" className="type-label-sm text-foreground">
                      3. Core painful problem solved
                    </label>
                    <textarea
                      id="q3-pain"
                      rows={3}
                      value={painProblem}
                      onChange={(e) => setPainProblem(e.target.value)}
                      placeholder="What breaks or costs money if they ignore this problem?"
                      className="w-full rounded-[24px] bg-muted p-4 type-body-sm text-foreground placeholder:text-muted-foreground focus:bg-card focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <span className="block type-label-sm text-foreground">4. Category</span>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          aria-pressed={category === item.value}
                          onClick={() => setCategory(item.value)}
                          className={cn(
                            'h-9 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
                            category === item.value
                              ? 'bg-info text-white'
                              : 'bg-muted text-foreground hover:bg-foreground/10',
                          )}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="block type-label-sm text-foreground">5. Current stage</span>
                    <div className="flex flex-wrap gap-2">
                      {STAGES.map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          aria-pressed={stage === item.value}
                          onClick={() => setStage(item.value)}
                          className={cn(
                            'h-9 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
                            stage === item.value
                              ? 'bg-info text-white'
                              : 'bg-muted text-foreground hover:bg-foreground/10',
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
                    <h2 className="type-h3 text-foreground">Traction and budget</h2>
                    <p className="type-body-sm mt-1 text-muted-foreground">
                      Tailor competitor comparisons, paid stop-loss rules, and free tool picks.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="q6-pricing" className="type-label-sm text-foreground">
                      6. Current or planned pricing
                    </label>
                    <input
                      id="q6-pricing"
                      type="text"
                      value={pricingText}
                      onChange={(e) => setPricingText(e.target.value)}
                      placeholder="e.g., $29 one-time or $19/mo"
                      className="h-[44px] w-full rounded-full bg-muted px-4 type-body-sm text-foreground placeholder:text-muted-foreground focus:bg-card focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <label htmlFor="q7-rivals" className="type-label-sm text-foreground">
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
                        className="h-[44px] min-w-0 flex-1 rounded-full bg-muted px-4 type-body-sm text-foreground placeholder:text-muted-foreground focus:bg-card focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none transition duration-150"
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
                            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3 type-caption font-semibold text-card"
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
                    <label htmlFor="q8-bottleneck" className="type-label-sm text-foreground">
                      8. Biggest growth bottleneck
                    </label>
                    <textarea
                      id="q8-bottleneck"
                      rows={2}
                      value={bottleneck}
                      onChange={(e) => setBottleneck(e.target.value)}
                      placeholder="e.g., Traffic converts under 2%, or zero awareness outside X"
                      className="w-full rounded-[24px] bg-muted p-4 type-body-sm text-foreground placeholder:text-muted-foreground focus:bg-card focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none transition duration-150"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <span className="block type-label-sm text-foreground">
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
                                ? 'bg-info text-white'
                                : 'bg-muted text-foreground hover:bg-foreground/10',
                            )}
                          >
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label htmlFor="q10-budget" className="type-label-sm text-foreground">
                      10. Monthly marketing &amp; tool budget (USD)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBudgetUsd('0')}
                        className={cn(
                          'h-[44px] rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
                          budgetUsd === '0'
                            ? 'bg-success text-white'
                            : 'bg-muted text-foreground hover:bg-foreground/10',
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
                        className="h-[44px] w-36 rounded-full bg-muted px-4 type-body-sm tabular-nums text-foreground focus:bg-card focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Optional Adaptive AI Follow-Ups */}
                  <div className="border-t border-border pt-6 space-y-4">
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
                            <div key={aq.id} className="rounded-[24px] bg-muted p-5 space-y-2">
                              <p className="type-label-sm text-foreground">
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
                                className="h-[42px] w-full rounded-full bg-card px-4 type-body-sm text-foreground placeholder:text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] focus:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus:outline-none"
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
          <div className="sticky bottom-2 z-30 flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-border bg-white/95 p-2.5 backdrop-blur-md sm:bottom-4 sm:rounded-full">
            {step === 2 ? (
              <button type="button" onClick={() => { setStep(1); questions.current?.focus(); }} className="button-ghost min-h-11 px-4">
                Back
              </button>
            ) : <ScanSubmitButton primary={false} />}
            {step === 1 ? (
              <button type="button" onClick={() => { setStep(2); questions.current?.focus(); }} className="button-primary min-h-11 px-5 text-sm">
                Continue
              </button>
            ) : <ScanSubmitButton primary />}
          </div>
        </form>
      </main>
    </div>
  );
}
