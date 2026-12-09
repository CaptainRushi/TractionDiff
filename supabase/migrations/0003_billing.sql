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
-- Deviation from docs/03 (ADR-012): waitlist holds emails, so it needs RLS too.
alter table waitlist enable row level security;
create policy "public can join waitlist" on waitlist
  for insert to anon, authenticated with check (true);
