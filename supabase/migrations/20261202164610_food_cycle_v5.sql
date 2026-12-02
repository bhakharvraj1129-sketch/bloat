-- Keep legacy period marks and meal snapshots. A null recipe version means it was never recorded.
alter table public.cycle_events
  drop constraint cycle_events_kind_check,
  add constraint cycle_events_kind_check check (kind in ('start','end','daily')),
  add column revision integer not null default 1 check (revision > 0),
  add column zone text,
  add column flow text check (flow in ('none','spotting','light','medium','heavy','unknown','prefer_not_to_say')),
  add column observations jsonb not null default '{}'::jsonb,
  add constraint cycle_events_daily_details check (
    jsonb_typeof(observations) = 'object' and (kind = 'daily' or (flow is null and observations = '{}'::jsonb))
  );

create index cycle_events_owner_date_idx on public.cycle_events (user_id, date, id);

alter table public.meals
  add column saved_dish_version integer,
  add constraint meals_saved_version_requires_dish check (saved_dish_version is null or saved_dish_id is not null),
  add constraint meals_saved_dish_version_fk foreign key (saved_dish_id, saved_dish_version)
    references public.saved_dish_versions (dish_id, version),
  add column dish_catalogue_key text,
  add column dish_catalogue_version text,
  add constraint meals_catalogue_pair check ((dish_catalogue_key is null) = (dish_catalogue_version is null));

alter table public.meals add column dish_entry_text text
  check (dish_entry_text is null or char_length(dish_entry_text) between 1 and 300);

alter table public.meals
  drop constraint meals_time_precision_check,
  add constraint meals_time_precision_check check (time_precision in ('exact','approximate','unknown'));

-- One retained copy per new meal-photo path without rewriting legacy upload rows.
create unique index meal_photos_retained_path_idx on public.meal_photos (path)
  where meal_id is not null and path like '%/meal-%';
