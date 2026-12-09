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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 py-4">
          <nav className="flex items-center gap-6">
            <Link href="/app" className="font-semibold text-zinc-900 dark:text-zinc-50">
              ProofGate
            </Link>
            <Link href="/app" className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400">
              Projects
            </Link>
            <Link href="/app/new" className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400">
              New scan
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-zinc-500 sm:inline">{user.email}</span>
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
