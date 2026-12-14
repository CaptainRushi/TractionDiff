import { redirect } from 'next/navigation';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { getAuthUserId, isClerkConfigured } from '@/lib/auth/session';

// Authed shell is request-bound (session cookies + per-user data): allow a blocking route.
export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (
    !isClerkConfigured() ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect('/login');
  }
  const userId = await getAuthUserId();
  if (!userId) redirect('/login');

  return <div className="min-h-screen bg-background text-foreground"><MobbinNavbar isAuthenticated />{children}</div>;
}
