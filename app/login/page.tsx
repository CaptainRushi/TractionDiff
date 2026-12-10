import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, GitBranch, GitCompareArrows, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { SubmitButton } from '@/components/shared/submit-button';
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
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (configured) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect('/app');
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-8"><Link href="/" className="inline-flex min-h-11 items-center"><Logo /></Link><ThemeToggle /></header>
      <main id="main-content" className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-12 px-4 py-12 sm:px-8 lg:grid-cols-2">
      <div className="hidden lg:block"><GitCompareArrows className="mb-8 size-8 text-muted-foreground" strokeWidth={1.5} /><h1 className="text-5xl font-semibold leading-tight tracking-tight">You built the product.<br /><span className="text-muted-foreground">Find the words.<br />Find the buyers.</span></h1><p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground">Your code, your positioning, and your next buyer conversation. One place to see the connection.</p></div>
      <Card className="w-full max-w-md justify-self-center p-2 sm:p-4">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold tracking-tight">Sign in to TractionDiff</CardTitle>
          <CardDescription className="pt-2 leading-relaxed">
            Use GitHub. GitHub asks for public repo access; TractionDiff only reads your
            code and never writes to it.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? (
            <p role="alert" className="text-sm text-danger-text">
              {errors[error] ?? 'Sign-in failed. Try again.'}
            </p>
          ) : null}
          {!configured && <p role="status" className="rounded-md border border-warning/25 bg-warning-tint p-3 text-xs leading-relaxed text-warning-text">GitHub sign-in is not configured on this installation yet. Try again once setup is complete.</p>}
          <form action={signInWithGitHub}>
            <SubmitButton pendingLabel="Connecting to GitHub…" disabled={!configured} className="h-11 w-full"><GitBranch className="size-4" />Continue with GitHub</SubmitButton>
          </form>
          <p className="flex gap-2 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" />
            TractionDiff never writes to your repo. You can delete your data from the account page.
          </p>
        </CardContent>
      </Card>
      </main>
      <footer className="px-4 pb-8 text-center"><Link href="/" className="inline-flex min-h-11 items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" />Back to TractionDiff</Link></footer>
    </div>
  );
}
