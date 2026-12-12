-- Additive: preserve existing projects, billing, features, and radar tables.
create extension if not exists vector with schema extensions;

create table public.project_blocks (
  project_id uuid not null references public.projects(id) on delete cascade,
  block_key text not null check (block_key in (
    'block_01_xray','block_02_audit_100','block_03_feature_triage','block_04_gaps_diff',
    'block_05_strategy','block_06_growth_retention','block_07_ads_cold_dm',
    'block_08_sample_posts','block_09_radar_communities','block_10_tools_stack','block_11_ai_playbook')),
  status text not null check (status in ('pending','running','ready','partial','failed')),
  model_used text,
  generation_ms integer,
  updated_at timestamptz not null default now(),
  primary key (project_id, block_key)
);

-- Payloads have their own RLS boundary. Metadata/Realtime never carries paid text.
create table public.project_block_payloads (
  project_id uuid not null,
  block_key text not null,
  payload jsonb not null,
  primary key (project_id, block_key),
  foreign key (project_id, block_key) references public.project_blocks(project_id, block_key) on delete cascade
);
create table public.scan_telemetry (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  phase_code text not null,
  animation_type text not null check (animation_type in ('radar_sweep','code_beam','shield_pulse','diff_morph','tool_orbit','block_unlock','complete','warning')),
  message text not null,
  active_artifact text,
  progress_pct integer not null check (progress_pct between 0 and 100),
  unlocked_block_key text,
  created_at timestamptz not null default now()
);
create index on public.scan_telemetry(project_id, id);

create table public.tools_catalog (
  slug text primary key,
  name text not null, domain text not null, icon_slug text not null,
  category text not null check (category in ('building_dev','monitoring_errors','analytics','marketing','sales_outbound','crm','social_posting','image_design_video','email_lifecycle','payments_billing','auth_security','legal_compliance','ai_agents','seo_content')),
  pricing_model text not null check (pricing_model in ('free','freemium','paid','open_source')),
  short_pitch text not null, website_url text not null,
  compatible_stacks text[] not null default '{}', solves_gaps text[] not null default '{}',
  verified_at timestamptz,
  embedding extensions.vector(1536)
);
create index on public.tools_catalog(category, pricing_model);

alter table public.project_blocks enable row level security;
alter table public.project_block_payloads enable row level security;
alter table public.scan_telemetry enable row level security;
alter table public.tools_catalog enable row level security;
create policy "owner reads block metadata" on public.project_blocks for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));
create policy "owner reads entitled payloads" on public.project_block_payloads for select to authenticated
  using (
    exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid())
    and (block_key in ('block_01_xray','block_02_audit_100') or exists (
      select 1 from public.entitlements e where e.project_id = project_block_payloads.project_id
      and e.user_id = auth.uid() and e.tier = 'validation_pass'
      and (e.expires_at is null or e.expires_at > now())
    ))
  );
create policy "owner reads telemetry" on public.scan_telemetry for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));
create policy "catalog is readable" on public.tools_catalog for select using (true);
-- No browser write policies: jobs own report and catalog mutations.
grant select on public.project_blocks, public.project_block_payloads, public.scan_telemetry to authenticated;
grant select on public.tools_catalog to anon, authenticated;
grant all on public.project_blocks, public.project_block_payloads, public.scan_telemetry, public.tools_catalog to service_role;
grant usage, select on sequence public.scan_telemetry_id_seq to service_role;

create function public.match_tools_for_project(query_embedding extensions.vector(1536), match_count integer default 40)
returns table (slug text, similarity double precision)
language sql stable set search_path = '' as $$
  select t.slug, 1 - (t.embedding operator(extensions.<=>) query_embedding) from public.tools_catalog t
  where t.embedding is not null
  order by t.embedding operator(extensions.<=>) query_embedding limit least(greatest(match_count, 0), 100);
$$;

