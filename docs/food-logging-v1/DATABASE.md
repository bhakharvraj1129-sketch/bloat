# Food logging V1: proposed database

Revised on 24 December 2026 after the technical review. **No database was changed, and this is not a migration.** It waits for
technical acceptance, the security audit and separate Phase 2 authorization. How it would be applied and undone is in
[MIGRATION-PLAN.md](MIGRATION-PLAN.md). Barcodes are not in V1 (FL-05): no barcode number is stored below.

## 1. In short

- **One meal system.** Meals stay in `meals`, `meal_items` and `meal_ingredients`, with new optional columns.
- **A closed area named `catalogue`** holds public food facts: our small list and the cache. Nothing in it names a person.
- **Three private tables** hold a person's own foods, favorites and saved meals.
- **Three small counters** in the existing `private` area keep outside requests within limits.
- **A meal keeps its own copy** of what was eaten, also the package size. The cache can be emptied without touching a meal.
- **Space:** about 50 MB with a full cache, against 500 MB on the Free plan.

### What changed since 23 December

| Finding of the review | Change here |
|---|---|
| Only the first 20 results were kept | Whole pages of USDA's answer are kept, up to four, in a fixed order (`cached_pages`) |
| Sizes, flavors and labels could be hidden | Every record stays on its own. `label_hash` tells two labels apart. A meal also keeps `package_text` |
| Meals and removed or refreshed foods | Tested both ways: a saved meal does not change |
| The cache could pass its limits between tidy-ups | Savers take turns, and the limits hold after every save |
| Limits counted per clock hour | The last 60 minutes count, also across a full hour |
| Switches on every path | The database itself refuses while `usda_live` is off |

## 2. What was tested

Run on 24 December 2026 in throwaway in-memory databases, outside this repository, after this project's 12 real migrations.
**135 checks passed, 0 failed** (49 on people and meals, 80 on foods, cache and limits, 6 on a full cache).

| Area | Result |
|---|---|
| Existing records | Identical after the change |
| Old-style and new-style saves through `srv_tx` | Work |
| Changing and reordering items | Each keeps its id and details |
| One bad row in a save | Nothing of that save is kept |
| Another person's rows | Cannot be read. Another person's own food cannot be used in a meal or as a favorite |
| Direct writes from a signed-in browser | Refused on every new table |
| Signed-out visitors | No permission on any new table |
| All 9 new functions | Need the server secret. Closed to signed-in browsers. Fixed search path |
| Reading page by page | First pages stay as they were. No food appears twice. A replaced list says so |
| Two people saving the same search | Both read the first one's list |
| A finished search with no result | Remembered as finished, not as "not asked" |
| Sizes and labels of one product | Each listed on its own. Another flavor is never among them |
| Refreshing or removing a food | A saved meal does not change |
| **150 saves of 50 new foods into a full cache** | Never above 50,000 foods or 3,000 searches. No stored list lost a food |
| Limits | Hold per person, for everyone together, and across a full hour. A refusal is not counted |
| Switch off | The next request is refused at once |
| Deleting an account | All rows go, including the search count. Other people's stay |
| Undo script | Refuses while new records exist. Otherwise runs, and old records are identical |

**Limits of this test.** PGlite (PostgreSQL 19 in memory) with stand-ins for Supabase's own parts. The hosted database is PostgreSQL 17.
PGlite has one connection, so **many people at the same moment were not tested**. Section 6 explains why the limits should hold then. A
test with many real connections belongs to Phase 2. Real speed was not tested either.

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

