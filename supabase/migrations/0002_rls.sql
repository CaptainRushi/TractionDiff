alter table projects            enable row level security;
alter table project_features    enable row level security;
alter table copy_audits         enable row level security;
alter table competitors         enable row level security;
alter table radar_signals       enable row level security;
alter table channel_guardrails  enable row level security;
alter table user_integrations   enable row level security;
alter table scan_events         enable row level security;

create policy "own projects" on projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own integrations" on user_integrations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Child tables inherit ownership through the parent project.
do $$
declare t text;
begin
  foreach t in array array[
    'project_features','copy_audits','competitors',
    'radar_signals','channel_guardrails','scan_events'
  ] loop
    execute format($f$
      create policy "own %1$s read" on %1$I for select
        using (exists (select 1 from projects p
               where p.id = %1$I.project_id and p.user_id = auth.uid()));
      create policy "own %1$s write" on %1$I for update
        using (exists (select 1 from projects p
               where p.id = %1$I.project_id and p.user_id = auth.uid()));
    $f$, t);
  end loop;
end $$;

-- Token hardening (deviation from docs/03, see ADR-012): RLS makes a user's own
-- row reachable from the browser, so provider_token must not be exposed via PostgREST.
revoke select, insert, update, delete on user_integrations from anon, authenticated;
grant select (user_id, github_login, needs_reauth, updated_at)
  on user_integrations to authenticated;
grant update (github_login, needs_reauth, updated_at)
  on user_integrations to authenticated;

-- The OAuth callback stores the token through this definer function instead of
-- handing the secret column to the client.
create function public.store_github_token(p_login text, p_token text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.user_integrations
    (user_id, github_login, provider_token, needs_reauth, updated_at)
  values (auth.uid(), p_login, p_token, false, now())
  on conflict (user_id) do update
    set provider_token = excluded.provider_token,
        github_login = coalesce(excluded.github_login, public.user_integrations.github_login),
        needs_reauth = false,
        updated_at = now();
$$;
revoke all on function public.store_github_token(text, text) from public, anon;
grant execute on function public.store_github_token(text, text) to authenticated;
