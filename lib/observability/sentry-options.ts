import { scrubSentryEvent } from './scrub';

// Privacy-safe defaults shared by server, edge and client. Errors only, no PII, no source text.
export function sentryOptions() {
  const dsn = process.env.SENTRY_DSN;
  return {
    dsn,
    enabled: Boolean(dsn),
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
    beforeSend: scrubSentryEvent,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      databaseQueryData: false,
      stackFrameVariables: false,
      frameContextLines: 0,
    },
  };
}