create table public.project_scan_context (
  project_id uuid primary key references public.projects(id) on delete cascade,
  evidence jsonb not null
);
alter table public.project_scan_context enable row level security;
revoke all on public.project_scan_context from anon, authenticated;
grant all on public.project_scan_context to service_role;

create table public.block_regeneration_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  block_key text not null,
  created_at timestamptz not null default now()
);
alter table public.block_regeneration_requests enable row level security;
create policy "owner reads regeneration requests" on public.block_regeneration_requests for select to authenticated using (user_id = auth.uid());
grant select on public.block_regeneration_requests to authenticated;
grant all on public.block_regeneration_requests to service_role;
create function public.request_block_regeneration(p_project_id uuid, p_block_key text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare request_id uuid;
begin
  if auth.uid() is null then raise exception 'Unauthorized'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  if not exists (select 1 from public.projects where id = p_project_id and user_id = auth.uid() and scan_status in ('ready','failed'))
    or not exists (select 1 from public.project_blocks where project_id = p_project_id and block_key = p_block_key)
    or not exists (select 1 from public.project_scan_context where project_id = p_project_id)
  then raise exception 'Report not ready'; end if;
  if p_block_key not in ('block_01_xray','block_02_audit_100') and not exists (
    select 1 from public.entitlements where project_id = p_project_id and user_id = auth.uid()
    and tier = 'validation_pass' and (expires_at is null or expires_at > now())
  ) then raise exception 'Validation Pass required'; end if;
  -- Match LIMITS.BLOCK_REGENERATIONS_PER_DAY; enforced here to serialize concurrent requests.
  if (select count(*) from public.block_regeneration_requests where user_id = auth.uid() and created_at > now() - interval '1 day') >= 3
  then raise exception 'Daily regeneration limit reached'; end if;
  insert into public.block_regeneration_requests(project_id,user_id,block_key)
    values (p_project_id,auth.uid(),p_block_key) returning id into request_id;
  return request_id;
end $$;
revoke all on function public.request_block_regeneration(uuid,text) from public, anon;
grant execute on function public.request_block_regeneration(uuid,text) to authenticated;

-- Existing report tables must not provide a browser-side bypass around paid blocks.
drop policy "own copy_audits read" on public.copy_audits;
create policy "entitled copy read" on public.copy_audits for select to authenticated using (exists (
  select 1 from public.entitlements e where e.project_id = copy_audits.project_id and e.user_id = auth.uid()
  and e.tier = 'validation_pass' and (e.expires_at is null or e.expires_at > now())
));
drop policy "own channel_guardrails read" on public.channel_guardrails;
create policy "entitled guardrails read" on public.channel_guardrails for select to authenticated using (exists (
  select 1 from public.entitlements e where e.project_id = channel_guardrails.project_id and e.user_id = auth.uid()
  and e.tier = 'validation_pass' and (e.expires_at is null or e.expires_at > now())
));
create function public.free_radar_signal_id(p_project_id uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select s.id from public.radar_signals s
  where s.project_id = p_project_id and s.published_at >= now() - interval '7 days'
  and exists (select 1 from public.projects p where p.id = p_project_id and p.user_id = auth.uid())
  order by s.pain_intent_score desc, s.id limit 1;
$$;
revoke all on function public.free_radar_signal_id(uuid) from public, anon;
grant execute on function public.free_radar_signal_id(uuid) to authenticated;
drop policy "own radar_signals read" on public.radar_signals;
create policy "entitled radar or one preview" on public.radar_signals for select to authenticated using (
  exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid())
  and (id = public.free_radar_signal_id(project_id) or exists (
    select 1 from public.entitlements e where e.project_id = radar_signals.project_id and e.user_id = auth.uid()
    and e.tier = 'validation_pass' and (e.expires_at is null or e.expires_at > now())
  ))
);

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.project_blocks, public.scan_telemetry;
  end if;
end $$;
