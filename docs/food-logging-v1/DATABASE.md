# Food logging V1: proposed database

Revised on 23 December 2026 for the hybrid (Prompt C.1). **No database was changed, and this is not a migration.** It waits
for technical review and separate Phase 2 authorization. Barcodes are not in V1 (FL-05): no barcode number is stored below.

## 1. In short

- **One meal system.** Meals stay in `meals`, `meal_items` and `meal_ingredients`, with new optional columns.
- **A closed area named `catalogue`** holds public food facts: our small list and the cache. Nothing in it names a person.
- **Three private tables** hold a person's own foods, favorites and saved meals.
- **Three small counters** in the existing `private` area keep outside requests within limits.
- **A meal keeps its own copy** of what was eaten. The cache can be emptied without touching a meal.
- **Space:** about 40 MB with a full cache, against 500 MB on the Free plan.

## 2. What was tested

Run on 23 December 2026 in a throwaway in-memory PostgreSQL, outside this repository, after this project's 12 real
migrations. **88 checks passed, 0 failed.** The previous version had 48.

| Area | Result |
|---|---|
| Existing records | Identical after the change |
| Old-style and new-style saves through `srv_tx` | Work |
| Another person's rows | Cannot be read. Another person's own food cannot be attached |
| Direct writes from a signed-in browser | Refused on every new table |
| Signed-out visitors | No permission on the new tables |
| Every catalogue and counter table | Closed to all browsers |
| All 8 new functions | Need the server secret. Closed to signed-in browsers. Fixed search path |
| Cache | Same search answered in the same order; not used after 7 days; refreshed when asked again; never half an answer |
| The search cache's columns | Hold no typed words and no person |
| Limits | One person stops at their limit. All together stop at the shared one, which is never passed |
| Failures | Three in a row pause USDA. "Too many requests" pauses it for an hour |
| Tidying | Keeps both limits. Runs at most once an hour |
| Emptying the whole catalogue and cache | Saved meals unchanged |
| Deleting an account | All rows go, including the search count. Other people's stay |
| Undo script | Runs, and old saves work after it |

**Limits of this test.** PGlite (PostgreSQL 19 in memory) with stand-ins for Supabase's own parts. The hosted database is
PostgreSQL 17. It did not test many people at once, or real speed. The independent security review has not happened yet.

## 3. The catalogue: small list and cache

```sql
create extension if not exists pg_trgm with schema extensions;
create schema catalogue;
revoke all on schema catalogue from public;

-- A. The small list we load ourselves: everyday foods and older chain items (about 6,000 rows).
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

-- Words used in food and brand names, for "Did you mean…". No text typed by a person is ever added.
create table catalogue.name_words (
  word text primary key check (word ~ '^[a-z]{3,40}$'),
  uses integer not null default 1
);
create index name_words_typo_idx on catalogue.name_words using gin (word extensions.gin_trgm_ops);

-- B. The cache: packaged-food records that USDA returned for an earlier search.
create table catalogue.cached_foods (
  food_key text primary key check (food_key ~ '^fdc-[0-9]{1,12}$'),
  name text not null check (char_length(name) between 1 and 120),
  source_name text not null check (char_length(source_name) <= 500),
  brand text check (char_length(brand) between 1 and 120),
  market text not null check (market ~ '^[A-Z]{2}$'),
  package_text text check (char_length(package_text) <= 80),
  serving_amount numeric check (serving_amount > 0),
  serving_unit text check (serving_unit in ('g','ml')),
  serving_text text check (char_length(serving_text) <= 60),
  ingredients text check (char_length(ingredients) <= 4000),
  published_on date not null,                 -- USDA's date for this record
  supplier_date date,                         -- when the company last changed it
  variant_group text not null check (char_length(variant_group) <= 300),
  search_text text not null check (char_length(search_text) <= 300),
  fetched_at timestamptz not null default now(),
  last_used_on date not null default current_date,
  words tsvector generated always as (to_tsvector('pg_catalog.english'::regconfig, search_text)) stored,
  constraint cached_foods_serving_pair check ((serving_amount is null) = (serving_unit is null))
);
create index cached_foods_words_idx on catalogue.cached_foods using gin (words);
create index cached_foods_age_idx on catalogue.cached_foods (last_used_on);

-- The answer to an earlier search. The typed words are never stored, only a keyed fingerprint of them.
create table catalogue.cached_searches (
  fingerprint bytea primary key check (octet_length(fingerprint) = 32),
  food_keys text[] not null check (cardinality(food_keys) <= 50),
  total integer not null check (total >= 0),
  fetched_at timestamptz not null default now(),
  last_used_on date not null default current_date
);
create index cached_searches_age_idx on catalogue.cached_searches (last_used_on, fetched_at);
```

