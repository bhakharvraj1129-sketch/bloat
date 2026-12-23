# Food logging V1: proposed API

Revised on 23 December 2026 for the hybrid (Prompt C.1). **Nothing is built.** It waits for technical review. It follows the app's
existing API: the `route()` wrapper, `ctx.commit()`, `srv_tx`, and the same error shape. There is no barcode endpoint
or field (FL-05). Frontend readers should start with [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md).

## 1. Rules for every endpoint

| Topic | Rule |
|---|---|
| Sign-in | Required. No public endpoint |
| Saving | Needs `Idempotency-Key`. The same key and body returns the first answer. The same key with another body is 409 |
| Changing | Needs `If-Match` with the record's revision. A stale revision is 409 `REVISION_CONFLICT` |
| Someone else's record | 404, the same as a missing one |
| Paused country | 403 `CAPABILITY_OFF` for saving, as today |
| Private text | Search text and food numbers go in the request body, never in the address |
| Logs and events | No food names, searches, amounts or food numbers |
| Trust | The server fills in brand, serving and dates. Unknown fields are refused |
| Browser caching | `no-store`, as every `/v1` answer today |

### Switches

All are off unless set. The first four are new.

| Setting | Values | Controls |
|---|---|---|
| `BLOAT_FOOD_LOGGING` | `1` | The whole feature |
| `BLOAT_USDA_LIVE` | `test`, `1` | The wider search. `test` allows only the named synthetic test accounts. **`1` is not allowed until FL-16 is settled** |
| `BLOAT_LABEL_SUGGESTIONS` | `1` | Food groups suggested from labels. Not allowed until the 200-label check has passed (FL-22) |
| `BLOAT_FATSECRET` | `1` | FatSecret. Not allowed until its five checks pass |
| `feature_flags` rows `usda_live` and `fatsecret` | on, off | Stops a service at once, without a new release. The table exists today |

Secrets, on the server only: `USDA_API_KEY` and `BLOAT_FOOD_CACHE_SECRET`.

With `BLOAT_FOOD_LOGGING` off, new endpoints answer 404 `NOT_AVAILABLE`, and existing ones refuse the new fields with 422, exactly as
today. Phase 2 should add all four settings to `scripts/check-preview-settings.mjs`.

`GET /v1/me/state` gains this only while the feature is on:
`"food_logging": {"wider_search": true, "label_suggestions": false}`.

## 2. Endpoints

| Endpoint | Purpose | Plan | Leaves our server? |
|---|---|---|---|
| `POST /v1/foods/search` | Quick search of our own copy | Free | **Never** |
| `POST /v1/foods/search/live` | Wider search, with USDA | Free | Food words only |
| `POST /v1/foods/detail` | One food, its sizes and portions | Free | Only if we have no copy: the food number |
| `GET /v1/foods/home` | Favorites, recents, own foods, saved meals | Free | Never |
| `GET /v1/foods/builder` | Parts for Build a meal | Free | Never |
| `POST /v1/foods/custom`; `PATCH`, `DELETE …/{id}` | Own foods | Free | Never |
| `POST /v1/foods/favorites`; `DELETE …/{id}` | Favorites | Free | Never |
| `POST /v1/foods/saved-meals`; `PATCH`, `DELETE …/{id}` | Saved meals | Free (FL-20) | Never |
| `POST /v1/meals`, `PATCH`, `DELETE /v1/meals/{id}` | **Existing**, with new optional fields | Free. Ingredient answers are Pro | As for detail |

`POST /v1/food-suggestions/names` stays as it is, for the old screen and older open tabs.

## 3. Shapes

Every example in this file was checked against these rules: 26 checks, all passed. The three meals were also checked to be refused
while the switch is off.

