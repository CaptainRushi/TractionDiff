-- Additive 0009: atomic stale-scan guard, intake follow-up marker, entitlement
-- reactivation on a new payment, and cancellation of a queued regeneration.

-- 1. Marker for the intake revision the adaptive questions were generated from.
alter table public.project_intake_answers add column adaptive_questions_revision text;

-- 2. Only the active scan request may write report blocks. Replaces the 0007
--    signature, which had no way to prove which request the write belongs to.
drop function public.save_project_report_block(uuid,text,jsonb,text,integer,text);
create function public.save_project_report_block(p_project_id uuid, p_block_key text, p_output jsonb, p_model text, p_duration integer, p_source_type text, p_scan_request_id uuid default null)
returns void language plpgsql set search_path = '' as $$
begin
  if p_scan_request_id is not null and not exists (
    select 1 from public.projects where id = p_project_id and scan_request_id = p_scan_request_id
  ) then return; end if;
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
revoke all on function public.save_project_report_block(uuid,text,jsonb,text,integer,text,uuid) from public, anon, authenticated;
grant execute on function public.save_project_report_block(uuid,text,jsonb,text,integer,text,uuid) to service_role;

-- 3. A new payment reactivates an expired entitlement. A replayed webhook does not.
create or replace function public.record_validation_payment(p_project_id uuid, p_user_id uuid, p_provider text, p_event_id text, p_amount integer, p_currency text)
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
revoke all on function public.record_validation_payment(uuid,uuid,text,text,integer,text) from public, anon, authenticated;
grant execute on function public.record_validation_payment(uuid,uuid,text,text,integer,text) to service_role;

-- 4. Release a regeneration reservation when the event could not be queued,
--    so the daily quota only counts regenerations that actually ran.
create function public.cancel_block_regeneration(p_request_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.block_regeneration_requests where id = p_request_id and user_id = auth.uid();
$$;
revoke all on function public.cancel_block_regeneration(uuid) from public, anon;
grant execute on function public.cancel_block_regeneration(uuid) to authenticated;
