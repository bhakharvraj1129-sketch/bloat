# Frontend handoff: food logging V1

For **GPT Astra**, who owns UI and UX design, prototypes, frontend code, accessibility and visual regression tests. Written by
Claude Code, who owns the backend. Fifth version, 29 December 2026.

**Status: your UI-3 design and its flow are approved by the founder. The contract `food-2` is corrected after your conditional yes** ([ACCEPTANCE.md](ACCEPTANCE.md)). Start with [CONTRACT-DELTA.md](CONTRACT-DELTA.md): it says on
one page what changes in your code. Nothing is built, and there is no server to call yet. You can work with [162 samples](fixtures/README.md) that cover every state below.

## 1. What is yours, and what this file is

| Topic | Owner |
|---|---|
| Layout, steps, components, wording, motion, themes, accessibility, visual tests | **Astra** |
| Search, ranking, data, limits, saving, permissions, ingredient suggestions | Claude Code |
| Final security and privacy audit | The independent security agent |

This file gives the data, the states and the rules the data carries. It does not design screens. [UX.md](UX.md) is an earlier
draft of screens. **UI-3 replaces its layouts.** Its rules (section 10 here) still count.

### Today's screens and the new design

- **The API is the same for both.** It knows foods, amounts and states. It does not know steps, sheets, tabs or colors.
- So you can build food logging in today's approved interface, and move it to the new design later, without any backend change.
- Keep the calls and the saving rules in one place of your code, apart from the components. Then only the components change later.
- If the new design needs something the contract cannot give, tell Claude Code and the technical coordinator **before** building around it.

### What FatSecret means for screens

It is switched off, and may never be on for some people.

1. **It is asked only after a tap on a button that names it, and only if the person has allowed it.** Allowing USDA does not allow FatSecret.
2. **Its credit is part of the licence.** Show every entry of `credits` wherever such a food is shown: results, detail, home, a meal, the day, the history and
   reports. Text unchanged, as a link. No badge picture from their server. No credit in the answer: do not show the food.
3. **Also in one place that is open without sign-in.** Your UI-3 proposes the start page. That place needs its own yes.
4. **A medical notice** has to be clearly visible. The founder approved it in principle (FL-29). The final words need a qualified review.
5. **Only for people who live in the US.** For others `blocked` says `not_in_country`. Do not mention FatSecret to them.
6. **Sizes are separate rows:** small, medium and large fries are three foods.
7. **`keep: "meals_only"`:** hide "favorite", "save for later" and "save as recipe". Never offer to make an own food out of it.
8. **No date, often no weight, no ingredients.** Do not write that a menu is current. Do not guess.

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
| Starting, and when a tab comes back to the front | `GET /v1/me/state` | No `food_logging` field: show today's screens |
| The choices for the two services | `GET /v1/foods/permissions`, `PUT …/{provider}` | One at a time. Allowing never starts a search |
| Opening food search | `GET /v1/foods/home` | The newest 20 of each |
| "See all" | `GET /v1/foods/custom`, `/favorites`, `/saved-meals` | 50 at a time |
| Typing | `POST /v1/foods/search` | 250 ms after the last key. Cancel the earlier one |
| The person taps "Search USDA" or "Search FatSecret" | `POST /v1/foods/search/live` | **Only on a tap or Enter.** With `provider` and the `permission_revision` this screen shows |
| More rows | The same call, with `cursor` | Same `q`, `kind` and `provider`. Checked again each time |
| Choosing a food | `POST /v1/foods/detail` | Sizes, weights, label prompts. Never leaves our server |
| The person taps "Get more from USDA" | The same call, with `look_up` | Now the food's number leaves |
| Building a meal | `GET /v1/foods/builder` | Parts and choices |
| Saving | `POST /v1/meals` | The existing call, with new optional fields. The answer has `credits` |
| The answer was lost | `GET /v1/commands/{key}?route=…` | Saved or not, and the number |
| Opening a saved meal | `GET /v1/foods/saved-meals/{id}` | Everything in it |
| Changing a meal | `GET /v1/meals/{id}`, then `PATCH` | Send each item's `id` back |
| Own foods, favorites, saved meals | `POST`, `PATCH`, `DELETE` under `/v1/foods/` | |

