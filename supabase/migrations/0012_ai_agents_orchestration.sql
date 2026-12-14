create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  agent_name text not null check (agent_name in (
    'evaluator_agent', 'competitor_agent', 'strategist_agent',
    'scraper_agent', 'copywriter_agent', 'tools_critic_agent'
  )),
  model_id text not null,
  status text not null check (status in ('running', 'completed', 'partial', 'failed')),
  tool_calls_count int not null default 0,
  tool_trace jsonb not null default '[]'::jsonb check (jsonb_typeof(tool_trace) = 'array'),
  input_tokens int default 0,
  output_tokens int default 0,
  estimated_cost_usd numeric(10,6) default 0,
  blocks_produced text[] not null default '{}',
  error_message text,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index agent_runs_project_started_idx on public.agent_runs (project_id, started_at desc);
alter table public.agent_runs enable row level security;
create policy agent_runs_owner_select on public.agent_runs for select to authenticated using (
  exists (select 1 from public.projects p where p.id = agent_runs.project_id and p.user_id = public.request_user_id())
);
revoke all on public.agent_runs from public, anon, authenticated;
grant select on public.agent_runs to authenticated;
grant all on public.agent_runs to service_role;

alter table public.scan_telemetry
  add column agent_name text,
  add column tool_name text;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.agent_runs;
  end if;
end $$;
