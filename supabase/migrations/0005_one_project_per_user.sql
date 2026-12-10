-- One project per user. Forward-only: no down migration.
-- If a deployment already holds more than one project per user, delete the
-- extras before applying; the index build fails otherwise.
create unique index if not exists projects_one_per_user_idx on public.projects (user_id);
