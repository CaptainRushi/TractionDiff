-- 0006 granted table-level SELECT on tools_catalog to anon and authenticated.
-- A column-level revoke cannot override that grant, so replace it with explicit
-- SELECT on every public column except embedding.
revoke select on public.tools_catalog from anon, authenticated;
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
