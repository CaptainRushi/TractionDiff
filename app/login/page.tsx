import Link from 'next/link';
import { redirect } from 'next/navigation';
import { GitBranch, Lock } from 'lucide-react';
import { BrandMark } from '@/components/shared/brand-mark';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { signInWithGitHub } from './actions';

// Session lookup is request-bound: allow a blocking route.
export const instant = false;

const errors: Record<string, string> = {
  oauth_start_failed: 'Could not start GitHub sign-in. Try again.',
  auth_callback_failed: 'GitHub sign-in failed or was cancelled. Try again.',
  signout_failed: 'Could not fully sign out. Close this browser or clear its cookies.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect('/app');

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="mx-auto flex h-[68px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2.5 rounded-full pr-2 text-foreground transition-opacity hover:opacity-80"
        >
          <BrandMark />
          <span className="text-[1.0625rem] font-semibold tracking-[-0.02em]">TractionDiff</span>
        </Link>
        <Button asChild variant="ghost" size="sm">
          <Link href="/">Back to home</Link>
        </Button>
      </header>

      <main id="main-content" className="flex flex-1 items-center justify-center px-5 py-12">
        <Card className="w-full max-w-[440px] bg-background p-2">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto inline-flex size-12 items-center justify-center rounded-[18px] bg-muted text-foreground">
              <GitBranch className="size-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-2xl font-semibold tracking-[-0.02em]">
              Sign in to TractionDiff
            </CardTitle>
            <CardDescription>
              Use GitHub. GitHub asks for public repo access; TractionDiff only reads your code and
              never writes to it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error ? (
              <p
                role="alert"
                className="rounded-2xl bg-danger-tint px-4 py-3 text-sm text-danger-text"
              >
                {errors[error] ?? 'Sign-in failed. Try again.'}
              </p>
            ) : null}
            <form action={signInWithGitHub}>
              <Button type="submit" size="lg" className="w-full">
                Continue with GitHub
              </Button>
            </form>
            <div className="flex items-center justify-center gap-2 pt-1 text-xs text-muted-foreground">
              <Lock className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Read-only scan. Delete your data any time from /app.</span>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
