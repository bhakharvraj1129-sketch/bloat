# Food logging V1: proposed database

A proposal, written on 23 December 2026 (Prompt C). **No database was changed, and this is not a migration.** Phase 2 needs
FL-06, FL-13, FL-19 and a separate yes. Barcodes are not in V1 (FL-05): no barcode number is stored anywhere below.

## 1. In short

- **One meal system.** Meals stay in `meals`, `meal_items` and `meal_ingredients`. They gain optional columns. There is no
  second diary.
- **A separate, read-only catalogue** holds USDA foods in its own schema, away from people's records.
- **Three small private tables** hold a person's own foods, favorites and saved meals.
- **A meal keeps its own copy** of the name, brand, amount and serving. Changing or deleting the catalogue never changes it.
- **Size is the main decision** (FL-19). All of USDA's packaged foods need about 360 MB. The Free plan allows 500 MB.

## 2. What was tested

The SQL below was run on 23 December 2026 in a throwaway in-memory PostgreSQL, outside this repository. This project's 12
existing migrations were applied first, unchanged. **48 checks passed, 0 failed.**

| Area | Result |
|---|---|
| Existing records after the change | Identical |
| An old-style save through `srv_tx` | Works |
| A new-style save with foods, amounts, groups, favorites and a saved meal | Works |
| Another person's rows | Cannot be read. Another person's private food cannot be attached to a meal |
| Direct insert, update, delete and truncate by a signed-in browser | Refused on all three new tables |
| Signed-out visitors | No permission at all on the new tables or the catalogue |
| Search without the server secret | Refused |
| Switching to a new release, and back | Works |
| Dropping all catalogue data | Saved meals unchanged |
| Deleting a private food | Old meals keep its name. Its favorite goes |
| Deleting an account | Every row of theirs goes. Other people's stay |
| The undo script | Runs, and old-style saves work after it |

The first run found a real gap: Supabase gives signed-out visitors read permission on new tables by default. Row security
still hid every row, but it broke the D59 rule. The `revoke all` line fixes it.

**Limits of this test.** It used PGlite (PostgreSQL 19 in memory) with stand-ins for Supabase's own parts. The hosted
database is PostgreSQL 17. It says nothing about speed. The real check is the local Supabase stack in Phase 2.

## 3. The catalogue

Why its own schema: `srv_tx` can only write to tables in `public` that have a `user_id`, so no person's request can ever
write here. Browsers get no access. The app's server reads it through one function.

```sql
create extension if not exists pg_trgm with schema extensions;
create schema catalogue;
revoke all on schema catalogue from public;

create table catalogue.releases (
  id smallint primary key,
  source text not null check (source in ('usda')),
  label text not null unique,                 -- for example 'fdc-2026-10'
  files jsonb not null,                       -- file names, release dates and SHA-256 checksums
  row_count integer not null default 0,
  status text not null check (status in ('loading','ready','current','previous','withdrawn')),
  loaded_at timestamptz not null default now()
);
create unique index releases_one_current on catalogue.releases (status) where status = 'current';

create table catalogue.foods (
  release_id smallint not null references catalogue.releases (id),
  food_key text not null check (food_key ~ '^fdc-[0-9]+$'),
  kind text not null check (kind in ('everyday','branded','chain')),
  dataset text not null check (dataset in ('foundation','fndds','sr_legacy','branded')),
  name text not null check (char_length(name) between 1 and 120),
  brand text check (char_length(brand) between 1 and 120),
  place text check (char_length(place) between 1 and 80),
  market text not null default 'US' check (market ~ '^[A-Z]{2}$'),
  package_text text check (char_length(package_text) <= 80),
  serving_amount numeric check (serving_amount > 0),
  serving_unit text check (serving_unit in ('g','ml')),
  serving_text text check (char_length(serving_text) <= 60),
  portions jsonb not null default '[]'::jsonb check (jsonb_typeof(portions) = 'array'),
  ingredients text,
  supplier_date date,
  as_of_year smallint,
  variant_group text not null,
  search_text text not null,
  words tsvector generated always as (to_tsvector('pg_catalog.english'::regconfig, search_text)) stored,
  primary key (release_id, food_key),
  constraint foods_serving_pair check ((serving_amount is null) = (serving_unit is null))
) partition by list (release_id);

create index foods_words_idx on catalogue.foods using gin (words);
create index foods_typo_idx on catalogue.foods using gin (search_text extensions.gin_trgm_ops);
create index foods_group_idx on catalogue.foods (release_id, variant_group);
```

