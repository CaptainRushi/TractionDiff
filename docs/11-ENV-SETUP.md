## Setup order

### 1. Supabase

1. Create a project.
2. Apply the migrations in `supabase/migrations/` in order. On an existing project, apply only migrations missing from that project's migration history.
3. Turn on GitHub under Authentication → Providers.
4. Add the GitHub OAuth Client ID and secret.
5. Copy Supabase's provider callback URL into the GitHub OAuth app. It looks like `https://<project-ref>.supabase.co/auth/v1/callback` [18].
6. Add `http://localhost:3000/auth/callback` and the production equivalent to Supabase's redirect allow-list.
7. Copy the project URL and publishable key to `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Set `SUPABASE_SERVICE_ROLE_KEY` in the server environment.
8. Never prefix the service-role key with `NEXT_PUBLIC_`.

### 2. GitHub OAuth app

Development:
- Homepage: `http://localhost:3000`
- Authorisation callback: the **Supabase callback**, not the app callback.
- The app callback is handled after Supabase completes the provider flow.

For private repositories, GitHub OAuth may require broad `repo` scope. This is a real trust cost. For the first dogfood users, prefer public repos or URL-only scans. Migrate to a GitHub App after validation.

### 3. Inngest

Local:
- Set `INNGEST_DEV=1`.
- Start app: `npm run dev`.
- Start development server: `npx inngest-cli@latest dev`.
- Verify functions appear at `http://localhost:8288`.

Production:
- Create an app in Inngest.
- Set event and signing keys in Vercel.
- Deploy, then sync the production endpoint.
- Verify `maxDuration = 300` on `/api/inngest`.

### 4. Firecrawl

- Create an API key.
- Free tier supplies 1,000 credits per month without a card [16].
- One full URL scan consumes approximately six credits: one Map call plus five pages.
- Do not enable JSON extraction in v0.1 because it adds credit cost; scrape markdown and use the model schema.

### 5. Serper

- Create a key.
- Validate the exact request format against the current API documentation or SDK types.
- Use `tbs=qdr:w`, `num=10`, and explicit `site:` filters.
- Set a request timeout and treat quota errors as a recoverable radar failure.
- `TAVILY_API_KEY` adds a second source for competitor discovery. Serper remains the search provider for Reddit, X, Threads and IndieHackers. [Tavily Search API](https://docs.tavily.com/documentation/api-reference/endpoint/search)

### 6. AI provider

Set `OPENROUTER_API_KEY` for the full platform scan. The following aliases use OpenRouter model slugs and can be overridden:
- `AI_EXTRACT_MODEL`
- `AI_COPY_MODEL`
- `AI_CHEAP_MODEL`

Select models that support both tools and structured output for evaluator, competitor, scraper, copywriter and tools critic. Run a one-object structured-output smoke test before the scan pipeline. The current AI SDK path is `generateText` with `Output.object({ schema })` [14].

Set `AGENT_REACH_BRIDGE_URL` and `AGENT_REACH_BRIDGE_SECRET` for the bundled Agent Reach bridge. If the bridge is unavailable, the scan uses Serper for X and Reddit, the public Reddit listing for thread details, and Firecrawl or Jina for web pages. HN Algolia needs no API key. Threads and IndieHackers search requires Serper.

### 7. Resend

- Verify a sending domain before production.
- Development may use the provider's test sender.
- Emails: audit ready, payment receipt only.
- Never put repo contents, scraped copy or radar DMs in email.

### 8. Payments

Select the provider actually available to the business. Required features:
- Hosted one-time checkout.
- Custom metadata containing `user_id` and `project_id`.
- Signed webhook.
- Test mode.
- Refund support.

Create one product: `TractionDiff Validation Pass`, $29 USD, one-time.

- For Lemon Squeezy, set `PAYMENT_PROVIDER=lemonsqueezy`, the hosted checkout URL in `PAYMENT_CHECKOUT_URL`, and the numeric product ID in `PAYMENT_PRODUCT_ID`. Subscribe to `order_created`. [Lemon Squeezy order data](https://docs.lemonsqueezy.com/api/orders/the-order-object)
- For Stripe, set `PAYMENT_PROVIDER=stripe`, the hosted Payment Link URL in `PAYMENT_CHECKOUT_URL`, and its `plink_…` ID in `PAYMENT_PRODUCT_ID`. Subscribe to `checkout.session.completed` and `checkout.session.async_payment_succeeded` if you accept asynchronous payment methods. [Stripe Payment Link parameters](https://docs.stripe.com/payment-links/url-parameters)
- Point the provider webhook to `/api/webhooks/payments` and put its signing secret in `PAYMENT_WEBHOOK_SECRET`.

### 9. Vercel

1. Import the GitHub repository.
2. Add all environment variables separately for Preview and Production.
3. Never use test payment keys in Production.
4. Add the custom domain.
5. Redeploy after changing server-side environment values.
6. Run the production smoke test with a new user, not the developer account.

## Environment verification script

Create `scripts/check-env.ts`. It checks that required keys exist and prints only names, never values. It should distinguish:
- Required at build time.
- Required at runtime.
- Optional degradation keys.

The application may boot without Firecrawl/Serper in development, but production readiness fails without them.

Run `npm run check:env` to load `.env.local` and report missing variable names. In a SQL console, `scripts/verify-backend-v2.sql` tests the applied migrations, owner and cross-user RLS, free and paid payloads, payment replay, and Realtime publication membership. It rolls back its test rows.