Every save needs an `Idempotency-Key`, and changes need `If-Match`. The app's existing `api()` and `useSave()` already do both. **New: every call names the contract,** `Food-Contract: food-2`. By naming it, a screen promises to show the credits.

**One rule for foods:** every row gives you a ready `food`. Keep it with the chosen food and send it back **unchanged**. It holds a signed copy, so
the meal keeps exactly what the person saw. The copy ends after 24 hours, and counts only for this person. Keep it in memory only. Foods from recents say `from: "logged"` and never end.

## 4. Quick search and wider search

There are two answers with the same shape.

| | Quick | Wider |
|---|---|---|
| Looks in | The person's foods and our small list | The same, plus **one** service: USDA's 434,125 packaged foods, or FatSecret's menus |
| Usual time | Very fast | About 0.2 to 0.6 seconds. Up to 4 |
| Starts | While typing | Only when the person asks |
| Food words leave our server | No | Yes, to the service on the button, without any identity |
| Needs a permission | No | Yes, for that service |

```mermaid
stateDiagram-v2
  [*] --> Home: search opened
  Home --> Quick: two or more letters
  Quick --> Quick: typing goes on
  Quick --> Choice: service not allowed yet
  Choice --> Quick: allowed or not now
  Quick --> USDA: tap on USDA
  Quick --> FatSecret: tap on FatSecret
  USDA --> FatSecret: tap on FatSecret
  FatSecret --> USDA: tap on USDA
  USDA --> Quick: words changed
  FatSecret --> Quick: words changed
  Quick --> Chosen: food picked
  USDA --> Chosen: food picked
  FatSecret --> Chosen: food picked
  Home --> Chosen: recent or favorite
  Quick --> Typed: use the words as they are
```

**Until the services are cleared, real people get quick search only** (`blocked: "off"` for both). So the screens must be complete and friendly without
them. They may come later, or never.

### Three things that must never look the same

| What is true | How you know | What the person may read |
|---|---|---|
| We have not looked there | `searched` is `own_copy` or `interrupted` | More foods may exist. Show the `offers` |
| One service has answered and has it | `provider` and `found` | The foods |
| **That service does not list it** | `not_listed: true` | "USDA does not list this food", with the name in `lookup.source`. Then the other offer, or an own food |

### Rules the data needs

1. The wider answer **replaces** the quick one. It already contains our own matches, ranked together.
2. Do not move a row the person is about to tap. How to avoid that is your choice.
3. An offer with `first: true` should be easy to see. The others must still be reachable. An offer with `blocked` opens the choice, **never a search**.
4. When `best` is set, that row must be visible without scrolling.
5. Ignore an answer that belongs to older words, another service, an older revision or another account.
6. After a withdrawal, sign-out or change of account: cancel what is open, and forget its answers.
7. A 409 `PERMISSION_CHANGED` never leads to a second try by itself. Show the new state, and wait for a tap.

## 5. States

Every state has a sample. The names are in the last column.

