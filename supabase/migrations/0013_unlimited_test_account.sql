-- Unlimited Radar Pro testing tier & rate-limit exemption for explicit owner test accounts.
create table if not exists public.unlimited_accounts (
  user_id text primary key,
  plan_tier text not null default 'radar_pro' check (plan_tier in ('validation_pass', 'radar_pro')),
  note text,
  granted_at timestamptz not null default now()
);

alter table public.unlimited_accounts enable row level security;

drop policy if exists "own unlimited account" on public.unlimited_accounts;
create policy "own unlimited account" on public.unlimited_accounts
  for select using (public.request_user_id() = user_id);

-- Grant unlimited Radar Pro plan to @captainrushi testing account.
insert into public.unlimited_accounts (user_id, plan_tier, note)
values ('user_3NP4rvfSfrDM0ysKgefn3aJpdLY', 'radar_pro', 'Owner testing account (@captainrushi) — highest plan, no scan/regeneration limits')
on conflict (user_id) do update
  set plan_tier = excluded.plan_tier,
      note = excluded.note;

-- Ensure account-level radar_pro entitlement row exists for account display.
insert into public.entitlements (user_id, project_id, tier, expires_at)
select 'user_3NP4rvfSfrDM0ysKgefn3aJpdLY', null, 'radar_pro', null
where not exists (
  select 1 from public.entitlements e
  where e.user_id = 'user_3NP4rvfSfrDM0ysKgefn3aJpdLY'
    and e.project_id is null
    and e.tier = 'radar_pro'
);

update public.projects
set plan_tier = 'radar_pro'
where user_id = 'user_3NP4rvfSfrDM0ysKgefn3aJpdLY'
  and plan_tier <> 'radar_pro';

create or replace function public.is_unlimited_account(p_user_id text)
returns boolean
language sql
stable
security definer
set search_path = '' as $$
  select case
    when p_user_id is null then false
    else exists (select 1 from public.unlimited_accounts u where u.user_id = p_user_id)
  end;
$$;

revoke all on function public.is_unlimited_account(text) from public, anon;
grant execute on function public.is_unlimited_account(text) to authenticated, service_role;

create or replace function public.has_project_pass(p_project_id uuid)
returns boolean
language sql
stable
set search_path = '' as $$
  select exists (
    select 1 from public.projects p
    where p.id = p_project_id
      and p.user_id = public.request_user_id()
  ) and (
    public.is_unlimited_account(public.request_user_id())
    or exists (
      select 1 from public.entitlements e
      where e.user_id = public.request_user_id()
        and (e.project_id = p_project_id or (e.project_id is null and e.tier = 'radar_pro'))
        and e.tier in ('validation_pass', 'radar_pro')
        and (e.expires_at is null or e.expires_at > now())
    )
  );
$$;

create or replace function public.reserve_project_scan(
  p_name text,
  p_live_url text,
  p_github_repo text,
  p_price_point text,
  p_project_id uuid,
  p_intake jsonb
) returns table (project_id uuid, request_id uuid)
language plpgsql
security definer
set search_path = '' as $$
declare
  owner_id text := public.request_user_id();
  is_unlimited boolean;
  existing public.projects;
  job_id uuid;
  project uuid;
begin
  if owner_id is null then raise exception 'UNAUTHORIZED'; end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id, 0));

  is_unlimited := public.is_unlimited_account(owner_id);

  if not is_unlimited and (
    select count(*) from public.project_scan_requests r
    where r.user_id = owner_id and r.created_at > now() - interval '1 day'
  ) >= 3 then
    raise exception 'RATE_LIMITED';
  end if;

  if is_unlimited then
    if p_project_id is not null then
      select * into existing from public.projects p
      where p.id = p_project_id and p.user_id = owner_id for update;
      if existing.id is null then raise exception 'PROJECT_NOT_FOUND'; end if;
      project := existing.id;
    else
      if nullif(p_live_url, '') is null and nullif(p_github_repo, '') is null then
        raise exception 'SOURCE_REQUIRED';
      end if;
      select * into existing from public.projects p
      where p.user_id = owner_id
        and p.live_url is not distinct from p_live_url
        and p.github_repo is not distinct from p_github_repo
      order by p.created_at desc
      limit 1
      for update;

      if existing.id is not null then
        project := existing.id;
      else
        insert into public.projects(user_id, name, live_url, github_repo, price_point, plan_tier)
        values (owner_id, p_name, p_live_url, p_github_repo, p_price_point, 'radar_pro')
        returning id into project;

        insert into public.entitlements(user_id, project_id, tier)
        values (owner_id, project, 'radar_pro')
        on conflict (user_id, project_id, tier) do update
          set granted_at = now(), expires_at = null;
      end if;
    end if;
  else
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

create or replace function public.request_block_regeneration(p_project_id uuid, p_block_key text)
returns uuid
language plpgsql
security definer
set search_path = '' as $$
declare
  owner_id text := public.request_user_id();
  is_unlimited boolean;
  request_id uuid;
begin
  if owner_id is null then raise exception 'Unauthorized'; end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id, 0));

  is_unlimited := public.is_unlimited_account(owner_id);

  if not exists (select 1 from public.projects where id = p_project_id and user_id = owner_id and scan_status in ('ready','failed'))
    or not exists (select 1 from public.project_blocks where project_id = p_project_id and block_key = p_block_key)
    or not exists (select 1 from public.project_scan_context where project_id = p_project_id)
  then raise exception 'Report not ready'; end if;

  if not is_unlimited
    and p_block_key not in ('block_01_xray','block_02_audit_100','block_10_tools_stack')
    and not public.has_project_pass(p_project_id)
  then raise exception 'Validation Pass required'; end if;

  if not is_unlimited and (
    select count(*) from public.block_regeneration_requests
    where user_id = owner_id and created_at > now() - interval '1 day'
  ) >= 3 then
    raise exception 'Daily regeneration limit reached';
  end if;

  insert into public.block_regeneration_requests(project_id, user_id, block_key)
    values (p_project_id, owner_id, p_block_key) returning id into request_id;
  return request_id;
end $$;

revoke all on function public.request_block_regeneration(uuid,text) from public, anon;
grant execute on function public.request_block_regeneration(uuid,text) to authenticated;

create or replace function public.reserve_dev_regeneration(p_project_id uuid, p_user_id text, p_block_key text)
returns uuid
language plpgsql
security definer
set search_path = '' as $$
declare
  request_id uuid;
begin
  if p_user_id is null then raise exception 'Unauthorized'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id, 0));
  if not public.is_unlimited_account(p_user_id) and (
    select count(*) from public.block_regeneration_requests r
    where r.user_id = p_user_id and r.created_at > now() - interval '1 day'
  ) >= 3 then
    raise exception 'Daily regeneration limit reached';
  end if;
  insert into public.block_regeneration_requests(project_id, user_id, block_key)
    values (p_project_id, p_user_id, p_block_key) returning id into request_id;
  return request_id;
end $$;

revoke all on function public.reserve_dev_regeneration(uuid, text, text) from public, anon, authenticated;
grant execute on function public.reserve_dev_regeneration(uuid, text, text) to service_role;
