# Frontend handoff: food logging V1

For **GPT Astra**, who owns UI and UX design, prototypes, frontend code, accessibility and visual regression tests. Written by
Claude Code, who owns the backend, on 23 December 2026 (Prompt C.1).

**Status: ready to design against. Nothing is built, and there is no server to call yet.** The shapes may still change in the technical
review. Any change will be listed at the end of this file.

## 1. What is yours, and what this file is

| Topic | Owner |
|---|---|
| Layout, steps, components, wording, motion, themes, accessibility, visual tests | **Astra** |
| Search, ranking, data, limits, saving, permissions, ingredient suggestions | Claude Code |
| Final security and privacy audit | The independent security agent |

This file gives the data, the states and the rules the data carries. It does not design screens. [UX.md](UX.md) is an earlier
draft of screens. Treat it as input: its **rules** (section 10 here) are binding, its **layouts are not**.

## 2. Founder requirements for the frontend

- Keep the current **Silver** design system and existing workflows. No new visual identity.
- Typing a meal and saving it must stay as quick as today, and must work when food search does not.
- No calories, macros or nutrition targets (FL-08). No barcode screens or camera (FL-05).
- Final wording of the meal-type, amount and left-out questions is reviewed in your design phase (FL-21). The project loads question
  text from its approved files, so approved wording goes there, not into components.

## 3. Endpoints you will use

Full shapes: [API-CONTRACT.md](API-CONTRACT.md), section 3. They are written as Zod schemas and can be copied.

| When | Call | Notes |
|---|---|---|
| Opening food search | `GET /v1/foods/home` | Favorites, recents, own foods, saved meals |
| Typing | `POST /v1/foods/search` | 250 ms after the last key. Cancel the earlier one |
| The person asks for more | `POST /v1/foods/search/live` | **Only on a tap or Enter** (FL-16) |
| Choosing a food | `POST /v1/foods/detail` | Sizes, portions, label prompts |
| Building a meal | `GET /v1/foods/builder` | Parts and choices |
| Saving | `POST /v1/meals` | The existing endpoint, with new optional fields |
| Editing | `PATCH /v1/meals/{id}` | Send each item's `id` back |
| Own foods, favorites, saved meals | `/v1/foods/custom`, `/favorites`, `/saved-meals` | |

Every save needs an `Idempotency-Key`, and changes need `If-Match`. The app's existing `api()` and `useSave()` already do both.

## 4. Quick search and wider search

**This is the most important part of the hybrid.** There are two answers with the same shape.

| | Quick | Wider |
|---|---|---|
| Looks in | The person's foods, our small list, our cache | All of that, plus USDA's 434,125 packaged foods |
| Usual time | Very fast | About 0.6 seconds. Up to 4 |
| Starts | While typing | Only when the person asks |
| Food words leave our server | No | Yes, without any identity |

```mermaid
stateDiagram-v2
  [*] --> Home: search opened
  Home --> Quick: two or more letters
  Quick --> Quick: typing goes on
  Quick --> Wider: button or Enter
  Wider --> Quick: words changed
  Quick --> Chosen: food picked
  Wider --> Chosen: food picked
  Home --> Chosen: recent or favorite
  Quick --> Typed: use the words as they are
  Wider --> Typed: use the words as they are
```

**Rules the data needs**

1. The wider answer **replaces** the quick one. It already contains our own matches, ranked together.
2. Do not move a row the person is about to tap. How to avoid that is your choice.
3. **`complete: false` means other foods may exist.** Never say "no such food" then. Offer the wider search.
4. When `wider.suggested` is true, the wider search should be easy to see. When it is false, it must still be reachable.
5. When `best` is set, that row must be visible without scrolling.
6. Ignore an answer that belongs to older words.
7. Do not tell the person that an answer came from a cache. The API does not say, for privacy.

## 5. States

| State | How you know | What must be possible |
|---|---|---|
| Nothing typed | | Pick a favorite, recent, own food or saved meal |
| Quick search running | Waiting | Keep typing. Save as typed |
| Quick results | `foods` or `mine` not empty | Pick. Ask for more |
| Quick, nothing found | Both empty, `complete: false` | **Not "not found".** Ask for more, add an own food, save as typed |
| Wider search running | Waiting, up to 4 seconds | Keep using the quick results. Cancel |
| Wider results | `complete: true` | Pick. More rows with `next_cursor` |
| Wider, nothing found | Empty, `complete: true` | Now it may say nothing was found. Add an own food, save as typed |
| Near matches only | Every row has `match: "close"` | Mark them as near matches |
| Spelling idea | `did_you_mean` | Offer it. Never change the words by itself |
| Chain without items | `chain_without_menu: "Chipotle"` | Say we do not have its menu. Offer Build a meal and an own food |
| Wider search off | `wider.state: "off"` | Do not show the button |
| Limit reached | `"limited"` | Say to try again later. All else works |
| USDA trouble | `"unavailable"` | Same |
| Words not sent | `"text_not_sent"` | Say the words look personal and were not sent. Suggest just the food's name |
| Too many quick searches | 429 with `Retry-After` | Wait, then allow again |
| No connection | `ApiFailure` code `NETWORK` | Keep what was typed |
| Our database down | 503 | Search is off. Saving shows the existing retry |
| Food gone | 404 `FOOD_CHANGED` | Ask the person to pick again |

