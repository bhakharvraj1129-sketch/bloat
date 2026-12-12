-- D61 (owner's yes, 12 Dec 2026). PostgreSQL 17 has a MAINTAIN privilege (VACUUM, ANALYZE, REINDEX,
-- CLUSTER, REFRESH MATERIALIZED VIEW, LOCK TABLE). Supabase's default privileges give it, with every
-- write privilege, to anon and authenticated on each table the postgres role creates in public.
-- 20261210140000 removed the write privileges but did not name MAINTAIN, so both client roles kept it
-- on the seven tables made after the foundation (episode_actions, episode_action_followups,
-- health_notes, meal_items, reminders, sleep_records, water_records). The app never needs it: clients
-- only read through the API, and every write runs as postgres inside srv_tx.
--
-- Privileges only: no row, table, policy or function is changed. The client roles keep exactly the
-- reads they have now.

-- 1. No client role keeps MAINTAIN on any table, view or materialised view in public.
revoke maintain on all tables in schema public from anon, authenticated;

-- 2. Tables and sequences that postgres creates in public from now on give the client roles no write
--    and no MAINTAIN privilege by default (sequences: no nextval or setval). Reading stays a choice
--    made table by table, under row-level security, as now. Functions already give the client roles
--    nothing by default (20261117051734). Defaults owned by Supabase's own roles cannot be changed by
--    postgres; every app table is created by postgres, and tests/api/privacy.test.ts checks the real
--    tables whoever creates them.
alter default privileges for role postgres in schema public
  revoke insert, update, delete, truncate, references, trigger, maintain on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke usage, update on sequences from anon, authenticated;
