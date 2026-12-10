-- Rollback for migration 20261130120000_preferred_name. NOT a migration (never applied by the CLI).
-- Removes the optional preferred name. Stops if any name is stored, unless bloat.allow_data_loss = 'on'.
do $$
begin
  if exists (select 1 from public.profiles where preferred_name is not null)
     and coalesce(current_setting('bloat.allow_data_loss', true), '') <> 'on' then
    raise exception 'Rollback stopped: preferred names are stored. Export them, then set bloat.allow_data_loss = on to go ahead.';
  end if;
end $$;
alter table public.profiles drop column preferred_name;