| Topic | How it works |
|---|---|
| `foods` | About 5,200 everyday names, as today, plus portions, plus 227 older chain items. Loaded by us, one release at a time |
| `cached_foods` | Packaged foods from USDA. Filled only by searches |
| `cached_searches` | Which foods answered a search, under a fingerprint |
| `name_words` | For spelling help. Built from published names, never from what people type |
| Dates | `published_on` is USDA's date for the record. `supplier_date` is the company's |
| Region | `market` keeps the country. V1 asks for and shows US products only |
| Left out | Nutrients (FL-08), barcode numbers (FL-05), and anything about a person |

The fingerprint is HMAC-SHA256 of the cleaned words, the kind and the method's version, with its own server secret
(`BLOAT_FOOD_CACHE_SECRET`). Without the secret it cannot be guessed back from a list of common foods. Changing the secret empties
the search cache safely.

## 4. Reading our own copy

```sql
-- Candidates from our own copy: the small list and the cache. The server ranks and groups them.
create function public.srv_food_local(p_secret text, p_text text, p_words text, p_kinds text[], p_limit integer)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare rel catalogue.releases; res jsonb;
begin
  perform private.assert_secret(p_secret);
  select * into rel from catalogue.releases where status = 'current';
  with hits as (
    select f.food_key, f.kind, f.name, null::text as brand, f.place, null::text as package_text,
      null::numeric as serving_amount, null::text as serving_unit, null::text as serving_text,
      f.published_on, null::text as variant_group, f.search_text
    from catalogue.foods f
    where f.release_id = rel.id and f.kind = any (p_kinds)
      and f.words @@ to_tsquery('pg_catalog.english'::regconfig, p_words)
    union all
    select c.food_key, 'branded', c.name, c.brand, null, c.package_text, c.serving_amount, c.serving_unit,
      c.serving_text, c.published_on, c.variant_group, c.search_text
    from catalogue.cached_foods c
    where 'branded' = any (p_kinds) and c.words @@ to_tsquery('pg_catalog.english'::regconfig, p_words)
  ), best as (
    select * from hits order by extensions.similarity(search_text, p_text) desc, char_length(name), food_key limit least(p_limit, 200)
  )
  select coalesce(jsonb_agg(to_jsonb(best)), '[]'::jsonb) into res from best;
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

The server ranks and groups the result, so the same rules apply to our copy and to USDA's answer.

## 5. Limits for outside services

```sql
create table private.food_provider_state (
  provider text primary key check (provider in ('usda','fatsecret')),
  blocked_until timestamptz not null default '-infinity',
  failures smallint not null default 0,
  tidied_at timestamptz not null default '-infinity'
);
insert into private.food_provider_state (provider) values ('usda'), ('fatsecret');
create table private.food_provider_usage (
  provider text not null references private.food_provider_state (provider),
  hour timestamptz not null,
  calls integer not null default 0,
  primary key (provider, hour)
);
-- How many live searches a person made this hour. Never what they searched for. Removed after a day.
create table private.food_live_counts (
  user_id uuid not null references auth.users (id) on delete cascade,
  hour timestamptz not null,
  calls integer not null default 0,
  primary key (user_id, hour)
);

