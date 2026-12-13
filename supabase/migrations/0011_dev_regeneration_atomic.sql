-- Atomic reservation for the local payment-gate bypass.
-- The bypass skips the entitlement check but must keep the same serialized
-- daily hard cap as request_block_regeneration (3 per user per day).
create or replace function public.reserve_dev_regeneration(
  p_project_id uuid,
  p_user_id text,
  p_block_key text
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare request_id uuid;
begin
  if p_user_id is null then raise exception 'Unauthorized'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user_id, 0));
  if (select count(*) from public.block_regeneration_requests r
      where r.user_id = p_user_id and r.created_at > now() - interval '1 day') >= 3
  then raise exception 'Daily regeneration limit reached'; end if;
  insert into public.block_regeneration_requests(project_id, user_id, block_key)
    values (p_project_id, p_user_id, p_block_key) returning id into request_id;
  return request_id;
end $$;
revoke all on function public.reserve_dev_regeneration(uuid, text, text) from public, anon, authenticated;
grant execute on function public.reserve_dev_regeneration(uuid, text, text) to service_role;
