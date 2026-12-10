import { redirect } from 'next/navigation';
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
    <main className="flex min-h-screen items-center justify-center bg-background px-6 dark:bg-background">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in to TractionDiff</CardTitle>
          <CardDescription>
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
          <form action={signInWithGitHub}>
            <Button type="submit" className="w-full">
              Continue with GitHub
            </Button>
          </form>
          <p className="text-xs text-muted-foreground">
            TractionDiff never writes to your repo. You can delete your data from the account page.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