-- Ask before every outside call. Counts for all servers together, so the shared limit really holds.
-- p_searches is 1 for a new search and 0 for a second try, which counts for the shared limit only.
create function public.srv_food_live_take(p_secret text, p_provider text, p_user uuid, p_searches integer,
  p_calls integer, p_hour_limit integer, p_user_limit integer)
returns text language plpgsql security definer set search_path = '' as $$
declare h timestamptz := date_trunc('hour', now()); st private.food_provider_state; n integer;
begin
  perform private.assert_secret(p_secret);
  select * into st from private.food_provider_state where provider = p_provider;
  if st.provider is null then return 'off'; end if;
  if st.blocked_until > now() then return 'provider_paused'; end if;
  insert into private.food_live_counts as c (user_id, hour, calls) values (p_user, h, p_searches)
    on conflict (user_id, hour) do update set calls = c.calls + p_searches where c.calls + p_searches <= p_user_limit returning c.calls into n;
  if n is null then return 'person_limit'; end if;
  insert into private.food_provider_usage as u (provider, hour, calls) values (p_provider, h, p_calls)
    on conflict (provider, hour) do update set calls = u.calls + p_calls where u.calls + p_calls <= p_hour_limit returning u.calls into n;
  if n is null then return 'provider_limit'; end if;
  return 'ok';
end $$;

