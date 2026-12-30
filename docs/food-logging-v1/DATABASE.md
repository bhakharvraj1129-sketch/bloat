# Food logging V1: proposed database

Sixth version, 29 December 2026, after the security review, Astra's review, a rehearsal on PostgreSQL 17, the corrections RV-01 to RV-16, and the corrections C1 to C5 of an independent review ([SECURITY-DELTA.md](SECURITY-DELTA.md)). **No database was changed, and this is not a migration.** It waits for
technical acceptance, the security audit and separate Phase 2 authorization. How it would be applied and undone is in
[MIGRATION-PLAN.md](MIGRATION-PLAN.md). Why it looks like this is in [SECURITY-DESIGN.md](SECURITY-DESIGN.md). No barcode number is stored (FL-05).

## 1. In short

- **One meal system.** Meals stay in `meals`, `meal_items` and `meal_ingredients`, with new optional columns.
- **One small list for everybody,** in a closed area named `catalogue`. Only our own loading job writes it. No search changes it.
- **Search lists belong to one person,** end after 7 days at most, and hold USDA foods only.
- **A permission for each service,** with a revision and a history.
- **One function decides on every outside request,** immediately before it is sent.
- **The server writes FatSecret's text into one table only.** Everywhere else in the meal it writes a neutral name. The database refuses the exact name in the other texts of the same meal. **It does not compare everything:** foods with a number of USDA or of our own list, brands, restaurants, ingredients, own foods, favorites, saved meals and recipes ([section 10](#10-the-existing-meal-tables)).
- **The database cleans itself every hour,** whether or not anybody uses the app.
- **A meal keeps its own copy** of what was eaten.

### What changed since 25 December

| Before | Now | Finding |
|---|---|---|
| A cache of foods and searches, shared by everybody | `food_search_lists`, `food_search_pages`, for one person | sec H-01 |
| No record of a permission | `food_permissions`, `food_permission_log` | sec H-02 |
| Use renewed a record. Nothing was deleted without a new search | A fixed end, checked in every read. An hourly job | sec H-03 |
| `fs-` in the key of an item was the only mark | `source` and `keep` on the item, and **a table of its own for the facts** (29 December) | sec H-06, Astra's B2 |
| The whole meal in `command_log`, without an end | A receipt of at most 512 bytes, for 24 hours | sec H-07 |
| One counter for each person and clock hour, under a service's lock | Times of the last 60 minutes, both services together, under the person's own lock | sec M-02 |
| Limits of own foods could be passed by one | Counted inside the save, under a lock | sec M-07 |
| Switches in the public `feature_flags` | In `private.food_providers` | sec L-01 |

**On 29 December,** also: older versions cannot replace foods with a source, no new permission while a service is off, no new facts after the end of a licence, foods can change places in one step, one clock reading for a list.

**Corrected after the author's own security review, the same day:**

| Fault | Now |
|---|---|
| An ended permission came back after moving away and back | `ended_at`. A move ends it for good, with a trigger on the country. A notice's number is never used twice (`food_notices`) |
| Words could leave after a confirmed withdrawal | `food_open_sends` knows the last moment of every request. A yes is good for one second. Withdrawing waits |
| A changed name lost its origin | `original_name` beside the shown one. The database refuses the exact name anywhere else in the meal |
| Facts could hang on a food of another meal | One key over food, meal and person |
| The owner's browser could read the facts without a credit | No browser reads them. `srv_food_facts` gives them to the server |
| An older version could still delete amounts, groups and notes | The guard covers every new detail |
| A receipt could end in 2099, or hold a name | The database sets both times. Only kind, number and revision fit in |
| Refused lists and malformed searches wrote words into the log | Caught, and made impossible |
| Unlimited changes of a permission, a switch without a name | 10 a day. The actor is required |

**Corrected after the independent review, the same day** (IR numbers: [SECURITY-DELTA.md](SECURITY-DELTA.md), section 7):

| Fault | Now |
|---|---|
| FatSecret's exact name was accepted in `dish_entry_text`, `group_name` and `left_out` (IR-01) | Refused there too. A meal named by FatSecret has no `dish_entry_text` at all |
| Any plain update of a permission counted as a new yes (IR-02) | Only a new row, or an update that sends a new `granted_at`, is a yes. A touched row stays as it is. Anything else is refused |
| A move and a withdrawal at the same moment could block each other (IR-06) | One order: the person's lock always comes before the rows |
| A saved receipt could be changed. Moved facts could leave a food without any (IR-09) | A receipt can only be deleted. Both meals are checked |
| A FatSecret food could be turned into own words in place (IR-05) | Refused. The mark goes with the item, or when another food is picked |
| A saved meal could point to a logged food, and hide its source (IR-05) | Refused. The server looks the food up and writes down what it is. Marks are found at any depth |
| The exception for foods of USDA looked at the mark, not at the number (N-1 of the check) | It looks at the number, also when the number is taken off later |

## 2. What was tested

Run on 29 December 2026 on a real **PostgreSQL 17.12** and again in memory, outside this repository, after this project's 12 real migrations.
**235 checks passed on each, 0 failed** (149 on meals, licence and access, 86 on permission, limits, lists and clean-up). The findings of the independent review and of its check as tests: 85 of 85. Every way a name can come in, with thousands of random saves: 32 of 32. With 50 connections at once: 17 of 17. Withdrawing with real connections: 320 times, 5 of 5. Applying, undoing and logs: 11 of 11. More in
[LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md).

| Area | Result |
|---|---|
| Existing records | Identical after the change |
| Old-style saves | Work before, after, and after the undo script |
| A FatSecret name, number, restaurant or serving in a meal or an item | Refused |
| The exact name in the first typed text, a group, a note, or a second typed food of the same meal | Refused, also in capitals and with spaces, on saving and on changing |
| All tables searched for FatSecret's names after a save | Found in one table only |
| An older version replaces the foods of such a meal | Refused, and nothing has changed. Changing the time, and deleting the meal, work |
| A FatSecret food as a favorite, in a saved meal, in a search list or in the small list | Refused, however it is written |
| Another person's rows | Cannot be read. Another person's list cannot be found, even with its number |
| Direct reading, writing or emptying from a browser | Refused on every new table |
| The 13 functions | Exactly these can be called. Each needs the server secret |
| Applied by an owner without superuser rights, and called as `anon`, as the app does | Works |
| After 6 searches of one person, quick search of another | The same answer, byte for byte. The small list and its words are unchanged |
| Neither, one, or both services allowed, for 5 reasons to send | Nothing is sent without the right permission |
| Withdrawn, allowed again, old tab, old notice, a year later, moved, no profile | Refused, each with its reason |
| A permission row that is only touched, in each of four states | Stays the same, to the last letter. Nothing is given back or made longer |
| "End every permission", with the services off and on, and with 40,000 rows | Works. Withdrawn and ended ones are unchanged. A second run does nothing |
| 240 times a move, a withdrawal, a yes, a send and an ending at the same moment | None fails, no block. With the SQL of before: blocks, and lost withdrawals |
| 31 searches in an hour, split between the two services | The 31st is refused. 59 minutes later still. 61 minutes later not |
| A tight loop for more than 2 seconds | Never more than 5 requests inside any one second |
| A clock moved past the end of a list, without any clean-up | The list is not found |
| The clean-up | Removes everything that has ended. One failing part is reported and does not stop the others |
| No good clean-up for two days | Outside requests stop by themselves |
| End of a licence, both rules | "retain": nothing changes. "remove": only FatSecret's facts go. Every value of the person stays. A meal saved afterwards is saved with the neutral name |
| A refused row | The error holds the rule's name, not the food's |
| Two edits of answers from the same revision | The second is refused and changes nothing |
| Deleting an account | All its rows go |
| Undo script | Refuses while new records exist. Otherwise runs, and nothing of the feature is left |

**Limits of this test.** Stand-ins for Supabase's own parts, on Windows. The hosted project was not opened. The hourly schedule was tried with a stand-in for `pg_cron`. The same tests have to run again on the local Supabase
stack in milestone 1, and on the built code (SEC-07, SEC-08, SEC-11).

## 3. The small list for everybody

