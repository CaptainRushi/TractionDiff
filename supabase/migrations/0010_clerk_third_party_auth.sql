-- Additive 0010: Clerk authentication with Supabase Third-Party Auth.
-- Converts user_id columns from uuid (auth.users FK) to text (Clerk user IDs
-- from JWT sub claim) and replaces auth.uid() checks with public.request_user_id().

create or replace function public.request_user_id() returns text
language sql stable set search_path = '' as $$
  select nullif(auth.jwt() ->> 'sub', '');
$$;
grant execute on function public.request_user_id() to anon, authenticated, service_role;

-- 0. Refuse to silently orphan existing data. Legacy Supabase auth UUIDs cannot
-- be mapped to Clerk IDs in SQL: import the users into Clerk and map their IDs,
-- or reset user data, before applying this migration.
do $$ begin
  if exists (select 1 from public.projects)
    or exists (select 1 from public.user_integrations)
    or exists (select 1 from public.payments)
    or exists (select 1 from public.entitlements)
    or exists (select 1 from public.project_intake_answers)
    or exists (select 1 from public.project_scan_requests)
    or exists (select 1 from public.block_regeneration_requests)
  then
    raise exception 'Clerk migration 0010: user-owned rows exist. Map legacy auth.users UUIDs to Clerk IDs or reset user data before applying.';
  end if;
end $$;

-- 1. Drop RLS policies referencing user_id / auth.uid() before altering column types.
drop policy if exists "own projects" on public.projects;
drop policy if exists "own integrations" on public.user_integrations;
drop policy if exists "own project_features read" on public.project_features;
drop policy if exists "own project_features write" on public.project_features;
drop policy if exists "own copy_audits read" on public.copy_audits;
drop policy if exists "own copy_audits write" on public.copy_audits;
drop policy if exists "entitled copy read" on public.copy_audits;
drop policy if exists "own competitors read" on public.competitors;
drop policy if exists "own competitors write" on public.competitors;
drop policy if exists "own radar_signals read" on public.radar_signals;
drop policy if exists "own radar_signals write" on public.radar_signals;
drop policy if exists "entitled radar or one preview" on public.radar_signals;
drop policy if exists "own channel_guardrails read" on public.channel_guardrails;
drop policy if exists "own channel_guardrails write" on public.channel_guardrails;
drop policy if exists "entitled guardrails read" on public.channel_guardrails;
drop policy if exists "own scan_events read" on public.scan_events;
drop policy if exists "own scan_events write" on public.scan_events;
drop policy if exists "own payments" on public.payments;
drop policy if exists "own entitlements" on public.entitlements;
drop policy if exists "owner reads block metadata" on public.project_blocks;
drop policy if exists "owner reads entitled payloads" on public.project_block_payloads;
drop policy if exists "owner reads telemetry" on public.scan_telemetry;
drop policy if exists "owner reads regeneration requests" on public.block_regeneration_requests;
drop policy if exists "owner reads intake" on public.project_intake_answers;
drop policy if exists "owner inserts intake" on public.project_intake_answers;
drop policy if exists "owner updates intake" on public.project_intake_answers;
drop policy if exists "owner reads tool matches" on public.project_tool_matches;
drop policy if exists "entitled owner reads competitors" on public.project_competitors;

-- 2. Drop FKs referencing auth.users(id) and the composite intake->projects FK.
do $$
declare r record;
begin
  for r in
    select conname, conrelid::regclass as tbl
    from pg_constraint
    where contype = 'f'
      and conrelid = any(array[
        'public.projects'::regclass,
        'public.user_integrations'::regclass,
        'public.payments'::regclass,
        'public.entitlements'::regclass,
        'public.block_regeneration_requests'::regclass,
        'public.project_intake_answers'::regclass,
        'public.project_scan_requests'::regclass
      ])
      and (confrelid = 'auth.users'::regclass
        or (conrelid = 'public.project_intake_answers'::regclass and confrelid = 'public.projects'::regclass))
  loop
    execute format('alter table %s drop constraint if exists %I', r.tbl, r.conname);
  end loop;
end $$;

-- 3. Convert user_id columns to text (preserves existing UUID values as strings).
alter table public.projects alter column user_id type text using user_id::text;
alter table public.user_integrations alter column user_id type text using user_id::text;
alter table public.payments alter column user_id type text using user_id::text;
alter table public.entitlements alter column user_id type text using user_id::text;
alter table public.block_regeneration_requests alter column user_id type text using user_id::text;
alter table public.project_intake_answers alter column user_id type text using user_id::text;
alter table public.project_scan_requests alter column user_id type text using user_id::text;

alter table public.project_intake_answers
  add constraint project_intake_answers_project_user_fkey
  foreign key (project_id, user_id) references public.projects(id, user_id) on delete cascade;

