-- Deviation from docs/03 (ADR-013): the copy audit's per-component score
-- breakdown is produced by the model and shown in the report, so it is stored.
alter table copy_audits
  add column score_breakdown jsonb not null default '{}'::jsonb;
