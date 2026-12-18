import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { MobbinNavbar } from '@/components/nav/MobbinNavbar';
import { getAuthUserId, isClerkConfigured } from '@/lib/auth/session';

// Authed shell is request-bound (session cookies + per-user data): allow a blocking route.
export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const clerkReady = isClerkConfigured();
  const headerList = await headers();
  const returnPath = headerList.get('x-pathname');
  const loginHref =
    returnPath && returnPath.startsWith('/app')
      ? `/login?redirect_url=${encodeURIComponent(returnPath)}`
      : '/login';

  if (
    !clerkReady ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect(loginHref);
  }
  const userId = await getAuthUserId();
  if (!userId) redirect(loginHref);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MobbinNavbar isAuthenticated clerkConfigured={clerkReady} />
      {children}
    </div>
  );
}
