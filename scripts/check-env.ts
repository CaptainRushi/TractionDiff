// Prints env var NAMES only, never values. Exit 1 when a required name is missing.
const buildTime = [
  'NEXT_PUBLIC_APP_URL',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
] as const;

const runtime = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'INNGEST_EVENT_KEY',
  'INNGEST_SIGNING_KEY',
  'AI_PROVIDER_API_KEY',
  'AI_EXTRACT_MODEL',
  'AI_COPY_MODEL',
  'AI_CHEAP_MODEL',
  'PAYMENT_PROVIDER',
  'PAYMENT_WEBHOOK_SECRET',
  'PAYMENT_PRODUCT_ID',
  'RESEND_API_KEY',
  'RESEND_FROM_EMAIL',
] as const;

const optional = [
  'FIRECRAWL_API_KEY',
  'SERPER_API_KEY',
  'TAVILY_API_KEY',
  'SENTRY_DSN',
  'NEXT_PUBLIC_POSTHOG_KEY',
  'NEXT_PUBLIC_POSTHOG_HOST',
  'PAYMENT_CHECKOUT_URL',
  'GITHUB_CLIENT_ID',
  'GITHUB_CLIENT_SECRET',
] as const;

const isDev = process.env.NODE_ENV !== 'production';
const has = (name: string) => Boolean(process.env[name]?.trim());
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
  const prodGaps = ['FIRECRAWL_API_KEY', 'SERPER_API_KEY'].filter((name) => !has(name));
  console.log(prodGaps.length ? `production readiness: missing ${prodGaps.join(', ')}` : 'production readiness: ok');
  if (prodGaps.length) failed = true;
}

process.exit(failed ? 1 : 0);
