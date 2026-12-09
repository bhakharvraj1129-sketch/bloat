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

-- P1 Optional daily check for the lifestyle details no habit or food group covers (sleep hours, mood,
-- energy). Sleep quality (ACT-11), stress (ACT-12), water (ACT-17), caffeine (TAG-11, ACT-24), fizzy
-- drinks (TAG-09), alcohol (TAG-12, ACT-22) and the rest already exist. A blank answer stays unknown.
create table public.daily_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  sleep_hours numeric(3,1) check (sleep_hours between 0 and 16 and sleep_hours * 2 = round(sleep_hours * 2)),
  mood text check (mood in ('good','okay','low','not_sure')),
  energy text check (energy in ('good','okay','low','not_sure')),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  unique (user_id, date),
  constraint daily_checks_not_empty check (num_nonnulls(sleep_hours, mood, energy) > 0)
);
alter table public.daily_checks enable row level security;
create policy daily_checks_owner on public.daily_checks for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.daily_checks to authenticated;

-- P1 Optional in-app reminders at a local clock time. No streaks and no counts of missed days.
create table public.reminders (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('meals','evening','morning_review')),
  local_time time not null,
  enabled boolean not null default true,
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, kind)
);
alter table public.reminders enable row level security;
create policy reminders_owner on public.reminders for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.reminders to authenticated;

-- P1 More relief actions. A medicine is a record of what happened only; it is never suggested.
alter table public.episode_actions
  drop constraint episode_actions_kind_check,
  add constraint episode_actions_kind_check check (kind in ('walk','rest','position','warmth','breathing','smaller_meal','medicine','other','none'));

-- 6.4 Observations the person chooses replace Bloat-directed swap programmes for new starts.
-- Swap rows already stored stay as they are.
alter table public.experiments
  drop constraint experiments_type_check,
  add constraint experiments_type_check check (type in ('habit','swap','observation')),
  add column plan_text text check (plan_text is null or char_length(plan_text) between 1 and 200),
  add constraint experiments_observation_plan check (type <> 'observation' or plan_text is not null);
