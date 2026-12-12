alter table public.projects
  add column overall_score integer check (overall_score between 0 and 100),
  add column detected_stack text[] not null default '{}',
  add column scan_request_id uuid,
  add column plan_tier text not null default 'free' check (plan_tier in ('free','validation_pass','radar_pro')),
  add unique (id, user_id);

alter table public.entitlements drop constraint entitlements_tier_check;
alter table public.entitlements add constraint entitlements_tier_check
  check (tier in ('free','validation_pass','copilot','radar_pro'));

create table public.project_intake_answers (
  project_id uuid primary key,
  user_id uuid not null,
  platform_elevator_pitch text not null check (length(platform_elevator_pitch) between 1 and 1200),
  target_users text not null check (length(target_users) between 1 and 600),
  core_problem_solved text not null check (length(core_problem_solved) between 1 and 1200),
  business_model text not null check (business_model in ('b2b_saas','b2c_app','devtool','marketplace','ai_agent','micro_saas')),
  current_stage text not null check (current_stage in ('pre_launch','launched_zero_users','launched_low_users','early_revenue','scaling')),
  pricing_summary text check (length(pricing_summary) <= 400),
  known_competitors text[] not null default '{}' check (cardinality(known_competitors) <= 8),
  biggest_bottleneck text not null check (length(biggest_bottleneck) between 1 and 1200),
  channels_tried text[] not null default '{}' check (cardinality(channels_tried) <= 12),
  monthly_marketing_budget_usd integer not null default 0 check (monthly_marketing_budget_usd between 0 and 1000000),
  adaptive_qa jsonb not null default '[]' check (jsonb_typeof(adaptive_qa) = 'array' and jsonb_array_length(adaptive_qa) <= 3),
  adaptive_questions jsonb not null default '[]' check (jsonb_typeof(adaptive_questions) = 'array' and jsonb_array_length(adaptive_questions) <= 3),
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (project_id, user_id) references public.projects(id, user_id) on delete cascade
);

create table public.project_competitors (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  domain text not null,
  name text not null,
  website_url text not null,
  competitor_type text not null check (competitor_type in ('direct','indirect','open_source')),
  category_fit text not null,
  pricing_summary text not null,
  doing_well jsonb not null,
  doing_poorly jsonb not null,
  features_they_have_you_lack jsonb not null,
  side_by_side_matrix jsonb not null,
  evidence_urls text[] not null,
  unique (project_id, domain)
);

alter table public.project_blocks drop constraint project_blocks_block_key_check;
alter table public.project_blocks add constraint project_blocks_block_key_check check (block_key in (
  'block_01_xray','block_02_audit_100','block_03_feature_triage','block_04_gaps_diff',
  'block_05_strategy','block_06_growth_retention','block_07_ads_cold_dm','block_08_sample_posts',
  'block_09_radar_communities','block_10_tools_stack','block_11_ai_playbook','block_12_competitor_matrix'
));
alter table public.scan_telemetry drop constraint scan_telemetry_animation_type_check;
alter table public.scan_telemetry add constraint scan_telemetry_animation_type_check check (animation_type in (
  'intake_sync','radar_sweep','code_beam','shield_pulse','competitor_diff','diff_morph','tool_orbit','block_unlock','complete','warning'
));
alter table public.tools_catalog drop constraint tools_catalog_category_check;
alter table public.tools_catalog add constraint tools_catalog_category_check check (category in (
  'building_dev','monitoring_errors','analytics','marketing','sales_outbound','crm','social_posting',
  'image_design_video','email_lifecycle','payments_billing','auth_security','legal_compliance','ai_agents',
  'seo_content','ads_making','writing_platforms','image_generation','video_generation'
));
alter table public.tools_catalog
  add column icon_color_hex text check (icon_color_hex ~ '^[a-fA-F0-9]{6}$'),
  add column free_tier_summary text,
  add column starting_price_usd numeric(8,2) check (starting_price_usd >= 0),
  add column popularity_rank integer not null default 1000;

create table public.project_tool_matches (
  project_id uuid not null references public.projects(id) on delete cascade,
  tool_slug text not null references public.tools_catalog(slug) on delete cascade,
  priority text not null check (priority in ('essential_now','recommended_next','scale_later')),
  why_for_this_saas text not null,
  primary key (project_id, tool_slug)
);

alter table public.radar_signals drop constraint radar_signals_platform_check;
alter table public.radar_signals add constraint radar_signals_platform_check
  check (platform in ('reddit','x','hn','indiehackers','threads'));
alter table public.radar_signals
  add column community_name text,
  add column signal_type text not null default 'pain_point' check (signal_type in ('pain_point','feature_request','competitor_churn','tool_search')),
  add column requested_feature text,
  add column community_rule_warning text;

alter table public.project_intake_answers enable row level security;
alter table public.project_competitors enable row level security;
alter table public.project_tool_matches enable row level security;
create policy "owner reads intake" on public.project_intake_answers for select to authenticated using (user_id = auth.uid());
create policy "owner inserts intake" on public.project_intake_answers for insert to authenticated with check (user_id = auth.uid());
create policy "owner updates intake" on public.project_intake_answers for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "owner reads tool matches" on public.project_tool_matches for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));

