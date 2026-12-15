import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Logo } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { WorkspaceNav } from '@/components/shared/workspace-nav';
import { SampleReport } from '@/components/shared/sample-report';
import { CopyDiff } from '@/app/app/p/[projectId]/_components/copy-diff';
import { FeatureInventory } from '@/app/app/p/[projectId]/_components/feature-inventory';
import { Guardrails } from '@/app/app/p/[projectId]/_components/guardrails';
import { RadarList } from '@/app/app/p/[projectId]/_components/radar-list';
import NewProjectPage from '@/app/app/new/page';

const Paywall = dynamic(() =>
  import('@/app/app/p/[projectId]/_components/paywall').then((mod) => mod.Paywall),
);
const ScanProgress = dynamic(() =>
  import('@/app/app/p/[projectId]/_components/scan-progress').then((mod) => mod.ScanProgress),
);

export const instant = false;

export default async function DesignCheck({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  const stamp = '2026-12-10T06:00:00Z';
  return <div><header className="border-b border-border"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4 py-3 sm:px-8"><Link href="/"><Logo /></Link><ThemeToggle /><WorkspaceNav /></div></header><main id="main-content" className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8"><p className="text-xs text-warning-text">DESIGN VERIFICATION · SAMPLE FIXTURES · TEMPORARY ROUTE</p>
    {view === 'new' ? <NewProjectPage searchParams={Promise.resolve({})} /> : view === 'failed' ? <ScanProgress project={{ id: 'sample', name: 'Trialmetrics', scanStatus: 'failed', scanStep: null, scanError: 'We could not read either source. Review your URL or repository and try again.', startedAt: stamp }} /> : view === 'features' ? <FeatureInventory features={[{ id: 'sample', project_id: 'sample', feature_name: 'Trial drop-off analysis with a deliberately long feature title for wrapping', category: 'differentiator', source_ref: 'app/analytics/customer-conversion/reports/funnel.ts', technical_description: 'Compares funnel events across sessions to locate the point where a trial user stops.', buyer_outcome: 'Find the first point where a trial user loses momentum.', confidence: 85, created_at: stamp }, { id: 'sample2', project_id: 'sample', feature_name: 'Team-level reports', category: 'table_stakes', source_ref: 'https://example.com/features', technical_description: 'Aggregates conversion events by team.', buyer_outcome: 'See where your team can help.', confidence: 50, created_at: stamp }]} /> : view === 'channels' ? <Guardrails view={{ counts: { go: 1, noGo: 1, spend: 0, traps: 0, tools: 0 }, data: { go: [{ channel: 'r/SaaS · trial-conversion discussions', why: 'Founders are already talking about the problem.', first_action: 'Offer one diagnostic question before describing your product.', success_threshold: 'Three replies that describe the same pain.' }], noGo: [{ channel: 'Broad paid ads', why_not_now: 'The message needs more validation first.', reconsider_when: 'Founders consistently understand the offer.' }], spend: [], traps: [], tools: [] } }} /> : view === 'radar' ? <RadarList cards={[92, 82].map((score, i) => ({ id: `sample-${i}`, platform: i ? 'hn' : 'reddit', score, status: 'new', title: i ? 'How do you find the step that breaks onboarding?' : 'Why do my trials never convert to paid?', createdAt: stamp, publishedAt: stamp, snippet: 'We get trial signups but very few people come back. Where should we start looking?', matchedPain: 'Trial-to-paid drop-off', externalUrl: 'https://example.com/sample', publicReply: 'Compare the first session of users who return with users who do not. Look for one missing activation step.', dm: null }))} hiddenCount={0} paid projectId="sample" filters={{ minScore: 60 }} /> : view === 'locked' ? <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_290px]"><CopyDiff copy={{ clarityScore: 54, psychologicalAngle: 'Cost of inaction', originalHero: 'The AI-powered all-in-one platform for seamless insights.', originalSubheadline: 'A broad promise with no clear buyer outcome.', jargonFlags: [], breakdown: null, rewritten: null }} /><Paywall checkoutUrl={null} projectId="sample" /></div> : <SampleReport />}
  </main></div>;
}