| State | How you know | What must be possible | Sample |
|---|---|---|---|
| Nothing typed | | Pick a favorite, recent, own food or saved meal | `home-used`, `home-new-person` |
| Quick search running | Waiting | Keep typing. Save as typed | |
| Quick results | `foods` or `mine` not empty | Pick. Ask for more | `quick-everyday`, `quick-mine` |
| Quick, only near matches | `close_only`, `own_copy` | Mark them. Ask for more | `quick-near-only` |
| Quick, nothing | `none`, `own_copy` | **Not "not found".** Ask for more, add an own food, save as typed | `quick-nothing` |
| The choice for a service | `blocked: "not_allowed"` | Read the notice. Allow, or go on without | `neither-allowed`, `permission-allow` |
| Allowed one, not the other | `providers` | Use the one. The other keeps its own choice | `state-usda-only`, `state-fatsecret-only` |
| **Withdrawing** | Waiting for the answer, up to four seconds. Reading says `settled: false` | "Stopping…". Never "withdrawn" before the answer | `permission-withdraw`, `permissions-read-stopping` |
| Allowed again in another tab meanwhile | 409 `PERMISSION_CHANGED` as the answer to withdrawing | The state from the answer. Never "withdrawn" | `permission-withdraw-allowed-again` |
| Withdrawn | `withdrawn` | Allow again if wanted. Do not ask by yourself | `permission-withdraw`, `permission-withdraw-old-version` |
| Allowed too often today | 429 `TOO_MANY_CHANGES` | Tomorrow again. Withdrawing still works | `permission-too-many` |
| Has to be asked again | `ended` | A year passed, the notice changed, or the person moved, also if they moved back | `state-permission-ended`, `state-moved-country`, `permissions-moved-and-back` |
| Changed in another tab | 409 `PERMISSION_CHANGED` | Keep the rows. Show the new state | `old-tab`, `withdrawn-while-paging`, `withdrawn-while-retrying` |
| Not allowed after all | 403 `LOOKUP_NOT_ALLOWED` | Nothing left our server. Show the choice | `neither-allowed-refused`, `usda-allowed-only`, `moved-country` |
| Wider search running | Waiting, up to 4 seconds | Keep using the quick results. Cancel | |
| Wider results | `provider` | Pick. More rows | `wider-page-1`, `wider-store-brand` |
| More rows | `more: "yes"` | Add them below | `wider-page-2` |
| Too many | `more: "refine"` | Ask for one more word | `wider-page-too-many` |
| More rows, not now | `more: "later"` | Keep the rows. Allow trying again | `wider-page-later` |
| List has ended | 409 `LIST_CHANGED` | Offer to search again | `page-list-changed` |
| USDA does not list it, near matches | `not_listed`, `close_only` | Say so. Show near matches as such. FatSecret is offered | `wider-near-only`, `fallback-offered`, `fallback-offered-not-allowed` |
| USDA does not list it, nothing | `not_listed`, `none` | The other offer, an own food, save as typed | `wider-not-listed` |
| The other service, after its own tap | `lookup.source` | Its foods replace the list, with its credit | `fallback-found` |
| Spelling idea | `did_you_mean` | Offer it. Never change the words by itself | `spelling-idea`, `chain-spelling` |
| Chain without items | `chain_without_menu` | Say we do not have its menu. Offer Build a meal and an own food | `chain-without-menu`, `chain-other-country` |
| Menu items of a chain | `kind: "chain"`, `source: "fatsecret"` | Pick. Show the credit | `chain-live`, `chain-sizes` |
| FatSecret is silent | `interrupted`, older items with `menu_year` | Show the year. Allow trying again | `chain-fatsecret-silent` |
| Food that may only be logged | `keep: "meals_only"` | Log it. No favorite, no saved meal, no recipe | `favorite-not-allowed`, `saved-not-allowed` |
| A meal with limited and other foods | 422 with `positions` | Name the limited foods. Offer to save the others as a new choice | `saved-mixed-restricted` |
| Unknown service, or no credit | `allowed()` says no | Do not show the row | `unknown-service`, `credit-missing` |
| Both services off | `offers` is empty | Show no button | `wider-off`, `state-free-no-wider` |
| Limit reached | `lookup.state: "limited"` | Say to try again later. All else works | `wider-limited` |
| Trouble at a service | `"unavailable"` | Same | `wider-unavailable` |
| Words not sent | `"text_not_sent"` | Say the words look personal and were not sent. Suggest just the food's name | `wider-words-not-sent` |
| Too many quick searches | 429 with `Retry-After` | Wait, then allow again | `too-many-quick` |
| Only basic facts of a food | `detail: "basic"`, `look_up` | Choose an amount and save. Or tap for more | `detail-basic`, `detail-look-up` |
| Food gone | 404 `FOOD_CHANGED` | Ask the person to pick again | `detail-gone` |
| Picked more than a day ago | `food_details: "expired"` | The meal is saved with the name. A quiet hint | `meal-restaurant-expired` |
| Old meal, service down, withdrawn or moved | As always | Exactly as before, with its credit | `meal-history-outage` |
| **Food logging switched off** | No `food_logging`. Records still have `title_source`, `source` and `credits` | Names and credits stay. No search, no new foods | `today-feature-off`, `day-feature-off`, `day-editor-feature-off` |
| Something to withdraw while it is off | `GET /v1/foods/permissions`: `feature: "off"`, `may_withdraw` | "Withdraw" in "Privacy & data". No "Allow" | `permissions-read-feature-off`, `permission-withdraw-feature-off` |
| A credit is missing in the diary | `diaryName()` gives the neutral name | The meal stays, with time, amount and answers | `day-credit-missing` |
| A save was repeated | `replayed: true` | Take over the revision and what the meal is now | `meal-repeat`, `meal-repeat-after-edit` |
| Licence ended | `record_state: "removed"` | "Food from a closed source". Amount and answers stay. Offer to type a name | `meal-licence-ended-removed` |
| The answer of a save was lost | | Ask "did it save?" | `meal-did-it-save`, `meal-did-not-save` |
| Saved, then deleted elsewhere | 410 | Say so. Do not save again by itself | `saved-then-deleted` |
| Old version of the app | 409 `CONTRACT_MISMATCH` | Keep the draft. Offer to reload | `wrong-contract` |
| No connection | `ApiFailure` code `NETWORK` | Keep what was typed | `no-connection` |
| Our database down | 503 | Search is off. Saving shows the existing retry | `database-down` |
| Switched off while open | 404 `NOT_AVAILABLE` | Go back to today's screens | `feature-off` |

