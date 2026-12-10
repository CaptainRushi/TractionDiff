import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-2 px-4 sm:px-8">
        <Link href="/" aria-label="TractionDiff home" className="inline-flex min-h-11 items-center"><Logo /></Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-7">
          <Link href="/#how-it-works" className="hidden text-sm text-muted-foreground hover:text-foreground md:block">How it works</Link>
          <Link href="/pricing" className="inline-flex min-h-11 min-w-11 items-center justify-center text-sm text-muted-foreground hover:text-foreground">Pricing</Link>
          <ThemeToggle />
          <Button asChild variant="outline" size="sm"><Link href="/login">Sign in</Link></Button>
        </nav>
      </div>
    </header>
  );
}