-- After every outside call. Three failures in a row pause the provider; a refusal for too many calls pauses it for an hour.
create function public.srv_food_live_report(p_secret text, p_provider text, p_result text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  if p_result = 'ok' then
    update private.food_provider_state set failures = 0 where provider = p_provider and failures > 0;
  elsif p_result = 'too_many' then
    update private.food_provider_state set blocked_until = now() + interval '1 hour', failures = 0 where provider = p_provider;
  else
    update private.food_provider_state set blocked_until = case when failures >= 2 then now() + interval '2 minutes' else blocked_until end,
      failures = case when failures >= 2 then 0 else failures + 1 end where provider = p_provider;
  end if;
end $$;
```

## 6. Writing and tidying the cache

```sql
create function public.srv_food_cache_get(p_secret text, p_fingerprint bytea, p_max_age interval)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s catalogue.cached_searches; res jsonb;
begin
  perform private.assert_secret(p_secret);
  select * into s from catalogue.cached_searches where fingerprint = p_fingerprint and fetched_at > now() - p_max_age;
  if s.fingerprint is null then return null; end if;
  select coalesce(jsonb_agg(to_jsonb(c) - 'words' - 'ingredients' order by k.ord), '[]'::jsonb) into res
  from unnest(s.food_keys) with ordinality k (key, ord) join catalogue.cached_foods c on c.food_key = k.key;
  if jsonb_array_length(res) <> cardinality(s.food_keys) then return null; end if;   -- part of it was tidied away: ask again
  if s.last_used_on < current_date then
    update catalogue.cached_searches set last_used_on = current_date where fingerprint = p_fingerprint;
    update catalogue.cached_foods set last_used_on = current_date where food_key in (
      select food_key from catalogue.cached_foods where food_key = any (s.food_keys) and last_used_on < current_date
      order by food_key for update skip locked);
  end if;
  return jsonb_build_object('total', s.total, 'foods', res);
end $$;

create function public.srv_food_cache_put(p_secret text, p_fingerprint bytea, p_total integer, p_foods jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  perform private.assert_secret(p_secret);
  if jsonb_array_length(p_foods) > 50 then raise exception 'TOO_MANY'; end if;
  insert into catalogue.cached_foods as c (food_key, name, source_name, brand, market, package_text, serving_amount,
    serving_unit, serving_text, ingredients, published_on, supplier_date, variant_group, search_text)
  select r.food_key, r.name, r.source_name, r.brand, r.market, r.package_text, r.serving_amount,
    r.serving_unit, r.serving_text, r.ingredients, r.published_on, r.supplier_date, r.variant_group, r.search_text
  from jsonb_populate_recordset(null::catalogue.cached_foods, p_foods) r
  order by r.food_key                            -- one order for everyone, so two saves cannot block each other
  on conflict (food_key) do update set name = excluded.name, source_name = excluded.source_name, brand = excluded.brand,
    market = excluded.market, package_text = excluded.package_text, serving_amount = excluded.serving_amount,
    serving_unit = excluded.serving_unit, serving_text = excluded.serving_text, ingredients = excluded.ingredients,
    published_on = excluded.published_on, supplier_date = excluded.supplier_date, variant_group = excluded.variant_group,
    search_text = excluded.search_text, fetched_at = now(), last_used_on = current_date;
  get diagnostics n = row_count;
  if p_fingerprint is not null then
    insert into catalogue.cached_searches (fingerprint, food_keys, total)
    values (p_fingerprint, array(select f->>'food_key' from jsonb_array_elements(p_foods) with ordinality e (f, o) order by o), p_total)
    on conflict (fingerprint) do update set food_keys = excluded.food_keys, total = excluded.total, fetched_at = now(), last_used_on = current_date;
  end if;
  return n;
end $$;

-- One or more records by key, for the amount step and for the copy kept with a meal.
create function public.srv_food_get(p_secret text, p_keys text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  return (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
    select to_jsonb(f) - 'words' - 'search_text' as x from catalogue.foods f
      join catalogue.releases r on r.id = f.release_id and r.status = 'current' where f.food_key = any (p_keys[1:50])
    union all
    select to_jsonb(c) - 'words' - 'search_text' - 'fetched_at' - 'last_used_on' from catalogue.cached_foods c where c.food_key = any (p_keys[1:50])) t);
end $$;

-- Keeps the cache inside its limits. Runs at most once an hour, whoever calls it.
create function public.srv_food_cache_tidy(p_secret text, p_max_foods integer, p_max_searches integer, p_search_age interval, p_food_age interval)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a integer; b integer; c integer; d integer; state private.food_provider_state;
begin
  perform private.assert_secret(p_secret);
  if not pg_try_advisory_xact_lock(4207131) then return jsonb_build_object('ran', false); end if;
  select * into state from private.food_provider_state where provider = 'usda' for update;
  if state.tidied_at > now() - interval '1 hour' then return jsonb_build_object('ran', false); end if;
  delete from catalogue.cached_searches where fetched_at < now() - p_search_age;
  get diagnostics a = row_count;
  delete from catalogue.cached_searches where fingerprint in (
    select fingerprint from catalogue.cached_searches order by last_used_on desc, fetched_at desc, fingerprint offset p_max_searches);
  get diagnostics b = row_count;
  delete from catalogue.cached_foods where last_used_on < current_date - p_food_age;
  get diagnostics c = row_count;
  delete from catalogue.cached_foods where food_key in (
    select food_key from catalogue.cached_foods order by last_used_on desc, fetched_at desc, food_key offset p_max_foods);
  get diagnostics d = row_count;
  delete from private.food_provider_usage where hour < now() - interval '30 days';
  delete from private.food_live_counts where hour < now() - interval '1 day';
  update private.food_provider_state set tidied_at = now() where provider = 'usda';
  return jsonb_build_object('ran', true, 'searches', a + b, 'foods', c + d);
end $$;

revoke all on all tables in schema private from public, anon, authenticated;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'srv\_food\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.name);
    execute format('grant execute on function %s to anon', f.name);     -- each one checks the server secret first
  end loop;
end $$;
```

- Only the server writes here, and only with checked USDA records.
- Two saves at once cannot block each other, because rows are always taken in the same order.
- Suggested settings: 50,000 foods, 3,000 searches, 7 days, 90 days. They are values passed in, so they can change without a
  migration.

## 7. People's own foods, favorites and saved meals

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
create index custom_foods_user_idx on public.custom_foods (user_id, created_at desc);

create table public.favorite_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  catalogue_key text,
  catalogue_version text,
  custom_food_id uuid,
  name text not null check (char_length(name) between 1 and 120),
  brand text check (char_length(brand) between 1 and 120),
  place text check (char_length(place) between 1 and 80),
  created_at timestamptz not null default now(),
  constraint favorite_foods_one_food check ((catalogue_key is null) <> (custom_food_id is null)),
  constraint favorite_foods_catalogue_pair check ((catalogue_key is null) = (catalogue_version is null)),
  unique (user_id, catalogue_key),
  unique (user_id, custom_food_id),
  foreign key (custom_food_id, user_id) references public.custom_foods (id, user_id) on delete cascade
);

create table public.saved_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 12),
  revision integer not null default 1,
  created_at timestamptz not null default now()
);
create index saved_meals_user_idx on public.saved_meals (user_id, created_at desc);

alter table public.custom_foods enable row level security;
alter table public.favorite_foods enable row level security;
alter table public.saved_meals enable row level security;
create policy custom_foods_owner on public.custom_foods for select to authenticated using ((select auth.uid()) = user_id);
create policy favorite_foods_owner on public.favorite_foods for select to authenticated using ((select auth.uid()) = user_id);
create policy saved_meals_owner on public.saved_meals for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.custom_foods, public.favorite_foods, public.saved_meals from anon, authenticated;
grant select on public.custom_foods, public.favorite_foods, public.saved_meals to authenticated;
```

- Free (FL-10, FL-20). A saved meal's `items` are checked by the server on every save, and hold no ingredient answers.
- **Pro's saved recipes** (`saved_dishes`) are not changed in any way.
- Limits checked by the server: 500 own foods, 200 favorites, 100 saved meals per person.

## 8. The existing meal tables

```sql
alter table public.meals
  add column meal_label text check (meal_label in ('breakfast','lunch','dinner','snack'));

alter table public.meal_items
  add column brand text check (char_length(brand) between 1 and 120),
  add column place text check (char_length(place) between 1 and 80),
  add column amount_count numeric check (amount_count > 0 and amount_count <= 10000),
  add column amount_unit text check (amount_unit in
    ('servings','g','oz','cups','pieces','slices','bowls','plates','cans_or_bottles','packages','fl_oz','ml')),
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
  add constraint meal_items_custom_food_fk foreign key (custom_food_id, user_id)
    references public.custom_foods (id, user_id) on delete set null (custom_food_id);
create index meal_items_custom_food_idx on public.meal_items (custom_food_id) where custom_food_id is not null;

alter table public.meal_ingredients
  drop constraint meal_ingredients_source_label_check,
  add constraint meal_ingredients_source_label_check
    check (source_label in ('seen_in_photo','usually_in_recipe','on_label'));
```

| Column | Meaning |
|---|---|
| `meals.meal_label` | Breakfast, lunch, dinner, snack, or empty |
| `catalogue_key`, `catalogue_version` | Already there. For USDA foods the version is `usda:` and the record's date, for example `usda:2026-04-23` |
| `brand`, `place`, `serving_*` | The meal's own copy, taken by the server. Never trusted from the browser |
| `amount_count`, `amount_unit` | What the person entered. Nothing is converted before saving |
| `group_no`, `group_name` | Parts of one restaurant meal. There is no row for the bowl itself, so nothing is counted twice |
| `part_amount` | Light, regular, extra, half, double or not sure |
| `left_out` | Notes such as "pickles". Never read as "Didn't have" |
| `custom_food_id` | Link to an own food, emptied if that food is deleted |
| `source_label = 'on_label'` | The question came from a label. The answer is still the person's (FL-22) |

### Rules that must not change

- `exposure.ts` needs no change. A group counts as not had only when every item says so, or the whole meal does.
- These meals keep `ai_check_status = 'manual'`, never "checked". "Checked" would make unlisted groups count as "not had".
- **An amount never sets `portion`** (FL-07). Only the person's Small, Medium or Large feeds the large-meal comparison.
- Old rows are not rewritten or matched to foods afterwards.

## 9. Who owns what

| Data | Where | Who can read it | Who can write it |
|---|---|---|---|
| Meals, items, answers | `public` | The person | Server, through `srv_tx` |
| Own foods, favorites, saved meals | `public` | The person | Server, through `srv_tx` |
| Food facts and cache | `catalogue` | Server only | Server only, through `srv_food_*` |
| Counters | `private` | Server only | Server only |

## 10. Loading, updating and going back

| Data | How it changes |
|---|---|
| Small everyday list | A new release each April and October, by hand, with the owner's yes. The old one is kept for two weeks. Going back is one switch |
| Cache | Fills and empties by itself. "Going back" is emptying it |
| Favorites | Keep their own name and brand. If USDA's number is gone, the app looks for the same brand and name, or says the record changed. It never swaps silently |

## 11. Size

| Part | Size |
|---|---:|
| Small list, 5,212 foods | 1.9 MB (measured) |
| 50,000 cached foods | 32.4 MB (measured) |
| 3,125 cached searches | 3.4 MB (measured) |
| 200,000 cached foods | About 130 MB (estimate) |

The founder's rule of no spending holds: this stays on the Free plan. That plan has no backups, and pauses a project after a week
without use. Both matter more once real people depend on it.

**Kept from the earlier design:** all 434,125 packaged foods would need about 360 MB, and 720 MB during a safe update.

## 12. Export and deletion

| Topic | Rule |
|---|---|
| Export | Add `custom_foods`, `favorite_foods` and `saved_meals` to `EXPORT_TABLES` and `EXPORT_KEYS`. New columns are included by themselves. The version becomes `bloat-export-3` |
| Account deletion | `srv_delete_account` removes everything through the user link. Tested |
| Cache after deletion | Food facts stay. They were never linked to the person |
| Search counts | A number per person and hour, kept one day, never what was searched. Not in the export, because it is a limit counter. The security review should confirm that |

## 13. Undoing it

First choice: switch the feature off. Old screens keep working and nothing is lost. If the tables must go, this works
**only before people save new-style records**:

```sql
-- Only while no new-style record has been saved: this removes the new columns and their contents.
do $$ declare f record; begin
  for f in select p.oid::regprocedure as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'srv\_food\_%' loop execute format('drop function %s', f.name); end loop;
end $$;
drop table private.food_live_counts, private.food_provider_usage, private.food_provider_state;
drop schema catalogue cascade;
update public.meal_ingredients set source_label = null where source_label = 'on_label';
alter table public.meal_ingredients
  drop constraint meal_ingredients_source_label_check,
  add constraint meal_ingredients_source_label_check check (source_label in ('seen_in_photo','usually_in_recipe'));
alter table public.meal_items
  drop constraint meal_items_custom_food_fk, drop column custom_food_id, drop column left_out, drop column part_amount,
  drop column group_no, drop column group_name, drop column serving_text, drop column serving_amount,
  drop column serving_unit, drop column amount_count, drop column amount_unit, drop column brand, drop column place;
alter table public.meals drop column meal_label;
drop table public.saved_meals, public.favorite_foods, public.custom_foods;
```

Take a full export first, because the Free plan has no backups.

## 14. Still open

- Technical review of this file, and the independent security review.
- Whether `pg_trgm` is available on the hosted project.
- Whether the hosted database writes function inputs to its logs when a request is slow or fails (SECURITY-HANDOFF.md, R5).
- Real speed, on the local Supabase stack.
- FatSecret: no column or table is prepared for it. It gets its own migration if its five checks pass.

## Sources

[Database size](https://supabase.com/docs/guides/platform/database-size) ·
[Pricing](https://supabase.com/pricing) ·
[USDA API guide](https://fdc.nal.usda.gov/api-guide/) ·
[USDA help](https://fdc.nal.usda.gov/help/)
