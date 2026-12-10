'use client';

import posthog from 'posthog-js';

let ready = false;

// Events only, no pageviews and no person profiles. No-op without a key.
export function track(
  event: string,
  properties: Record<string, string | number | boolean> = {},
): void {
  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey) return;

  if (!ready) {
    posthog.init(apiKey, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
      capture_pageview: false,
    });
    ready = true;
  }
  posthog.capture(event, properties);
}