```sql
create extension if not exists pg_trgm with schema extensions;
create schema catalogue;
revoke all on schema catalogue from public;

-- The small list that we load ourselves: everyday foods and older chain items (about 5,400 rows). It is the same for everybody,
-- and no search by any person ever adds, removes or changes a row here.
create table catalogue.releases (
  id smallint primary key,
  label text not null unique,                 -- for example 'usda-everyday-2026-10'
  files jsonb not null,                       -- file names, release dates and SHA-256 checksums
  status text not null check (status in ('loading','ready','current','previous','withdrawn')),
  loaded_at timestamptz not null default now()
);
create unique index releases_one_current on catalogue.releases (status) where status = 'current';

create table catalogue.foods (
  release_id smallint not null references catalogue.releases (id) on delete cascade,
  food_key text not null check (food_key ~ '^fdc-[0-9]{1,12}$'),
  kind text not null check (kind in ('everyday','chain')),
  dataset text not null check (dataset in ('foundation','fndds','sr_legacy')),
  name text not null check (char_length(name) between 1 and 120),
  place text check (char_length(place) between 1 and 80),
  portions jsonb not null default '[]'::jsonb check (jsonb_typeof(portions) = 'array'),
  published_on date not null,
  search_text text not null check (char_length(search_text) <= 300),
  words tsvector generated always as (to_tsvector('pg_catalog.english'::regconfig, search_text)) stored,
  primary key (release_id, food_key)
);
create index foods_words_idx on catalogue.foods using gin (words);
create index foods_typo_idx on catalogue.foods using gin (search_text extensions.gin_trgm_ops);

-- Words of the names in that list, for "Did you mean…". Filled by the same loading job. No word that a person typed is ever added.
create table catalogue.name_words (
  word text primary key check (word ~ '^[a-z]{3,40}$'),
  uses integer not null default 1
);
create index name_words_typo_idx on catalogue.name_words using gin (word extensions.gin_trgm_ops);

-- p_words are single words. Anything but letters and digits is dropped here, so no input can be a malformed search and end up in an error message.
create function public.srv_food_local(p_secret text, p_text text, p_words text[], p_kinds text[], p_limit integer)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare rel catalogue.releases; res jsonb; q tsquery;
begin
  perform private.assert_secret(p_secret);
  select to_tsquery('pg_catalog.english'::regconfig, string_agg(w || ':*', ' & ')) into q
  from (select regexp_replace(lower(x), '[^[:alnum:]]', '', 'g') w from unnest(p_words[1:12]) x) y where w <> '';
  select * into rel from catalogue.releases where status = 'current';
  select coalesce(jsonb_agg(to_jsonb(b)), '[]'::jsonb) into res from (
    select f.food_key, f.kind, f.dataset, f.name, f.place, f.portions, f.published_on, f.search_text
    from catalogue.foods f
    where f.release_id = rel.id and f.kind = any (p_kinds) and f.words @@ q
    order by extensions.similarity(f.search_text, p_text) desc, char_length(f.name), f.food_key limit least(p_limit, 200)) b;
  return jsonb_build_object('release', rel.label, 'foods', res);
end $$;

create function public.srv_food_spelling(p_secret text, p_word text)
returns text language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  return (select w.word from catalogue.name_words w
    where w.word operator(extensions.%) p_word and abs(char_length(w.word) - char_length(p_word)) <= 2
      and extensions.similarity(w.word, p_word) >= 0.35
    order by extensions.similarity(w.word, p_word) desc, w.uses desc, w.word limit 1);
end $$;
```

- `foods`: 5,212 everyday names, as today, with weights, and 227 older chain items. One release at a time, loaded by hand with the founder's yes.
- `published_on` is USDA's date for the record. USDA's weights such as "Quantity not specified" are left out by the loader.
- Left out: nutrients (FL-08), barcode numbers (FL-05), and anything about a person or a search.

## 4. The services, and a person's permission

```sql
-- Everything about the outside services is private. Nothing of it appears in public.feature_flags.
create table private.food_providers (
  provider text primary key check (provider in ('usda','fatsecret')),
  enabled boolean not null default false,
  licence text not null default 'active' check (licence in ('active','terminated')),
  termination_policy text check (termination_policy in ('retain','remove')),   -- what happens to logged facts if the licence ends
  audience text not null default 'test' check (audience in ('test','people')),
  countries text[] not null default '{US}',
  notice_version text not null,
  hour_limit integer not null check (hour_limit > 0),
  second_limit integer not null check (second_limit between 1 and 20),
  person_hour_limit integer not null default 30 check (person_hour_limit > 0),
  health_check boolean not null default false,
  request_ms integer not null check (request_ms between 100 and 10000),        -- how long one request to this service may take
  next_free timestamptz not null default '-infinity',
  blocked_until timestamptz not null default '-infinity',
  failures smallint not null default 0,
  config_revision integer not null default 1,
  constraint food_providers_fatsecret_us check (provider <> 'fatsecret' or countries <@ '{US}'),
  constraint food_providers_people_need_policy check (provider <> 'fatsecret' or audience <> 'people' or termination_policy is not null)
);
-- Every notice that was ever in use. A number is never used twice, so a permission for an earlier text can never become good again.
create table private.food_notices (provider text not null, notice_version text not null, since timestamptz not null default clock_timestamp(), primary key (provider, notice_version));
create function private.food_notice_new() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.notice_version = old.notice_version then return new; end if;
  if exists (select 1 from private.food_notices where provider = new.provider and notice_version = new.notice_version) then raise exception 'NOTICE_USED_BEFORE'; end if;
  insert into private.food_notices (provider, notice_version) values (new.provider, new.notice_version);
  return new;
end $$;
create trigger food_providers_notice before insert or update on private.food_providers for each row execute function private.food_notice_new();
insert into private.food_providers (provider, notice_version, hour_limit, second_limit, request_ms) values
  ('usda', 'usda-food-1', 900, 5, 2500), ('fatsecret', 'fatsecret-food-1', 3000, 5, 1500);

-- One row for each person and service: may their food words go there? A second table keeps every change.
-- The app writes with srv_tx, as everywhere. The rules below hold whatever the app sends.
create table public.food_permissions (
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider in ('usda','fatsecret')),
  purpose text not null default 'food_lookup' check (purpose = 'food_lookup'),
  country text not null,                                     -- where the person lived when they agreed
  notice_version text not null,                              -- which text they agreed to
  granted_at timestamptz not null,
  expires_at timestamptz not null,
  withdrawn_at timestamptz,
  ended_at timestamptz,                                      -- ended for good, by a move or after a restored backup. Only agreeing again helps
  ended_reason text check (ended_reason in ('country_changed','restored')),
  revision integer not null,                                 -- one higher after every change
  primary key (user_id, provider),
  constraint food_permissions_term check (expires_at > granted_at and expires_at <= granted_at + interval '366 days'),
  constraint food_permissions_ended check ((ended_at is null) = (ended_reason is null))
);
create table public.food_permission_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null,
  purpose text not null,
  action text not null check (action in ('granted','withdrawn','ended')),
  notice_version text not null,
  revision integer not null,
  at timestamptz not null default clock_timestamp(),
  unique (user_id, provider, revision)
);
alter table public.food_permissions enable row level security;
alter table public.food_permission_log enable row level security;
create policy food_permissions_owner on public.food_permissions for select to authenticated using ((select auth.uid()) = user_id);
create policy food_permission_log_owner on public.food_permission_log for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.food_permissions, public.food_permission_log from public, anon, authenticated;
grant select on public.food_permissions, public.food_permission_log to authenticated;

-- Sets the times, the country and the revision itself, so that nobody can send them. Agreeing needs the present notice and an allowed country.
-- A row is only given by a clear yes: a new row, or an update that sends a new granted_at. An update that changes nothing gives nothing back, and any other one is refused.
-- Withdrawing always works: from an old tab, from another country, and while the feature is off.
create function private.food_permission_before() returns trigger language plpgsql security definer set search_path = '' as $$
declare p private.food_providers; home text; t timestamptz;
begin
  if tg_op = 'INSERT' then
    if new.withdrawn_at is not null or new.ended_at is not null then raise exception 'PERMISSION_NEVER_GIVEN' using errcode = 'P0006'; end if;
  elsif new.user_id is distinct from old.user_id or new.provider is distinct from old.provider or (new.withdrawn_at is not null and new.granted_at is distinct from old.granted_at) then
    raise exception 'YES_REQUIRED' using errcode = 'P0006';                                     -- another person's row, or yes and no at once
  elsif new.withdrawn_at is not null then                                                       -- taking it back
    if old.withdrawn_at is not null then return old; end if;                                    -- already withdrawn: nothing changes
    perform pg_advisory_xact_lock(hashtextextended('food-person:' || new.user_id::text, 0));    -- waits for a send that is being allowed. srv_food_tx holds it already
    new := old; new.withdrawn_at := clock_timestamp(); new.revision := old.revision + 1;
    return new;
  elsif new.ended_at is not null and new.ended_at is distinct from old.ended_at then            -- a move, or a restored backup. Nobody has to be asked for this
    if old.ended_at is not null or old.withdrawn_at is not null then return old; end if;        -- it has ended already
    home := new.ended_reason; new := old; new.ended_at := clock_timestamp(); new.ended_reason := home; new.revision := old.revision + 1;
    return new;
  elsif new.granted_at is not distinct from old.granted_at then
    if new is not distinct from old then return old; end if;                                    -- only touched: nothing changes
    raise exception 'YES_REQUIRED' using errcode = 'P0006';
  end if;
  -- From here on it is a yes.
  perform pg_advisory_xact_lock(hashtextextended('food-person:' || new.user_id::text, 0));
  t := clock_timestamp();
  select * into p from private.food_providers where provider = new.provider;
  if (select count(*) from public.food_permission_log where user_id = new.user_id and provider = new.provider and action = 'granted' and at > t - interval '24 hours') >= 10 then
    raise exception 'TOO_MANY_CHANGES' using errcode = 'P0006';                                  -- agreeing is limited, withdrawing never
  end if;
  if not p.enabled or p.licence <> 'active' then raise exception 'SERVICE_OFF' using errcode = 'P0006'; end if;           -- no new permission while it is off
  select residence_country into home from public.profiles where user_id = new.user_id;
  if home is null or not (home = any (p.countries)) then raise exception 'NOT_IN_COUNTRY' using errcode = 'P0006'; end if;
  if new.notice_version is distinct from p.notice_version then raise exception 'NOTICE_CHANGED' using errcode = 'P0006'; end if;
  if tg_op = 'UPDATE' then new.revision := old.revision + 1; else new.revision := 1; end if;
  new.country := home; new.granted_at := t; new.expires_at := t + interval '365 days'; new.withdrawn_at := null; new.ended_at := null; new.ended_reason := null;
  return new;
end $$;
create function private.food_permission_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.revision = old.revision then return null; end if;
  insert into public.food_permission_log (user_id, provider, purpose, action, notice_version, revision)
  values (new.user_id, new.provider, new.purpose, case when new.withdrawn_at is not null then 'withdrawn' when new.ended_at is not null then 'ended' else 'granted' end, new.notice_version, new.revision);
  delete from private.food_search_lists where user_id = new.user_id and provider = new.provider;   -- lists belong to the earlier permission
  return null;
end $$;
create trigger food_permissions_before before insert or update on public.food_permissions for each row execute function private.food_permission_before();
create trigger food_permissions_after after insert or update on public.food_permissions for each row execute function private.food_permission_after();

-- A move ends every permission at once, and moving back does not bring it back. Nothing else about profiles changes.
-- The person's lock always comes before the rows of food_permissions: here, in srv_food_tx, and before every send. So a move and a withdrawal at the same moment wait for each other and never block each other.
create function private.food_country_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('food-person:' || new.user_id::text, 0));
  update public.food_permissions set ended_at = clock_timestamp(), ended_reason = 'country_changed' where user_id = new.user_id and ended_at is null and withdrawn_at is null;
  return null;
end $$;
create trigger profiles_food_country after update of residence_country on public.profiles for each row
  when (old.residence_country is distinct from new.residence_country) execute function private.food_country_change();
```

