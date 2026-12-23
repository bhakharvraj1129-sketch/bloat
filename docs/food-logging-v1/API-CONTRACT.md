# Food logging V1: proposed API

A proposal, written on 23 December 2026 (Prompt C). **Nothing is built.** It follows the app's existing API: the `route()`
wrapper, `ctx.commit()`, `srv_tx`, and the same error shape. There is no barcode endpoint or field (FL-05).

## 1. Rules for every endpoint

| Topic | Rule |
|---|---|
| Sign-in | Required. No public endpoint |
| Feature switch | `BLOAT_FOOD_LOGGING=1` switches it on. **Off unless set.** Separate from every existing switch |
| Off | New endpoints answer 404 `NOT_AVAILABLE`. Existing endpoints refuse the new fields with 422, exactly as today |
| Saving | Needs `Idempotency-Key`. The same key and body returns the first answer. The same key with another body is 409 |
| Changing | Needs `If-Match` with the record's revision. A stale revision is 409 `REVISION_CONFLICT` |
| Someone else's record | 404, the same as a missing one |
| Paused country | 403 `CAPABILITY_OFF` for saving, as today |
| Private text | Search text and food numbers go in the request body, never in the address, so they stay out of address logs |
| Logs and events | No food names, searches or amounts. The existing `meal_saved` event may gain one yes-or-no value, `with_catalogue` |
| Trust | The server fills in brand, serving and release from the catalogue. It ignores nothing silently: unknown fields are refused |

**Why a new switch.** `BLOAT_OFF_FEATURES` lists features to turn off, so forgetting it would leave this one on. This follows
`BLOAT_EXPLORATORY_PATTERNS`, which is off unless it is 1. Phase 2 should also add it to
`scripts/check-preview-settings.mjs`, so the preview cannot publish with it on by accident.

`GET /v1/me/state` gains `"food_logging": true` only while the switch is on. While it is off, the answer is identical to today.

## 2. Endpoints

| Endpoint | Purpose | Plan |
|---|---|---|
| `POST /v1/foods/search` | Search the catalogue | Free |
| `POST /v1/foods/detail` | One food, with its sizes and portions | Free |
| `GET /v1/foods/home` | Favorites, recent foods, own foods and saved meals | Free |
| `POST /v1/foods/custom` | Add an own food | Free |
| `PATCH`, `DELETE /v1/foods/custom/{id}` | Change or delete it | Free |
| `POST /v1/foods/favorites`, `DELETE /v1/foods/favorites/{id}` | Add or remove a favorite | Free |
| `POST /v1/foods/saved-meals` | Save a meal for next time | Free (FL-20) |
| `PATCH`, `DELETE /v1/foods/saved-meals/{id}` | Change or delete it | Free (FL-20) |
| `POST /v1/meals` | **Existing.** New optional fields | Free. Ingredient answers are Pro |
| `PATCH /v1/meals/{id}` | **Existing.** New optional fields | Same |
| `DELETE /v1/meals/{id}` | **Existing.** Unchanged | Free |

The current `POST /v1/food-suggestions/names` stays as it is, for the old screen and for older open tabs.

## 3. Request rules

Every example below was checked against these rules, and the three meals were also checked to be refused while the switch
is off.

