import Link from 'next/link';
import { Suspense } from 'react';
import { Activity, CheckCircle2, Lock } from 'lucide-react';
import { sampleReport } from '@/lib/blocks/sample';
import { ReportWorkspace } from '@/app/app/p/[projectId]/_components/report-workspace';
import { Logo } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Skeleton } from '@/components/ui/skeleton';

const PREVIEW_STATES = [
  { id: 'ready', label: 'Complete', icon: CheckCircle2 },
  { id: 'locked', label: 'Free report', icon: Lock },
  { id: 'scanning', label: 'Scanning', icon: Activity },
] as const;

async function ReportPreviewContent({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state = 'ready' } = await searchParams;
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Logo />
              <span className="hidden rounded-full bg-muted px-2.5 py-1 font-mono text-[11px] font-medium text-muted-foreground md:inline-flex">
                Sample data - not live results
              </span>
            </div>
            <div className="sm:hidden">
              <ThemeToggle />
            </div>
          </div>
          <nav aria-label="Preview states" className="flex items-center justify-between gap-2 sm:justify-end">
            <div className="inline-flex w-full items-center justify-between gap-1 rounded-full bg-muted p-1 sm:w-auto sm:justify-start">
              {PREVIEW_STATES.map(({ id, label, icon: Icon }) => {
                const active = state === id;
                return (
                  <Link
                    key={id}
                    href={`?state=${id}`}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors sm:flex-initial ${
                      active
                        ? 'bg-background text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
          </nav>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-6 sm:px-8 sm:py-9">
        <ReportWorkspace key={state} initial={sampleReport(state)} checkoutUrl={null} sample />
      </main>
    </div>
  );
}

export default function ReportPreview(props: { searchParams: Promise<{ state?: string }> }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1280px] space-y-6 p-6 sm:p-8">
          <Skeleton className="h-28 w-full rounded-[24px]" />
          <Skeleton className="h-96 w-full rounded-[24px]" />
        </main>
      }
    >
      <ReportPreviewContent {...props} />
    </Suspense>
  );
}