-- 4. Update SQL helpers and RPCs to accept/compare Clerk text user IDs.
create or replace function public.has_project_pass(p_project_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.entitlements e
    where e.project_id = p_project_id
      and e.user_id = public.request_user_id()
      and e.tier in ('validation_pass','radar_pro')
      and (e.expires_at is null or e.expires_at > now())
  );
$$;
revoke all on function public.has_project_pass(uuid) from public, anon;
grant execute on function public.has_project_pass(uuid) to authenticated;

create or replace function public.free_radar_signal_id(p_project_id uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select s.id from public.radar_signals s
  where s.project_id = p_project_id
    and s.published_at >= now() - interval '7 days'
    and exists (
      select 1 from public.projects p
      where p.id = p_project_id and p.user_id = public.request_user_id()
    )
  order by s.pain_intent_score desc, s.id limit 1;
$$;
revoke all on function public.free_radar_signal_id(uuid) from public, anon;
grant execute on function public.free_radar_signal_id(uuid) to authenticated;

create or replace function public.free_radar_teasers(p_project_id uuid) returns table (
  id uuid, platform text, community_name text, signal_type text, pain_intent_score integer, hidden_count bigint
)
language sql stable security definer set search_path = '' as $$
  select s.id, s.platform, s.community_name, s.signal_type, s.pain_intent_score,
    greatest(count(*) over () - 3, 0)
  from public.radar_signals s
  where s.project_id = p_project_id
    and s.published_at >= now() - interval '7 days'
    and exists (
      select 1 from public.projects p
      where p.id = p_project_id and p.user_id = public.request_user_id()
    )
  order by s.pain_intent_score desc, s.id offset 1 limit 2;
$$;
revoke all on function public.free_radar_teasers(uuid) from public, anon;
grant execute on function public.free_radar_teasers(uuid) to authenticated;

create or replace function public.report_preview(p_project_id uuid) returns table (
  has_copy boolean, original_hero text, original_subheadline text, has_guardrails boolean,
  go integer, no_go integer, spend integer, traps integer, tools integer
)
language sql stable security definer set search_path = '' as $$
  select c.id is not null, c.original_hero, c.original_subheadline, g.id is not null,
    coalesce(jsonb_array_length(g.high_signal_channels), 0), coalesce(jsonb_array_length(g.dead_zone_channels), 0),
    coalesce(jsonb_array_length(g.smart_spend_rules), 0), coalesce(jsonb_array_length(g.money_traps), 0),
    coalesce(jsonb_array_length(g.tool_stack), 0)
  from public.projects p
  left join lateral (
    select a.id, a.original_hero, a.original_subheadline from public.copy_audits a
    where a.project_id = p.id order by a.created_at desc limit 1
  ) c on true
  left join public.channel_guardrails g on g.project_id = p.id
  where p.id = p_project_id and p.user_id = public.request_user_id();
$$;
revoke all on function public.report_preview(uuid) from public, anon;
grant execute on function public.report_preview(uuid) to authenticated;

create or replace function public.store_github_token(p_login text, p_token text)
returns void language plpgsql security definer set search_path = '' as $$
declare owner_id text := public.request_user_id();
begin
  if owner_id is null then raise exception 'UNAUTHORIZED'; end if;
  insert into public.user_integrations (user_id, github_login, provider_token, needs_reauth, updated_at)
  values (owner_id, p_login, p_token, false, now())
  on conflict (user_id) do update
    set provider_token = excluded.provider_token,
        github_login = coalesce(excluded.github_login, public.user_integrations.github_login),
        needs_reauth = false,
        updated_at = now();
end $$;
revoke all on function public.store_github_token(text, text) from public, anon;
grant execute on function public.store_github_token(text, text) to authenticated;

create or replace function public.reserve_project_scan(p_name text, p_live_url text, p_github_repo text, p_price_point text, p_project_id uuid, p_intake jsonb)
returns table (project_id uuid, request_id uuid)
language plpgsql security definer set search_path = '' as $$
declare owner_id text := public.request_user_id(); existing public.projects; job_id uuid; project uuid;
begin
  if owner_id is null then raise exception 'UNAUTHORIZED'; end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id, 0));
  if (select count(*) from public.project_scan_requests r where r.user_id = owner_id and r.created_at > now() - interval '1 day') >= 3
  then raise exception 'RATE_LIMITED'; end if;
  select * into existing from public.projects p where p.user_id = owner_id for update;
  if existing.id is not null then
    if p_project_id is not null and existing.id <> p_project_id then raise exception 'PROJECT_NOT_FOUND'; end if;
    if p_project_id is null and (existing.live_url is distinct from p_live_url or existing.github_repo is distinct from p_github_repo)
    then raise exception 'ALREADY_HAVE_PROJECT'; end if;
    if existing.scan_status <> 'failed' and not (existing.scan_status in ('pending','scanning') and existing.updated_at < now() - interval '10 minutes')
    then raise exception 'ALREADY_HAVE_PROJECT'; end if;
    project := existing.id;
  else
    if p_project_id is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
    if nullif(p_live_url, '') is null and nullif(p_github_repo, '') is null then raise exception 'SOURCE_REQUIRED'; end if;
    insert into public.projects(user_id, name, live_url, github_repo, price_point)
      values(owner_id, p_name, p_live_url, p_github_repo, p_price_point) returning id into project;
  end if;
  if p_intake is not null then
    insert into public.project_intake_answers(project_id, user_id, platform_elevator_pitch, target_users, core_problem_solved,
      business_model, current_stage, pricing_summary, known_competitors, biggest_bottleneck, channels_tried, monthly_marketing_budget_usd, adaptive_qa)
    select project, owner_id, i.platform_elevator_pitch, i.target_users, i.core_problem_solved, i.business_model, i.current_stage, i.pricing_summary,
      i.known_competitors, i.biggest_bottleneck, i.channels_tried, i.monthly_marketing_budget_usd, i.adaptive_qa
    from jsonb_populate_record(null::public.project_intake_answers, p_intake) i
    on conflict on constraint project_intake_answers_pkey do update set
      platform_elevator_pitch = excluded.platform_elevator_pitch, target_users = excluded.target_users, core_problem_solved = excluded.core_problem_solved,
      business_model = excluded.business_model, current_stage = excluded.current_stage, pricing_summary = excluded.pricing_summary,
      known_competitors = excluded.known_competitors, biggest_bottleneck = excluded.biggest_bottleneck, channels_tried = excluded.channels_tried,
      monthly_marketing_budget_usd = excluded.monthly_marketing_budget_usd, adaptive_qa = excluded.adaptive_qa, updated_at = now();
  end if;
  insert into public.project_scan_requests(user_id) values (owner_id) returning id into job_id;
  update public.projects set scan_status = 'pending', scan_request_id = job_id, scan_error = null,
    scan_started_at = null, scan_completed_at = null, updated_at = now() where id = project;
  return query select project, job_id;