-- B. The cache: packaged-food records that USDA returned for an earlier search. Every record is kept on its own.
create table catalogue.cached_foods (
  food_key text primary key check (food_key ~ '^fdc-[0-9]{1,12}$'),
  name text not null check (char_length(name) between 1 and 120),
  source_name text not null check (char_length(source_name) <= 500),
  brand text check (char_length(brand) between 1 and 120),
  market text not null check (market ~ '^[A-Z]{2}$'),
  package_text text check (char_length(package_text) between 1 and 80),
  serving_amount numeric check (serving_amount > 0),
  serving_unit text check (serving_unit in ('g','ml')),
  serving_text text check (char_length(serving_text) between 1 and 60),
  ingredients text check (char_length(ingredients) <= 4000),
  label_hash text generated always as (md5(lower(coalesce(ingredients, '')))) stored,   -- tells two labels apart
  published_on date not null,                 -- USDA's date for this record
  supplier_date date,                         -- when the company last changed it
  product_group text not null check (char_length(product_group) <= 300),  -- same brand and name, sizes ignored
  search_text text not null check (char_length(search_text) <= 300),
  fetched_at timestamptz not null default now(),
  last_used_on date not null default current_date,
  words tsvector generated always as (to_tsvector('pg_catalog.english'::regconfig, search_text)) stored,
  constraint cached_foods_serving_pair check ((serving_amount is null) = (serving_unit is null))
);
create index cached_foods_words_idx on catalogue.cached_foods using gin (words);
create index cached_foods_age_idx on catalogue.cached_foods (last_used_on, fetched_at, food_key);
create index cached_foods_group_idx on catalogue.cached_foods (product_group);

-- The answer to an earlier search. The typed words are never stored, only a keyed fingerprint of them.
create table catalogue.cached_searches (
  fingerprint bytea primary key check (octet_length(fingerprint) = 32),
  list_id uuid not null default gen_random_uuid(),   -- a new one each time the list is asked for again
  total integer not null check (total >= 0),         -- how many records USDA says match
  fetched_at timestamptz not null default now(),
  last_used_on date not null default current_date
);
create index cached_searches_age_idx on catalogue.cached_searches (last_used_on, fetched_at, fingerprint);

