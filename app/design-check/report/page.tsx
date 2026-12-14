import Link from 'next/link';
import { sampleReport } from '@/lib/blocks/sample';
import { ReportWorkspace } from '@/app/app/p/[projectId]/_components/report-workspace';
import { Logo } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

async function ReportPreviewContent({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state = 'ready' } = await searchParams;
  return <div className="glass-platform-bg min-h-screen"><header className="glass-topbar sticky top-0 z-40"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8"><Logo /><nav aria-label="Preview states" className="flex gap-3 text-xs"><Link className="flex min-h-11 items-center hover:underline" href="?state=ready">Complete</Link><Link className="flex min-h-11 items-center hover:underline" href="?state=locked">Free report</Link><Link className="flex min-h-11 items-center hover:underline" href="?state=scanning">Scanning</Link><ThemeToggle /></nav></div></header><main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-8"><ReportWorkspace key={state} initial={sampleReport(state)} checkoutUrl={null} sample /></main></div>;
}

export default function ReportPreview(props: { searchParams: Promise<{ state?: string }> }) {
  return <Suspense fallback={<main className="mx-auto max-w-7xl space-y-6 p-8"><Skeleton className="h-12 w-72" /><Skeleton className="h-96 w-full" /></main>}><ReportPreviewContent {...props} /></Suspense>;
}
