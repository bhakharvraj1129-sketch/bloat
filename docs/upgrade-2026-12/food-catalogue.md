# Dish-name suggestions: provenance, licence and versions

Part of the functional upgrade (owner's brief, 9 Dec 2026), P1. Code: `src/lib/dish-catalogue.ts`. Tests: `tests/unit/upgrade-p1.test.ts` ("dish-name suggestions v2") and `tests/unit/food-cycle-v5.test.ts`.

## What it is

When someone types a meal name, Add meal shows up to four dish names under the box ("Dish name suggestions"). Choosing one only fills in the name. It does not fill in ingredients, food groups, portion or anything else. Food groups still come only from the ingredients the person records, or from the optional AI check where that is switched on.

The server checks that a chosen suggestion still matches the typed name (`POST /v1/meals`, `catalogue_key`), then stores the key and the list version with the meal (`dish_catalogue_key`, `dish_catalogue_version`).

## Where the written dish names come from

This table is about the 30 names written for the app. The FoodData Central names have their own record below.

| Item | Value |
|---|---|
| Author | The Bloat Buddy project. Every name and alternative spelling was written for this app. |
| Third-party data | None. Nothing is copied from a food database, a recipe site, a nutrition table or another app. |
| Licence | Project content, under the repository's own terms. Dish names are common words. |
| What an entry holds | A fixed key, a display name, alternative spellings and a country. No ingredients, nutrition, health claims or bloating claims. |
| Reviewed by | Not reviewed by a dietitian or a native speaker of each language (`reviewed: false`). The owner may wish to have the Hindi and South Indian spellings checked. |

The ten v1 entries also carry a `hints` list (for example "lentils"). Nothing reads it: no ingredient is ever pre-filled. It is kept only so the v1 entries are unchanged.

## Versions

| Version | Date | Change |
|---|---|---|
| `dish-names-v1` | before this upgrade | 10 dishes (India, US, Canada). |
| `dish-names-v2` | 10 Dec 2026 | 30 dishes. New everyday spellings for v1 dishes; 20 new dish names (15 Indian, 4 US, 1 Canadian); spelling folding; typo tolerance. Keys of v1 entries unchanged. |
| `fdc-survey-2024-10-31+foundation-2026-10-29` | 10 Dec 2026 | A separate list: 5,212 FoodData Central names (D56). Keys are `fdc-` and the FoodData Central id, so they can never clash with a written dish key. |

Rules for later versions: a key never changes or gets reused, so a meal saved with an older version still points to the same dish. Removing an entry is allowed (old meals keep their stored text); renaming one means a new key.

## How matching works

1. The typed text and every name are lower-cased, accents and punctuation are removed and "&" reads as "and".
2. Ranking: an exact name first, then a name that starts with the text, then a name that contains it.
3. Spelling folding, used alongside the plain text: double letters become single ("daal" → "dal"), "ee" → "i", "oo" → "u", "w" → "v", "ph" → "f", "q" → "k", and an "h" after b, d, g, k, p or t is dropped ("chhole" → "chole", "bhaji" → "baji"). This covers the common ways Hinglish words are typed in Latin letters.
4. Typo tolerance, ranked below every real match: none for fewer than 4 letters, one wrong, missing, extra or swapped letter for 4 to 6 letters, two for 7 or more. It compares with whole names, single words in a name, and the start of a word while still typing.
5. Dishes from the person's country (or Indian dishes when they chose an Indian cuisine) come first among equal matches. At most four are shown.

## Sources and licences, one row per source (brief of 10 Dec 2026, section 6e)

Every list the meal screens use is below. "Shipped" means it is in the app now. Licence wording is as each source publishes it; none of this is a legal opinion, and anything marked for review needs someone qualified.

| Source | Shipped | Licence as published | Commercial use | Attribution | Data version | How it is updated | Redistribution limits |
|---|---|---|---|---|---|---|---|
| Bloat Buddy dish names (`src/lib/dish-catalogue.ts`) | Yes | Project content | Yes (the owner's own work) | None needed | `dish-names-v2` | A code change with a new version string; keys never reused | None beyond the repository's terms |
| The person's own typed names (meal names, item names, ingredient names) | Yes | The person's own data | Not used outside their account | Not applicable | Stored as typed | Edited or deleted by the person | Never shared; included in their export; removed with their account |
| Saved recipes and their versions (Pro) | Yes | The person's own data | Not used outside their account | Not applicable | Each save is a new, unchanged version | A new version on each change; old meals keep the version they used | As above |
| Recent meals and recent items | Yes | Read from the person's own meals of the last 30 days | Not used outside their account | Not applicable | Live | Changes as they log | As above |
| Reviewed ingredient notes (`src/lib/reviewed-ingredients.ts`) | Yes (unchanged) | Project content with cited public sources, as recorded in that file | See that file | As recorded there | As recorded there | Code change | As recorded there |
| USDA FoodData Central (names only; D56, owner 10 Dec 2026) | Yes, from 10 Dec 2026 (local branch; not yet published) | Public domain (CC0 1.0), as stated at https://fdc.nal.usda.gov/api-guide/ | Permitted by the licence | Requested, not required; given in Add meal and on About | Survey Foods (FNDDS 2021-2023) release 2024-10-31 and Foundation Foods release 2026-10-29; stored version `fdc-survey-2024-10-31+foundation-2026-10-29` | Rebuild with `scripts/build-fdc-names.py` from a new release, with a new version string | None under CC0. Names only: no nutrient value, portion, ingredient or category is copied |
| Open Food Facts | No: excluded by the owner (D56) | ODbL (database); Database Contents Licence (contents) | Permitted with conditions | Required | Not imported | Not applicable | Share-alike: a derived database must stay under ODbL |
| Indian Food Composition Tables 2017 (ICMR-NIN) | No: excluded by the owner (D56) | Terms to be checked | Not known | Not known | Not imported | Not applicable | Requires licensing permission before any reuse |
| MyFitnessPal, other apps' databases, recipe sites, AI-written recipes | No, never (excluded by the owner, D56; Monash and recipe collections too) | Proprietary or unknown | Excluded | Not applicable | Not applicable | Not applicable | Excluded by product scope (brief section 6g) |

### Why the list is not "comprehensive"

The 30 written names stay, and since 10 Dec 2026 they are joined by about 5,200 food names from USDA FoodData Central (D56, below). FoodData Central is US data: it has some Indian names ("Dal", "Idli", "Bread, naan", "Palak Paneer") but not most regional dishes or Hinglish spellings, so **no claim of complete Indian coverage is made**. The Indian sources that would cover more (ICMR-NIN tables, Open Food Facts) need licensing permission and are excluded by the owner (D56). The person can always type any name.

Status: FoodData Central names built and tested locally (D56). ICMR-NIN, Open Food Facts, MyFitnessPal, Monash and recipe collections: excluded.

## How each answer is marked (brief section 6f)

| What | Stored as | Counts in comparisons |
|---|---|---|
| A dish name chosen from the list | `dish_catalogue_key` and `dish_catalogue_version` on the meal, or `catalogue_key` and `catalogue_version` on an item | No: a name never decides a food group |
| A photo or recipe suggestion from the optional AI check | `source_label` "seen_in_photo" or "usually_in_recipe", `ai_listed` true | Only after the person answers Had or Didn't have (`source` "ai_confirmed") |
| An ingredient the person typed | `source` "user_added", `ai_listed` false | Yes, with the person's own answer |
| A saved recipe used again | `source` "saved_dish" | Only if that recipe version was confirmed |
| An AI guess the person did not confirm | `source` "guess" | Never |

There are no calories, nutrients, portions in grams, meal plans or diet advice anywhere (brief section 6g).

## Several items in one meal (brief section 6c; built 10 Dec 2026)

- **Recording.** "Add items separately" in Add meal and in Edit meal. Up to 12 items, each with its own name, portion (Small, Medium, Large, Not sure) and "How was it made?" (ML-13: Raw, Boiled, Steamed, Baked, Roasted, Grilled, Fried, Other, Not sure; several may apply, Not sure stands alone). Free. On Pro, each item can also hold its own ingredient answers.
- **Unknown stays unknown.** A blank portion or method is stored as not answered. A meal's ingredient answers are either for the whole meal or for each item, never both (the server refuses a mix with `INGREDIENTS_CONFLICT`).
- **Comparisons.** A food group counts as had for the meal when any item has it as Had. It counts as not had only when every item answered it as Didn't have, or when the answer was given for the whole meal. One item's "no dairy" says nothing about another item (`answeredForEveryItem` in `src/lib/domain/exposure.ts`). Preparation is recorded only; no comparison uses it.
- **Editing.** Edit meal replaces the item list, with each item's answers. Without Pro, items that hold ingredient answers are shown but not changed, so no answer is lost.
- **Data.** Table `meal_items`; `meal_ingredients.item_id`. In the export; removed with the meal and with the account.
- **Recent items.** The names of items from the last 30 days are offered as quick picks.

## FoodData Central names (D56: owner's decision of 10 Dec 2026; built 10 Dec 2026)

### Provenance record

| Item | Value |
|---|---|
| Source | USDA FoodData Central, U.S. Department of Agriculture, Agricultural Research Service, https://fdc.nal.usda.gov/ |
| Licence | Public domain, CC0 1.0 Universal. The API guide says: "No permission is needed for their use, but we request that users list FoodData Central as the source of the data" (read 10 Dec 2026) |
| Suggested citation (from the API guide) | U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. fdc.nal.usda.gov. (The guide notes that release numbers and years change.) |
| Datasets used | Survey Foods (FNDDS 2021-2023), file `FoodData_Central_survey_food_json_2024-10-31.zip`, SHA-256 `dfb06ae7ddc397ccd570b91c14b75438ab2ba39f64f22d321f61d4a52a77f3eb`, 5,432 foods. Foundation Foods, file `FoodData_Central_foundation_food_json_2026-10-29.zip`, SHA-256 `dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579`, 424 foods. Both downloaded from https://fdc.nal.usda.gov/download-datasets on 10 Dec 2026 |
| Not used | Branded Foods (product and brand names), SR Legacy (frozen in 2018, technical cuts) |
| What is kept | For each food: the FoodData Central id, the name and which dataset it came from. Nothing else: no nutrient value, portion, ingredient, category or calorie figure |
| Where it is | `content/food-names/fdc-names.json` (5,212 names, about 265 KB), read only on the server (`src/server/food-names.ts`), never sent to the app as a whole |
| Built by | `scripts/build-fdc-names.py` (run with `python3 -I`), which also records the file checksums and the counts below in the list's own `meta` block |
| Version stored with a meal | `fdc-survey-2024-10-31+foundation-2026-10-29` in `dish_catalogue_version` (meal) or `catalogue_version` (item), with the key `fdc-<FoodData Central id>` in `dish_catalogue_key` or `catalogue_key`. No database change was needed |
| Attribution shown | Add meal, under the names: "Food names from USDA FoodData Central, public domain (CC0 1.0)." About page: the source, the two releases, that a name never fills in what a meal contained, and that the list does not cover every dish |
| Reviewed by | Not reviewed by a dietitian or a licensing professional. CC0 needs no permission; anyone qualified may still wish to check the trademark question below |

### What was left out, and why (counts from the build)

| Left out | Count | Why |
|---|---|---|
| Infant foods (FNDDS groups "Human milk", "Formula…", "Baby food…", "Baby juice", "Baby water") | 152 | Bloat Buddy is a diary for adults |
| FNDDS group "Not included in a food category" ("…as ingredient", "…for use with vegetables", dry mixes) | 77 | Recipe parts, not foods as eaten |
| A product or brand name in brackets ("Nutrition bar (Clif Bar)", "Energy drink (Red Bull)") | 110 | Product names, not general food names; brand names are trademarks. One generic name with a capital in brackets ("Beef, short loin (NY strip steak), raw") is also left out by this rule |
| An unspecified detail ("Yogurt, NS as to type of milk") or "NFS" inside a phrase | 259 | Hard to read; the general entry and the specific entries cover them |
| Calorie wording ("…low calorie…") | 19 | The app shows no calorie wording anywhere (acceptance test Q104) |
| A banned phrase from `src/lib/wording.ts` | 0 | Checked on every build |
| The same name twice (after the change below) | 27 | The first in published order is kept; Survey Foods come before Foundation Foods |

One change is made to a name: the clause ", NFS" (not further specified) is removed ("Milk, NFS" becomes "Milk"). Nothing else is reworded. A few brand names inside a name, without brackets, remain as published (for example in some chocolate milk entries); the owner or a reviewer may ask for them to be left out.

### How the names are offered

1. Typing two or more letters in Add meal asks the server for up to four names (`POST /v1/food-suggestions/names`, sign-in needed; a POST, so the typed text is never in an address or a request log).
2. Search: every typed word must match the start of a word in the name, in any order ("white rice" finds "Rice, white, cooked"). The same spelling folding as the dish names ("daal" finds "Dal"). Ranked: the whole name, then a name that starts with the text, then one whose first word starts with the first typed word, then the rest; shorter names first, then alphabetical. The list is indexed once per server by the first two letters of every word.
3. Order on screen: Bloat Buddy's own dish names first (with the person's country or Indian cuisine first among equal matches), then "More food names" from FoodData Central with the attribution line. A name already offered above, or among the person's recent and saved foods (which stay as quick picks of their own), is not repeated.
4. Choosing a name only fills in the name. The server checks that the key still matches the text exactly and stores the key and version. No ingredient, food group or portion comes from a name; food groups still come only from what the person records.
5. Custom entries: the person can type any name, with or without a suggestion. A typed name is stored as typed, with no key.
6. If the list cannot be reached (offline, server error), no names are shown and typing works as before.

### Tests

- Rule tests, `tests/unit/food-names.test.ts` (16): provenance (source, licence, citation, both releases and checksums, every entry accounted for), names and ids only, no left-out form remains, no banned or calorie wording, server-only loading, key and version lookup; autocomplete (exact first, prefix, any word order, folding, short or unmatched text, no Indian coverage claim); suggestion order (cuisine ordering for US, India and an Indian cuisine; dish names before FoodData Central names; no repeats of recent or saved foods; at most four each); recent food selection (last 30 days by the person's time zone, newest first, each name once, frequency with alphabetical ties, eight item names, any input order).
- API tests, `tests/api/upgrade-p1.test.ts`, "D56: FoodData Central names" (2): sign-in needed; names with source and version and nothing about contents; too short, too long or missing text; a chosen name saves its key and version on a meal and on an item with no ingredient rows; a mismatched or unknown key is refused; a custom name needs no key.
- Browser test, `tests/e2e/upgrade-p1.spec.ts`, "D56: Add meal offers FoodData Central names…": the names and attribution appear, the dish name comes first and is not repeated, the chosen name saves.

## External food databases not used

These stay out. Adding one needs the owner's approval, a licence check by someone qualified and an attribution line.

| Source | Licence as published | Notes |
|---|---|---|
| Open Food Facts | Open Database Licence (ODbL) for the database; contents under the Database Contents Licence | Excluded by the owner (D56). Share-alike: a derived database must stay under ODbL. |
| Indian Food Composition Tables (ICMR-NIN, 2017) | Terms to be checked | Excluded by the owner (D56). Needs licensing permission before any reuse. |
| MyFitnessPal, Monash, recipe collections, other apps' databases | Proprietary or unknown | Excluded by the owner (D56) and by product scope. |

None of these would change the rule that a dish name never decides food groups on its own.
