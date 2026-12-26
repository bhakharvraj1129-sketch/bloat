# Frontend handoff: food logging V1

For **GPT Astra**, who owns UI and UX design, prototypes, frontend code, accessibility and visual regression tests. Written by
Claude Code, who owns the backend. Third version, 25 December 2026.

**Status: ready to design and prototype against. Nothing is built, and there is no server to call yet.** You can work with
[87 samples](fixtures/README.md) that cover every state below.

## 1. What is yours, and what this file is

| Topic | Owner |
|---|---|
| Layout, steps, components, wording, motion, themes, accessibility, visual tests | **Astra** |
| Search, ranking, data, limits, saving, permissions, ingredient suggestions | Claude Code |
| Final security and privacy audit | The independent security agent |

This file gives the data, the states and the rules the data carries. It does not design screens. [UX.md](UX.md) is an earlier
draft of screens. Treat it as input: its **rules** (section 10 here) are binding, its **layouts are not**.

### Today's screens and the new design

- **The API is the same for both.** It knows foods, amounts and states. It does not know steps, sheets, tabs or colors.
- So you can build food logging in today's approved interface, and move it to the new design later, without any backend change.
- Keep the calls and the saving rules in one place of your code, apart from the components. Then only the components change later.
- If the new design needs something the contract cannot give, tell Claude Code and the technical coordinator **before** building around it.

### New on 25 December: restaurant menus from FatSecret

The founder's FatSecret account works, and it knows the menus of all 30 US chains we tested. **It is not switched on, and may never be for some people.**
Everything below is an addition. What matters for screens:

1. **A credit is part of the licence.** Show every entry of `credits` wherever such a food is shown: results, detail, home, a meal, the day, the history and
   reports. Text unchanged, as a link. No badge picture from their server.
2. **Also in one place that is open without sign-in.** Where is your choice.
3. **A medical notice** has to be clearly visible. The founder decides the wording (FL-29).
4. **Only for people who live in the US.** For others `sources` says `not_in_country`. Do not mention FatSecret to them.
5. **Sizes are separate rows:** small, medium and large fries are three foods.
6. **`keep: "meals_only"`:** hide "favorite" and "save for later" for this food.
7. **No date, often no weight.** Do not write that a menu is current. Do not guess a weight.

## 2. Founder requirements for the frontend

- Build against the **current approved** Bloat interface, and stay ready for the new one.
- Typing a meal and saving it must stay as quick as today, and must work when food search does not.
- No calories, macros or nutrition targets (FL-08). No barcode screens or camera (FL-05).
- Final wording of the meal-type, amount and left-out questions is reviewed in your design phase (FL-21). The project loads question
  text from its approved files, so approved wording goes there, not into components.

## 3. The calls

Full shapes: [API-CONTRACT.md](API-CONTRACT.md), section 3, as Zod. The same as JSON Schema:
[contract.schema.json](fixtures/contract.schema.json).

| When | Call | Notes |
|---|---|---|
| Starting | `GET /v1/me/state` | No `food_logging` field: show today's screens |
| Opening food search | `GET /v1/foods/home` | The newest 20 of each |
| "See all" | `GET /v1/foods/custom`, `/favorites`, `/saved-meals` | 50 at a time |
| Typing | `POST /v1/foods/search` | 250 ms after the last key. Cancel the earlier one |
| The person asks for more foods | `POST /v1/foods/search/live` | **Only on a tap or Enter** (FL-16) |
| More rows | The same call, with `cursor` | Same `q` and `kind` |
| Choosing a food | `POST /v1/foods/detail` | Sizes, weights, label prompts |
| Building a meal | `GET /v1/foods/builder` | Parts and choices |
| Saving | `POST /v1/meals` | The existing call, with new optional fields |
| Opening a saved meal | `GET /v1/foods/saved-meals/{id}` | Everything in it |
| Changing a meal | `GET /v1/meals/{id}`, then `PATCH` | Send each item's `id` back |
| Own foods, favorites, saved meals | `POST`, `PATCH`, `DELETE` under `/v1/foods/` | |

Every save needs an `Idempotency-Key`, and changes need `If-Match`. The app's existing `api()` and `useSave()` already do both.

**One rule for foods:** every row gives you a ready `food`. Keep it with the chosen food and send it back **unchanged**. It holds a signed copy, so
the meal keeps exactly what the person saw, even if our data changed in the meantime.

## 4. Quick search and wider search

There are two answers with the same shape.

