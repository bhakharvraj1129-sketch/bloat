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

## External food databases (not used; owner's decision needed)

If the owner later wants a much larger list, these are the usual sources. None is used now, and adding one needs the owner's approval, a licence check by someone qualified and an attribution line.

| Source | Licence as published | Notes |
|---|---|---|
| USDA FoodData Central | Public domain (CC0 1.0) | US foods; names are often technical ("Rice, white, long-grain, cooked"). |
| Open Food Facts | Open Database Licence (ODbL) for the database; contents under the Database Contents Licence | Packaged products by barcode. Share-alike: a derived database must stay under ODbL. |
| Indian Food Composition Tables (ICMR-NIN, 2017) | Terms to be checked | Raw ingredients rather than dish names; licence for reuse in an app is not clear. |

None of these would change the rule that a dish name never decides food groups on its own.
