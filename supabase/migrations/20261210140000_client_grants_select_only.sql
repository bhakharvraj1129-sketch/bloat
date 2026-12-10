-- Clients only read their own rows and never write (CLAUDE.md, privacy rules). The foundation
-- migration revoked every table privilege from the client roles and granted SELECT back table by
-- table. Tables created later received Supabase's default privileges for anon and authenticated
-- (insert, update, delete, truncate, references, trigger) because their migrations only added a
-- SELECT grant: episode_actions and episode_action_followups (3 Dec 2026) and the five v4.6 tables
-- (10 Dec 2026). Row-level security has no write policies, so writes through the API were already
-- refused or affected no rows, but the grants did not match the rule. Found when verifying the
-- hosted test database on 10 Dec 2026. Not applied to bloat-test until the owner approves it.
--
-- Additive in effect: no row is touched. It only removes privileges the app never uses (every write
-- goes through srv_tx with the server secret).
do $$
declare t record;
begin
  -- No client role may change any table directly.
  for t in select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' loop
    execute format('revoke insert, update, delete, truncate, references, trigger on public.%I from anon, authenticated', t.relname);
  end loop;
  -- Signed-out visitors read no table that holds a person's records.
  for t in
    select c.table_name from information_schema.columns c
    join information_schema.tables tb on tb.table_schema = c.table_schema and tb.table_name = c.table_name
    where c.table_schema = 'public' and c.column_name = 'user_id' and tb.table_type = 'BASE TABLE'
  loop
    execute format('revoke select on public.%I from anon', t.table_name);
  end loop;
end $$;
