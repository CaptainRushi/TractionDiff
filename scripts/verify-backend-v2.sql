-- Run against a Supabase database with migrations 0001–0008. All fixture changes roll back.
begin;

insert into auth.users(id) values
  ('0c16c361-7dde-4dd8-b86c-cd8769d23e01'), ('0c16c361-7dde-4dd8-b86c-cd8769d23e02');

set local role authenticated;
select set_config('request.jwt.claim.sub', '0c16c361-7dde-4dd8-b86c-cd8769d23e01', true);
select * from public.reserve_project_scan('Backend verification', 'https://example.com', null, null, null,
  '{"platform_elevator_pitch":"A public website verification fixture.","target_users":"Test operators","core_problem_solved":"Validate database access","business_model":"b2b_saas","current_stage":"pre_launch","known_competitors":[],"biggest_bottleneck":"Database verification","channels_tried":[],"monthly_marketing_budget_usd":0,"adaptive_qa":[]}'::jsonb);
select set_config('tractiondiff.test_project', (select id::text from public.projects where name = 'Backend verification'), true);
reset role;

insert into public.project_blocks(project_id,block_key,status)
select current_setting('tractiondiff.test_project')::uuid, key,'pending' from unnest(array[
  'block_01_xray','block_02_audit_100','block_03_feature_triage','block_04_gaps_diff','block_05_strategy','block_06_growth_retention',
  'block_07_ads_cold_dm','block_08_sample_posts','block_09_radar_communities','block_10_tools_stack','block_11_ai_playbook','block_12_competitor_matrix'
]) key;

set local role service_role;
select public.save_project_report_block(current_setting('tractiondiff.test_project')::uuid, 'block_01_xray',
  '{"product_summary":"A verification fixture.","micro_icps":[],"radar_keywords":[],"detected_stack":[],"price_point":"unknown","features":[]}'::jsonb,
  'test', 1, 'landing_page');
select public.save_project_report_block(current_setting('tractiondiff.test_project')::uuid, 'block_12_competitor_matrix',
  '{"competitors":[{"name":"Comparison fixture","domain":"example.org","website_url":"https://example.org","competitor_type":"direct","category_fit":"Fixture","pricing_summary":"Unknown","what_they_do_well":[],"what_they_do_poorly":[],"features_they_have_you_dont":[],"side_by_side_rows":[],"evidence_urls":["https://example.org"]}]}'::jsonb,
  'test', 1, 'landing_page');
reset role;

insert into public.project_block_payloads(project_id,block_key,payload)
select project_id,block_key,jsonb_build_object('probe', block_key) from public.project_blocks
where project_id = current_setting('tractiondiff.test_project')::uuid and block_key not in ('block_01_xray','block_12_competitor_matrix');
insert into public.scan_telemetry(project_id,phase_code,animation_type,message,progress_pct)
values (current_setting('tractiondiff.test_project')::uuid,'verify','intake_sync','Intake linked',5);
insert into public.radar_signals(project_id, platform, external_url, post_title, post_snippet, pain_intent_score, published_at)
select current_setting('tractiondiff.test_project')::uuid, 'threads', 'https://www.threads.com/@fixture/post/' || n,
  'Private radar content ' || n, 'Fixture body', 100 - n, now() from generate_series(1,5) n;

set local role authenticated;
do $$ declare project uuid := current_setting('tractiondiff.test_project')::uuid; begin
  if (select count(*) from public.project_intake_answers where project_id = project) <> 1 then raise exception 'Owner intake not visible'; end if;
  if (select count(*) from public.project_blocks where project_id = project) <> 12 then raise exception 'Missing block metadata'; end if;
  if (select array_agg(block_key order by block_key) from public.project_block_payloads where project_id = project)
    is distinct from array['block_01_xray','block_02_audit_100','block_10_tools_stack'] then raise exception 'Free payload boundary invalid'; end if;
  if (select count(*) from public.project_competitors where project_id = project) <> 0 then raise exception 'Competitor payload leaked'; end if;
  if (select count(*) from public.radar_signals where project_id = project) <> 1 then raise exception 'One free radar row expected'; end if;
  if (select count(*) from public.free_radar_teasers(project) where hidden_count = 2) <> 2 then raise exception 'Radar teaser boundary invalid'; end if;
  if (select count(*) from public.scan_telemetry where project_id = project) <> 1 then raise exception 'Owner telemetry not visible'; end if;
  if (select count(*) from public.tools_catalog) < 40 then raise exception 'Catalog seed incomplete'; end if;
end $$;

select set_config('request.jwt.claim.sub', '0c16c361-7dde-4dd8-b86c-cd8769d23e02', true);
do $$ declare project uuid := current_setting('tractiondiff.test_project')::uuid; begin
  if exists(select 1 from public.projects where id = project) or exists(select 1 from public.project_intake_answers where project_id = project)
    or exists(select 1 from public.project_block_payloads where project_id = project) or exists(select 1 from public.free_radar_teasers(project))
    or exists(select 1 from public.scan_telemetry where project_id = project) then raise exception 'Cross-user access succeeded'; end if;
end $$;
reset role;

set local role service_role;
do $$ declare project uuid := current_setting('tractiondiff.test_project')::uuid; begin
  if public.record_validation_payment(project,'0c16c361-7dde-4dd8-b86c-cd8769d23e01','lemonsqueezy','backend-v2-fixture',2900,'USD') <> 'inserted'
    then raise exception 'Payment did not insert'; end if;
  if public.record_validation_payment(project,'0c16c361-7dde-4dd8-b86c-cd8769d23e01','lemonsqueezy','backend-v2-fixture',2900,'USD') <> 'duplicate'
    then raise exception 'Payment replay did not deduplicate'; end if;
end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '0c16c361-7dde-4dd8-b86c-cd8769d23e01', true);
do $$ declare project uuid := current_setting('tractiondiff.test_project')::uuid; begin
  if (select count(*) from public.payments where project_id = project) <> 1 or (select count(*) from public.entitlements where project_id = project) <> 1
    then raise exception 'Expected one payment and entitlement'; end if;
  if (select count(*) from public.project_block_payloads where project_id = project) <> 12
    or (select count(*) from public.project_competitors where project_id = project) <> 1
    or (select count(*) from public.radar_signals where project_id = project) <> 5 then raise exception 'Paid access incomplete'; end if;
end $$;
reset role;

do $$ begin
  if (select count(*) from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
    and tablename in ('scan_telemetry','project_blocks','project_competitors')) <> 3 then raise exception 'Realtime publications incomplete'; end if;
end $$;

rollback;