-- Its pages, in the order shown. Page 1 is written with the search. Later pages are added when someone asks for more.
create table catalogue.cached_pages (
  fingerprint bytea not null references catalogue.cached_searches (fingerprint) on delete cascade,
  page_no smallint not null check (page_no between 1 and 4),
  food_keys text[] not null check (cardinality(food_keys) <= 100),
  primary key (fingerprint, page_no)
);
```

| Topic | How it works |
|---|---|
| `foods` | About 5,200 everyday names, as today, plus weights, plus 227 older chain items. Loaded by us, one release at a time |
| `cached_foods` | Packaged foods from USDA. Filled only by searches. One row for each USDA record |
| `cached_searches`, `cached_pages` | Which foods answered a search, in order, under a fingerprint |
| `name_words` | For spelling help. Built from published names, never from what people type |
| `product_group` | Same brand and same name with sizes ignored. It only groups rows on the screen. It never merges records |
| Dates | `published_on` is USDA's date for the record. `supplier_date` is the company's |
| Region | `market` keeps the country. V1 asks for and shows US products only |
| Left out | Nutrients (FL-08), barcode numbers (FL-05), and anything about a person |

The fingerprint is HMAC-SHA256 of the cleaned words, the kind and the method's version, with its own server secret
(`BLOAT_FOOD_CACHE_SECRET`). Without the secret it cannot be guessed back from a list of common foods. Changing the secret empties
the search cache safely.

## 4. Reading our own copy

```sql
-- Candidates from our own copy: the small list and the cache. The server ranks and groups them.
create function public.srv_food_local(p_secret text, p_text text, p_words text, p_kinds text[], p_limit integer, p_food_days integer)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare rel catalogue.releases; res jsonb;
begin
  perform private.assert_secret(p_secret);
  select * into rel from catalogue.releases where status = 'current';
  with hits as (
    select f.food_key, f.kind, f.name, null::text as brand, f.place, null::text as package_text,
      null::numeric as serving_amount, null::text as serving_unit, null::text as serving_text,
      f.published_on, null::text as product_group, null::text as label_hash, f.search_text
    from catalogue.foods f
    where f.release_id = rel.id and f.kind = any (p_kinds)
      and f.words @@ to_tsquery('pg_catalog.english'::regconfig, p_words)
    union all
    select c.food_key, 'branded', c.name, c.brand, null, c.package_text, c.serving_amount, c.serving_unit,
      c.serving_text, c.published_on, c.product_group, c.label_hash, c.search_text
    from catalogue.cached_foods c
    where 'branded' = any (p_kinds) and c.last_used_on >= current_date - p_food_days
      and c.words @@ to_tsquery('pg_catalog.english'::regconfig, p_words)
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

-- One or more records by key, for the copy kept with a meal. Never causes an outside request.
create function public.srv_food_get(p_secret text, p_keys text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.assert_secret(p_secret);
  return (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
    select to_jsonb(f) - 'words' - 'search_text' - 'release_id' as x from catalogue.foods f
      join catalogue.releases r on r.id = f.release_id and r.status = 'current' where f.food_key = any (p_keys[1:50])
    union all
    select to_jsonb(c) - 'words' - 'search_text' - 'fetched_at' - 'last_used_on' from catalogue.cached_foods c where c.food_key = any (p_keys[1:50])) t);
end $$;

-- One packaged food and every other record of the same product that we hold: each pack size, serving and label stays separate.
create function public.srv_food_detail(p_secret text, p_key text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare f catalogue.cached_foods; res jsonb;
begin
  perform private.assert_secret(p_secret);
  select * into f from catalogue.cached_foods where food_key = p_key;
  if f.food_key is null then return null; end if;
  select coalesce(jsonb_agg(to_jsonb(s) order by s.published_on desc, s.food_key), '[]'::jsonb) into res from (
    select c.food_key, c.name, c.package_text, c.serving_amount, c.serving_unit, c.serving_text, c.published_on, c.label_hash
    from catalogue.cached_foods c where c.product_group = f.product_group order by c.published_on desc, c.food_key limit 50) s;
  -- A food that people choose stays in the cache. Rows that are busy are skipped, so nobody waits.
  if f.last_used_on < current_date then
    update catalogue.cached_foods set last_used_on = current_date where food_key in (
      select food_key from catalogue.cached_foods where food_key = p_key for update skip locked);
  end if;
  return jsonb_build_object('food', to_jsonb(f) - 'words' - 'search_text' - 'fetched_at' - 'last_used_on', 'options', res);
end $$;
```

The server ranks and groups the result, so the same rules apply to our copy and to USDA's answer. USDA's weights for plain
foods include lines such as "Quantity not specified". The loader leaves those out.

## 5. Limits for outside services

```sql
create table private.food_provider_state (
  provider text primary key check (provider in ('usda','fatsecret')),
  blocked_until timestamptz not null default '-infinity',
  failures smallint not null default 0
);
insert into private.food_provider_state (provider) values ('usda'), ('fatsecret');
-- Counted in steps of five minutes, so the limit holds for any 60 minutes, not only for a clock hour.
create table private.food_provider_usage (
  provider text not null references private.food_provider_state (provider),
  slot timestamptz not null,
  calls integer not null default 0,
  primary key (provider, slot)
);
-- One row per person: how many wider searches in the current hour. Never what they searched for.
create table private.food_live_counts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  hour timestamptz not null,
  calls integer not null default 0
);
-- The switch for each service. Off until someone turns it on.
insert into public.feature_flags (key, enabled, note) values
  ('usda_live', false, 'Food logging: requests to USDA. Off stops every one of them at once.'),
  ('fatsecret_live', false, 'Food logging: requests to FatSecret. Stays off until its five checks pass.')
on conflict (key) do nothing;

-- Ask before EVERY outside call: a first search, a second try, a repeat after an error, a further page, one food, a daily check.
-- It reads the switch, the pause and both limits in one step, one caller at a time, and counts only when the answer is 'ok'.
-- p_searches is 1 for a new search or a further page, and 0 for a second try or a repeat. p_user is null only for the daily check.
create function public.srv_food_live_take(p_secret text, p_provider text, p_user uuid, p_searches integer,
  p_calls integer, p_hour_limit integer, p_user_limit integer)
returns text language plpgsql security definer set search_path = '' as $$
declare st private.food_provider_state; h timestamptz := date_trunc('hour', now()); mine integer := 0;
  s timestamptz := to_timestamp(floor(extract(epoch from now()) / 300) * 300);
begin
  perform private.assert_secret(p_secret);
  if p_calls < 1 or p_searches < 0 then raise exception 'BAD_COUNT'; end if;
  if not coalesce((select enabled from public.feature_flags where key = p_provider || '_live'), false) then return 'off'; end if;
  select * into st from private.food_provider_state where provider = p_provider for update;
  if st.provider is null then return 'off'; end if;
  if st.blocked_until > now() then return 'provider_paused'; end if;
  if p_user is not null then
    select calls into mine from private.food_live_counts where user_id = p_user and hour = h;
    mine := coalesce(mine, 0);
    if mine + p_searches > p_user_limit then return 'person_limit'; end if;
  end if;
  if (select coalesce(sum(calls), 0) from private.food_provider_usage where provider = p_provider and slot > now() - interval '65 minutes')
    + p_calls > p_hour_limit then return 'provider_limit'; end if;
  insert into private.food_provider_usage as u (provider, slot, calls) values (p_provider, s, p_calls)
    on conflict (provider, slot) do update set calls = u.calls + p_calls;
  if p_user is not null then
    insert into private.food_live_counts as c (user_id, hour, calls) values (p_user, h, p_searches)
      on conflict (user_id) do update set calls = mine + p_searches, hour = h;
  end if;
  delete from private.food_provider_usage where slot < now() - interval '2 hours';
  delete from private.food_live_counts where hour < now() - interval '1 day';
  return 'ok';
end $$;

-- After every outside call. Three failures in a row pause the service; a refusal for too many calls pauses it for an hour.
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

Suggested numbers: in 60 minutes 900 requests to USDA and 3,000 to FatSecret for everyone, and 30 searches an hour for each person. They are passed in, so they can change
without a migration.

## 6. Saving, reading on, and staying within limits

```sql
-- Pages 1 to p_pages of an earlier search, in the order shown. null: not held, too old, or partly gone, so it must be asked again.
-- With p_list, the caller is reading on in a list it already has. If that list was replaced, the answer is 'changed'.
create function public.srv_food_cache_get(p_secret text, p_fingerprint bytea, p_list uuid, p_pages integer, p_search_age interval)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s catalogue.cached_searches; keys text[]; have integer; res jsonb;
begin
  perform private.assert_secret(p_secret);
  select * into s from catalogue.cached_searches where fingerprint = p_fingerprint and fetched_at > now() - p_search_age;
  if s.fingerprint is null or (p_list is not null and p_list <> s.list_id) then
    return case when p_list is null then null else jsonb_build_object('state', 'changed') end;
  end if;
  select array_agg(k.key order by p.page_no, k.ord), count(distinct p.page_no) into keys, have
  from catalogue.cached_pages p left join lateral unnest(p.food_keys) with ordinality k (key, ord) on true
  where p.fingerprint = p_fingerprint and p.page_no <= p_pages;
  keys := array_remove(coalesce(keys, '{}'), null);
  select coalesce(jsonb_agg(f.x order by f.ord), '[]'::jsonb) into res from (
    select k.ord, coalesce(
      (select to_jsonb(c) - 'words' - 'ingredients' - 'fetched_at' - 'last_used_on' || '{"kind":"branded"}' from catalogue.cached_foods c where c.food_key = k.key),
      (select to_jsonb(o) - 'words' - 'release_id' from catalogue.foods o join catalogue.releases r on r.id = o.release_id and r.status = 'current' where o.food_key = k.key)) as x
    from unnest(keys) with ordinality k (key, ord)) f where f.x is not null;
  if jsonb_array_length(res) <> cardinality(keys) or have = 0 then
    return case when p_list is null then null else jsonb_build_object('state', 'changed') end;
  end if;
  -- Mark as used today. Busy rows are skipped, so a reader never waits and never blocks a writer.
  if s.last_used_on < current_date then
    update catalogue.cached_searches set last_used_on = current_date where fingerprint in (
      select fingerprint from catalogue.cached_searches where fingerprint = p_fingerprint for update skip locked);
    update catalogue.cached_foods set last_used_on = current_date where food_key in (
      select food_key from catalogue.cached_foods where food_key = any (keys) and last_used_on < current_date order by food_key for update skip locked);
  end if;
  return jsonb_build_object('state', 'held', 'list', s.list_id, 'total', s.total, 'pages', have, 'foods', res);
end $$;

-- Removes what is too old, then what is over the limits, oldest use first. Only ever called while the cache lock is held.
create function private.food_cache_trim(p_max_foods integer, p_max_searches integer, p_search_age interval, p_food_days integer, p_keep bytea, p_batch integer)
returns integer language plpgsql set search_path = '' as $$
declare over integer; gone text[]; safe text[]; n integer;
begin
  delete from catalogue.cached_searches where fingerprint in (
    select fingerprint from catalogue.cached_searches where fetched_at < now() - p_search_age and fingerprint is distinct from p_keep limit p_batch);
  select count(*) - p_max_searches into over from catalogue.cached_searches;
  if over > 0 then
    delete from catalogue.cached_searches where fingerprint in (
      select fingerprint from catalogue.cached_searches where fingerprint is distinct from p_keep order by last_used_on, fetched_at, fingerprint limit over);
  end if;
  select coalesce(array_agg(k), '{}') into safe from catalogue.cached_pages p, unnest(p.food_keys) k where p.fingerprint = p_keep;
  select greatest(count(*) - p_max_foods, 0) into over from catalogue.cached_foods;
  with old as (
    (select food_key from catalogue.cached_foods where last_used_on < current_date - p_food_days and food_key <> all (safe) order by last_used_on, fetched_at, food_key limit p_batch)
    union
    (select food_key from catalogue.cached_foods where food_key <> all (safe) order by last_used_on, fetched_at, food_key limit over)
  ), del as (delete from catalogue.cached_foods c using old where c.food_key = old.food_key returning c.food_key)
  select coalesce(array_agg(food_key), '{}') into gone from del;
  n := cardinality(gone);
  -- A list that has lost a food is no use any more.
  if n > 0 then
    delete from catalogue.cached_searches s where exists (select 1 from catalogue.cached_pages p where p.fingerprint = s.fingerprint and p.food_keys && gone);
  end if;
  return n;
end $$;

-- Saves one page of a search. Savers take turns, so the limits hold after every save, however many people search at once.
-- Page 1: if someone else saved the same search a moment ago, theirs is kept, so everybody reads one and the same list.
create function public.srv_food_cache_put(p_secret text, p_fingerprint bytea, p_list uuid, p_page integer, p_total integer, p_keys text[],
  p_foods jsonb, p_max_foods integer, p_max_searches integer, p_search_age interval, p_food_days integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s catalogue.cached_searches; earlier text[]; known integer; removed integer;
begin
  perform private.assert_secret(p_secret);
  if jsonb_array_length(p_foods) > 50 or cardinality(p_keys) > 100 then raise exception 'TOO_MANY'; end if;
  perform set_config('lock_timeout', '2s', true);
  perform pg_advisory_xact_lock(4207131);
  select * into s from catalogue.cached_searches where fingerprint = p_fingerprint and fetched_at > now() - p_search_age;
  if p_page = 1 then
    if s.fingerprint is not null and public.srv_food_cache_get(p_secret, p_fingerprint, null, 1, p_search_age) is not null then
      return jsonb_build_object('state', 'kept', 'list', s.list_id);
    end if;
  else
    if s.fingerprint is null or s.list_id is distinct from p_list then return jsonb_build_object('state', 'changed'); end if;
    if exists (select 1 from catalogue.cached_pages where fingerprint = p_fingerprint and page_no = p_page) then
      return jsonb_build_object('state', 'kept', 'list', s.list_id);
    end if;
    if not exists (select 1 from catalogue.cached_pages where fingerprint = p_fingerprint and page_no = p_page - 1) then
      return jsonb_build_object('state', 'changed');
    end if;
  end if;
  insert into catalogue.cached_foods as c (food_key, name, source_name, brand, market, package_text, serving_amount,
    serving_unit, serving_text, ingredients, published_on, supplier_date, product_group, search_text)
  select r.food_key, r.name, r.source_name, r.brand, r.market, r.package_text, r.serving_amount,
    r.serving_unit, r.serving_text, r.ingredients, r.published_on, r.supplier_date, r.product_group, r.search_text
  from jsonb_populate_recordset(null::catalogue.cached_foods, p_foods) r
  order by r.food_key
  on conflict (food_key) do update set name = excluded.name, source_name = excluded.source_name, brand = excluded.brand,
    market = excluded.market, package_text = excluded.package_text, serving_amount = excluded.serving_amount,
    serving_unit = excluded.serving_unit, serving_text = excluded.serving_text, ingredients = excluded.ingredients,
    published_on = excluded.published_on, supplier_date = excluded.supplier_date, product_group = excluded.product_group,
    search_text = excluded.search_text, fetched_at = now(), last_used_on = current_date;
  if p_page = 1 then
    delete from catalogue.cached_searches where fingerprint = p_fingerprint;
    insert into catalogue.cached_searches (fingerprint, total) values (p_fingerprint, p_total) returning * into s;
  end if;
  select coalesce(array_agg(k), '{}') into earlier from catalogue.cached_pages p, unnest(p.food_keys) k where p.fingerprint = p_fingerprint;
  insert into catalogue.cached_pages (fingerprint, page_no, food_keys)
  values (p_fingerprint, p_page, array(select k.key from unnest(p_keys) with ordinality k (key, ord) where k.key <> all (earlier) order by k.ord));
  removed := private.food_cache_trim(p_max_foods, p_max_searches, p_search_age, p_food_days, p_fingerprint, 200);
  return jsonb_build_object('state', 'stored', 'list', s.list_id, 'removed', removed);
end $$;

-- By hand: empty the cache, or bring it back inside smaller limits. Saved meals are never touched.
create function public.srv_food_cache_tidy(p_secret text, p_max_foods integer, p_max_searches integer, p_search_age interval, p_food_days integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  perform private.assert_secret(p_secret);
  perform pg_advisory_xact_lock(4207131);
  n := private.food_cache_trim(p_max_foods, p_max_searches, p_search_age, p_food_days, null, 100000);
  return jsonb_build_object('removed', n, 'foods', (select count(*) from catalogue.cached_foods), 'searches', (select count(*) from catalogue.cached_searches));
end $$;

revoke all on private.food_provider_state, private.food_provider_usage, private.food_live_counts from public, anon, authenticated;
revoke all on function private.food_cache_trim(integer, integer, interval, integer, bytea, integer) from public, anon, authenticated;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'srv\_food\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.name);
    execute format('grant execute on function %s to anon', f.name);     -- each one checks the server secret first
  end loop;
end $$;
```

### Why the limits hold with many people at once

| Question | Answer |
|---|---|
| Who can add foods? | Only `srv_food_cache_put` |
| Can two savers run together? | No. Each first takes the same lock and keeps it until its save is finished. The next one then sees the finished result |
| What does each save do before it ends? | Counts, and removes whatever is over the limit, least recently used first |
| Can a reader raise the count? | No. Readers only mark foods as used today |
| Can a reader and a saver block each other for good? | No. Readers skip rows that are busy, so they never wait while holding something |
| What if a saver waits longer than 2 seconds? | It gives up. The person still sees the first rows. Reading on may need a new search |
| How often is that likely? | At most 900 saves an hour, each about 50 ms in memory. On average one every four seconds |
| And the request limits? | Every request locks one row, reads the switch, the pause and both counts, then adds. So two callers cannot both take the last place |

### How long things are kept

| What | How long | When it is removed |
|---|---|---|
| A search and its pages | 7 days | Never used after that. Deleted at the next save |
| A food | 90 days after it was last found or chosen | Never shown after that. Deleted at the next save |
| Over 50,000 foods or 3,000 searches | At once | In the same save |
| Request counts | 2 hours | At the next request |
| A person's search count | One row for each person, for the current hour only | After a day, at the next request by anyone |

**A plain limit of this design:** nothing runs on a timer. If nobody searches for months, old rows stay in the closed area, unused, until
the next search or until someone empties the cache by hand. They hold no personal data, except the search counts. If the security
agent wants a fixed time, a daily job in the database can do it. That would be a settings change for the founder to approve.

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
create index custom_foods_user_idx on public.custom_foods (user_id, created_at desc, id);

-- A favorite keeps its own copy of the food, so it does not depend on the cache.
create table public.favorite_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  catalogue_key text,
  catalogue_version text,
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
  constraint favorite_foods_serving_pair check ((serving_amount is null) = (serving_unit is null)),
  unique (user_id, catalogue_key),
  unique (user_id, custom_food_id),
  foreign key (custom_food_id, user_id) references public.custom_foods (id, user_id) on delete cascade
);

