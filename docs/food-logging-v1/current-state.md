# Food logging today, and what V1 runs into

Read from the code at `6a06657` on 23 December 2026.

## What exists

| Part | Today | Where |
|---|---|---|
| Name suggestions | 30 dish names written for the app, plus 5,212 USDA names. Names only; choosing one fills in the name and nothing else | `src/lib/dish-catalogue.ts`, `src/server/food-names.ts`, `content/food-names/fdc-names.json` |
| Search | Runs inside our own server on that list. At most four results. The typed text goes to no outside service | `POST /v1/food-suggestions/names` |
| Saving a meal | Name, time, portion, optional amount, eating speed, where it was made. Up to 12 separate items | `src/app/v1/meals/route.ts`, tables `meals` and `meal_items` |
| Portion | Small, Medium, Large or Not sure, for a meal or an item. A meal can also have a count with a unit: slices, pieces, cups, bowls, plates, cans or bottles, fl oz, ml. An item cannot | `meals.amount_count`, `meals.amount_unit`, `meal_items.portion` |
| Ingredients | 12 food groups (dairy, wheat, onion and garlic and so on), answered Had, Didn't have or Not sure. Pro only | table `meal_ingredients` |
| Private foods | Any name can be typed. Pro can save a dish with its ingredients; changes make a new version and old meals keep theirs | tables `saved_dishes`, `saved_dish_versions` |
| Quick picks | The five most frequent names, the five latest, and eight recent items, from 30 days | `src/lib/domain/recent-foods.ts` |
| Restaurant name | A saved dish (Pro) can hold a place, for example "Burrito" from "Chipotle". It is free text, not a menu | `saved_dishes.place` |
| Photos and AI | Built, switched off on the preview | `DEPLOYMENT.md` |
| Barcode | Nothing. The browser permission header already allows this site to use the camera | `next.config.ts` |

## What each V1 need lacks

| Need | Today | Gap |
|---|---|---|
| US food search | Generic names, including 106 that mention fast food ("Biscuit, from fast food / restaurant") | More names, and a search that copes with a much larger list |
| Branded products | None. Searching the list for Chobani finds nothing | A branded source |
| Restaurant chains | None. McDonald's, Big Mac, Burger King and Taco Bell all find nothing. "Burrito bowl" exists as a generic name. USDA does have some chain items, but this list leaves out names with a brand in brackets | A restaurant source |
| Customizable meals | Separate items with a portion each | A way to pick a base and add, remove or change parts |
| Detailed portions | See above | Amounts on items, and label serving sizes |
| Barcode | None | Scanner, lookup, and a clear "not found" path |
| Private custom foods | Saved dishes, Pro only | A simple private food, and a decision on Free or Pro |
| Meal labels (handoff) | None | Optional Breakfast, Lunch, Dinner, Snacks or drinks |
| Favorites (handoff) | None. Recent and frequent foods only | A way to mark a food as a favorite |
| Results list (handoff) | Four results, exact name first | 20 a page, exact brand and product first |

## Existing rules V1 runs into

These are settled rules, so V1 cannot quietly change them. Each has a question in [DECISIONS.md](DECISIONS.md).

| Rule | Where | What V1 would change | Question |
|---|---|---|---|
| Food names from USDA only: no brand names, no nutrients, no Open Food Facts | Decision D56, 10 Dec 2026 | Branded and restaurant foods, and possibly Open Food Facts | FL-06, FL-05 |
| Feature freeze | Brief of 10 Dec 2026, item 13 | Starts a new feature | FL-13 |
| No calorie or nutrient number on any meal screen | Master Plan, change C34; acceptance test Q104 | All three sources return nutrition with each food | FL-08 |
| Portions in everyday units | Master Plan, change C33 | "Detailed portions" means optional grams and ounces in the handoff | FL-07 |
| Ingredient answers are Pro | Master Plan, change C26 | Branded labels list ingredients for everyone | FL-10 |
| Reading packaged-food labels is listed as "Later" | Master Plan, release stages | Barcode scanning comes close to this | FL-13 |

## Rules V1 should keep

- **A name never decides a food group.** The person confirms what they had.
- **Unknown stays unknown.** A restaurant dish with no ingredient list is "unknown", never "didn't have" (test Q149).
- **A meal always saves,** even if a food service is slow or down.
- **Old meals never change** when a food list is updated (tests Q23 and Q24).
- **The same product name in two countries is two products** (test Q68). This matters because the app also serves India
  and Canada.
- **Private foods stay private.** People read only their own rows, and every write goes through the server.

## Why ingredients matter more than calories here

Bloat Buddy compares days with and without 12 food groups. A label that says "milk, inulin, garlic powder" feeds that
comparison. A calorie figure does not. So a source that gives **ingredient lists** is worth more to this app than one
that gives only nutrition. This is the main test used in [PROVIDERS.md](PROVIDERS.md).
