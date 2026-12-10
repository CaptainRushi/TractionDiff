import { redactSecrets } from '@/lib/utils/text';

interface ScrubUser {
  id?: string | number;
}

export interface ScrubbableEvent {
  message?: string;
  request?: unknown;
  user?: ScrubUser;
  breadcrumbs?: { message?: string; data?: Record<string, unknown> }[];
  extra?: Record<string, unknown>;
  contexts?: Record<string, unknown>;
  exception?: { values?: { value?: string }[] };
}

// Only these Sentry contexts are operational; anything else could hold source or prompt text.
const ALLOWED_CONTEXTS = new Set(['runtime', 'trace', 'browser', 'os', 'device']);

export function scrubSentryEvent<T extends ScrubbableEvent>(event: T): T {
  const clean = { ...event } as ScrubbableEvent;

  delete clean.request;
  delete clean.extra;

  if (clean.user) clean.user = clean.user.id ? { id: clean.user.id } : undefined;

  if (clean.contexts) {
    clean.contexts = Object.fromEntries(
      Object.entries(clean.contexts).filter(([key]) => ALLOWED_CONTEXTS.has(key)),
    );
  }

  if (clean.message) clean.message = redactSecrets(clean.message);

  if (clean.exception?.values) {
    clean.exception = {
      ...clean.exception,
      values: clean.exception.values.map((value) => ({
        ...value,
        value: value.value ? redactSecrets(value.value) : value.value,
      })),
    };
  }

  if (clean.breadcrumbs) {
    clean.breadcrumbs = clean.breadcrumbs.map(({ message }) => ({
      message: message ? redactSecrets(message) : message,
    }));
  }

  return clean as T;
}
