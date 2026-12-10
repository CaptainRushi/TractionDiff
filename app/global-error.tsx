'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="bg-background font-sans text-foreground">
        <main id="main-content" className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">
          <TriangleAlert className="size-6 text-warning" />
          <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">
            The error was reported. No source code or prompt content is sent with it.
          </p>
          <Button
            type="button"
            onClick={reset}
            className="mt-2 w-fit"
          >
            Try again
          </Button>
        </main>
      </body>
    </html>
  );
}
