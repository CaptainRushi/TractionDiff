-- Fix PL/pgSQL 42702 ambiguous column reference ("project_id") inside reserve_project_scan
-- when upserting unlimited account entitlements, and move the 1-project-per-user guard
-- to a trigger so explicit unlimited_accounts can test multiple SaaS projects.

drop index if exists public.projects_one_per_user_idx;

create or replace function public.enforce_one_project_unless_unlimited()
returns trigger
language plpgsql
security definer
set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id, 0));
  if not public.is_unlimited_account(new.user_id)
     and exists (select 1 from public.projects p where p.user_id = new.user_id) then
    raise exception 'ALREADY_HAVE_PROJECT';
  end if;
  return new;
end $$;

drop trigger if exists trg_enforce_one_project_unless_unlimited on public.projects;
create trigger trg_enforce_one_project_unless_unlimited
  before insert on public.projects
  for each row
  execute function public.enforce_one_project_unless_unlimited();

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
#variable_conflict use_column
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
        on conflict on constraint entitlements_user_id_project_id_tier_key do update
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