The app writes a permission with `srv_food_tx`, in one step with its save receipt. **Whatever the app sends, the database sets the times, the country and the revision itself.**

**Only a clear yes gives a permission.** An update without a new `granted_at` never does, whoever writes it: a later migration, a repair by hand, a mistake in the code. The time that is sent is not used. It only says "this is a yes".

**A move or a new notice ends a permission for good.** The trigger on `profiles` reacts only to a change of the country, and changes nothing there. No screen of today can change the country after sign-up; staff could.

| The server writes | For |
|---|---|
| `insert` with service and notice | The first yes. Refused while the service is off |
| `update` with `match: { provider, revision }`, `require: true`, **a new `granted_at`** and `withdrawn_at: null` | A later yes. An old tab does not match. Without `granted_at`: refused, `YES_REQUIRED` |
| `update` with `match: { provider }` and any `withdrawn_at` | Withdrawing. It always matches, whatever is switched off. If PostgreSQL ends it because of a mutual wait (`40P01`), the server tries again, up to three times |
| Never `upsert` | It names no revision |

## 5. The yes or no before every request

```sql
-- After the end of a licence nothing new of that service is written down. The meal is saved all the same, with a neutral name.
-- The lock makes a save that is under way and the end of the licence wait for each other.
create function private.food_facts_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock_shared(hashtextextended('food-licence:' || new.provider, 0));
  if new.record_state = 'kept' and (select licence from private.food_providers where provider = new.provider) is distinct from 'active' then
    new.record_state := 'removed'; new.food_key := null; new.version := null; new.name := null; new.original_name := null; new.brand := null; new.place := null;
    new.serving_key := null; new.serving_text := null; new.serving_amount := null; new.serving_unit := null;
  end if;
  return new;
end $$;
create trigger meal_source_facts_guard before insert or update on public.meal_source_facts for each row execute function private.food_facts_guard();

create table private.food_provider_minutes (provider text not null references private.food_providers (provider), minute timestamptz not null, calls integer not null, primary key (provider, minute));
-- Times of a person's wider searches in the last 60 minutes, for both services together. No provider, no words.
create table private.food_person_calls (id bigint generated always as identity primary key, user_id uuid not null references auth.users (id) on delete cascade, at timestamptz not null);
create index food_person_calls_idx on private.food_person_calls (user_id, at);
-- Requests that may still be on their way: who, which service, and the last moment. No words. A row goes when its answer is in, or when its last moment has passed.
create table private.food_open_sends (id bigint generated always as identity primary key, user_id uuid references auth.users (id) on delete cascade, provider text not null, until timestamptz not null);
create index food_open_sends_idx on private.food_open_sends (provider, user_id, until);
create table private.food_denials (hour timestamptz not null, provider text not null, category text not null
  check (category in ('off','permission','stale','country','paused','person_limit','provider_limit','words','origin','retention')), n integer not null, primary key (hour, provider, category));

-- Is this person's permission good at this moment, for this service? The only place that decides it.
create function private.food_permission_state(p_user uuid, p_provider text) returns text language sql stable set search_path = '' as $$
  select coalesce((select case
      when f.withdrawn_at is not null then 'withdrawn'
      when f.ended_reason = 'restored' then 'expired'
      when f.ended_at is not null then f.ended_reason
      when f.expires_at <= clock_timestamp() then 'expired'
      when f.country is distinct from (select residence_country from public.profiles where user_id = p_user) then 'country_changed'
      when f.notice_version <> p.notice_version then 'notice_changed'
      else 'granted' end
    from public.food_permissions f join private.food_providers p on p.provider = f.provider
    where f.user_id = p_user and f.provider = p_provider), 'not_asked')
$$;

-- What the settings screen and a late answer need to know, for both services. Reads only.
create function public.srv_food_state(p_secret text, p_user uuid, p_tester boolean) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  return (select jsonb_agg(jsonb_build_object('provider', p.provider, 'notice', p.notice_version, 'permission', private.food_permission_state(p_user, p.provider),
      'revision', coalesce(f.revision, 0), 'granted_at', f.granted_at, 'expires_at', f.expires_at,
      'settled', not exists (select 1 from private.food_open_sends o where o.user_id = p_user and o.provider = p.provider and o.until > clock_timestamp()),
      'service', case when not p.enabled or p.licence <> 'active' or (p.audience = 'test' and p_tester is not true) then 'off'
        when u.residence_country is null or not (u.residence_country = any (p.countries)) then 'not_in_country'
        when p.blocked_until > clock_timestamp() then 'unavailable' else 'ready' end) order by p.provider desc)
    from private.food_providers p left join public.food_permissions f on f.provider = p.provider and f.user_id = p_user
      left join public.profiles u on u.user_id = p_user);
end $$;

-- Asked immediately before EVERY transmission. One transaction reads the switch, licence, permission, revision, country, pause and all limits.
-- Lock order is always the person first, then the service, so two services can never count the same person twice from one old number.
create function public.srv_food_send_take(p_secret text, p_provider text, p_user uuid, p_revision integer, p_purpose text, p_tester boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare p private.food_providers; country text; st text; t timestamptz; mine integer; person boolean := p_purpose in ('search','page','food'); wait interval; why text; send bigint;
begin
  perform private.assert_secret(p_secret);
  if p_purpose not in ('search','second_try','repeat','page','food','token','brand_list','health_check') then raise exception 'BAD_PURPOSE'; end if;
  if (p_user is null) <> (p_purpose in ('token','brand_list','health_check')) then raise exception 'BAD_PURPOSE'; end if;
  if p_user is not null then perform pg_advisory_xact_lock(hashtextextended('food-person:' || p_user::text, 0)); end if;
  select * into p from private.food_providers where provider = p_provider for update;
  t := clock_timestamp();
  if p.provider is null or not p.enabled or p.licence <> 'active' then why := 'off';
  elsif p_purpose = 'health_check' and not p.health_check then why := 'off';
  elsif p.audience = 'test' and p_user is not null and p_tester is not true then why := 'off';
  elsif not exists (select 1 from private.food_retention_runs r where r.ok and r.at > t - interval '48 hours') then why := 'retention';
  end if;
  if why is null and p_user is not null then
    st := private.food_permission_state(p_user, p_provider);
    select residence_country into country from public.profiles where user_id = p_user;
    if country is null or not (country = any (p.countries)) then why := 'country';
    elsif st <> 'granted' then why := 'permission';
    elsif p_revision is distinct from (select revision from public.food_permissions where user_id = p_user and provider = p_provider) then why := 'stale';
    end if;
  end if;
  if why is null and p.blocked_until > t then why := 'paused'; end if;
  if why is null and person then
    select count(*) into mine from private.food_person_calls where user_id = p_user and at > t - interval '60 minutes';
    if mine >= p.person_hour_limit then why := 'person_limit'; end if;
  end if;
  if why is null and (select coalesce(sum(calls), 0) from private.food_provider_minutes where provider = p_provider and minute > t - interval '61 minutes') >= p.hour_limit then
    why := 'provider_limit';
  end if;
  if why is not null then
    insert into private.food_denials as d (hour, provider, category, n) values (date_trunc('hour', t), p_provider, why, 1)
      on conflict (hour, provider, category) do update set n = d.n + 1;
    return jsonb_build_object('state', why);
  end if;
  wait := p.next_free - t;
  if wait > interval '0' then return jsonb_build_object('state', 'wait', 'ms', ceil(extract(epoch from wait) * 1000)); end if;
  -- One call every 1/(limit - 1) seconds at most, which keeps any single second at or under the limit.
  update private.food_providers set next_free = t + make_interval(secs => 1.0 / greatest(p.second_limit - 1, 1)) where provider = p_provider;
  insert into private.food_provider_minutes as m (provider, minute, calls) values (p_provider, date_trunc('minute', t), 1)
    on conflict (provider, minute) do update set calls = m.calls + 1;
  if person then insert into private.food_person_calls (user_id, at) values (p_user, t); end if;
  -- This yes is good for one second. Then the request must have started, and it must end within the time of this service. Half a second is added for slow clocks and timers.
  insert into private.food_open_sends (user_id, provider, until) values (p_user, p_provider, t + interval '1500 milliseconds' + make_interval(secs => p.request_ms / 1000.0)) returning id into send;
  return jsonb_build_object('state', 'ok', 'send', send, 'start_ms', 1000, 'request_ms', p.request_ms);
end $$;

-- Called after every request, also after one that was never started. From then on nothing of it is on its way.
create function public.srv_food_send_report(p_secret text, p_provider text, p_result text, p_send bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  if p_send is not null then delete from private.food_open_sends where id = p_send and provider = p_provider; end if;
  if p_result = 'ok' then update private.food_providers set failures = 0 where provider = p_provider and failures > 0;
  elsif p_result = 'too_many' then update private.food_providers set blocked_until = clock_timestamp() + interval '1 hour', failures = 0 where provider = p_provider;
  elsif p_result = 'failed' then
    update private.food_providers set blocked_until = case when failures >= 2 then clock_timestamp() + interval '2 minutes' else blocked_until end,
      failures = case when failures >= 2 then 0 else failures + 1 end where provider = p_provider;
  elsif p_result <> 'nothing' then raise exception 'BAD_RESULT'; end if;
end $$;

-- How many milliseconds until nothing can be on its way any more. 0: nothing is. Without a person: for the whole service, after it was switched off or its licence ended.
create function public.srv_food_open_ms(p_secret text, p_provider text, p_user uuid) returns integer language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  return (select greatest(coalesce(ceil(extract(epoch from max(until) - clock_timestamp()) * 1000), 0), 0)::integer from private.food_open_sends
    where provider = p_provider and (p_user is null or user_id = p_user));
end $$;
```