```ts
export const foodUnit = z.enum(["servings", "g", "oz", "cups", "pieces", "slices", "bowls", "plates", "cans_or_bottles", "packages", "fl_oz", "ml"]);
export const foodAmount = z.strictObject({ count: z.number().positive().max(10000), unit: foodUnit });
export const foodKey = z.string().regex(/^fdc-\d{1,12}$/);
export const foodRef = z.discriminatedUnion("from", [
  z.strictObject({ from: z.literal("catalogue"), key: foodKey }),
  z.strictObject({ from: z.literal("custom"), id: z.uuid() }),
]);
export const itemGroup = z.strictObject({ no: z.number().int().min(1).max(12), name: z.string().trim().min(1).max(120) });
export const partAmount = z.enum(["light", "regular", "extra", "half", "double", "not_sure"]);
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
  part_amount: partAmount.nullable().optional(),
  left_out: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
  food_groups: itemFoodGroups.optional(),
};
/** New optional field on POST and PATCH /v1/meals. */
export const mealLabel = z.enum(["breakfast", "lunch", "dinner", "snack"]);

/** Both searches take the same body. */
export const searchBody = z.strictObject({
  q: z.string().trim().min(2).max(120),
  kind: z.enum(["all", "everyday", "branded", "restaurant"]).default("all"),
  cursor: z.string().max(300).optional(),
});
export const detailBody = z.strictObject({ key: foodKey });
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

// ---- Answers ----
export const serving = z.strictObject({ text: z.string().nullable(), amount: z.number().nullable(), unit: z.enum(["g", "ml"]).nullable() });
export const foodRow = z.strictObject({
  key: foodKey,
  kind: z.enum(["everyday", "branded", "chain"]),
  name: z.string(), brand: z.string().nullable(), place: z.string().nullable(),
  package: z.string().nullable(), serving: serving.nullable(),
  sizes: z.number().int().min(1),                 // how many pack sizes this row stands for
  match: z.enum(["full", "close"]),               // close: say so, never present it as a hit
  record_date: z.iso.date(),                      // USDA's date for this record
  menu_year: z.number().int().nullable(),         // set for older chain items: show it
});
export const myRow = z.strictObject({
  type: z.enum(["custom", "favorite", "recent", "saved_meal"]), id: z.uuid().nullable(), name: z.string(),
  brand: z.string().nullable(), place: z.string().nullable(), food: foodRef.nullable(), amount: foodAmount.nullable(),
});
/** Whether the wider USDA search can be offered now, and whether it is worth offering first. */
export const wider = z.strictObject({
  state: z.enum(["ready", "off", "limited", "unavailable", "text_not_sent"]),
  suggested: z.boolean(),
});
export const searchAnswer = z.strictObject({
  mine: z.array(myRow).max(10), foods: z.array(foodRow).max(20), best: foodKey.nullable(),
  complete: z.boolean(),                          // false: more foods may exist. Never say "not found"
  wider, did_you_mean: z.string().nullable(), chain_without_menu: z.string().nullable(),
  next_cursor: z.string().nullable(), credit: z.string(),
});
export const detailAnswer = z.strictObject({
  food: foodRow, sizes: z.array(z.strictObject({ key: foodKey, package: z.string().nullable(), serving: serving.nullable() })).max(50),
  portions: z.array(z.strictObject({ label: z.string(), grams: z.number().positive() })).max(30),
  supplier_date: z.iso.date().nullable(),
  label_groups: z.array(z.string().regex(/^TAG-(0[1-9]|1[0-2])$/)).nullable(),   // null: Free plan, or label suggestions are off
  label_vague: z.boolean().nullable(), favorite_id: z.uuid().nullable(),
});
export const homeAnswer = z.strictObject({ favorites: z.array(myRow).max(200), recent: z.array(myRow).max(20), custom: z.array(myRow).max(500), saved_meals: z.array(myRow).max(100) });
export const builderAnswer = z.strictObject({
  version: z.string(),
  meals: z.array(z.strictObject({
    id: z.string().regex(/^[a-z_]{2,40}$/), name: z.string().max(60),
    sections: z.array(z.strictObject({ id: z.string().regex(/^[a-z_]{2,40}$/), name: z.string().max(40), choose: z.enum(["one", "any"]), parts: z.array(z.string().max(60)).min(1).max(20) })).min(1).max(8),
  })).max(20),
  part_amounts: z.array(partAmount), most_items: z.literal(12),
});
export const errorAnswer = z.strictObject({ error: z.strictObject({ code: z.string(), message: z.string(), details: z.unknown() }), request_id: z.uuid() });
```

