# Dish-name suggestions: provenance, licence and versions

Part of the functional upgrade (owner's brief, 9 Dec 2026), P1. Code: `src/lib/dish-catalogue.ts`. Tests: `tests/unit/upgrade-p1.test.ts` ("dish-name suggestions v2") and `tests/unit/food-cycle-v5.test.ts`.

## What it is

When someone types a meal name, Add meal shows up to four dish names under the box ("Dish name suggestions"). Choosing one only fills in the name. It does not fill in ingredients, food groups, portion or anything else. Food groups still come only from the ingredients the person records, or from the optional AI check where that is switched on.

The server checks that a chosen suggestion still matches the typed name (`POST /v1/meals`, `catalogue_key`), then stores the key and the list version with the meal (`dish_catalogue_key`, `dish_catalogue_version`).

## Where the names come from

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
| USDA FoodData Central | No | Public domain (CC0 1.0) | Permitted by the licence | Requested, not required | Not imported | Not applicable | None under CC0; nutrition values would still be out of scope (no calories) |
| Open Food Facts | No | ODbL (database); Database Contents Licence (contents) | Permitted with conditions | Required | Not imported | Not applicable | Share-alike: a derived database must stay under ODbL |
| Indian Food Composition Tables 2017 (ICMR-NIN) | No | Terms to be checked | Not known | Not known | Not imported | Not applicable | Requires licensing permission before any reuse |
| MyFitnessPal, other apps' databases, recipe sites, AI-written recipes | No, never | Proprietary or unknown | Excluded | Not applicable | Not applicable | Not applicable | Excluded by product scope (brief section 6g) |

### Why the catalogue was not made "comprehensive" in this round

The brief asks for a comprehensive name list from authorised or public-domain sources only. Of the sources above, only FoodData Central is clearly public domain, and its names are technical US entries ("Rice, white, long-grain, regular, cooked") that do not cover Indian regional dishes or Hinglish names. ICMR-NIN's tables would cover Indian foods, but their reuse terms are not clear. So the list stays at the 30 written names, the person can always type any name, and a larger list needs:

1. the owner's choice of source (D56 in DECISIONS.md),
2. a licence review by someone qualified for anything that is not CC0,
3. a name review for regional and Hinglish spellings.

Status: requires licensing permission (ICMR-NIN, Open Food Facts) and an owner decision (FoodData Central). Not implemented.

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

## External food databases (not used; owner's decision needed)

If the owner later wants a much larger list, these are the usual sources. None is used now, and adding one needs the owner's approval, a licence check by someone qualified and an attribution line.

| Source | Licence as published | Notes |
|---|---|---|
| USDA FoodData Central | Public domain (CC0 1.0) | US foods; names are often technical ("Rice, white, long-grain, cooked"). |
| Open Food Facts | Open Database Licence (ODbL) for the database; contents under the Database Contents Licence | Packaged products by barcode. Share-alike: a derived database must stay under ODbL. |
| Indian Food Composition Tables (ICMR-NIN, 2017) | Terms to be checked | Raw ingredients rather than dish names; licence for reuse in an app is not clear. |

None of these would change the rule that a dish name never decides food groups on its own.
