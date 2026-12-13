import { existsSync } from 'node:fs';

// Load ignored .env.local when run standalone; print key NAMES only, never values.
if (existsSync('.env.local') && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env.local');
  } catch {
    // Ignore unreadable local env file in restricted contexts.
  }
}

const buildTime = [
  'NEXT_PUBLIC_APP_URL',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
] as const;

const runtime = [
  'CLERK_SECRET_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'INNGEST_EVENT_KEY',
  'INNGEST_SIGNING_KEY',
  'OPENROUTER_API_KEY',
  'PAYMENT_PROVIDER',
  'PAYMENT_WEBHOOK_SECRET',
  'PAYMENT_PRODUCT_ID',
  'RESEND_API_KEY',
  'RESEND_FROM_EMAIL',
] as const;

const optional = [
  'AI_PROVIDER_API_KEY',
  'AI_EXTRACT_MODEL',
  'AI_COPY_MODEL',
  'AI_CHEAP_MODEL',
  'AI_EMBED_MODEL',
  'AGENT_REACH_BRIDGE_URL',
  'AGENT_REACH_BRIDGE_SECRET',
  'FIRECRAWL_API_KEY',
  'SERPER_API_KEY',
  'TAVILY_API_KEY',
  'SENTRY_DSN',
  'NEXT_PUBLIC_SENTRY_DSN',
  'NEXT_PUBLIC_POSTHOG_KEY',
  'NEXT_PUBLIC_POSTHOG_HOST',
  'PAYMENT_CHECKOUT_URL',
] as const;

const isDev = process.env.NODE_ENV !== 'production';
const has = (name: string) => {
  if (name === 'OPENROUTER_API_KEY') {
    return Boolean(process.env.OPENROUTER_API_KEY?.trim() || process.env.AI_PROVIDER_API_KEY?.trim().startsWith('sk-or-'));
  }
  return Boolean(process.env[name]?.trim());
};

const show = (label: string, names: readonly string[]) => {
  console.log(label);
  for (const name of names) console.log(`  ${has(name) ? 'ok     ' : 'missing'} ${name}`);
};

let failed = false;

show('build-time', buildTime);
for (const name of buildTime) if (!has(name)) failed = true;

// Inngest dev mode (INNGEST_DEV=1) needs no event/signing keys. Production guard: require keys unless explicitly in dev.
const isInngestDev = isDev && process.env.INNGEST_DEV === '1';
if (!isDev && process.env.INNGEST_DEV === '1') {
  console.log('INNGEST_DEV=1 must not be set in production: the worker would target a local dev server.');
  failed = true;
}
const runtimeRequired = runtime.filter(
  (name) => !(isInngestDev && name.startsWith('INNGEST_')),
);
show('runtime', runtimeRequired);
for (const name of runtimeRequired) if (!has(name)) failed = true;

show('optional (degrades)', optional);

if (!isDev) {
  // A bridge URL without its secret is rejected by the sidecar, so it is not a fallback.
  const bridgeReady = Boolean(
    process.env.AGENT_REACH_BRIDGE_URL?.trim() && process.env.AGENT_REACH_BRIDGE_SECRET?.trim(),
  );
  const hasWebOrBridge = Boolean(process.env.FIRECRAWL_API_KEY?.trim()) || bridgeReady;
  const hasSearchOrBridge = Boolean(process.env.SERPER_API_KEY?.trim()) || bridgeReady;
  if (!hasWebOrBridge || !hasSearchOrBridge) {
    console.log(
      'production readiness: set FIRECRAWL_API_KEY/SERPER_API_KEY or AGENT_REACH_BRIDGE_URL with AGENT_REACH_BRIDGE_SECRET',
    );
    failed = true;
  } else {
    console.log('production readiness: ok');
  }
}

process.exit(failed ? 1 : 0);