Trouble at a service arrives as a normal 200 answer, so it never needs an error screen. `lookup.retry_after` gives the seconds until it is worth
trying again.

## 6. A result row

```json
{
  "key": "fdc-1609657",
  "food": {
    "from": "catalogue",
    "key": "fdc-1609657",
    "copy": "fc2.s1.SAMPLE_fdc-1609657.NOT_A_REAL_SIGNATURE"
  },
  "kind": "branded",
  "name": "Large White Eggs",
  "brand": "Great Value",
  "place": null,
  "package": null,
  "serving": {
    "id": null,
    "text": "1 EGG",
    "amount": 50,
    "unit": "g"
  },
  "sizes": 2,
  "match": "full",
  "record_date": "2021-03-19",
  "menu_year": null,
  "source": "usda",
  "keep": "anywhere",
  "keep_reason": null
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
| `source` | Where the food comes from. `other` or anything unknown: do not show the row |
| `title_source` (of a meal) | The meal's name comes from a service: credit it like a food |
| `keep`, `keep_reason` | `meals_only`: no favorite, no saved meal, no recipe, no own food. The reason is for the refusal text |
| `serving.id` | The service's number for the serving. Not for display |

**Variants.** Vanilla and strawberry, 0% and 5%, regular and zero sugar are always separate rows. The API never merges
them. Never merge rows in the browser.

**Credit.** Every entry of `credits` must be readable wherever these foods are shown. With a `url` it is a link: `rel="noopener noreferrer"`, `referrerpolicy="no-referrer"`.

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
- After saving, `food_details` may say `not_available` or `expired`. The meal is saved, with the name only. A quiet hint is enough.

## 10. Rules that are not a design choice

1. **Unknown stays unknown.** Nothing is answered in advance, not even from a clear label.
2. A label can only suggest which group to ask about. Groups it does not mention are never "Didn't have".
3. "Left out onions" is not a "Didn't have" answer for onion and garlic.
4. A meal can always be saved with just a typed name.
5. No health judgement about a food, and none of `BANNED_PHRASES` in `src/lib/wording.ts`.
6. No logos, and no hint that a brand, a chain or FatSecret works with us or recommends us. The prescribed credit is the only exception.
7. Food names come from outside. Show them as plain text only.
8. Search words, foods and copies must not go into page addresses, analytics, error reports or the browser's lasting storage.
9. Never turn a limited food into an own food or a typed name, also not to get around a refusal. Never send such a name to the AI check.
10. **Remember where a name came from.** If you filled in the meal's name from foods, send their places in `title_foods`, also after the person changed words in it. Send `[]` only when the person emptied the field and wrote anew.
   **Always send `title_foods` with `dish_text` when an item has a `food`.** Without it the save is refused (`meal-title-not-said`). In the day's own editor: if you do not know, and `title_source` is "fatsecret", leave it out. If the name was the person's own and was changed by hand, send `[]`.
   The same for a food's name: `own_name: true` only then. Take over `title_source` from the answer: the server may decide for the food. Samples: `meal-title-changed`, `meal-title-said-typed`, `meal-own-food-name`.
11. Never ask a second service without a second tap.

## 11. Switches, Free and Pro

`GET /v1/me/state` carries this **only while the feature is on**. If the field is missing, show today's screens, unchanged.

```json
{
  "food_logging": {
    "contract": "food-2",
    "label_suggestions": false,
    "food_group_answers": false,
    "providers": [
      {
        "source": "usda",
        "permission": "not_asked",
        "revision": 0,
        "notice": "usda-food-1",
        "granted_at": null,
        "expires_at": null,
        "service": "off",
        "blocked": "off",
        "may_withdraw": false,
        "settled": true
      },
      {
        "source": "fatsecret",
        "permission": "not_asked",
        "revision": 0,
        "notice": "fatsecret-food-1",
        "granted_at": null,
        "expires_at": null,
        "service": "off",
        "blocked": "off",
        "may_withdraw": false,
        "settled": true
      }
    ],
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
| `label_suggestions` | `label_groups` is null. People can still answer groups by hand |
| `providers` (always both) | `blocked` says why a service cannot be asked. null: it can |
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
| Prototype with the [samples](fixtures/README.md) | A server to call (milestone 3 of [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md)) |
| Write wording for FL-21 | The founder's approval of that wording |
| Plan accessibility and visual tests | Real speed on phones |

The order of the backend work, and when you can connect to it: [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md).

## 14. Your UI-3 review

Your UI-3 review was read in full on 26 December 2026. Your review of `food-2` reached Claude Code as a list in the founder's message of 29 December. Every finding is answered in [CONTRACT-DELTA.md](CONTRACT-DELTA.md), sections 3 and 4. You accepted `dish`, an empty `record_date` and the newest 20 at home for the
design, so these two questions of the last version are closed. **What we need from you now** is in section 6 of that file.

Your list of files is taken over in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md), section 5.

## 15. Changes to this file

| Date | Change |
|---|---|
| 23 Dec 2026 | First version |
| 24 Dec 2026 | Samples added. Three separate signs for "not looked everywhere", "found" and "not listed". Further pages. Complete saved meals and meals. The signed `food`. Sizes with their labels. One contract for today's screens and the new design. The full list is in [API-CONTRACT.md](API-CONTRACT.md), section 13 |
| 25 Dec 2026 | FatSecret: `source`, `credits`, `sources`, `servings`, `keep` and 13 samples. It was called "additions only". **That was wrong** |
| 29 Dec 2026 | Corrections B1 to B4: withdrawing while switched off, neutral names on old screens, repeated saves, credits everywhere. Later that day: the origin of names, "Stopping…", and withdrawing with any version. After the independent review: `title_foods` is required with a food, hidden characters, and 409 as an answer to withdrawing. 162 samples |
| 26 Dec 2026 | `food-2`: a permission for each service, one named service for each search, offers instead of a silent second search, source and limits everywhere, copies that end. 123 samples |
