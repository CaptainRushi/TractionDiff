-- Restrict tools_catalog reads for anon/authenticated to public metadata columns (excluding embedding)
-- and revoke all client write/DDL privileges. Keep match_tools_for_project functional via SECURITY DEFINER.
-- Rollback:
--   grant select on public.tools_catalog to anon, authenticated;
--   alter function public.match_tools_for_project(extensions.vector(1536), integer) security invoker;

revoke all on public.tools_catalog from public, anon, authenticated;

grant select (
  slug,
  name,
  domain,
  icon_slug,
  category,
  pricing_model,
  short_pitch,
  website_url,
  compatible_stacks,
  solves_gaps,
  verified_at,
  icon_color_hex,
  free_tier_summary,
  starting_price_usd,
  popularity_rank
) on public.tools_catalog to anon, authenticated;

grant all on public.tools_catalog to service_role;

alter function public.match_tools_for_project(extensions.vector(1536), integer) security definer;
