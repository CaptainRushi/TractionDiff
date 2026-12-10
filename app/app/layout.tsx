import Link from 'next/link';
import { redirect } from 'next/navigation';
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
    <div className="min-h-screen bg-background dark:bg-background">
      <header className="border-b border-border bg-card dark:border-border dark:bg-card">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 py-4">
          <nav className="flex items-center gap-6">
            <Link href="/app" className="font-semibold text-foreground dark:text-foreground">
              TractionDiff
            </Link>
            <Link href="/app" className="text-sm text-muted-foreground hover:text-foreground dark:text-muted-foreground">
              Projects
            </Link>
            <Link href="/app/new" className="text-sm text-muted-foreground hover:text-foreground dark:text-muted-foreground">
              New scan
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">{user.email}</span>
            <form action="/auth/signout" method="post">
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1120px] px-6 py-10">{children}</main>
    </div>
  );
}