| Topic | How it works |
|---|---|
| Everyday foods | FNDDS and Foundation, about 5,850 records. The app's existing exclusions, such as infant foods, still apply |
| Packaged foods | Branded, US market only |
| Older chain items | The chain items in SR Legacy and FNDDS, about 178, with `as_of_year` (FL-18) |
| Brand | `brandName`, or the owner's name when it is empty (4% of records sampled) |
| Variants | Each flavor or type is its own record, as USDA publishes it |
| Name length | Up to 120 letters, the limit `meal_items.name` already has. 1% of sampled names are longer and are shortened at a word |
| Serving units | `g`, `GRM` and `GM` become g. `ml` and `MLT` become ml. mg and IU make no sense as a serving, so the serving is left empty (1% of records sampled) |
| Everyday portions | `portions` holds the record's own list, such as "1 cup, cooked, 163 g" |
| Ingredients | The label text as published. Used only to suggest which food groups to ask about |
| Region | `market` is US in V1. Another country is a new source and a new review, never a guess. The same name in two countries is two products (test Q68) |
| Provenance | Every food belongs to a release with its files, dates and checksums |
| Left out | Nutrients (FL-08) and barcode numbers (FL-05) |

### Duplicates

- No barcode appeared twice in the benchmark, so USDA already removes exact repeats.
- Records with the same brand and name share a `variant_group`. Search shows one row and the number of sizes.
- Different flavors have different names, so they are never merged.
- Nothing is deleted as a "duplicate". Grouping only affects how results are shown.

## 4. Search

```sql
create function public.srv_food_search(
  p_secret text, p_text text, p_words text, p_kinds text[], p_limit integer, p_offset integer
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare rel catalogue.releases; res jsonb;
begin
  perform private.assert_secret(p_secret);
  select * into rel from catalogue.releases where status = 'current';
  if rel.id is null then return jsonb_build_object('release', null, 'foods', '[]'::jsonb); end if;
  with exact as (
    select f.*, 1 as tier, extensions.similarity(f.search_text, p_text) as closeness
    from catalogue.foods f
    where f.release_id = rel.id and f.kind = any (p_kinds)
      and f.words @@ to_tsquery('pg_catalog.english'::regconfig, p_words)
  ), close_ones as (
    select f.*, 2 as tier, extensions.word_similarity(p_text, f.search_text) as closeness
    from catalogue.foods f
    where (select count(*) from exact) < 5
      and f.release_id = rel.id and f.kind = any (p_kinds)
      and p_text operator(extensions.<%) f.search_text
      and not exists (select 1 from exact e where e.food_key = f.food_key)
  ), grouped as (
    select distinct on (variant_group) *, count(*) over (partition by variant_group) as sizes
    from (select * from exact union all select * from close_ones) hits
    order by variant_group, tier, closeness desc, food_key desc
  ), page as (
    select * from grouped
    order by tier, (search_text = p_text) desc, closeness desc, char_length(name), name, food_key
    limit least(p_limit, 50) offset p_offset
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'key', food_key, 'kind', kind, 'name', name, 'brand', brand, 'place', place, 'package', package_text,
    'serving_text', serving_text, 'serving_amount', serving_amount, 'serving_unit', serving_unit,
    'as_of_year', as_of_year, 'sizes', sizes, 'close', tier = 2)
    order by tier, (search_text = p_text) desc, closeness desc, char_length(name), name, food_key), '[]'::jsonb)
  into res from page;
  return jsonb_build_object('release', rel.label, 'foods', res);
end $$;
revoke all on function public.srv_food_search(text, text, text, text[], integer, integer) from public;
grant execute on function public.srv_food_search(text, text, text, text[], integer, integer) to anon;
```

