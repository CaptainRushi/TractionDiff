'use client';

type PostHog = typeof import('posthog-js')['default'];

let client: Promise<PostHog> | null = null;

function loadPostHog(apiKey: string): Promise<PostHog> {
  if (!client) {
    client = import('posthog-js')
      .then(({ default: posthog }) => {
        posthog.init(apiKey, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
          capture_pageview: false,
        });
        return posthog;
      })
      .catch((error: unknown) => {
        client = null;
        throw error;
      });
  }
  return client;
}

// Events only, no pageviews and no person profiles. No-op without a key.
export function track(
  event: string,
  properties: Record<string, string | number | boolean> = {},
): void {
  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey) return;

  void loadPostHog(apiKey)
    .then((posthog) => posthog.capture(event, properties))
    .catch(() => undefined);
}
