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