| | Quick | Wider |
|---|---|---|
| Looks in | The person's foods, our small list, our cache | All of that, plus USDA's 434,125 packaged foods, or FatSecret's menus |
| Usual time | Very fast | About 0.2 to 0.6 seconds. Up to 4 |
| Starts | While typing | Only when the person asks |
| Food words leave our server | No | Yes, without any identity |

```mermaid
stateDiagram-v2
  [*] --> Home: search opened
  Home --> Quick: two or more letters
  Quick --> Quick: typing goes on
  Quick --> Wider: button or Enter
  Wider --> Wider: more rows
  Wider --> Quick: words changed
  Quick --> Chosen: food picked
  Wider --> Chosen: food picked
  Home --> Chosen: recent or favorite
  Quick --> Typed: use the words as they are
  Wider --> Typed: use the words as they are
```

**Until FL-16 is settled, real people get quick search only** (`wider.state: "off"`). So the screens must be complete and friendly without
the wider search. It may come later, or never.

### Three things that must never look the same

| What is true | How you know | What the person may read |
|---|---|---|
| We have not looked everywhere | `searched` is `own_copy` or `interrupted` | More foods may exist. Offer the wider search if `wider.state` is `ready` |
| We looked everywhere and found it | `everywhere` and `found` | The foods |
| **It is not in the lists we may ask** | `not_listed: true` | Now it may say so. Offer adding an own food |

### Rules the data needs

1. The wider answer **replaces** the quick one. It already contains our own matches, ranked together.
2. Do not move a row the person is about to tap. How to avoid that is your choice.
3. When `wider.suggested` is true, the wider search should be easy to see. When it is false but the state is `ready`, it must still be
   reachable.
4. When `best` is set, that row must be visible without scrolling.
5. Ignore an answer that belongs to older words.
6. Do not tell the person that an answer came from a cache. The API does not say, for privacy.

## 5. States

Every state has a sample. The names are in the last column.

| State | How you know | What must be possible | Sample |
|---|---|---|---|
| Nothing typed | | Pick a favorite, recent, own food or saved meal | `home-used`, `home-new-person` |
| Quick search running | Waiting | Keep typing. Save as typed | |
| Quick results | `foods` or `mine` not empty | Pick. Ask for more | `quick-everyday`, `quick-mine` |
| Quick, only near matches | `close_only`, `own_copy` | Mark them. Ask for more | `quick-near-only` |
| Quick, nothing | `none`, `own_copy` | **Not "not found".** Ask for more, add an own food, save as typed | `quick-nothing` |
| Wider search running | Waiting, up to 4 seconds | Keep using the quick results. Cancel | |
| Wider results | `everywhere` | Pick. More rows | `wider-page-1`, `wider-store-brand` |
| More rows | `more: "yes"` | Add them below | `wider-page-2` |
| Too many | `more: "refine"` | Ask for one more word | `wider-page-too-many` |
| More rows, not now | `more: "later"` | Keep the rows. Allow trying again | `wider-page-later` |
| List was renewed | 409 `LIST_CHANGED` | Search again from the start | `page-list-changed` |
| Not in the list, near matches | `not_listed`, `close_only` | Say it is not listed. Show near matches as such | `wider-near-only` |
| Not in the list, nothing | `not_listed`, `none` | Add an own food, save as typed | `wider-not-listed` |
| Spelling idea | `did_you_mean` | Offer it. Never change the words by itself | `spelling-idea` |
| Chain without items | `chain_without_menu` | Say we do not have its menu. Offer Build a meal and an own food | `chain-without-menu`, `chain-other-country` |
| Menu items of a chain | `kind: "chain"`, `source: "fatsecret"` | Pick. Show the credit | `chain-live`, `chain-sizes` |
| FatSecret helped out | Both services `answered` | The same as any result, with both credits | `fallback-found` |
| FatSecret is silent | `interrupted`, older items with `menu_year` | Show the year. Allow trying again | `chain-fatsecret-silent` |
| Chain almost typed right | `did_you_mean` | Offer it | `chain-spelling` |
| Food that may only be logged | `keep: "meals_only"` | Log it. No favorite, no saved meal | `favorite-not-allowed`, `saved-not-allowed` |
| Wider search off | `wider.state: "off"` | Do not show the button | `wider-off` |
| Limit reached | `"limited"` | Say to try again later. All else works | `wider-limited` |
| USDA trouble | `"unavailable"` | Same | `wider-unavailable` |
| Words not sent | `"text_not_sent"` | Say the words look personal and were not sent. Suggest just the food's name | `wider-words-not-sent` |
| Too many quick searches | 429 with `Retry-After` | Wait, then allow again | `too-many-quick` |
| Only basic facts of a food | `detail: "basic"` | Choose an amount and save | `detail-basic` |
| Food gone | 404 `FOOD_CHANGED` | Ask the person to pick again | `detail-gone` |
| No connection | `ApiFailure` code `NETWORK` | Keep what was typed | `no-connection` |
| Our database down | 503 | Search is off. Saving shows the existing retry | `database-down` |
| Switched off while open | 404 `NOT_AVAILABLE` | Go back to today's screens | `feature-off` |