```ts
export const foodUnit = z.enum(["servings", "g", "oz", "cups", "pieces", "slices", "bowls", "plates", "cans_or_bottles", "packages", "fl_oz", "ml"]);
export const foodAmount = z.strictObject({ count: z.number().positive().max(10000), unit: foodUnit });
export const foodRef = z.discriminatedUnion("from", [
  z.strictObject({ from: z.literal("catalogue"), key: z.string().regex(/^fdc-\d{1,12}$/) }),
  z.strictObject({ from: z.literal("custom"), id: z.uuid() }),
]);
export const itemGroup = z.strictObject({ no: z.number().int().min(1).max(12), name: z.string().trim().min(1).max(120) });
export const itemFoodGroups = z.array(z.strictObject({
  food_group: z.string().regex(/^TAG-(0[1-9]|1[0-2])$/), answer: z.enum(["had", "didnt_have", "not_sure"]), on_label: z.boolean().optional(),
})).min(1).max(12).refine((g) => new Set(g.map((x) => x.food_group)).size === g.length);

/** New optional fields on the existing mealItemInput. Every field already there stays as it is. */
export const itemFoodFields = {
  id: z.uuid().optional(),
  food: foodRef.nullable().optional(),
  amount: foodAmount.nullable().optional(),
  place: z.string().trim().min(1).max(80).nullable().optional(),
  group: itemGroup.nullable().optional(),
  part_amount: z.enum(["light", "regular", "extra", "half", "double", "not_sure"]).nullable().optional(),
  left_out: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
  food_groups: itemFoodGroups.optional(),
};
/** New optional field on POST and PATCH /v1/meals. */
export const mealLabel = z.enum(["breakfast", "lunch", "dinner", "snack"]);

export const searchBody = z.strictObject({
  q: z.string().trim().min(2).max(120),
  kind: z.enum(["all", "everyday", "branded", "restaurant"]).default("all"),
  cursor: z.string().max(200).optional(),
});
export const detailBody = z.strictObject({ key: z.string().regex(/^fdc-\d{1,12}$/) });
export const customFoodBody = z.strictObject({
  name: z.string().trim().min(1).max(120),
  brand: z.string().trim().min(1).max(120).optional(),
  place: z.string().trim().min(1).max(80).optional(),
  serving: z.strictObject({
    text: z.string().trim().min(1).max(60).optional(),
    amount: z.number().positive().max(10000).optional(),
    unit: z.enum(["g", "ml"]).optional(),
  }).refine((s) => (s.amount === undefined) === (s.unit === undefined)).optional(),
});
export const favoriteBody = z.strictObject({ food: foodRef });
```

`itemFoodFields` is added to the existing `mealItemInput`. `food` and the old `catalogue_key` cannot be sent together.
Units g and oz need FL-07.

## 4. Search

`POST /v1/foods/search`

```json
{
  "q": "chobani vanilla",
  "kind": "all"
}
```

Answer (shortened):

```json
{
  "release": "fdc-2026-10",
  "foods": [
    {
      "key": "fdc-2757738",
      "kind": "branded",
      "name": "Chobani Vanilla Blended Non- Fat Greek Yogurt",
      "brand": "Chobani",
      "place": null,
      "package": null,
      "serving_text": null,
      "serving_amount": 150,
      "serving_unit": "g",
      "as_of_year": null,
      "sizes": 1,
      "close": false
    }
  ],
  "next_cursor": "eyJyIjoiZmRjLTIwMjYtMTAiLCJvIjoyMH0",
  "chain_without_menu": null,
  "providers": {
    "fatsecret": "off"
  },
  "attribution": "Food names and labels from USDA FoodData Central, public domain (CC0 1.0)."
}
```

- **Pages** of 20, up to 100 results. `next_cursor` is missing on the last page. It names the release: if that changed, the
  answer is 409 `LIST_CHANGED` and the app starts again.
- `close: true` marks a near match, so the app can say so.
- `chain_without_menu` holds a chain's name when it was typed but has no items, such as `"Chipotle"`.
- **No match** is 200 with an empty list. It is not an error.

## 5. Detail

`POST /v1/foods/detail`

```json
{
  "key": "fdc-2757738"
}
```

```json
{
  "food": {
    "key": "fdc-2757738",
    "release": "fdc-2026-10",
    "kind": "branded",
    "name": "Chobani Vanilla Blended Non- Fat Greek Yogurt",
    "brand": "Chobani",
    "serving": {
      "text": null,
      "amount": 150,
      "unit": "g"
    },
    "portions": [],
    "sizes": [],
    "record_date": null,
    "label_groups": [
      "TAG-01"
    ],
    "label_vague": true
  },
  "favorite_id": null
}
```

- `label_groups` lists food groups the label mentions. **It is a prompt, not an answer.** It is sent to Pro only.
- `label_vague` is true when the label lists flavors, spices or seasoning.
- The full label text is not sent, because the screens do not need it.
- A number that is not in the current release is 404 `FOOD_CHANGED`.

## 6. Own foods, favorites and saved meals

| Request | Body |
|---|---|
| `POST /v1/foods/custom` | `{"name":"Chicken burrito bowl","place":"Chipotle","serving":{"text":"1 bowl"}}` |
| `POST /v1/foods/favorites` | `{"food":{"from":"catalogue","key":"fdc-2632274"}}` |

`POST /v1/foods/saved-meals`