- **Brand and name are searched together** in `search_text`, in lower case, without accents or apostrophes.
- **First, every typed word must match**, also as the start of a word. This uses PostgreSQL's built-in word search.
- **If fewer than five match, close spellings are added** and marked as close. This uses the `pg_trgm` add-on.
- The server builds the word query from letters and digits only, so typed symbols cannot break it.

**What a small trial showed.** On 7,631 records, which included the benchmark's own results, four of the five products that
USDA had ranked badly came first: Great Value whole milk, Great Value creamy peanut butter, the
Kirkland protein bar and Half Baked. "chobanni vanila yogurt" found Chobani vanilla. **Oreo is not solved:** US Oreos are
named "chocolate sandwich cookies", so "original" matches nothing. Words such as "original" and "classic" need to become
optional. This trial shows the method works. It is not an accuracy score: the full test needs the loaded catalogue.

## 5. People's own foods, favorites and saved meals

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

- A saved meal's `items` hold the same fields as a meal's items, checked by the server on every save.
- Saved meals hold no ingredient answers. Pro's `saved_dishes` still do that and are unchanged.
- Limits checked by the server: 500 own foods, 200 favorites and 100 saved meals per person.

## 6. The existing meal tables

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
| `catalogue_key`, `catalogue_version` | Already there. The version now also names a catalogue release |
| `brand`, `place`, `serving_*` | The meal's own copy, taken by the server from the catalogue. Never trusted from the browser |
| `amount_count`, `amount_unit` | What the person entered. Nothing is converted before saving |
| `group_no`, `group_name` | Parts of one restaurant meal. There is no row for the bowl itself, so nothing is counted twice |
| `part_amount` | Light, regular, extra, half, double or not sure. Empty means not answered |
| `left_out` | Notes such as "pickles". Never read as "Didn't have" |
| `custom_food_id` | Link to a private food, emptied if that food is deleted |
| `source_label = 'on_label'` | The question came from a label. The answer is still the person's |

### Rules that must not change

- `exposure.ts` needs no change. A group counts as had when any item has it. It counts as not had only when every item
  says so, or the whole meal does.
- A meal with answers from this feature keeps `ai_check_status = 'manual'`. It must never be "checked": that status makes
  unlisted groups count as "not had" for home meals.
- An amount never sets `portion`. Only the person's Small, Medium or Large feeds the large-meal comparison.

### Old meals

Existing rows are not rewritten. New columns are empty or, for `left_out`, an empty list. Today's list version stays valid
for meals saved with it. Old meals are never matched to the catalogue afterwards.

## 7. Loading, updating and going back

USDA publishes the packaged-food download each April and October.

| Step | What happens |
|---|---|
| 1. Get | Download on a trusted computer. Record the file's date and SHA-256 |
| 2. Prepare | A script outside the app cleans names and units, applies exclusions and writes the rows. It can be run again with the same result |
| 3. Load | A new release in its own partition, in small batches, with status `loading` |
| 4. Check | Row counts, empty fields, banned wording, and the search tests in [QA-GATE.md](QA-GATE.md). Then status `ready` |
| 5. Switch | In one transaction the old release becomes `previous` and the new one `current` |
| 6. Watch | Keep the previous release for at least two weeks |
| 7. Go back | The same switch in reverse. No meal is touched |
| 8. Tidy | Drop the oldest partition |

**Favorites after an update.** USDA gives a food a new number when its data changes. A favorite keeps its own name and brand.
If its number is gone, the app looks for the same brand and name, and otherwise says the record changed. It never swaps in
a different food silently.

**Loading is a manual step by the owner's approval.** It is not a migration, not part of a build, and not automatic.

## 8. Size

