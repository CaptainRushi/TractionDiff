Eight tables: the six from the blueprint plus `user_integrations`, `entitlements`/`payments` and a `scan_events` log. Run as three migrations.

## Migration `0001_init.sql`

```sql
-- Core project -------------------------------------------------------------
create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  live_url text,
  github_repo text,                       -- "owner/name"
  scan_status text not null default 'pending'
    check (scan_status in ('pending','scanning','ready','failed')),
  scan_step text,                          -- current human-readable step
  scan_error text,
  scan_warnings jsonb not null default '[]'::jsonb,
  product_summary text,
  price_point text,                        -- 'free','under_20','20_60','60_200','enterprise'
  micro_icps jsonb not null default '[]'::jsonb,
  radar_keywords text[] not null default '{}',
  clarity_score int check (clarity_score between 0 and 100),
  scan_started_at timestamptz,
  scan_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on projects (user_id, created_at desc);

-- Extracted features -------------------------------------------------------
create table project_features (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  feature_name text not null,
  category text not null
    check (category in ('differentiator','table_stakes','missing_gap')),
  source_ref text not null,               -- file path or page URL. REQUIRED: no ref, no row.
  technical_description text not null,
  buyer_outcome text not null,
  confidence int not null default 70 check (confidence between 0 and 100),
  created_at timestamptz not null default now()
);
create index on project_features (project_id, category);

-- Copy audits --------------------------------------------------------------
create table copy_audits (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  source_type text not null check (source_type in ('landing_page','readme')),
  original_hero text,
  original_subheadline text,
  jargon_flags jsonb not null default '[]'::jsonb,  -- [{term, why, replacement}]
  rewritten_hero text not null,
  rewritten_subheadline text not null,
  rewritten_bullets jsonb not null default '[]'::jsonb,
  psychological_angle text,               -- loss_aversion | common_enemy | cost_of_inaction
  clarity_score int check (clarity_score between 0 and 100),
  created_at timestamptz not null default now(),
  unique (project_id, source_type)
);

-- Competitors (lightweight in v0.1) ----------------------------------------
create table competitors (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  name text not null,
  website_url text,
  competitor_type text not null check (competitor_type in ('direct','indirect','open_source')),
  pricing_summary text,
  positioning_angle text,
  one_star_complaints jsonb not null default '[]'::jsonb,
  recommended_wedge text not null,
  evidence_url text,
  created_at timestamptz not null default now()
);

-- Radar signals ------------------------------------------------------------
create table radar_signals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  platform text not null check (platform in ('reddit','x','hn','indiehackers')),
  external_url text not null,
  author_handle text,
  post_title text,
  post_snippet text not null,
  pain_intent_score int not null check (pain_intent_score between 0 and 100),
  matched_pain text,
  drafted_public_reply text,
  drafted_dm text,
  status text not null default 'new'
    check (status in ('new','copied','replied','dismissed')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (project_id, external_url)
);
create index on radar_signals (project_id, pain_intent_score desc);

-- Channel guardrails -------------------------------------------------------
create table channel_guardrails (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references projects(id) on delete cascade,
  high_signal_channels jsonb not null default '[]'::jsonb,
  dead_zone_channels jsonb not null default '[]'::jsonb,
  smart_spend_rules jsonb not null default '[]'::jsonb,
  money_traps jsonb not null default '[]'::jsonb,
  tool_stack jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- GitHub token storage -----------------------------------------------------
create table user_integrations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  github_login text,
  provider_token text,                    -- short-lived; re-captured at each login
  needs_reauth boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Step timing log ----------------------------------------------------------
create table scan_events (
  id bigserial primary key,
  project_id uuid not null references projects(id) on delete cascade,
  step text not null,
  status text not null check (status in ('started','ok','warn','error')),
  duration_ms int,
  detail text,
  created_at timestamptz not null default now()
);
```

## Migration `0002_rls.sql`

```sql
alter table projects            enable row level security;
alter table project_features    enable row level security;
alter table copy_audits         enable row level security;
alter table competitors         enable row level security;
alter table radar_signals       enable row level security;
alter table channel_guardrails  enable row level security;
alter table user_integrations   enable row level security;
alter table scan_events         enable row level security;

create policy "own projects" on projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own integrations" on user_integrations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Child tables inherit ownership through the parent project.
do $$
declare t text;
begin
  foreach t in array array[
    'project_features','copy_audits','competitors',
    'radar_signals','channel_guardrails','scan_events'
  ] loop
    execute format($f$
      create policy "own %1$s read" on %1$I for select
        using (exists (select 1 from projects p
               where p.id = %1$I.project_id and p.user_id = auth.uid()));
      create policy "own %1$s write" on %1$I for update
        using (exists (select 1 from projects p
               where p.id = %1$I.project_id and p.user_id = auth.uid()));
    $f$, t);
  end loop;
end $$;
```

Inserts into child tables happen only through the service-role client inside Inngest, so no insert policy is granted to users. That is intentional: a user can never fabricate a radar signal.

## Migration `0003_billing.sql`

```sql
create table payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  provider text not null check (provider in ('lemonsqueezy','stripe')),
  provider_event_id text not null unique,     -- idempotency
  amount_cents int not null,
  currency text not null default 'usd',
  product_key text not null,                  -- 'validation_pass'
  created_at timestamptz not null default now()
);

create table entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  tier text not null check (tier in ('free','validation_pass','copilot')),
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  unique (user_id, project_id, tier)
);
alter table payments enable row level security;
alter table entitlements enable row level security;
create policy "own payments" on payments for select using (auth.uid() = user_id);
create policy "own entitlements" on entitlements for select using (auth.uid() = user_id);

create table waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  tier_interest text not null default 'copilot',
  created_at timestamptz not null default now()
);
```

## Generate types

`npx supabase gen types typescript --project-id $REF > lib/supabase/types.ts` after every migration. Agents must re-run this, not hand-edit the file.
