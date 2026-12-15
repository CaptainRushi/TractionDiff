import { sentryOptions } from './lib/observability/sentry-options';

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
let sentry: typeof import('@sentry/nextjs') | undefined;

if (dsn) {
  void import('@sentry/nextjs')
    .then((Sentry) => {
      sentry = Sentry;
      Sentry.init({ ...sentryOptions(), dsn, enabled: true });
    })
    .catch(() => undefined);
}

export function onRouterTransitionStart(href: string, navigationType: string): void {
  sentry?.captureRouterTransitionStart(href, navigationType);
}
