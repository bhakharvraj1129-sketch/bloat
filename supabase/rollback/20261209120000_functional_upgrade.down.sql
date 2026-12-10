-- Rollback for migration 20261209120000_functional_upgrade. NOT a migration: this folder is never
-- applied by the Supabase CLI. Run it only on the owner's decision, in one transaction:
--   psql -v ON_ERROR_STOP=1 -1 -f supabase/rollback/20261209120000_functional_upgrade.down.sql
--
-- It removes exactly what the migration added and puts back the two checks it replaced. Records
-- that only the new app can write (sleep, water, reminders, health notes, meal items, bowel
-- consistency answers, review coverage answers, new relief kinds, observation experiments) would be
-- lost, so by default it stops if any exist. To go ahead after exporting those records, set
--   set bloat.allow_data_loss = 'on';
-- in the same session first. Nothing in the tables that existed before the migration is changed.

do $$
declare
  found text;
begin
  select string_agg(label, ', ') into found from (
    select 'health_notes' as label where exists (select 1 from public.health_notes)
    union all select 'sleep_records' where exists (select 1 from public.sleep_records)
    union all select 'reminders' where exists (select 1 from public.reminders)
    union all select 'water_records' where exists (select 1 from public.water_records)
    union all select 'meal_items' where exists (select 1 from public.meal_items)
    union all select 'bowel_movements (scale 2 answers)' where exists (select 1 from public.bowel_movements where scale_version = 2 or urgency is not null or relief_after is not null)
    union all select 'day_reviews.bowel_coverage' where exists (select 1 from public.day_reviews where bowel_coverage is not null)
    union all select 'episode_actions (new kinds)' where exists (select 1 from public.episode_actions where kind in ('breathing','stretching','water','medicine'))
    union all select 'experiments (observations)' where exists (select 1 from public.experiments where type = 'observation' or plan_text is not null)
  ) x;
  if found is not null and coalesce(current_setting('bloat.allow_data_loss', true), '') <> 'on' then
    raise exception 'Rollback stopped: records exist that only the new app wrote (%). Export them, then set bloat.allow_data_loss = on to go ahead.', found;
  end if;
  -- Rows the old checks would refuse cannot stay: with data loss allowed they are removed here, never silently.
  if found is not null then
    delete from public.episode_actions where kind in ('breathing','stretching','water','medicine');
    delete from public.experiments where type = 'observation';
    raise notice 'Removed records only the new app wrote: %', found;
  end if;
end $$;

alter table public.experiments
  drop constraint experiments_observation_plan,
  drop column plan_text,
  drop constraint experiments_type_check,
  add constraint experiments_type_check check (type in ('habit','swap'));

drop index public.meal_ingredients_item_idx;
alter table public.meal_ingredients
  drop constraint meal_ingredients_item_fk,
  drop column item_id;
drop table public.meal_items;
drop table public.water_records;

alter table public.episode_actions
  drop constraint episode_actions_kind_check,
  add constraint episode_actions_kind_check check (kind in ('walk','rest','position','warmth','other','none'));

drop table public.reminders;
alter table public.day_reviews drop column bowel_coverage;
drop table public.sleep_records;
drop table public.health_notes;

alter table public.bowel_movements
  drop constraint bowel_scale_fields,
  drop column relief_after,
  drop column urgency,
  drop column consistency,
  drop column scale_version;
