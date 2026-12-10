'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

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
    <html lang="en">
      <body>
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">
            The error was reported. No source code or prompt content is sent with it.
          </p>
          <button
            type="button"
            onClick={reset}
            className="w-fit rounded-md border px-3 py-1.5 text-sm"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