create function public.has_project_pass(p_project_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.entitlements e where e.project_id = p_project_id
    and e.user_id = auth.uid() and e.tier in ('validation_pass','radar_pro')
    and (e.expires_at is null or e.expires_at > now()));
$$;
revoke all on function public.has_project_pass(uuid) from public, anon;
grant execute on function public.has_project_pass(uuid) to authenticated;

create policy "entitled owner reads competitors" on public.project_competitors for select to authenticated
  using (public.has_project_pass(project_id) and exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));
grant select, insert, update on public.project_intake_answers to authenticated;
grant select on public.project_competitors, public.project_tool_matches to authenticated;
grant all on public.project_intake_answers, public.project_competitors, public.project_tool_matches to service_role;

create table public.project_scan_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.project_scan_requests(user_id, created_at desc);
alter table public.project_scan_requests enable row level security;
revoke all on public.project_scan_requests from anon, authenticated;

-- Reserve a scan and optional intake together, including retries of a failed project.
create function public.reserve_project_scan(p_name text, p_live_url text, p_github_repo text, p_price_point text, p_project_id uuid, p_intake jsonb)
returns table (project_id uuid, request_id uuid)
language plpgsql security definer set search_path = '' as $$
declare owner_id uuid := auth.uid(); existing public.projects; job_id uuid; project uuid;
begin
  if owner_id is null then raise exception 'UNAUTHORIZED'; end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 0));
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

create function public.save_project_report_block(p_project_id uuid, p_block_key text, p_output jsonb, p_model text, p_duration integer, p_source_type text)
returns void language plpgsql set search_path = '' as $$
begin
  insert into public.project_block_payloads(project_id, block_key, payload) values (p_project_id, p_block_key, p_output)
    on conflict (project_id, block_key) do update set payload = excluded.payload;
  if p_block_key = 'block_01_xray' then
    update public.projects set product_summary = p_output->>'product_summary', micro_icps = p_output->'micro_icps',
      radar_keywords = array(select jsonb_array_elements_text(p_output->'radar_keywords')),
      detected_stack = array(select item->>'name' from jsonb_array_elements(p_output->'detected_stack') item),
      price_point = coalesce(price_point, nullif(p_output->>'price_point', 'unknown')) where id = p_project_id;
    delete from public.project_features where project_id = p_project_id;
    insert into public.project_features(project_id,feature_name,category,source_ref,technical_description,buyer_outcome,confidence)
      select p_project_id, feature_name,category,source_ref,technical_description,buyer_outcome,confidence
      from jsonb_to_recordset(p_output->'features') as f(feature_name text,category text,source_ref text,technical_description text,buyer_outcome text,confidence int);
  elsif p_block_key = 'block_02_audit_100' then
    update public.projects set overall_score = (p_output->>'overall_score')::int where id = p_project_id;
  elsif p_block_key = 'block_04_gaps_diff' then
    update public.projects set clarity_score = (p_output->>'clarity_before')::int where id = p_project_id;
    insert into public.copy_audits(project_id,source_type,original_hero,original_subheadline,jargon_flags,rewritten_hero,rewritten_subheadline,rewritten_bullets,clarity_score)
      values(p_project_id,p_source_type,p_output->>'original_hero',p_output->>'original_subheadline',p_output->'jargon_flags',
        p_output->>'rewritten_hero',p_output->>'rewritten_subheadline',p_output->'rewritten_bullets',(p_output->>'clarity_before')::int)
      on conflict (project_id,source_type) do update set original_hero = excluded.original_hero, original_subheadline = excluded.original_subheadline,
        jargon_flags = excluded.jargon_flags, rewritten_hero = excluded.rewritten_hero, rewritten_subheadline = excluded.rewritten_subheadline,
        rewritten_bullets = excluded.rewritten_bullets, clarity_score = excluded.clarity_score, created_at = now();
  elsif p_block_key = 'block_10_tools_stack' then
    delete from public.project_tool_matches where project_id = p_project_id;
    insert into public.project_tool_matches(project_id,tool_slug,priority,why_for_this_saas)
      select p_project_id, (item->>'slug'), (item->>'priority'), (item->>'why_for_this_saas')
      from jsonb_array_elements(p_output->'matches') item;
  elsif p_block_key = 'block_12_competitor_matrix' then
    delete from public.project_competitors where project_id = p_project_id;
    insert into public.project_competitors(project_id,domain,name,website_url,competitor_type,category_fit,pricing_summary,
      doing_well,doing_poorly,features_they_have_you_lack,side_by_side_matrix,evidence_urls)
      select p_project_id, domain,name,website_url,competitor_type,category_fit,pricing_summary,
        what_they_do_well,what_they_do_poorly,features_they_have_you_dont,side_by_side_rows,evidence_urls
      from jsonb_to_recordset(p_output->'competitors') as c(domain text,name text,website_url text,competitor_type text,
        category_fit text,pricing_summary text,what_they_do_well jsonb,what_they_do_poorly jsonb,
        features_they_have_you_dont jsonb,side_by_side_rows jsonb,evidence_urls text[]);
  end if;
  update public.project_blocks set status = 'ready', model_used = p_model, generation_ms = p_duration, updated_at = now()
    where project_id = p_project_id and block_key = p_block_key;