```json
{
  "name": "Usual breakfast",
  "items": [
    {
      "name": "Chobani Vanilla Blended Non- Fat Greek Yogurt",
      "food": {
        "from": "catalogue",
        "key": "fdc-2757738"
      },
      "amount": {
        "count": 1,
        "unit": "servings"
      }
    }
  ]
}
```

- Adding answers 201 with the record and `"revision": 1`. Adding a favorite twice answers 200 with the first one.
- Going over a limit (500 foods, 200 favorites, 100 saved meals) is 422 `LIMIT_REACHED`.
- Favorites have no revision: they are only added and removed.
- A saved meal is checked again when used. A food that has gone keeps its name and loses its link.

## 7. Saving a meal

**A. Yogurt, with one answer from Pro**

```json
{
  "save_key": "3f0c2a5e-synthetic-1",
  "dish_text": "Chobani vanilla yogurt",
  "eaten": {
    "mode": "now",
    "zone": "America/Chicago"
  },
  "label": "breakfast",
  "items": [
    {
      "name": "Chobani Vanilla Blended Non- Fat Greek Yogurt",
      "food": {
        "from": "catalogue",
        "key": "fdc-2757738"
      },
      "amount": {
        "count": 1,
        "unit": "servings"
      },
      "food_groups": [
        {
          "food_group": "TAG-01",
          "answer": "had",
          "on_label": true
        }
      ]
    }
  ]
}
```

**B. McDonald's**

```json
{
  "save_key": "3f0c2a5e-synthetic-2",
  "dish_text": "Big Mac and fries",
  "eaten": {
    "mode": "approximate",
    "local": "2026-12-23T12:30",
    "zone": "America/Chicago"
  },
  "origin": "restaurant_or_takeaway",
  "label": "lunch",
  "items": [
    {
      "name": "Big Mac (McDonalds)",
      "food": {
        "from": "catalogue",
        "key": "fdc-2706916"
      },
      "amount": {
        "count": 1,
        "unit": "pieces"
      },
      "left_out": [
        "pickles"
      ]
    },
    {
      "name": "McDONALD'S, french fries",
      "food": {
        "from": "catalogue",
        "key": "fdc-170721"
      },
      "portion": "medium"
    }
  ]
}
```

**C. A Chipotle bowl, built from parts**

```json
{
  "save_key": "3f0c2a5e-synthetic-3",
  "dish_text": "Chicken burrito bowl, Chipotle",
  "eaten": {
    "mode": "now",
    "zone": "America/Chicago"
  },
  "origin": "restaurant_or_takeaway",
  "label": "dinner",
  "portion": "large",
  "items": [
    {
      "name": "White rice",
      "group": {
        "no": 1,
        "name": "Chicken burrito bowl"
      },
      "place": "Chipotle",
      "part_amount": "regular"
    },
    {
      "name": "Black beans",
      "group": {
        "no": 1,
        "name": "Chicken burrito bowl"
      },
      "place": "Chipotle",
      "part_amount": "half",
      "food_groups": [
        {
          "food_group": "TAG-04",
          "answer": "had"
        }
      ]
    },
    {
      "name": "Chicken",
      "group": {
        "no": 1,
        "name": "Chicken burrito bowl"
      },
      "place": "Chipotle"
    },
    {
      "name": "Cheese",
      "group": {
        "no": 1,
        "name": "Chicken burrito bowl"
      },
      "place": "Chipotle",
      "food_groups": [
        {
          "food_group": "TAG-01",
          "answer": "had"
        }
      ]
    },
    {
      "name": "Tomato salsa",
      "group": {
        "no": 1,
        "name": "Chicken burrito bowl"
      },
      "place": "Chipotle",
      "part_amount": "extra",
      "food_groups": [
        {
          "food_group": "TAG-03",
          "answer": "not_sure"
        }
      ]
    }
  ]
}
```

The answer keeps today's shape. Each item also returns `brand`, `place`, `amount`, `serving`, `group`, `part_amount` and
`left_out` while the switch is on.

What the server does:

1. Checks each `food` exists and its name matches, as it does for names today.
2. Copies brand, serving and release from the catalogue into the item.
3. Refuses `food_groups` without Pro (403 `PLAN_REQUIRED`), and refuses answers for both the meal and its items (422
   `INGREDIENTS_CONFLICT`), as today.