`itemFoodFields` is added to the existing `mealItemInput`. `food` and the old `catalogue_key` cannot be sent together.

## 4. Quick search, then wider search

**Quick:** `POST /v1/foods/search`

```json
{
  "q": "great value whole milk",
  "kind": "all"
}
```

```json
{
  "mine": [],
  "foods": [
    {
      "key": "fdc-2705385",
      "kind": "everyday",
      "name": "Milk, whole",
      "brand": null,
      "place": null,
      "package": null,
      "serving": null,
      "sizes": 1,
      "match": "close",
      "record_date": "2024-10-31",
      "menu_year": null
    }
  ],
  "best": null,
  "complete": false,
  "wider": {
    "state": "ready",
    "suggested": true
  },
  "did_you_mean": null,
  "chain_without_menu": null,
  "next_cursor": null,
  "credit": "Food names and labels from USDA FoodData Central, public domain (CC0 1.0)."
}
```

**Wider**, after the person asks: `POST /v1/foods/search/live`, with the same body.

```json
{
  "mine": [],
  "foods": [
    {
      "key": "fdc-2676443",
      "kind": "branded",
      "name": "Whole milk",
      "brand": "Great Value",
      "place": null,
      "package": "1 GAL/3.78 L",
      "serving": {
        "text": null,
        "amount": 240,
        "unit": "ml"
      },
      "sizes": 1,
      "match": "full",
      "record_date": "2023-11-16",
      "menu_year": null
    },
    {
      "key": "fdc-2676439",
      "kind": "branded",
      "name": "Vitamin D whole milk",
      "brand": "Great Value",
      "place": null,
      "package": "1/2 GAL/1.89 L",
      "serving": {
        "text": null,
        "amount": 240,
        "unit": "ml"
      },
      "sizes": 1,
      "match": "full",
      "record_date": "2023-11-16",
      "menu_year": null
    },
    {
      "key": "fdc-2705385",
      "kind": "everyday",
      "name": "Milk, whole",
      "brand": null,
      "place": null,
      "package": null,
      "serving": null,
      "sizes": 1,
      "match": "close",
      "record_date": "2024-10-31",
      "menu_year": null
    }
  ],
  "best": "fdc-2676443",
  "complete": true,
  "wider": {
    "state": "ready",
    "suggested": false
  },
  "did_you_mean": null,
  "chain_without_menu": null,
  "next_cursor": "eyJwIjoyfQ",
  "credit": "Food names and labels from USDA FoodData Central, public domain (CC0 1.0)."
}
```

| Field | Meaning |
|---|---|
| `mine` | Matches among the person's own foods, favorites, recents and saved meals |
| `foods` | Already ranked and grouped. The wider answer **replaces** the quick one. It includes our own matches |
| `best` | The row that matches every word and the typed brand or chain, or null |
| `complete` | **False means other foods may exist.** Only a complete, empty answer may be shown as "not found" |
| `wider.state` | `ready`, `off`, `limited` (budget or personal limit), `unavailable` (USDA trouble), `text_not_sent` (looked personal) |
| `wider.suggested` | Our copy is probably not enough. Offer the wider search first |
| `match` | `close` is a near match, to be marked as one |
| `did_you_mean` | A spelling suggestion. Never applied by itself |
| `chain_without_menu` | A chain was typed that we have no items for |
| `next_cursor` | More rows: 20 at a time, up to 100. In the wider search, a later page may use another USDA request |

**USDA trouble is not an error.** The wider search then answers 200 with our own foods, `complete: false` and the reason in `wider.state`.

The answer does not say whether it came from the cache. That would tell one person that somebody had searched for the same
thing.

## 5. Detail

`POST /v1/foods/detail` with `{"key":"fdc-2757738"}`