**How a withdrawal knows when to answer.** Each yes gets a row in `food_open_sends` with its last moment: one second to start, the time limit of the service, and half a second for slow timers. The gateway counts
its second from before it asked, so for a running server its own end is never later than the row. The row goes when the answer is in. Withdrawing first stores the withdrawal, then reads `srv_food_state` until `settled` is true. **If the permission is no longer withdrawn, because the person has allowed it again in another tab, it
stops waiting** and answers with the present state (IR-07). Switching a service off and the end of a licence ask `srv_food_open_ms` for everybody. What this can promise, and what not: [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 3.

## 6. One person's search lists

```sql
-- A person's own USDA result lists. They serve this account only, end after at most 7 days, and reading never extends them.
-- There is no table for FatSecret results, and this one refuses them.
create table private.food_search_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider = 'usda'),
  fingerprint bytea not null check (octet_length(fingerprint) = 32),   -- keyed with the account, so equal searches of two people look different
  auth_revision integer not null,
  total integer not null check (total >= 0),
  created_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null,
  unique (user_id, fingerprint),
  constraint food_search_lists_term check (expires_at > created_at and expires_at <= created_at + interval '7 days')
);
create index food_search_lists_expiry_idx on private.food_search_lists (expires_at);
create table private.food_search_pages (
  list_id uuid not null references private.food_search_lists (id) on delete cascade,
  page_no smallint not null check (page_no between 1 and 4),
  foods jsonb not null check (jsonb_typeof(foods) = 'array' and jsonb_array_length(foods) <= 100 and pg_column_size(foods) <= 65536),
  primary key (list_id, page_no),
  constraint food_search_pages_no_restricted check (not (foods @? '$.** ? (@.source == "fatsecret" || @.key like_regex "^fs-" flag "i")'))
);
-- The end of a list can never be moved.
create function private.food_list_fixed() returns trigger language plpgsql set search_path = '' as $$ begin raise exception 'LIST_IS_FIXED'; end $$;
create trigger food_search_lists_fixed before update on private.food_search_lists for each row execute function private.food_list_fixed();

create function public.srv_food_list_get(p_secret text, p_user uuid, p_fingerprint bytea, p_list uuid, p_revision integer, p_pages integer)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare l private.food_search_lists; res jsonb; n integer;
begin
  perform private.assert_secret(p_secret);
  if private.food_permission_state(p_user, 'usda') <> 'granted' then return null; end if;
  select * into l from private.food_search_lists where user_id = p_user and fingerprint = p_fingerprint and (p_list is null or id = p_list)
    and expires_at > clock_timestamp() and auth_revision = p_revision
    and auth_revision = (select revision from public.food_permissions where user_id = p_user and provider = 'usda');
  if l.id is null then return null; end if;
  select coalesce(jsonb_agg(e.f order by g.page_no, e.o), '[]'::jsonb), count(distinct g.page_no) into res, n
  from private.food_search_pages g left join lateral jsonb_array_elements(g.foods) with ordinality e (f, o) on true where g.list_id = l.id and g.page_no <= p_pages and e.f is not null;
  return jsonb_build_object('list', l.id, 'total', l.total, 'pages', (select count(*) from private.food_search_pages where list_id = l.id and page_no <= p_pages), 'expires_at', l.expires_at, 'foods', res);
end $$;

-- Saves a page only while the same permission is still good. A late answer after a withdrawal is thrown away here.
create function public.srv_food_list_put(p_secret text, p_user uuid, p_fingerprint bytea, p_list uuid, p_revision integer, p_page integer, p_total integer, p_foods jsonb, p_days integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare l private.food_search_lists; t timestamptz; rule text; code text;
begin
  perform private.assert_secret(p_secret);
  perform pg_advisory_xact_lock(hashtextextended('food-person:' || p_user::text, 0));
  if private.food_permission_state(p_user, 'usda') <> 'granted'
    or p_revision is distinct from (select revision from public.food_permissions where user_id = p_user and provider = 'usda') then return jsonb_build_object('state', 'dropped'); end if;
  t := clock_timestamp();                       -- one reading for start and end, or the end could lie a moment beyond 7 days
  if p_page = 1 then
    delete from private.food_search_lists where user_id = p_user and fingerprint = p_fingerprint;
    insert into private.food_search_lists (user_id, provider, fingerprint, auth_revision, total, created_at, expires_at)
    values (p_user, 'usda', p_fingerprint, p_revision, p_total, t, t + make_interval(days => p_days)) returning * into l;
    delete from private.food_search_lists where id in (select id from private.food_search_lists where user_id = p_user order by created_at desc, id offset 20);
  else
    select * into l from private.food_search_lists where id = p_list and user_id = p_user and fingerprint = p_fingerprint and auth_revision = p_revision and expires_at > clock_timestamp();
    if l.id is null or not exists (select 1 from private.food_search_pages where list_id = l.id and page_no = p_page - 1) then return jsonb_build_object('state', 'changed'); end if;
  end if;
  insert into private.food_search_pages (list_id, page_no, foods) values (l.id, p_page, p_foods) on conflict (list_id, page_no) do nothing;
  return jsonb_build_object('state', 'stored', 'list', l.id, 'expires_at', l.expires_at);
exception when integrity_constraint_violation or data_exception then                      -- only the rule's name, never the foods
  get stacked diagnostics rule = constraint_name, code = returned_sqlstate;
  raise exception 'REFUSED %', coalesce(nullif(rule, ''), 'value') using errcode = code;
end $$;
```

| Topic | Rule |
|---|---|
| Fingerprint | HMAC-SHA256 of the cleaned words, the kind and the method's version, with a key made from the server secret **and the account** |
| What a list row holds | Number, name, brand, package, serving, dates, and which groups the label suggests asking about. **Not the label's text** |
| Why the locks are right | Every function takes the person's lock first, then the service's row. The order is always the same, so two calls cannot block each other for good |
| A person's withdrawal and a list being saved | Both take the person's lock. Whichever comes second sees the other, so no list survives a withdrawal |

## 7. Care, records, and the end of a licence

```sql
-- Who changed a service, and when. No column can hold words, foods or a person's activity.
create table private.food_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default clock_timestamp(),
  event text not null check (event in ('provider_enabled','provider_disabled','provider_config','licence_ended','credential_rotated','retention_failed')),
  provider text check (provider in ('usda','fatsecret')),
  actor uuid,
  config_revision integer,
  credential_id text check (credential_id ~ '^[a-z0-9-]{1,40}$')
);
create table private.food_retention_runs (id bigint generated always as identity primary key, at timestamptz not null default clock_timestamp(), ok boolean not null, ms integer not null, removed integer not null);

-- Runs every hour from the database's own schedule, whether or not anybody uses the app.
create function private.food_retention_run() returns jsonb language plpgsql security definer set search_path = '' as $$
declare t0 timestamptz := clock_timestamp(); n integer; total integer := 0; good boolean := true; job text;
begin
  foreach job in array array[
    'delete from private.food_search_lists where expires_at <= clock_timestamp()',
    'delete from private.food_open_sends where until <= clock_timestamp()',
    'delete from private.food_person_calls where at <= clock_timestamp() - interval ''60 minutes''',
    'delete from private.food_provider_minutes where minute <= clock_timestamp() - interval ''2 hours''',
    'delete from public.command_log where expires_at <= clock_timestamp()',
    'delete from private.food_denials where hour <= clock_timestamp() - interval ''30 days''',
    'delete from private.food_audit where at <= clock_timestamp() - interval ''400 days''',
    'delete from private.food_retention_runs where at <= clock_timestamp() - interval ''90 days'''] loop
    begin execute job; get diagnostics n = row_count; total := total + n;
    exception when others then good := false; end;                                     -- one failing step never stops the others
  end loop;
  insert into private.food_retention_runs (ok, ms, removed) values (good, extract(milliseconds from clock_timestamp() - t0)::integer, total);
  if not good then insert into private.food_audit (event) values ('retention_failed'); end if;
  return jsonb_build_object('ok', good, 'removed', total);
end $$;
create function public.srv_food_retention(p_secret text, p_run boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  if p_run then perform private.food_retention_run(); end if;
  return (select jsonb_build_object('last_ok', (select max(at) from private.food_retention_runs where ok), 'overdue', not exists (select 1 from private.food_retention_runs where ok and at > clock_timestamp() - interval '3 hours'),
    'expired_left', (select count(*) from private.food_search_lists where expires_at <= clock_timestamp()) + (select count(*) from public.command_log where expires_at <= clock_timestamp())));
end $$;

create function public.srv_food_provider_set(p_secret text, p_provider text, p_enabled boolean, p_actor uuid) returns integer language plpgsql security definer set search_path = '' as $$
declare r integer;
begin
  perform private.assert_secret(p_secret);
  if p_actor is null then raise exception 'ACTOR_REQUIRED'; end if;
  update private.food_providers set enabled = p_enabled, config_revision = config_revision + 1 where provider = p_provider and (licence = 'active' or not p_enabled) returning config_revision into r;
  if r is null then raise exception 'NOT_ALLOWED'; end if;
  insert into private.food_audit (event, provider, actor, config_revision) values (case when p_enabled then 'provider_enabled' else 'provider_disabled' end, p_provider, p_actor, r);
  return r;
end $$;

-- The same as srv_tx, for food logging. If the database refuses a row, only the name of the broken rule comes out.
-- PostgreSQL would otherwise write the whole refused row, with the food names in it, into its own error log.
create function public.srv_food_tx(p_secret text, p_user uuid, p_ops jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare rule text; code text; res jsonb;
begin
  perform private.assert_secret(p_secret);
  if p_ops @> '[{"table":"food_permissions"}]' then perform pg_advisory_xact_lock(hashtextextended('food-person:' || p_user::text, 0)); end if;      -- before any row, see part 4
  perform set_config('bloat.food_writer', 'on', true);        -- this version keeps the details of items, so it may remove one
  set constraints public.meal_items_meal_id_position_key deferred;
  res := public.srv_tx(p_secret, p_user, p_ops);
  set constraints all immediate;                              -- all rules are checked here, so that a refusal also comes out without any name
  return res;
exception when integrity_constraint_violation or data_exception then
  get stacked diagnostics rule = constraint_name, code = returned_sqlstate;
  raise exception 'REFUSED %', coalesce(nullif(rule, ''), 'value') using errcode = code;
end $$;

-- The licence of a service has ended. Not for an outage, a withdrawal, a switch or a move to another country: those never touch a logged meal.
create function public.srv_food_licence_end(p_secret text, p_provider text, p_actor uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p private.food_providers; items integer := 0; titles integer := 0;
begin
  perform private.assert_secret(p_secret);
  if p_actor is null then raise exception 'ACTOR_REQUIRED'; end if;
  perform pg_advisory_xact_lock(hashtextextended('food-licence:' || p_provider, 0));       -- waits for saves under way, and new ones wait for this
  select * into p from private.food_providers where provider = p_provider for update;
  if p.termination_policy is null then raise exception 'NO_POLICY'; end if;
  update private.food_providers set enabled = false, licence = 'terminated', config_revision = config_revision + 1 where provider = p_provider;
  delete from private.food_search_lists where provider = p_provider;
  if p.termination_policy = 'remove' then
    select count(item_id), count(*) - count(item_id) into items, titles from public.meal_source_facts where provider = p_provider and record_state = 'kept';
    update public.meal_source_facts set record_state = 'removed', food_key = null, version = null, name = null, original_name = null, brand = null, place = null,
      serving_key = null, serving_text = null, serving_amount = null, serving_unit = null where provider = p_provider and record_state = 'kept';
  end if;
  insert into private.food_audit (event, provider, actor, config_revision) values ('licence_ended', p_provider, p_actor, p.config_revision + 1);
  return jsonb_build_object('policy', p.termination_policy, 'items', items, 'titles', titles);
end $$;

-- FatSecret's facts of some meals of one person, for the server only. It puts the credit beside them.
create function public.srv_food_facts(p_secret text, p_user uuid, p_meals uuid[]) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  return (select coalesce(jsonb_agg(to_jsonb(f) - 'user_id' - 'created_at'), '[]'::jsonb) from public.meal_source_facts f where f.user_id = p_user and f.meal_id = any (p_meals[1:500]));
end $$;

revoke all on all tables in schema private from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'srv\_food\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.name);
    execute format('grant execute on function %s to anon', f.name);     -- each one checks the server secret first
  end loop;
end $$;
```

## 8. The clock

```sql
-- Needs the pg_cron extension. Not part of the local trial, because the trial database does not have it.
create extension if not exists pg_cron;
select cron.schedule('bloat-food-retention', '7 * * * *', $$select private.food_retention_run()$$);
select private.food_retention_run();   -- the first run, so that the services are not blocked for want of one
```

`pg_cron` is an extension that Supabase offers. Using it is a change to the hosted project, so it needs its own yes (FL-34). `pg_cron` writes each run into `cron.job_run_details`, which needs a small clean-up of its own. If it is refused, a scheduled call from outside to
`srv_food_retention` could do the same. **Without any clock the services stay closed.**

## 9. People's own foods, favorites and saved meals

```sql
create table public.custom_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  brand text check (char_length(brand) between 1 and 120),
  place text check (char_length(place) between 1 and 80),
  serving_text text check (char_length(serving_text) between 1 and 60),
  serving_amount numeric check (serving_amount > 0 and serving_amount <= 10000),
  serving_unit text check (serving_unit in ('g','ml')),
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  unique (id, user_id),
  constraint custom_foods_serving_pair check ((serving_amount is null) = (serving_unit is null))
);
create index custom_foods_user_idx on public.custom_foods (user_id, created_at desc, id);

-- Favorites and saved meals can never hold a FatSecret food. The database refuses it, whatever the code does.
create table public.favorite_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  catalogue_key text check (catalogue_key !~* '^fs-'),
  catalogue_version text,
  source text check (source in ('bloat','usda')),
  custom_food_id uuid,
  name text not null check (char_length(name) between 1 and 120),
  brand text check (char_length(brand) between 1 and 120),
  place text check (char_length(place) between 1 and 80),
  package_text text check (char_length(package_text) between 1 and 80),
  serving_text text check (char_length(serving_text) between 1 and 60),
  serving_amount numeric check (serving_amount > 0),
  serving_unit text check (serving_unit in ('g','ml')),
  created_at timestamptz not null default now(),
  constraint favorite_foods_one_food check ((catalogue_key is null) <> (custom_food_id is null)),
  constraint favorite_foods_catalogue_pair check ((catalogue_key is null) = (catalogue_version is null)),
  constraint favorite_foods_source_pair check ((catalogue_key is null) = (source is null)),
  constraint favorite_foods_serving_pair check ((serving_amount is null) = (serving_unit is null)),
  unique (user_id, catalogue_key),
  unique (user_id, custom_food_id),
  foreign key (custom_food_id, user_id) references public.custom_foods (id, user_id) on delete cascade
);

create table public.saved_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  items jsonb not null,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  constraint saved_meals_items_shape check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 12 and pg_column_size(items) <= 32768),
  -- At any depth: no mark of FatSecret, and no pointer to a logged food. The server looks a logged food up and writes down what it is, so that this rule can see it.
  constraint saved_meals_no_restricted check (not (items @? '$.** ? (@.source == "fatsecret" || @.keep == "meals_only" || @.from == "logged" || @.key like_regex "^fs-" flag "i")'))
);
create index saved_meals_user_idx on public.saved_meals (user_id, created_at desc, id);

-- The number of own foods, favorites and saved meals is checked in the same transaction, one save at a time for each person.
create function private.food_quota() returns trigger language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('food-quota:' || new.user_id::text, 0));
  execute format('select count(*) from public.%I where user_id = $1', tg_table_name) into n using new.user_id;
  if n >= tg_argv[0]::integer then raise exception 'LIMIT_REACHED %', tg_table_name using errcode = 'P0005'; end if;
  return new;
end $$;
create trigger custom_foods_quota before insert on public.custom_foods for each row execute function private.food_quota('500');
create trigger favorite_foods_quota before insert on public.favorite_foods for each row execute function private.food_quota('200');
create trigger saved_meals_quota before insert on public.saved_meals for each row execute function private.food_quota('100');

alter table public.custom_foods enable row level security;
alter table public.favorite_foods enable row level security;
alter table public.saved_meals enable row level security;
create policy custom_foods_owner on public.custom_foods for select to authenticated using ((select auth.uid()) = user_id);
create policy favorite_foods_owner on public.favorite_foods for select to authenticated using ((select auth.uid()) = user_id);
create policy saved_meals_owner on public.saved_meals for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.custom_foods, public.favorite_foods, public.saved_meals from public, anon, authenticated;
grant select on public.custom_foods, public.favorite_foods, public.saved_meals to authenticated;
```

- Free (FL-10, FL-20). A saved meal's `items` are checked by the server on every save, and hold no ingredient answers.
- Each saved item keeps its own copy of the food, so a saved meal can always be read and used in full.
- **An item never points to a logged meal.** The server looks a food from the history up by its number, and stores what it is: a food of our list or USDA with its source, or typed words. FatSecret's is refused. A pointer would hide the source from the database's rule.
- **Pro's saved recipes** (`saved_dishes`) are not changed. A meal named after a FatSecret food cannot become one: the server refuses it, and the meal's own name is neutral anyway.

## 10. The existing meal tables

```sql
set local lock_timeout = '5s';               -- give up rather than hold the meal tables if something else is using them

alter table public.meals
  add column meal_label text check (meal_label in ('breakfast','lunch','dinner','snack'));

alter table public.meal_items
  add column source text check (source in ('bloat','usda','fatsecret')),               -- null: the person's own words, or a meal from before
  add column keep text check (keep in ('anywhere','meals_only')),
  add column own_name boolean not null default false,                                  -- true: the person gave a FatSecret food a name of their own
  add column brand text check (char_length(brand) between 1 and 120),
  add column place text check (char_length(place) between 1 and 80),
  add column package_text text check (char_length(package_text) between 1 and 80),
  add column amount_count numeric check (amount_count > 0 and amount_count <= 10000),
  add column amount_unit text check (amount_unit in
    ('servings','g','oz','cups','pieces','slices','bowls','plates','cans_or_bottles','packages','fl_oz','ml')),
  add column serving_key text check (char_length(serving_key) between 1 and 40),       -- the provider's number for the chosen serving
  add column serving_text text check (char_length(serving_text) between 1 and 60),
  add column serving_amount numeric check (serving_amount > 0),
  add column serving_unit text check (serving_unit in ('g','ml')),
  add column group_no smallint check (group_no between 1 and 12),
  add column group_name text check (char_length(group_name) between 1 and 120),
  add column part_amount text check (part_amount in ('light','regular','extra','half','double','not_sure')),
  add column left_out text[] not null default '{}' check (cardinality(left_out) <= 12),
  add column custom_food_id uuid,
  add constraint meal_items_amount_pair check ((amount_count is null) = (amount_unit is null)),
  add constraint meal_items_serving_pair check ((serving_amount is null) = (serving_unit is null)),
  add constraint meal_items_group_pair check ((group_no is null) = (group_name is null)),
  add constraint meal_items_source_facts check ((source is null) = (keep is null)),
  -- Nothing of FatSecret stands in this table. The item holds the mark, the person's own amounts and notes, and a neutral name.
  -- So everything that reads names without knowing about sources (an older tab, an older version, a shortcut, a check by AI) gets the neutral name.
  add constraint meal_items_no_fatsecret_key check (catalogue_key is null or catalogue_key !~* '^fs-'),
  add constraint meal_items_fatsecret_neutral check (source is distinct from 'fatsecret' or (keep = 'meals_only' and catalogue_key is null
    and num_nonnulls(brand, place, package_text, serving_key, serving_text, serving_amount, serving_unit) = 0
    and (own_name or name = 'Food with a hidden name'))),
  -- Two foods can change places in one step, so that a food is moved and never deleted and written again.
  drop constraint meal_items_meal_id_position_key,
  add constraint meal_items_meal_id_position_key unique (meal_id, position) deferrable initially immediate,
  add constraint meal_items_id_meal_user_key unique (id, meal_id, user_id),            -- so that facts can only belong to a food of the same meal
  add constraint meal_items_own_name check (not own_name or source is not distinct from 'fatsecret'),
  add constraint meal_items_custom_food_fk foreign key (custom_food_id, user_id)
    references public.custom_foods (id, user_id) on delete set null (custom_food_id);
create index meal_items_custom_food_idx on public.meal_items (custom_food_id) where custom_food_id is not null;
create index meal_items_restricted_idx on public.meal_items (source) where source = 'fatsecret';

-- The only place where the server writes FatSecret's facts: what a person logged, and a meal name taken from it (item_id is null).
create table public.meal_source_facts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  meal_id uuid not null,
  item_id uuid,
  provider text not null check (provider = 'fatsecret'),
  record_state text not null default 'kept' check (record_state in ('kept','removed')),     -- removed: taken out after the licence ended
  food_key text check (food_key ~ '^fs-[0-9]{1,15}$'),
  version text check (char_length(version) between 1 and 40),
  name text check (char_length(name) between 1 and 300),                -- as shown, also after the person changed a name that was filled in
  original_name text check (char_length(original_name) between 1 and 300),   -- as FatSecret gave it
  brand text check (char_length(brand) between 1 and 120),
  place text check (char_length(place) between 1 and 80),
  serving_key text check (char_length(serving_key) between 1 and 40),
  serving_text text check (char_length(serving_text) between 1 and 60),
  serving_amount numeric check (serving_amount > 0),
  serving_unit text check (serving_unit in ('g','ml')),
  created_at timestamptz not null default now(),
  constraint meal_source_facts_one unique nulls not distinct (meal_id, item_id),
  constraint meal_source_facts_state check (case record_state when 'kept' then num_nulls(name, original_name, food_key) = 0
    else num_nonnulls(food_key, version, name, original_name, brand, place, serving_key, serving_text, serving_amount, serving_unit) = 0 end),
  foreign key (meal_id, user_id) references public.meals (id, user_id) on delete cascade,
  foreign key (item_id, meal_id, user_id) references public.meal_items (id, meal_id, user_id) on delete cascade
);
create index meal_source_facts_user_idx on public.meal_source_facts (user_id);
create index meal_source_facts_item_idx on public.meal_source_facts (item_id) where item_id is not null;
alter table public.meal_source_facts enable row level security;
revoke all on public.meal_source_facts from public, anon, authenticated;      -- no browser reads it, not even the owner's: a name must never come without its credit

-- Checked at the end of every save, for the meal as it is now and, if a row was moved, for the meal it came from:
-- facts belong to FatSecret foods, every FatSecret food has them, and the exact name stands in no other text of the meal and its foods.
-- Not compared: the name of a food with a number of USDA or of our own list (catalogue_key), however it was picked. Without a number it is compared, whatever its mark says; brands, restaurants and ingredients, which can rightly be the same word;
-- and everything outside the meal (own foods, favorites, saved meals, recipes).
-- The server sees to all of this. The rule is there for the day on which the server has a fault.
create function private.food_facts_consistent() returns trigger language plpgsql security definer set search_path = '' as $$
declare n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end; o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end; part text := case when tg_table_name = 'meals' then 'id' else 'meal_id' end; m uuid;
begin
  for m in select x.id from public.meals x where x.id in ((n->>part)::uuid, (o->>part)::uuid) loop
    if exists (select 1 from public.meal_source_facts f join public.meal_items i on i.id = f.item_id where f.meal_id = m and i.source is distinct from 'fatsecret')
      or exists (select 1 from public.meal_items i where i.meal_id = m and i.source = 'fatsecret' and not exists (select 1 from public.meal_source_facts f where f.item_id = i.id)) then
      raise exception 'FACTS_AND_FOOD_DIFFER' using errcode = 'P0008';
    end if;
    if exists (select 1 from public.meal_source_facts f where f.meal_id = m and f.record_state = 'kept' and lower(btrim(f.original_name)) in (
        select lower(btrim(t.x)) from public.meals z, unnest(array[z.dish_text, z.dish_entry_text]) t (x) where z.id = m
        union all select lower(btrim(t.x)) from public.meal_items i, unnest(array[case when i.catalogue_key is null then i.name end, i.group_name] || i.left_out) t (x) where i.meal_id = m))
      -- What the person first typed belongs to a name of their own or of our own list. A name taken from FatSecret has none.
      or exists (select 1 from public.meals z join public.meal_source_facts f on f.meal_id = z.id and f.item_id is null where z.id = m and z.dish_entry_text is not null) then
      raise exception 'PROVIDER_NAME_OUTSIDE' using errcode = 'P0008';
    end if;
  end loop;
  return null;
end $$;
create constraint trigger meal_source_facts_consistent after insert or update or delete on public.meal_source_facts deferrable initially deferred for each row execute function private.food_facts_consistent();
create constraint trigger meal_items_consistent after insert or update of meal_id, name, source, catalogue_key, group_name, left_out on public.meal_items deferrable initially deferred for each row execute function private.food_facts_consistent();
create constraint trigger meals_consistent after update of dish_text, dish_entry_text on public.meals deferrable initially deferred for each row execute function private.food_facts_consistent();

-- A FatSecret food never turns into the person's own words in place. Its mark goes with the item itself, or when another food is picked for it.
create function private.food_mark_stays() returns trigger language plpgsql set search_path = '' as $$ begin raise exception 'MARK_STAYS' using errcode = 'P0008'; end $$;
create trigger meal_items_mark before update of source on public.meal_items for each row
  when (old.source = 'fatsecret' and new.source is null and new.custom_food_id is null) execute function private.food_mark_stays();

-- An older version of the app replaces all items of a meal when one is changed, and would lose their sources, amounts, groups and notes without a word.
-- It is stopped instead: nothing is saved, nothing is lost. Deleting a whole meal or an account still works.
create function private.food_history_guard() returns trigger language plpgsql set search_path = '' as $$
begin
  if (num_nonnulls(old.source, old.brand, old.place, old.package_text, old.amount_count, old.serving_text, old.serving_amount, old.group_no, old.part_amount, old.custom_food_id) > 0
      or old.left_out <> '{}') and pg_trigger_depth() = 1 and current_setting('bloat.food_writer', true) is distinct from 'on' then
    raise exception 'OLD_VERSION_WOULD_LOSE_DETAILS' using errcode = 'P0007';
  end if;
  return old;
end $$;
create trigger meal_items_history before delete on public.meal_items for each row execute function private.food_history_guard();

alter table public.meal_ingredients
  drop constraint meal_ingredients_source_label_check,
  add constraint meal_ingredients_source_label_check
    check (source_label in ('seen_in_photo','usually_in_recipe','on_label'));

-- Save records of enhanced meals hold a short receipt, never the meal, and end by themselves. Records of today keep null and are untouched.
alter table public.command_log
  add column expires_at timestamptz,
  add column resource_id uuid,
  -- A receipt can hold the kind of record, its number and its revision. Nothing else, and for 24 hours at most.
  add constraint command_log_receipt_only check (expires_at is null or (expires_at <= created_at + interval '24 hours' and (response is null or (jsonb_typeof(response) = 'object'
    and response - 'type' - 'id' - 'revision' = '{}'::jsonb and coalesce(response->>'type', '') in ('meal','custom_food','favorite','saved_meal','permission')
    and coalesce(response->>'id', '') ~ '^([0-9a-f-]{36})?$' and coalesce(response->>'revision', '') ~ '^[0-9]{0,9}$'))));
-- The database sets both times itself. The app only says that it is a receipt, by sending any end at all.
create function private.food_receipt_times() returns trigger language plpgsql set search_path = '' as $$
begin new.created_at := clock_timestamp(); new.expires_at := new.created_at + interval '24 hours'; return new; end $$;
create trigger command_log_receipt before insert on public.command_log for each row when (new.expires_at is not null) execute function private.food_receipt_times();
-- A saved receipt is never changed. It can only be deleted.
create function private.food_receipt_fixed() returns trigger language plpgsql set search_path = '' as $$ begin raise exception 'RECEIPT_IS_FIXED'; end $$;
create trigger command_log_receipt_fixed before update on public.command_log for each row when (old.expires_at is not null or new.expires_at is not null) execute function private.food_receipt_fixed();
create index command_log_expiry_idx on public.command_log (expires_at) where expires_at is not null;
```

| Column | Meaning |
|---|---|
| `meals.meal_label` | Breakfast, lunch, dinner, snack, or empty |
| `meals.dish_text` | As today. "Meal with a hidden name" if the name was filled in from a FatSecret food |
| `source`, `keep` | Where an item comes from, and where it may go. Both empty for the person's own words |
| `name` | As today. "Food with a hidden name" for a FatSecret food, or the name the person wrote anew (`own_name`) |
| **`meal_source_facts`** | **The one place for FatSecret's facts:** number, serving number, the name as shown (`name`) and as FatSecret gave it (`original_name`), brand, restaurant, serving, and its state. One row for a food, one for a meal's name. **No browser can read it** |
| `catalogue_key`, `catalogue_version` | Already there. For USDA and our own list only, for example `fdc-…` with `usda:2026-04-23` |
| `brand`, `place`, `package_text`, `serving_*` | The meal's own copy of USDA's facts, taken by the server. Never trusted from the browser |
| `amount_count`, `amount_unit` | What the person entered. Nothing is converted before saving |
| `group_no`, `group_name` | Parts of one restaurant meal. There is no row for the bowl itself, so nothing is counted twice |
| `part_amount`, `left_out` | Light to double. Notes such as "pickles", never read as "Didn't have" |
| `meals.dish_entry_text` | Already there: what the person first typed, before picking one of our own dish names. **Empty if the meal's name comes from FatSecret.** It is in today's answers and in the export |
| `custom_food_id` | Link to an own food, emptied if that food is deleted |
| `source_label = 'on_label'` | The question came from a label. The answer is still the person's (FL-22) |
| `command_log.expires_at`, `resource_id` | Set for the new receipts only. The app says that it is a receipt, and the database sets the end |

### Rules the database checks at the end of every save

1. Facts belong to a FatSecret food of the same meal and person.
2. Every FatSecret food has its facts.
3. FatSecret's exact name stands in no other text of that meal: not in its name, not in `dish_entry_text`, and not in the name, group or notes of a typed food.
4. A meal whose name was taken from FatSecret has no `dish_entry_text`.

They are checked for the meal as it is, and for the one a row was moved from. Two more rules hold at once: a FatSecret food never becomes own words in place, and a saved receipt is never changed.

**What the database does not compare, on purpose:**

| Where the exact name could still stand | Why not compared | What stops it |
|---|---|---|
| A food **with a number** of USDA or of our own list (`catalogue_key`) in the same meal, picked in the new way or as today's app does it | It can rightly have the same name. The number says whose name it is | **Without a number the name is compared,** whatever the mark `source` says. So the server always writes the number |
| Brand, restaurant, ingredient names | They can rightly be the same word, for example "Rice" | The server fills in brands only for USDA. Ingredients are the person's own words, or come from the check by AI, which never gets such a name |
| **Own foods, favorites, saved meals, Pro's recipes** | A person may type any dish by hand. The database cannot know where words come from | No call turns a FatSecret food into one of these. The server refuses it (`NOT_KEEPABLE`) |
| A changed or longer form of the name, anywhere | It cannot be recognized | The origin: [API-CONTRACT.md](API-CONTRACT.md), section 8 |

The server sees to all rules itself, so a person never meets them. They are there for the day on which the server has a fault. **Tried with thousands of random saves:** the database accepted every one the server makes, and no exact name stood outside.

### Reading a meal

| The meal holds | A row in `meal_source_facts` | A call that names the contract shows | Any other call shows |
|---|---|---|---|
| The neutral name | `kept` | The real name, with the credit | The neutral name |
| The neutral name | `removed` | "Food from a closed source" | The neutral name |
| The neutral name | None (should not happen) | The neutral name | The neutral name |
| Any other name | | That name | That name |

### Rules that must not change

- `exposure.ts` needs no change. A group counts as not had only when every item says so, or the whole meal does.
- These meals keep `ai_check_status = 'manual'`, never "checked". "Checked" would make unlisted groups count as "not had".
- **An amount never sets `portion`** (FL-07). Only the person's Small, Medium or Large feeds the large-meal comparison.
- Old rows are not rewritten or matched to foods afterwards.
- The day and today answers read every column of `meals`. While the switch is off, the server must leave the new ones out, so that existing answers stay exactly the same (test C-03).

**Checked on 26 December 2026:** the app's own analysis code, unchanged, was given 4,000 made-up days twice: once with old-style
meals, once with new details filled in. All 56,000 results were the same.

## 11. Export and deletion

| Topic | Rule |
|---|---|
| Export | Add `custom_foods`, `favorite_foods`, `saved_meals`, `food_permissions`, `food_permission_log` and `meal_source_facts` to `EXPORT_TABLES` and `EXPORT_KEYS`. The version becomes `bloat-export-3` |
| FatSecret foods in the export | Until question 3 is answered: the item with the person's amount and answers, under the neutral name. The rows of `meal_source_facts` come with their dates and state, and `"withheld": "provider_licence"` instead of the facts |
| Search lists, times of searches, open requests, receipts | Not in the export: short-lived working data. **For the security agent to confirm** |
| The export is the one answer that changes with the switch off | It gains empty tables and columns. Leaving a person's data out would be worse |
| Account deletion | `srv_delete_account` removes everything through the user link, also lists, times and permissions. Tested |

## 12. Who owns what

| Data | Where | Who can read it | Who can write it |
|---|---|---|---|
| Meals, items, answers, own foods, favorites, saved meals, permissions | `public` | The person | Server, through `srv_food_tx` |
| FatSecret's facts of logged meals | `public` | **Server only.** The person sees them in the app, with the credit | Server, through `srv_food_tx` |
| The small list | `catalogue` | Server only | Loading job only |
| Search lists | `private` | Server only, for that person | Server only |
| Services, limits, counters, audit, clean-up | `private` | Server only | Server only |

## 13. Size

| Part | Size |
|---|---:|
| Small list, 5,212 foods | 1.9 MB (measured on 23 December) |
| One search list with one page of about 48 foods | 4.6 KB (measured on 26 December) |
| 1,000 people with all 20 lists full | About 90 MB (calculated) |
| 3,000 people with 5 lists each | About 70 MB (calculated) |

The Free plan holds 500 MB. If space gets short, lists can end after 1 day instead of 7, or 10 can be kept instead of 20, for everybody alike. **Never by pushing out
another person's list.** That plan has no backups, and pauses a project after a week without use. Both matter more once real people depend on it.

## 14. Undoing it

First choice: switch the feature off. [MIGRATION-PLAN.md](MIGRATION-PLAN.md) has the levels, from one switch to this script.

```sql
-- Only while no new-style record has been saved: this removes the new columns and their contents.
do $$ begin
  if current_setting('bloat.allow_data_loss', true) is distinct from 'on' and (
    exists (select 1 from public.custom_foods) or exists (select 1 from public.favorite_foods) or exists (select 1 from public.saved_meals)
    or exists (select 1 from public.food_permissions) or exists (select 1 from public.food_permission_log)
    or exists (select 1 from public.meals where meal_label is not null) or exists (select 1 from public.meal_source_facts)
    or exists (select 1 from public.meal_ingredients where source_label = 'on_label')
    or exists (select 1 from public.meal_items where num_nonnulls(source, brand, place, package_text, amount_count, serving_text, serving_amount, group_no, part_amount, custom_food_id) > 0 or left_out <> '{}')
  ) then raise exception 'NEW_RECORDS_EXIST'; end if;
end $$;
do $$ declare f record; begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then perform cron.unschedule('bloat-food-retention'); end if;
  for f in select p.oid::regprocedure as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'srv\_food\_%' loop execute format('drop function %s', f.name); end loop;
end $$;
drop trigger profiles_food_country on public.profiles;
drop table private.food_open_sends, private.food_notices, private.food_search_pages, private.food_search_lists, private.food_audit, private.food_retention_runs, private.food_denials,
  private.food_person_calls, private.food_provider_minutes, private.food_providers;
drop trigger meal_items_history on public.meal_items;
drop trigger meal_items_mark on public.meal_items;
drop trigger meal_items_consistent on public.meal_items;
drop trigger meals_consistent on public.meals;
drop trigger command_log_receipt on public.command_log;
drop trigger command_log_receipt_fixed on public.command_log;
drop function private.food_history_guard(), private.food_mark_stays();
drop table public.meal_source_facts;
drop function private.food_facts_guard(), private.food_facts_consistent(), private.food_receipt_times(), private.food_receipt_fixed(), private.food_country_change(), private.food_notice_new();
drop table public.food_permissions, public.food_permission_log, public.saved_meals, public.favorite_foods;
drop function private.food_retention_run(), private.food_list_fixed(), private.food_permission_state(uuid, text), private.food_permission_before(), private.food_permission_after();
drop schema catalogue cascade;
delete from public.command_log where expires_at is not null;
alter table public.command_log drop constraint command_log_receipt_only, drop column expires_at, drop column resource_id;
update public.meal_ingredients set source_label = null where source_label = 'on_label';
alter table public.meal_ingredients
  drop constraint meal_ingredients_source_label_check,
  add constraint meal_ingredients_source_label_check check (source_label in ('seen_in_photo','usually_in_recipe'));
alter table public.meal_items
  drop constraint meal_items_custom_food_fk, drop constraint meal_items_source_facts, drop constraint meal_items_no_fatsecret_key, drop constraint meal_items_fatsecret_neutral, drop constraint meal_items_own_name, drop constraint meal_items_id_meal_user_key, drop constraint meal_items_meal_id_position_key, add constraint meal_items_meal_id_position_key unique (meal_id, position),
  drop column custom_food_id, drop column left_out, drop column part_amount, drop column group_no, drop column group_name,
  drop column serving_key, drop column serving_text, drop column serving_amount, drop column serving_unit, drop column amount_count, drop column amount_unit,
  drop column brand, drop column place, drop column package_text, drop column own_name, drop column keep, drop column source;
alter table public.meals drop column meal_label;
drop table public.custom_foods;
drop function private.food_quota();
```

## 15. Still open

- Acceptance by the technical coordinator, and the independent security audit.
- Whether `pg_trgm` and `pg_cron` are available on the hosted project, and what it writes to its logs.
- The same tests on the local Supabase stack, and real speed.
- Which rule applies if FatSecret's licence ends (FL-32).

## Sources

[Database size](https://supabase.com/docs/guides/platform/database-size) ·
[Pricing](https://supabase.com/pricing) ·
[Supabase Cron](https://supabase.com/docs/guides/cron) ·
[USDA API guide](https://fdc.nal.usda.gov/api-guide/)
