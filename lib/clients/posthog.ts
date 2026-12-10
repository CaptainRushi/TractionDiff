import { logEvent } from '@/lib/observability/log';

// PostHog's HTTP capture API: no extra SDK on the server. No-op without a key.
export async function captureServerEvent(
  distinctId: string,
  event: string,
  properties: Record<string, string | number | boolean> = {},
): Promise<void> {
  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey) return;
  const host = (process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com').replace(
    /\/$/,
    '',
  );

  try {
    const response = await fetch(`${host}/capture/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        distinct_id: distinctId,
        event,
        properties,
        timestamp: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) logEvent('warn', 'posthog.failed', { event });
  } catch {
    logEvent('warn', 'posthog.failed', { event });
  }
}