```json
{
  "food": {
    "key": "fdc-2757738",
    "kind": "branded",
    "name": "Chobani Vanilla Blended Non-Fat Greek Yogurt",
    "brand": "Chobani",
    "place": null,
    "package": null,
    "serving": {
      "text": null,
      "amount": 150,
      "unit": "g"
    },
    "sizes": 1,
    "match": "full",
    "record_date": "2026-04-23",
    "menu_year": null
  },
  "sizes": [],
  "portions": [],
  "supplier_date": null,
  "label_groups": [
    "TAG-01"
  ],
  "label_vague": true,
  "favorite_id": null
}
```

- `sizes` lists the other pack sizes behind the row, each with its own key.
- `portions` holds amounts from the record itself, such as "1 cup, cooked", 163 g.
- `label_groups` is a prompt, never an answer. It is null on Free, or while label suggestions are off.
- A food that no longer exists is 404 `FOOD_CHANGED`.

## 6. Home, builder, own foods and saved meals

`GET /v1/foods/home`

```json
{
  "favorites": [],
  "recent": [
    {
      "type": "recent",
      "id": null,
      "name": "Big Mac (McDonalds)",
      "brand": null,
      "place": "McDonald's",
      "food": {
        "from": "catalogue",
        "key": "fdc-2706916"
      },
      "amount": {
        "count": 1,
        "unit": "pieces"
      }
    }
  ],
  "custom": [
    {
      "type": "custom",
      "id": "0b0f6b5e-3f0c-4a5e-9d2e-1c2d3e4f5a6b",
      "name": "Grandma's dal",
      "brand": null,
      "place": null,
      "food": {
        "from": "custom",
        "id": "0b0f6b5e-3f0c-4a5e-9d2e-1c2d3e4f5a6b"
      },
      "amount": null
    }
  ],
  "saved_meals": []
}
```

`GET /v1/foods/builder` (one meal shown; the wording and list are ours, not copied from a menu)

```json
{
  "version": "meal-builder-1",
  "meals": [
    {
      "id": "burrito_bowl",
      "name": "Burrito bowl",
      "sections": [
        {
          "id": "base",
          "name": "Base",
          "choose": "any",
          "parts": [
            "White rice",
            "Brown rice",
            "Greens"
          ]
        },
        {
          "id": "protein",
          "name": "Protein",
          "choose": "any",
          "parts": [
            "Chicken",
            "Steak",
            "Pork",
            "Tofu"
          ]
        },
        {
          "id": "beans",
          "name": "Beans",
          "choose": "any",
          "parts": [
            "Black beans",
            "Pinto beans"
          ]
        },
        {
          "id": "toppings",
          "name": "Toppings",
          "choose": "any",
          "parts": [
            "Tomato salsa",
            "Corn",
            "Cheese",
            "Sour cream",
            "Guacamole",
            "Lettuce"
          ]
        }
      ]
    }
  ],
  "part_amounts": [
    "light",
    "regular",
    "extra",
    "half",
    "double",
    "not_sure"
  ],
  "most_items": 12
}
```

| Request | Body |
|---|---|
| `POST /v1/foods/custom` | `{"name":"Chicken burrito bowl","place":"Chipotle","serving":{"text":"1 bowl"}}` |
| `POST /v1/foods/favorites` | `{"food":{"from":"catalogue","key":"fdc-2632274"}}` |
| `POST /v1/foods/saved-meals` | `{"name":"Usual breakfast","items":[{"name":"Chobani Vanilla Blended Non- Fat Greek Yogurt","food":{"from":"catalogue","key":"fdc-2757738"},"amount":{"count":1,"unit":"servings"}}]}` |

- Adding answers 201 with the record and `"revision": 1`. Adding a favorite twice answers 200 with the first one.
- Over a limit (500 foods, 200 favorites, 100 saved meals) is 422 `LIMIT_REACHED`.
- Pro's saved recipes and `/v1/dishes` are not changed.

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

What the server does:

1. Finds each `food` in our small list, then the cache. If it is in neither and the wider search is allowed, it asks USDA for that
   one record, within 2.5 seconds.
