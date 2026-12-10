-- Functional upgrade, 9 Dec 2026 (owner's brief). Additive only: no existing value is rewritten.
-- Not applied to bloat-test until the owner approves it separately.

-- 6.1 Bowel consistency. New entries use a plain consistency scale (scale 2). Entries made with the
-- earlier shape descriptions (BW-02) keep them and stay scale 1; nothing is converted between scales.
alter table public.bowel_movements
  add column scale_version smallint not null default 1 check (scale_version in (1, 2)),
  add column consistency text check (consistency in ('hard','usual_for_me','soft','loose','watery','not_sure')),
  add column urgency text check (urgency in ('yes','no','not_sure')),
  add column relief_after text check (relief_after in ('yes','no','not_sure')),
  add constraint bowel_scale_fields check (
    (scale_version = 1 and consistency is null) or (scale_version = 2 and stool_type is null)
  );

-- 6.3 Optional notes about health background, written by the person. Shown only to them and, if
-- they include the section, in their doctor report. Never analysed, never sent to AI.
create table public.health_notes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  note text not null check (char_length(note) between 1 and 500),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);
alter table public.health_notes enable row level security;
create policy health_notes_owner on public.health_notes for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.health_notes to authenticated;

-- P1 / D51 Optional sleep record for the night before the given date (self-reported, never
-- clinical). Duration is whole minutes from explicit hours and minutes; quality is the person's
-- own word. Mood was deferred and energy excluded (owner's brief of 10 Dec 2026), so neither is
-- stored. ACT-11 "Poor or short sleep" stays a separate habit tap; neither is derived from the other.
create table public.sleep_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  sleep_minutes integer check (sleep_minutes between 0 and 960),
  sleep_quality text check (sleep_quality in ('poor','fair','good','not_sure')),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  unique (user_id, date),
  constraint sleep_records_not_empty check (num_nonnulls(sleep_minutes, sleep_quality) > 0)
);
alter table public.sleep_records enable row level security;
create policy sleep_records_owner on public.sleep_records for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.sleep_records to authenticated;

-- Bowel coverage in the day review: how many of the day's bowel movements were recorded.
-- Absence of a consistency or of urgency is only ever read from 'all'. A blank stays unknown.
alter table public.day_reviews
  add column bowel_coverage text check (bowel_coverage in ('all','some','none_recorded','no_movements','not_sure'));

-- D53 Optional in-app reminders, off until the person turns one on. No email, no push, no streaks,
-- no counts of missed days, no medicine schedules or doses: a medicine reminder only asks the
-- person to record a medicine they set up themselves. A relief follow-up reminder uses a delay
-- after a recorded relief action instead of a clock time.
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('meals','evening','morning_review','period','medicine','relief_followup')),
  local_time time,
  delay_minutes integer check (delay_minutes between 15 and 240),
  medicine_id uuid,
  enabled boolean not null default false,
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  constraint reminders_timing check (
    (kind = 'relief_followup' and delay_minutes is not null and local_time is null)
    or (kind <> 'relief_followup' and local_time is not null and delay_minutes is null)
  ),
  constraint reminders_medicine check ((kind = 'medicine') = (medicine_id is not null)),
  foreign key (medicine_id, user_id) references public.medicines (id, user_id) on delete cascade,
  -- One reminder per kind, and one per medicine. bloat-test runs Postgres 17, so NULLS NOT DISTINCT works.
  constraint reminders_one_per_kind unique nulls not distinct (user_id, kind, medicine_id)
);
alter table public.reminders enable row level security;
create policy reminders_owner on public.reminders for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.reminders to authenticated;

-- P1 More relief actions. A medicine is a record of what happened only; it is never suggested.
-- Overlap between actions is worked out from their times and durations, so it is not stored.
alter table public.episode_actions
  drop constraint episode_actions_kind_check,
  add constraint episode_actions_kind_check check (kind in ('walk','rest','position','warmth','breathing','stretching','water','medicine','other','none'));

-- Optional water records: an amount in an explicit unit on a date, with a time if known.
-- No target, no running total against a goal, no dehydration judgement.
create table public.water_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  drank_at timestamptz,
  zone text,
  offset_min integer,
  amount_ml integer not null check (amount_ml between 10 and 5000),
  entered_unit text not null check (entered_unit in ('ml','l')),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  constraint water_records_time check ((drank_at is null) = (zone is null) and (zone is null) = (offset_min is null))
);
create index water_records_user_date_idx on public.water_records (user_id, date);
alter table public.water_records enable row level security;
create policy water_records_owner on public.water_records for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.water_records to authenticated;

-- Several items in one meal, each with its own portion and preparation. A meal saved before this
-- has no items and is read as one item named by its dish text. Preparation is the person's own
-- answer; an empty list means not answered, never "none".
create table public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  position smallint not null check (position between 1 and 12),
  name text not null check (char_length(name) between 1 and 120),
  catalogue_key text,
  catalogue_version text,
  saved_dish_id uuid,
  saved_dish_version integer,
  portion text check (portion in ('small','medium','large','not_sure')),
  preparation text[] not null default '{}'
    check (preparation <@ array['raw','boiled','steamed','baked','roasted','grilled','fried','other','not_sure']::text[]),
  created_at timestamptz not null default now(),
  unique (meal_id, position),
  unique (id, user_id),
  constraint meal_items_catalogue_pair check ((catalogue_key is null) = (catalogue_version is null)),
  constraint meal_items_version_requires_dish check (saved_dish_version is null or saved_dish_id is not null),
  foreign key (meal_id, user_id) references public.meals (id, user_id) on delete cascade,
  foreign key (saved_dish_id, user_id) references public.saved_dishes (id, user_id),
  foreign key (saved_dish_id, saved_dish_version) references public.saved_dish_versions (dish_id, version)
);
create index meal_items_user_idx on public.meal_items (user_id);
alter table public.meal_items enable row level security;
create policy meal_items_owner on public.meal_items for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.meal_items to authenticated;

-- An ingredient may belong to one item of the meal. Rows saved before this have no item.
alter table public.meal_ingredients
  add column item_id uuid,
  add constraint meal_ingredients_item_fk foreign key (item_id, user_id) references public.meal_items (id, user_id) on delete cascade;
create index meal_ingredients_item_idx on public.meal_ingredients (item_id) where item_id is not null;

-- 6.4 Observations the person chooses replace Bloat-directed swap programmes for new starts.
-- Swap rows already stored stay as they are.
alter table public.experiments
  drop constraint experiments_type_check,
  add constraint experiments_type_check check (type in ('habit','swap','observation')),
  add column plan_text text check (plan_text is null or char_length(plan_text) between 1 and 200),
  add constraint experiments_observation_plan check (type <> 'observation' or plan_text is not null);