create table public.saved_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 12
    and pg_column_size(items) <= 32768),
  revision integer not null default 1,
  created_at timestamptz not null default now()
);
create index saved_meals_user_idx on public.saved_meals (user_id, created_at desc, id);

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
- **Pro's saved recipes** (`saved_dishes`) are not changed in any way.
- Limits checked by the server: 500 own foods, 200 favorites, 100 saved meals per person. Two saves at the same moment could pass
  a limit by one. That does no harm.

## 8. The existing meal tables

```sql
set local lock_timeout = '5s';               -- give up rather than hold the meal tables if something else is using them

alter table public.meals
  add column meal_label text check (meal_label in ('breakfast','lunch','dinner','snack'));

alter table public.meal_items
  add column brand text check (char_length(brand) between 1 and 120),
  add column place text check (char_length(place) between 1 and 80),
  add column package_text text check (char_length(package_text) between 1 and 80),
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
| `brand`, `place`, `package_text`, `serving_*` | The meal's own copy, taken by the server. Never trusted from the browser |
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

**Checked on 24 December 2026:** the app's own analysis code, unchanged, was given 4,000 made-up days twice: once with old-style
meals, once with every new column filled in. All 56,000 results were the same.

### One thing the code must take care of

The day and today answers read every column of `meals`. The new `meal_label` would therefore appear in them, empty, as soon as
the column exists. While the switch is off, the server must leave it out, so that existing answers stay exactly the same (test C-03).

### FatSecret needs no change here

Tried on 25 December 2026 with the same design: 10 of 10 checks passed.

| Question | Result |
|---|---|
| Can a logged FatSecret food be kept with its number, name, chain, serving and amount? | Yes, in the columns above. `catalogue_key` is `fs-…`, and `catalogue_version` is `fatsecret:` and the day it was logged |
| Can all of them be found again? | Yes, by `fs-` |
| Can one get into the shared cache or the small list by mistake? | **No.** The database refuses the key |
| Is there any place for nutrition values? | No |
| Are its switch, limit and pause separate from USDA's? | Yes, all three |

## 9. Who owns what

| Data | Where | Who can read it | Who can write it |
|---|---|---|---|
| Meals, items, answers | `public` | The person | Server, through `srv_tx` |
| Own foods, favorites, saved meals | `public` | The person | Server, through `srv_tx` |
| Food facts and cache | `catalogue` | Server only | Server only, through `srv_food_…` |
| Counters | `private` | Server only | Server only |
| The two switches | `feature_flags` | Everyone, as today: only on or off | Staff, as today |

## 10. Loading and updating

| Data | How it changes |
|---|---|
| Small everyday list | A new release each April and October, by hand, with the owner's yes. The old one is kept for two weeks. Going back is one switch |
| Cache | Fills and empties by itself. "Going back" is emptying it |
| Favorites and saved meals | Keep their own copy. If USDA's number is gone, they still work. Nothing is swapped silently |

## 11. Size

| Part | Size |
|---|---:|
| Small list, 5,212 foods | 1.9 MB (measured on 23 December) |
| 50,000 cached foods, every record with its label text | 42.6 MB (measured) |
| 3,000 searches with their pages | 3.8 MB (measured) |
| 150,000 cached foods | About 130 MB (estimate) |

The founder's rule of no spending holds: this stays on the Free plan. That plan has no backups, and pauses a project after a week
without use. Both matter more once real people depend on it.

**Kept from the earlier design:** all 434,125 packaged foods would need about 360 MB, and 720 MB during a safe update.

## 12. Export and deletion

| Topic | Rule |
|---|---|
| Export | Add `custom_foods`, `favorite_foods` and `saved_meals` to `EXPORT_TABLES` and `EXPORT_KEYS`. New columns are included by themselves. The version becomes `bloat-export-3` |
| The export is the one answer that changes with the switch off | It gains three empty tables and some empty columns. Leaving a person's data out would be worse |
| Account deletion | `srv_delete_account` removes everything through the user link. Tested |
| Cache after deletion | Food facts stay. They were never linked to the person |
| Search counts | One number for the current hour, never what was searched. Not in the export, because it is a limit counter. The security review should confirm that |

## 13. Undoing it

First choice: switch the feature off. [MIGRATION-PLAN.md](MIGRATION-PLAN.md) has five levels, from one switch to this script.

```sql
-- Only while no new-style record has been saved: this removes the new columns and their contents.
do $$ begin
  if current_setting('bloat.allow_data_loss', true) is distinct from 'on' and (
    exists (select 1 from public.custom_foods) or exists (select 1 from public.favorite_foods) or exists (select 1 from public.saved_meals)
    or exists (select 1 from public.meals where meal_label is not null)
    or exists (select 1 from public.meal_ingredients where source_label = 'on_label')
    or exists (select 1 from public.meal_items where num_nonnulls(brand, place, package_text, amount_count, serving_text, serving_amount, group_no, part_amount, custom_food_id) > 0 or left_out <> '{}')
  ) then raise exception 'NEW_RECORDS_EXIST'; end if;
