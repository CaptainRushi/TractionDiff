import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus } from 'lucide-react';
import { BrandMark } from '@/components/shared/brand-mark';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';

// Authed shell is request-bound (session cookies + per-user data): allow a blocking route.
export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
          <nav aria-label="Workspace" className="flex min-w-0 items-center gap-1.5 sm:gap-4">
            <Link
              href="/app"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full pr-1 text-foreground transition-opacity hover:opacity-80 sm:gap-2.5 sm:pr-2"
            >
              <BrandMark className="h-4 w-7 sm:h-5 sm:w-9" />
              <span className="whitespace-nowrap text-[1rem] font-semibold tracking-[-0.02em] sm:text-[1.0625rem]">
                TractionDiff
              </span>
            </Link>
            <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:inline-block" />
            <Link
              href="/app"
              className="hidden h-9 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:inline-flex"
            >
              Projects
            </Link>
            <Link
              href="/app/new"
              className="hidden h-9 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:inline-flex"
            >
              New scan
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="hidden rounded-full bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground md:inline-flex">
              {user.email}
            </span>
            <Button asChild size="sm">
              <Link href="/app/new">
                <Plus className="size-3.5" aria-hidden="true" />
                <span className="sm:hidden">Scan</span>
                <span className="hidden sm:inline">Start scan</span>
              </Link>
            </Button>
            <form action="/auth/signout" method="post">
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-10 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