USDA trouble arrives as a normal 200 answer, so it never needs an error screen. `wider.retry_after` gives the seconds until it is worth
trying again.

## 6. A result row

```json
{
  "key": "fdc-1609657",
  "food": {
    "from": "catalogue",
    "key": "fdc-1609657",
    "copy": "fc1.SAMPLE_fdc-1609657.NOT_A_REAL_SIGNATURE"
  },
  "kind": "branded",
  "name": "Large White Eggs",
  "brand": "Great Value",
  "place": null,
  "package": null,
  "serving": {
    "text": "1 EGG",
    "amount": 50,
    "unit": "g"
  },
  "sizes": 2,
  "match": "full",
  "record_date": "2021-03-19",
  "menu_year": null,
  "source": "usda",
  "keep": "anywhere"
}
```

| Field | Use |
|---|---|
| `food` | Send it back unchanged when saving |
| `name`, `brand` | Both are needed: "Whole milk" alone hides that it is Great Value. Up to 120 letters each |
| `kind` | `everyday`, `branded`, `chain`, or `dish` for one of our own dish names |
| `package` | As published, such as "1 GAL/3.78 L". Often missing |
| `serving` | Text, amount, or both, or null |
| `sizes` | More than 1: several records stand behind the row. The person picks one from the detail |
| `match` | `close` must not look like an exact hit |
| `record_date` | USDA's date. Useful for old labels. null for a dish |
| `menu_year` | Set for older chain items. **Must be shown** (FL-18) |
| `source` | Where the food comes from. Accept values you do not know |
| `keep` | `meals_only`: no favorite, no saved meal |

**Variants.** Vanilla and strawberry, 0% and 5%, regular and zero sugar are always separate rows. The API never merges
them. Never merge rows in the browser.

**Credit.** Every entry of `credits` must be readable wherever these foods are shown. `credit` is the same in one line, but FatSecret's text has to be a link.

## 7. Sizes and amounts

- `sizes` in the detail gives each record of the product, with its own `key` and `food`. **Save the `food` of the chosen one.**
- `label_differs: true` means this record has another ingredient label than the row. In our sample that is so for 61% of the products with several
  records. Let the person see that there is a difference.
- If there is one size only, there is nothing to ask.
- `servings` gives the amounts a source offers itself, each with a ready `food`: samples `detail-servings` and `detail-restaurant`. **Save the `food` of the chosen
  one.** Some have no weight. That is fine.
- `portions` gives the record's own weights, such as "1 cup, cooked" and 158 g. Many packaged foods have none.
- Amounts are optional. Units: servings, g, oz, cups, pieces, slices, bowls, plates, cans or bottles, packages, fl oz, ml.
- **Send what the person entered.** Do not convert before sending.
- You may show a conversion only between g and oz, between fl oz and ml, and from servings to weight or volume when the record gives
  one. Never cups to grams without that record's own cup weight. Never g to ml.
- An amount **never** fills in Small, Medium or Large. That question feeds a comparison, so only the person may answer it.

## 8. Build a meal

Samples: `builder` for the parts, `meal-built` for what a finished bowl sends.

- Each chosen part becomes one item. All parts share one `group`, with the same number and name.
- **Do not add an item for the bowl itself.** It would be counted twice.
- At most 12 items in a meal, counting drinks and sides.
- `part_amount` is optional. Leave it out when the person did not say.
- A part that was not picked is unknown. Send nothing for it.
- `left_out` holds short notes for simple items, such as "pickles". It changes no food group.
- People can add their own part by typing it.

## 9. Changing a meal, and saved meals

- `GET /v1/meals/{id}` gives an `input` for each item. Change only what the person changed, and send **the whole list** back.
- Keep every field you do not show. In an item with an `id`, a field that is left out stays as it is, and `null` clears it.
- An item keeps its `id` through every change.
- `409 REVISION_CONFLICT`: the meal changed elsewhere. Offer to reload, as today.
- `GET /v1/foods/saved-meals/{id}` gives an `input` for each item as well. Put these into `POST /v1/meals` as they are. An item works whatever its
  `food_state` says.