USDA trouble arrives as a normal 200 answer, so it never needs an error screen.

## 6. A result row

```json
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
}
```

| Field | Use |
|---|---|
| `name`, `brand` | Both are needed: "Whole milk" alone hides that it is Great Value. Up to 120 letters each |
| `kind` | `everyday`, `branded` or `chain` |
| `package` | As published, such as "1 GAL/3.78 L". Often missing |
| `serving` | Text, amount, or both, or null |
| `sizes` | More than 1: several pack sizes stand behind the row. The person picks one from the detail |
| `match` | `close` must not look like an exact hit |
| `record_date` | USDA's date. Useful for old labels |
| `menu_year` | Set for older chain items. **Must be shown** (FL-18) |

**Variants.** Vanilla and strawberry, 0% and 5%, regular and zero sugar are always separate rows. The API never merges
them. Never merge rows in the browser.

**More rows.** 20 at a time, up to 100. Send `next_cursor` back as `cursor`. If the answer is 409 `LIST_CHANGED`, start again.

**Credit.** `credit` must be readable wherever USDA foods are listed.

## 7. Choosing an amount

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

- `sizes` gives the other packs, each with its own `key`. Save the key of the chosen one.
- `portions` gives the record's own amounts, such as "1 cup, cooked" and 163 g. Many packaged foods have none.
- Amounts are optional. Units: servings, g, oz, cups, pieces, slices, bowls, plates, cans or bottles, packages, fl oz, ml.
- **Send what the person entered.** Do not convert before sending.
- You may show a conversion only between g and oz, between fl oz and ml, and from servings to weight or volume when the record gives
  one. Never cups to grams without that record's own cup weight. Never g to ml.
- An amount **never** fills in Small, Medium or Large. That question feeds a comparison, so only the person may answer it.

## 8. Build a meal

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

- Each chosen part becomes one item. All parts share one `group`, with the same number and name.
- **Do not add an item for the bowl itself.** It would be counted twice.
- At most 12 items in a meal, counting drinks and sides.
- `part_amount` is optional. Leave it out when the person did not say.
- A part that was not picked is unknown. Send nothing for it.
- `left_out` holds short notes for simple items, such as "pickles". It changes no food group.
- People can add their own part by typing it.

What a finished bowl sends:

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

## 9. Free and Pro

| Feature | Free | Pro |
|---|---|---|
| Quick and wider search, brands, restaurants, amounts, meal type | Yes | Yes |
| Favorites, own foods, saved meals, Build a meal | Yes | Yes |
| Food group answers (`food_groups`), label suggestions (`label_groups`) | No. Sending them is 403 | Yes |
| Existing saved recipes | No, as today | Yes, unchanged |

On Free, `label_groups` and `label_vague` are null. The server decides the plan. The browser only hides or shows.

## 10. Rules that are not a design choice

1. **Unknown stays unknown.** Nothing is answered in advance, not even from a clear label.
2. A label can only suggest which group to ask about. Groups it does not mention are never "Didn't have".
3. "Left out onions" is not a "Didn't have" answer for onion and garlic.
4. A meal can always be saved with just a typed name.
5. No health judgement about a food, and none of `BANNED_PHRASES` in `src/lib/wording.ts`.
6. No logos, and no hint that a brand or chain works with us.
7. Food names come from outside. Show them as plain text only.
8. Search words and foods must not go into page addresses, analytics or error reports.

## 11. Switches

`GET /v1/me/state` carries `"food_logging": {"wider_search": true, "label_suggestions": false}` **only while the feature is on**. If the field is missing, show
today's screens, unchanged.

| Part | When false |
|---|---|
| `wider_search` | Hide the wider search. Quick search still works |
| `label_suggestions` | `label_groups` is null. People can still answer groups by hand |

## 12. Things found in today's code

Facts that may save you time. How to handle them is yours to decide.

- `src/components/today/log-surface.tsx` passes title and footer to the sheet, but not an inner step. So focus and the step motion
  only follow the outer step.
- `Segmented` becomes chips with more than four choices, or with labels over 18 letters.
- `FoodGroupsField` already gives Had, Didn't have and Not sure, with nothing chosen.
- Editing items replaces the whole list. Keep and return each item's `id` and every field you do not show.
- Today, History and the day page read `dish_text` for a meal's name. It is required, and can hold 300 letters.
- The project has no automatic access checker and no picture-comparison tests today.

## 13. What you can and cannot do yet

| You can now | You need to wait for |
|---|---|
| Design every state above | Phase 2 authorization, before any app code changes |
| Prototype with the example answers in API-CONTRACT.md | A backend to call |
| Write wording for FL-21 | The founder's approval of that wording |
| Plan accessibility and visual tests | Real speed on phones |

**Backend work your screens depend on, in order:** the database change; quick search; own foods, favorites and saved meals; the new meal
fields; Build a meal; the wider search, after FL-16; label suggestions, after FL-22.

## 14. Questions for you

1. Is one replaced list good for the wider results, or would two groups help you? The API can support either.
2. Do you need anything else in a row to tell two products apart?
3. Is 20 rows at a time right on a phone?

## 15. Changes to this file

| Date | Change |
|---|---|
| 23 Dec 2026 | First version |