Measured on 3,483 records taken evenly across all 434,125 packaged foods, loaded with the indexes above and scaled up.

| Part | All packaged foods | 100,000 foods |
|---|---:|---:|
| Table, including ingredients (77 MB) | 240 MB | 55 MB |
| Close-spelling index | 62 MB | 14 MB |
| Grouping index | 33 MB | 8 MB |
| Word index | 13 MB | 3 MB |
| Key | 13 MB | 3 MB |
| **One release** | **about 360 MB** | **about 83 MB** |
| **Two releases, needed for a safe switch** | **about 720 MB** | **about 166 MB** |

Everyday foods and chain items add a few MB. People's own records are small by comparison. These are projections, so allow
a quarter more. They replace the rough 150 MB text figure from the first catalogue note.

### Supabase plans

Read on 23 December 2026 from Supabase's own pages. The hosted project was not opened.

| | Free, as used now | Pro |
|---|---|---|
| Price | $0 | From $25 a month |
| Database size | 500 MB. The docs count all projects in the organization together | 8 GB disk included, then $0.125 per GB |
| Disk | 2 GB, fixed. At 95% full the database becomes read-only | Grows |
| Over the size limit | Requests can be refused (error 402) | Not at this size |
| Backups | None | Daily, kept 7 days |
| Unused for a week | Paused | Not paused |

**So the full catalogue does not fit safely on Free.** One copy nearly fills it, and a safe switch needs two.

**Recommendation (FL-19).** Build and test with up to 100,000 packaged foods on Free: the named priority brands first, then the
newest records. About 41% of sampled records were last changed in 2019 or earlier, so leaving old ones out costs less than it
seems. How much it costs in coverage is **not measured**. Run the benchmark on the chosen set before deciding on Pro.

## 9. FatSecret

**Nothing of FatSecret's is stored, and no table is prepared for it.** Its approval, coverage test and written storage
permission are all pending ([fatsecret-questions.md](fatsecret-questions.md)).

| If the answer is | Then |
|---|---|
| Storage allowed | A small later migration adds a source and serving number to `meal_items`. Names are saved as for USDA |
| Only ID numbers | The person's own typed name is saved, with the ID next to it. FatSecret's name is not copied |
| No, or no reply | FatSecret stays out. Private entries cover the gap |

Its data never enters the `catalogue` schema, so it can be removed at once if access ends.

## 10. Privacy, export and deletion

| Topic | Rule |
|---|---|
| Row security | On for every new table. People read only their own rows |
| Writing | Only through `srv_tx` with the server secret, as now |
| Export | Add `custom_foods`, `favorite_foods` and `saved_meals` to `EXPORT_TABLES` and `EXPORT_KEYS`. New columns are included by themselves. The version becomes `bloat-export-3` |
| Account deletion | `srv_delete_account` already removes everything through the user link. Tested above |
| Searches | Not stored anywhere |
| Catalogue | Public domain data. Holds nothing about any person |

## 11. Undoing it

First choice: switch the feature off. Old screens keep working and nothing is lost.

If the tables must go, this works **only before people save new-style records**, because it removes their contents:

```sql
-- Only while no new-style record has been saved: this removes the new columns and their contents.
drop function public.srv_food_search(text, text, text, text[], integer, integer);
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
drop schema catalogue cascade;
```

The Free plan has no backups. So take a full export first, as was done for the earlier migrations.

## 12. Still open

- FL-06, FL-13, FL-18, FL-19, FL-20 and FL-22 in [DECISIONS.md](DECISIONS.md).
- Whether `pg_trgm` is available on the hosted project. It is a standard add-on, but the page that should confirm it did not load.
- Real speed and size, on the local Supabase stack with the chosen catalogue.
- Which brands make the first 100,000.

## Sources

[Database size](https://supabase.com/docs/guides/platform/database-size) ·
[Pricing](https://supabase.com/pricing) ·
[USDA downloads](https://fdc.nal.usda.gov/download-datasets/)