- After saving, `food_details` may say `not_available`. The meal is saved, with the name only. A quiet hint is enough.

## 10. Rules that are not a design choice

1. **Unknown stays unknown.** Nothing is answered in advance, not even from a clear label.
2. A label can only suggest which group to ask about. Groups it does not mention are never "Didn't have".
3. "Left out onions" is not a "Didn't have" answer for onion and garlic.
4. A meal can always be saved with just a typed name.
5. No health judgement about a food, and none of `BANNED_PHRASES` in `src/lib/wording.ts`.
6. No logos, and no hint that a brand, a chain or FatSecret works with us or recommends us. The prescribed credit is the only exception.
7. Food names come from outside. Show them as plain text only.
8. Search words and foods must not go into page addresses, analytics or error reports.

## 11. Switches, Free and Pro

`GET /v1/me/state` carries this **only while the feature is on**. If the field is missing, show today's screens, unchanged.

```json
{
  "food_logging": {
    "contract": "food-1",
    "wider_search": false,
    "label_suggestions": false,
    "food_group_answers": false,
    "sources": [],
    "limits": {
      "items_in_meal": 12,
      "custom_foods": 500,
      "favorites": 200,
      "saved_meals": 100
    }
  }
}
```

| Field | When false |
|---|---|
| `wider_search` | Hide the wider search. Quick search still works |
| `label_suggestions` | `label_groups` is null. People can still answer groups by hand |
| `sources` (a list) | The outside services this person may use. Empty: none |
| `food_group_answers` | The person is on Free. Do not send `food_groups`: the server answers 403 |

| Feature | Free | Pro |
|---|---|---|
| Search, brands, restaurants, amounts, meal type | Yes | Yes |
| Favorites, own foods, saved meals, Build a meal | Yes | Yes |
| Food group answers, label suggestions | No | Yes |
| Existing saved recipes | No, as today | Yes, unchanged |

The server decides the plan. The browser only hides or shows. A person on Free may still change amounts in a meal that holds answers from
an earlier Pro time: leave `food_groups` out, and the answers stay.

## 12. Things found in today's code

Facts that may save you time. How to handle them is yours to decide.

- `src/components/today/log-surface.tsx` passes title and footer to the sheet, but not an inner step. So focus and the step motion
  only follow the outer step.
- `Segmented` becomes chips with more than four choices, or with labels over 18 letters.
- `FoodGroupsField` already gives Had, Didn't have and Not sure, with nothing chosen.
- Today's meal editor sends the whole item list again, without ids. The server protects the new details, but it may ask such a tab to reload.
- Today, History and the day page read `dish_text` for a meal's name. It is required, and can hold 300 letters.
- The project has no automatic access checker and no picture-comparison tests today.

## 13. What you can and cannot do yet

| You can now | You need to wait for |
|---|---|
| Design every state above | Phase 2 authorization, before any app code changes |
| Prototype with the [samples](fixtures/README.md) | A server to call |
| Write wording for FL-21 | The founder's approval of that wording |
| Plan accessibility and visual tests | Real speed on phones |

The order of the backend work, and when you can connect to it: [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md).

## 14. Questions for you

1. Is one replaced list good for the wider results, or would two groups help you? The API can support either.
2. Do you need anything else in a row to tell two products apart?
3. Is 20 rows at a time right on a phone?
4. Are the samples enough? Which state is missing?

5. Where would you show the credit and the medical notice, so that they are clear but quiet?

## 15. Changes to this file, and two that need your yes

**Nothing was removed or renamed.** Two changes could touch work you have already started. They count only when you and the technical
coordinator agree.

| # | Change | Why | If you say no |
|---:|---|---|---|
| 1 | `kind` can also be `dish`, and `record_date` can be null | Our own 30 dish names, such as Dal tadka, would otherwise be missing from the new search | They can come in a separate field |
| 2 | `home` gives the newest 20 of each, with `totals`. The complete lists have their own calls | 800 rows in one answer were too many for a phone | `home` can give more |

| Date | Change |
|---|---|
| 23 Dec 2026 | First version |
| 24 Dec 2026 | Samples added. Three separate signs for "not looked everywhere", "found" and "not listed". Further pages. Complete saved meals and meals. The signed `food`. Sizes with their labels. One contract for today's screens and the new design. The full list is in [API-CONTRACT.md](API-CONTRACT.md), section 13 |
| 25 Dec 2026 | FatSecret: `source`, `credits`, `sources`, `servings`, `keep` and 13 samples. Additions only. Section 1 lists what they mean for screens |
