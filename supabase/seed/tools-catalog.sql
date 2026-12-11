-- Reference entries supplied with the architecture. Not a fabricated 2,000-tool dataset.
-- Pricing and capabilities need vendor verification before setting verified_at.
insert into public.tools_catalog(slug,name,domain,icon_slug,category,pricing_model,short_pitch,website_url,compatible_stacks,solves_gaps)
select slug,name,domain,icon_slug,category,pricing_model,pitch,'https://' || domain,stacks,gaps from (values
  ('sentry','Sentry','sentry.io','sentry','monitoring_errors','freemium','Error diagnostics.',array['next.js','nextjs','react','python'],array['error_tracking']),
  ('posthog','PostHog','posthog.com','posthog','analytics','freemium','Product event analytics.',array['next.js','nextjs','react','python'],array['analytics']),
  ('supabase','Supabase','supabase.com','supabase','building_dev','freemium','Hosted PostgreSQL and app services.',array['next.js','nextjs','react','postgresql'],array['database','auth']),
  ('cloudflare','Cloudflare','cloudflare.com','cloudflare','auth_security','freemium','Network and application services.',array['next.js','nextjs'],array['security_headers']),
  ('resend','Resend','resend.com','resend','email_lifecycle','freemium','Application email delivery.',array['next.js','nextjs','react'],array['transactional_email']),
  ('hubspot','HubSpot','hubspot.com','hubspot','crm','freemium','Contact and sales workflows.',array[]::text[],array['crm']),
  ('attio','Attio','attio.com','attio','crm','freemium','Customer relationship management.',array[]::text[],array['crm']),
  ('loops','Loops','loops.so','loops','email_lifecycle','freemium','Lifecycle email workflows.',array[]::text[],array['email_lifecycle']),
  ('typefully','Typefully','typefully.com','typefully','social_posting','paid','Draft and schedule social posts.',array[]::text[],array['social_posting']),
  ('figma','Figma','figma.com','figma','image_design_video','freemium','Collaborative interface design.',array[]::text[],array['design']),
  ('canva','Canva','canva.com','canva','image_design_video','freemium','Create visual marketing assets.',array[]::text[],array['design']),
  ('screen-studio','Screen Studio','screen.studio','screenstudio','image_design_video','paid','Record product walkthroughs.',array[]::text[],array['demo_video']),
  ('lemonsqueezy','Lemon Squeezy','lemonsqueezy.com','lemonsqueezy','payments_billing','paid','Hosted digital product billing.',array['next.js','nextjs'],array['billing']),
  ('stripe','Stripe','stripe.com','stripe','payments_billing','paid','Payment and billing infrastructure.',array['next.js','nextjs','python'],array['billing']),
  ('termly','Termly','termly.io','readthedocs','legal_compliance','freemium','Policy document tools; legal review remains necessary.',array[]::text[],array['legal_policies']),
  ('ahrefs','Ahrefs','ahrefs.com','ahrefs','seo_content','freemium','Search and website research.',array[]::text[],array['seo'])
) as catalog(slug,name,domain,icon_slug,category,pricing_model,pitch,stacks,gaps)
on conflict (slug) do nothing;