4. Stores each answer under the group's own name, with `source: "user_added"`. The status is `manual`, never `checked`.
5. Sends everything through one `ctx.commit()`. All of it saves, or none.

**If the catalogue cannot be read** while saving, the meal still saves with the names given. The link and brand are left
empty, and the answer includes `"food_details": "not_available"`.

## 8. Changing a meal, and older open tabs

**The problem.** Today a change to items deletes them all and writes the new list. An older tab does not know the new fields.
So changing one portion there would silently erase brands, amounts and groups.

**The rule.** When an item arrives without any of the new fields, the server looks for a saved item with the same `id`, or else the
same name that has not been used yet. If it finds one, it keeps that item's food details. To clear a detail, a new
client sends `null`.

- **Food group answers keep their group.** An older tab sends them back by name only, and today's word list then guesses the
  group. Checked for all 12 groups: "Fruit sugars" comes back as "other", so that answer would be lost. When a name is
  exactly a group's own label, the server must use that group.
- For a meal with no new-style details, behavior is identical to today.
- `label` works the same way: left out means unchanged, `null` means cleared.
- Reports that used the meal are marked out of date by the existing `staleReportOps`.

## 9. Errors

Same shape as now: `{"error":{"code","message","details"},"request_id"}`.

| Status | Code | When | New? |
|---:|---|---|---|
| 401 | `UNAUTHENTICATED` | Not signed in | |
| 403 | `PLAN_REQUIRED`, `CAPABILITY_OFF` | Pro only, or country paused | |
| 404 | `NOT_FOUND`, `NOT_AVAILABLE` | Missing record, or switched off | |
| 404 | `FOOD_CHANGED` | The food is not in the current release | New |
| 409 | `IDEMPOTENCY_KEY_REUSED`, `IN_PROGRESS`, `REVISION_CONFLICT` | As today | |
| 409 | `LIST_CHANGED` | A new release arrived between pages | New |
| 422 | `VALIDATION`, `IF_MATCH_REQUIRED`, `IDEMPOTENCY_KEY_REQUIRED`, `INGREDIENTS_CONFLICT` | As today | |
| 422 | `LIMIT_REACHED` | Too many own foods, favorites or saved meals | New |
| 429 | `TOO_MANY_SEARCHES` | Over the search limit. Sends `Retry-After` | New |
| 503 | `UNAVAILABLE` | The catalogue cannot be read | |

## 10. Limits and time-outs

| Limit | Value |
|---|---|
| Typing | One search 250ms after the last key. The earlier one is cancelled |
| Shortest and longest search | 2 and 120 letters |
| Searches | 60 a minute per person |
| Database search | Stops after 1 second, then 503 |
| Screen | "Still searching" after 2 seconds, gives up after 5 |

The app has no general limiter today. A counter in each server's memory is enough for our own database, but it is approximate,
because several servers can run at once. An exact limit is needed only for a paid or outside service.

## 11. FatSecret, kept apart

**Off, and not designed further until three things are settled:** approval, a coverage test, and written permission to store
([fatsecret-questions.md](fatsecret-questions.md)).

| Topic | Rule if it is ever switched on |
|---|---|
| Switch | `BLOAT_FATSECRET=1`, plus a row in the existing `feature_flags` table that can stop it at once |
| Called from | Our server only. The key never reaches a browser |
| What is sent | The typed food words. Never a name, account number, time, symptom or diary entry |
| When | Only after the person opens the Restaurants tab and searches. Never on each key, and never when the app starts |
| Time-out | 1.5 seconds. Our own results are never held back for it |
| Repeated failures | After 5 in a minute, stop calling for 5 minutes. Each server counts for itself |
| Results | Shown in their own section with FatSecret's credit. Kept at most 24 hours, and not in our database |
| Status | `providers.fatsecret` is `off`, `ok`, `limited` or `unavailable` |
| Not used | Its own diary feature, which would give it a record of what a person ate |

Manual entry and Build a meal work whatever its status is.

## 12. Staying compatible

- No existing field is removed, renamed or given a new meaning. All new fields are optional.
- Old requests give the same results with the switch on or off.
- If the switch is turned off after use, meals still show their names, portions and answers. The hidden details stay in the
  database and return when it is switched on. The rule in section 8 stays active, so nothing is lost in between.
- Every existing API test must pass unchanged, in both positions of the switch.