2. Checks the name matches, then copies brand, serving and the record's date into the item.
3. Refuses `food_groups` without Pro (403), and answers for both the meal and its items (422), as today.
4. Stores each answer under the group's own name. The status is `manual`, never `checked`.
5. Sends everything through one `ctx.commit()`. All of it saves, or none.

**If a food cannot be found,** the meal still saves with the name. The link and brand stay empty, and the answer includes
`"food_details": "not_available"`.

## 8. Changing a meal, and older open tabs

**The problem.** Today a change to items deletes them all and writes the new list. An older tab does not know the new fields,
so changing one portion there would silently erase brands, amounts and groups.

**The rule.** When an item arrives without any of the new fields, the server looks for a saved item with the same `id`, or else
the same name that has not been used yet. If it finds one, it keeps that item's food details. To clear a detail, a new
client sends `null`.

- **Food group answers keep their group.** An older tab sends them back by name only, and today's word list then guesses the
  group. Checked for all 12 groups: "Fruit sugars" comes back as "other", so that answer would be lost. When a name is
  exactly a group's own label, the server must use that group.
- For a meal with no new-style details, behavior is identical to today.
- `label` works the same way: left out means unchanged, `null` means cleared.
- Reports that used the meal are marked out of date by the existing `staleReportOps`.

## 9. Errors

Same shape as now:

```json
{
  "error": {
    "code": "TOO_MANY_SEARCHES",
    "message": "Please wait a moment, then search again.",
    "details": null
  },
  "request_id": "7a1c0e1e-5b7a-4f0e-8f0a-2b1d9c3e4f5a"
}
```

| Status | Code | When | New? |
|---:|---|---|---|
| 401 | `UNAUTHENTICATED` | Not signed in | |
| 403 | `PLAN_REQUIRED`, `CAPABILITY_OFF` | Pro only, or country paused | |
| 404 | `NOT_FOUND`, `NOT_AVAILABLE` | Missing record, or switched off | |
| 404 | `FOOD_CHANGED` | The food no longer exists | New |
| 409 | `IDEMPOTENCY_KEY_REUSED`, `IN_PROGRESS`, `REVISION_CONFLICT` | As today | |
| 409 | `LIST_CHANGED` | The list changed between pages. Search again | New |
| 422 | `VALIDATION`, `IF_MATCH_REQUIRED`, `IDEMPOTENCY_KEY_REQUIRED`, `INGREDIENTS_CONFLICT` | As today | |
| 422 | `LIMIT_REACHED` | Too many own foods, favorites or saved meals | New |
| 429 | `TOO_MANY_SEARCHES` | More than 60 quick searches in a minute. Sends `Retry-After` | New |
| 503 | `UNAVAILABLE` | Our own database cannot be read | |

## 10. Limits and time-outs

| Limit | Value |
|---|---|
| Quick search | 250 ms after the last key. 60 a minute per person. The database stops after 1 second |
| Wider search | On request only. 30 an hour per person. 900 USDA requests an hour for everyone |
| One USDA request | 2.5 seconds. The whole wider search: 4 seconds |
| Search text | 2 to 120 letters. For USDA, at least 3, at most 8 words and 80 letters after cleaning |

The 60-a-minute limit is counted in each server's memory, so it is approximate. The two wider limits are counted in the
database, so they are exact.

## 11. Talking to USDA

| Topic | Rule |
|---|---|
| Address | One fixed address. No redirects followed |
| Key | In the `X-Api-Key` header, never in the address. This worked in all tests. USDA's guide shows only the address form |
| Sent | The cleaned food words, the page and the kind. Nothing else |
| Received | Checked against a strict shape. Barcodes and nutrients dropped. Text treated as plain text |
| Never sent | Who is asking, a session or request number, symptoms, diary entries, time zone or country |

## 12. Staying compatible

- No existing field is removed, renamed or given a new meaning. All new fields are optional.
- Old requests give the same results with the switch on or off.
- If the switch is turned off after use, meals still show their names, portions and answers. Hidden details return when it is
  on again. The rule in section 8 stays active, so nothing is lost in between.
- Every existing API test must pass unchanged, in both positions of the switch.