end $$;
do $$ declare f record; begin
  for f in select p.oid::regprocedure as name from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'srv\_food\_%' loop execute format('drop function %s', f.name); end loop;
end $$;
drop function private.food_cache_trim(integer, integer, interval, integer, bytea, integer);
drop table private.food_live_counts, private.food_provider_usage, private.food_provider_state;
delete from public.feature_flags where key in ('usda_live', 'fatsecret_live');
drop schema catalogue cascade;
update public.meal_ingredients set source_label = null where source_label = 'on_label';
alter table public.meal_ingredients
  drop constraint meal_ingredients_source_label_check,
  add constraint meal_ingredients_source_label_check check (source_label in ('seen_in_photo','usually_in_recipe'));
alter table public.meal_items
  drop constraint meal_items_custom_food_fk, drop column custom_food_id, drop column left_out, drop column part_amount,
  drop column group_no, drop column group_name, drop column serving_text, drop column serving_amount, drop column serving_unit,
  drop column amount_count, drop column amount_unit, drop column brand, drop column place, drop column package_text;
alter table public.meals drop column meal_label;
drop table public.saved_meals, public.favorite_foods, public.custom_foods;
```

## 14. Still open

- Acceptance by the technical coordinator, and the independent security audit.
- Whether `pg_trgm` is available on the hosted project.
- Whether the hosted database writes function inputs to its logs when a request is slow or fails (SECURITY-HANDOFF.md, R5).
- Many real connections at once, and real speed, on the local Supabase stack.
- What must happen to logged FatSecret foods if access ends (question Q1 in [fatsecret-permission.md](fatsecret-permission.md)).

## Sources

[Database size](https://supabase.com/docs/guides/platform/database-size) ·
[Pricing](https://supabase.com/pricing) ·
[USDA API guide](https://fdc.nal.usda.gov/api-guide/) ·
[USDA help](https://fdc.nal.usda.gov/help/)