end $$;
revoke all on function public.reserve_project_scan(text,text,text,text,uuid,jsonb) from public, anon;
grant execute on function public.reserve_project_scan(text,text,text,text,uuid,jsonb) to authenticated;

drop function if exists public.record_validation_payment(uuid,uuid,text,text,integer,text);
create function public.record_validation_payment(p_project_id uuid, p_user_id text, p_provider text, p_event_id text, p_amount integer, p_currency text)
returns text language plpgsql set search_path = '' as $$
declare inserted_id uuid;
begin
  perform 1 from public.projects where id = p_project_id and user_id = p_user_id for update;
  if not found then return 'invalid'; end if;
  insert into public.payments(user_id,project_id,provider,provider_event_id,amount_cents,currency,product_key)
    values (p_user_id,p_project_id,p_provider,p_event_id,p_amount,p_currency,'validation_pass')
    on conflict (provider_event_id) do nothing returning id into inserted_id;
  if inserted_id is null and not exists (select 1 from public.payments where provider_event_id = p_event_id
    and provider = p_provider and user_id = p_user_id and project_id = p_project_id and product_key = 'validation_pass')
  then return 'invalid'; end if;
  if inserted_id is not null then
    insert into public.entitlements(user_id,project_id,tier) values (p_user_id,p_project_id,'validation_pass')
      on conflict (user_id,project_id,tier) do update set granted_at = now(), expires_at = null;
    update public.projects set plan_tier = case when plan_tier = 'radar_pro' then plan_tier else 'validation_pass' end where id = p_project_id;
  end if;
  return case when inserted_id is null then 'duplicate' else 'inserted' end;
end $$;
revoke all on function public.record_validation_payment(uuid,text,text,text,integer,text) from public, anon, authenticated;
grant execute on function public.record_validation_payment(uuid,text,text,text,integer,text) to service_role;

create or replace function public.request_block_regeneration(p_project_id uuid, p_block_key text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare owner_id text := public.request_user_id(); request_id uuid;
begin
  if owner_id is null then raise exception 'Unauthorized'; end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id, 0));
  if not exists (select 1 from public.projects where id = p_project_id and user_id = owner_id and scan_status in ('ready','failed'))
    or not exists (select 1 from public.project_blocks where project_id = p_project_id and block_key = p_block_key)
    or not exists (select 1 from public.project_scan_context where project_id = p_project_id)
  then raise exception 'Report not ready'; end if;
  if p_block_key not in ('block_01_xray','block_02_audit_100','block_10_tools_stack') and not public.has_project_pass(p_project_id)
  then raise exception 'Validation Pass required'; end if;
  if (select count(*) from public.block_regeneration_requests where user_id = owner_id and created_at > now() - interval '1 day') >= 3
  then raise exception 'Daily regeneration limit reached'; end if;
  insert into public.block_regeneration_requests(project_id,user_id,block_key)
    values (p_project_id,owner_id,p_block_key) returning id into request_id;
  return request_id;
