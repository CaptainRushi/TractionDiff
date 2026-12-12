import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BrandMark } from './brand-mark';

const NAV_ITEMS = [
  { href: '/#sample-report', label: 'Sample report' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/#faq', label: 'FAQ' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4 lg:gap-8">
          <Link
            href="/"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full pr-1 text-foreground transition-opacity hover:opacity-80 focus-visible:ring-4 focus-visible:ring-ring outline-none sm:gap-2.5 sm:pr-2"
          >
            <BrandMark className="h-4 w-7 sm:h-5 sm:w-9" />
            <span className="whitespace-nowrap text-[1rem] font-semibold tracking-[-0.02em] sm:text-[1.0625rem]">
              TractionDiff
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex h-11 items-center whitespace-nowrap rounded-full px-3.5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:text-muted-foreground focus-visible:ring-4 focus-visible:ring-ring outline-none"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <Link
            href="/pricing"
            className="hidden h-10 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-foreground transition-colors hover:text-muted-foreground sm:inline-flex md:hidden"
          >
            Pricing
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-border sm:inline-block"
          />
          <Link
            href="/login"
            className="inline-flex h-10 items-center whitespace-nowrap rounded-full px-2.5 text-sm font-semibold text-foreground transition-colors hover:text-muted-foreground focus-visible:ring-4 focus-visible:ring-ring outline-none sm:h-11 sm:px-3.5 sm:text-[0.9375rem]"
          >
            Log in
          </Link>
          <Button asChild size="sm" className="sm:h-11 sm:px-5 sm:text-[0.9375rem]">
            <Link href="/app">
              <span className="sm:hidden">Scan free</span>
              <span className="hidden sm:inline">Scan my SaaS free</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