end $$;
revoke all on function public.save_project_report_block(uuid,text,jsonb,text,integer,text) from public, anon, authenticated;
grant execute on function public.save_project_report_block(uuid,text,jsonb,text,integer,text) to service_role;

create function public.record_validation_payment(p_project_id uuid, p_user_id uuid, p_provider text, p_event_id text, p_amount integer, p_currency text)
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
  insert into public.entitlements(user_id,project_id,tier) values (p_user_id,p_project_id,'validation_pass')
    on conflict (user_id,project_id,tier) do nothing;
  update public.projects set plan_tier = case when plan_tier = 'radar_pro' then plan_tier else 'validation_pass' end where id = p_project_id;
  return case when inserted_id is null then 'duplicate' else 'inserted' end;
end $$;
revoke all on function public.record_validation_payment(uuid,uuid,text,text,integer,text) from public, anon, authenticated;
grant execute on function public.record_validation_payment(uuid,uuid,text,text,integer,text) to service_role;

alter policy "owner reads entitled payloads" on public.project_block_payloads using (
  exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid())
  and (block_key in ('block_01_xray','block_02_audit_100','block_10_tools_stack') or public.has_project_pass(project_id))
);
alter policy "entitled copy read" on public.copy_audits using (public.has_project_pass(project_id));
alter policy "entitled guardrails read" on public.channel_guardrails using (public.has_project_pass(project_id));
alter policy "entitled radar or one preview" on public.radar_signals using (
  exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid())
  and (id = public.free_radar_signal_id(project_id) or public.has_project_pass(project_id))
);
revoke update on public.radar_signals from anon, authenticated;
grant update (status) on public.radar_signals to authenticated;

-- Return only teaser fields and a count after checking ownership inside the RPC.
create function public.free_radar_teasers(p_project_id uuid) returns table (
  id uuid, platform text, community_name text, signal_type text, pain_intent_score integer, hidden_count bigint
)
language sql stable security definer set search_path = '' as $$
  select s.id, s.platform, s.community_name, s.signal_type, s.pain_intent_score,
    greatest(count(*) over () - 3, 0)
  from public.radar_signals s
  where s.project_id = p_project_id and s.published_at >= now() - interval '7 days'
  and exists (select 1 from public.projects p where p.id = p_project_id and p.user_id = auth.uid())
  order by s.pain_intent_score desc, s.id offset 1 limit 2;
$$;
revoke all on function public.free_radar_teasers(uuid) from public, anon;
grant execute on function public.free_radar_teasers(uuid) to authenticated;

create function public.report_preview(p_project_id uuid) returns table (
  has_copy boolean, original_hero text, original_subheadline text, has_guardrails boolean,
  go integer, no_go integer, spend integer, traps integer, tools integer
)
language sql stable security definer set search_path = '' as $$
  select c.id is not null, c.original_hero, c.original_subheadline, g.id is not null,
    coalesce(jsonb_array_length(g.high_signal_channels), 0), coalesce(jsonb_array_length(g.dead_zone_channels), 0),
    coalesce(jsonb_array_length(g.smart_spend_rules), 0), coalesce(jsonb_array_length(g.money_traps), 0),
    coalesce(jsonb_array_length(g.tool_stack), 0)
  from public.projects p
  left join lateral (select a.id,a.original_hero,a.original_subheadline from public.copy_audits a
    where a.project_id = p.id order by a.created_at desc limit 1) c on true
  left join public.channel_guardrails g on g.project_id = p.id
  where p.id = p_project_id and p.user_id = auth.uid();
$$;
revoke all on function public.report_preview(uuid) from public, anon;
grant execute on function public.report_preview(uuid) to authenticated;

create or replace function public.request_block_regeneration(p_project_id uuid, p_block_key text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare request_id uuid;
begin
  if auth.uid() is null then raise exception 'Unauthorized'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  if not exists (select 1 from public.projects where id = p_project_id and user_id = auth.uid() and scan_status in ('ready','failed'))
    or not exists (select 1 from public.project_blocks where project_id = p_project_id and block_key = p_block_key)
    or not exists (select 1 from public.project_scan_context where project_id = p_project_id)
  then raise exception 'Report not ready'; end if;
  if p_block_key not in ('block_01_xray','block_02_audit_100','block_10_tools_stack') and not public.has_project_pass(p_project_id)
  then raise exception 'Validation Pass required'; end if;
  if (select count(*) from public.block_regeneration_requests where user_id = auth.uid() and created_at > now() - interval '1 day') >= 3
  then raise exception 'Daily regeneration limit reached'; end if;
  insert into public.block_regeneration_requests(project_id,user_id,block_key)
    values (p_project_id,auth.uid(),p_block_key) returning id into request_id;
  return request_id;
end $$;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.project_competitors;
  end if;
end $$;