end $$;
revoke all on function public.request_block_regeneration(uuid,text) from public, anon;
grant execute on function public.request_block_regeneration(uuid,text) to authenticated;

create or replace function public.cancel_block_regeneration(p_request_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.block_regeneration_requests where id = p_request_id and user_id = public.request_user_id();
$$;
revoke all on function public.cancel_block_regeneration(uuid) from public, anon;
grant execute on function public.cancel_block_regeneration(uuid) to authenticated;

-- 5. Recreate RLS policies using public.request_user_id().
create policy "own projects" on public.projects
  for all using (public.request_user_id() = user_id) with check (public.request_user_id() = user_id);

create policy "own integrations" on public.user_integrations
  for all using (public.request_user_id() = user_id) with check (public.request_user_id() = user_id);

create policy "own project_features read" on public.project_features for select
  using (exists (select 1 from public.projects p where p.id = project_features.project_id and p.user_id = public.request_user_id()));
create policy "own project_features write" on public.project_features for update
  using (exists (select 1 from public.projects p where p.id = project_features.project_id and p.user_id = public.request_user_id()));

create policy "entitled copy read" on public.copy_audits for select to authenticated
  using (public.has_project_pass(project_id));
create policy "own copy_audits write" on public.copy_audits for update
  using (exists (select 1 from public.projects p where p.id = copy_audits.project_id and p.user_id = public.request_user_id()));

create policy "own competitors read" on public.competitors for select
  using (exists (select 1 from public.projects p where p.id = competitors.project_id and p.user_id = public.request_user_id()));
create policy "own competitors write" on public.competitors for update
  using (exists (select 1 from public.projects p where p.id = competitors.project_id and p.user_id = public.request_user_id()));

create policy "entitled radar or one preview" on public.radar_signals for select to authenticated
  using (
    exists (select 1 from public.projects p where p.id = project_id and p.user_id = public.request_user_id())
    and (id = public.free_radar_signal_id(project_id) or public.has_project_pass(project_id))
  );
create policy "own radar_signals write" on public.radar_signals for update
  using (exists (select 1 from public.projects p where p.id = radar_signals.project_id and p.user_id = public.request_user_id()));

create policy "entitled guardrails read" on public.channel_guardrails for select to authenticated
  using (public.has_project_pass(project_id));
create policy "own channel_guardrails write" on public.channel_guardrails for update
  using (exists (select 1 from public.projects p where p.id = channel_guardrails.project_id and p.user_id = public.request_user_id()));

create policy "own scan_events read" on public.scan_events for select
  using (exists (select 1 from public.projects p where p.id = scan_events.project_id and p.user_id = public.request_user_id()));
create policy "own scan_events write" on public.scan_events for update
  using (exists (select 1 from public.projects p where p.id = scan_events.project_id and p.user_id = public.request_user_id()));

create policy "own payments" on public.payments for select using (public.request_user_id() = user_id);
create policy "own entitlements" on public.entitlements for select using (public.request_user_id() = user_id);

create policy "owner reads block metadata" on public.project_blocks for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = public.request_user_id()));
create policy "owner reads entitled payloads" on public.project_block_payloads for select to authenticated
  using (
    exists (select 1 from public.projects p where p.id = project_id and p.user_id = public.request_user_id())
    and (block_key in ('block_01_xray','block_02_audit_100','block_10_tools_stack') or public.has_project_pass(project_id))
  );
create policy "owner reads telemetry" on public.scan_telemetry for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = public.request_user_id()));
create policy "owner reads regeneration requests" on public.block_regeneration_requests for select to authenticated
  using (user_id = public.request_user_id());

create policy "owner reads intake" on public.project_intake_answers for select to authenticated
  using (user_id = public.request_user_id());
create policy "owner inserts intake" on public.project_intake_answers for insert to authenticated
  with check (user_id = public.request_user_id());
create policy "owner updates intake" on public.project_intake_answers for update to authenticated
  using (user_id = public.request_user_id()) with check (user_id = public.request_user_id());

create policy "owner reads tool matches" on public.project_tool_matches for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = public.request_user_id()));
create policy "entitled owner reads competitors" on public.project_competitors for select to authenticated
  using (public.has_project_pass(project_id) and exists (select 1 from public.projects p where p.id = project_id and p.user_id = public.request_user_id()));
