# Food logging V1: the API contract `food-1`

Revised on 24 December 2026 after the technical review, and extended on 25 December for FatSecret. **Nothing is built.** It waits for acceptance
by the technical coordinator and GPT Astra. It follows the app's existing API: the `route()` wrapper, `ctx.commit()`, `srv_tx`, and the same error shape. There is no barcode
endpoint or field (FL-05).

- **Screen builders start with** [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md) and the [87 samples](fixtures/README.md).
- **The contract does not depend on any design.** It names foods, amounts and states, never screens, steps or colors.
- **Its version is still `food-1`.** The FatSecret fields of 25 December are only additions: nothing was removed, renamed or changed. Fields may be added. Removing, renaming or changing the meaning of a field needs a yes from Astra
  and the technical coordinator, and a new version.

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
| Trust | The server fills in brand, package, serving and dates. Unknown fields are refused in requests |
| New fields in answers | Can appear at any time. A screen must ignore what it does not know |
| Browser caching | `no-store`, as every `/v1` answer today |

### Identifiers

| Identifier | Form | Use |
|---|---|---|
| Food | `key`, for example `fdc-2676443`, `fs-1641` or `dal-tadka` | **Opaque.** Compare it, never take it apart. Use `source` to learn where a food comes from |
| Food to send back | `food` | Every row gives it ready-made. Send it back unchanged |
| `food.copy` | A signed text, at most 1,500 letters | The facts as the server gave them. Never read or change it |
| Own food, favorite, saved meal, meal, item | A UUID | |
| Item of a meal | A UUID that **stays the same** when the meal is changed | |

### Switches

All are off unless set.

| Setting | Values | Controls |
|---|---|---|
| `BLOAT_FOOD_LOGGING` | `1` | The whole feature |
| `BLOAT_USDA_LIVE` | `test`, `1` | USDA in the wider search. `test` allows only the named made-up accounts |
| `BLOAT_FATSECRET` | `test`, `1` | FatSecret in the wider search. The same meaning. Only ever for people who live in the US |
| `BLOAT_FOOD_TEST_ACCOUNTS` | Addresses of made-up accounts | Who may use `test`, for both services |
| `BLOAT_FOOD_WORDS_APPROVED` | `FL-16` | Without it, `BLOAT_USDA_LIVE=1` does nothing. **Not to be set until FL-16 is settled** |
| `BLOAT_FATSECRET_APPROVED` | `FL-25` | Without it, `BLOAT_FATSECRET=1` does nothing. **Not to be set until FL-25 is settled.** One approval never covers the other service |
| `BLOAT_LABEL_SUGGESTIONS` | `1` | Food groups suggested from labels. Not allowed until the 200-label check has passed (FL-22) |
| `feature_flags` rows `usda_live` and `fatsecret_live` | on, off | Stops a service at once, without a new release |

Secrets, on the server only: `USDA_API_KEY`, `FATSECRET_CLIENT_ID`, `FATSECRET_CLIENT_SECRET` and `BLOAT_FOOD_CACHE_SECRET`.

With `BLOAT_FOOD_LOGGING` off, new endpoints answer 404 `NOT_AVAILABLE`, and existing ones refuse the new fields with 422, exactly as
today. Phase 2 should add all settings to `scripts/check-preview-settings.mjs`.

### Free and Pro

The server decides the plan on every request. Anything uncertain counts as Free.

| Part | Free | Pro |
|---|---|---|
| All searches, details, amounts, meal type, Build a meal, own foods, favorites, saved meals | Yes | Yes |
| Sending `food_groups` or `manual_ingredients` | 403 `PLAN_REQUIRED` | Yes |
| `label_groups` and `label_vague` | null | Filled, once label suggestions are on |
| Changing other things in a meal that already holds answers | Yes. The answers stay | Yes |
| Clearing answers with `food_groups: null` | Yes. It is the person's own data | Yes |

## 2. Endpoints

| Endpoint | Purpose | Plan | Can cause an outside request? |
|---|---|---|---|
| `GET /v1/me/state` | **Existing.** Gains `food_logging` while the switch is on | Free | Never |
| `POST /v1/foods/search` | Quick search of our own copy | Free | **Never** |
| `POST /v1/foods/search/live` | Wider search, with USDA or FatSecret. Also its further pages | Free | Food words only |
| `POST /v1/foods/detail` | One food, its sizes and weights | Free | Only if we do not hold it: the food number |
| `GET /v1/foods/home` | The newest favorites, recents, own foods and saved meals | Free | Never |
| `GET /v1/foods/custom`, `/favorites`, `/saved-meals` | The complete lists, 50 at a time | Free | Never |
| `POST /v1/foods/custom`; `PATCH`, `DELETE …/{id}` | Own foods | Free | Never |
| `POST /v1/foods/favorites`; `DELETE …/{id}` | Favorites | Free | Never |
| `POST /v1/foods/saved-meals`; `GET`, `PATCH`, `DELETE …/{id}` | Saved meals. `GET` gives everything in it | Free (FL-20) | Never |
| `GET /v1/foods/builder` | Parts for Build a meal | Free | Never |
| `GET /v1/meals/{id}` | One meal with everything in it. New | Free | Never |
| `POST /v1/meals`; `PATCH`, `DELETE /v1/meals/{id}` | **Existing**, with new optional fields | Free. Answers are Pro | **Never** |

`POST /v1/food-suggestions/names` stays as it is, for the old screen and older open tabs.

## 3. Shapes

The same shapes are in [contract.schema.json](fixtures/contract.schema.json), for tools that do not read Zod. If the two differ, this file is
right. On 25 December 2026 all 87 samples and 24 requests and answers that must be refused were checked against these shapes: 324
checks, all passed.

```ts
import { z } from "zod";
/** The version of this contract. It changes only when something is removed, renamed or given a new meaning. */
export const CONTRACT = "food-1";

// ---- Small parts ----
const text = (max) => z.string().trim().min(1).max(max);
/** Names a food. Treat it as opaque: today "fdc-2676443" or "dal-tadka". Another service will have its own prefix. */
export const foodKey = z.string().regex(/^[a-z0-9][a-z0-9-]{1,59}$/);
/** The facts of a food as the server gave them, signed by the server. Keep it and send it back. Never read or change it. */
export const foodCopy = z.string().max(1500).regex(/^fc1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
/** Points to a food. Every answer gives it ready-made: send it back unchanged. */
export const foodRef = z.discriminatedUnion("from", [
  z.strictObject({ from: z.literal("catalogue"), key: foodKey, copy: foodCopy.optional() }),
  z.strictObject({ from: z.literal("custom"), id: z.uuid() }),
]);
export const foodUnit = z.enum(["servings", "g", "oz", "cups", "pieces", "slices", "bowls", "plates", "cans_or_bottles", "packages", "fl_oz", "ml"]);
export const foodAmount = z.strictObject({ count: z.number().positive().max(10000), unit: foodUnit });
export const itemGroup = z.strictObject({ no: z.number().int().min(1).max(12), name: text(120) });
export const partAmount = z.enum(["light", "regular", "extra", "half", "double", "not_sure"]);
export const foodGroup = z.string().regex(/^TAG-(0[1-9]|1[0-2])$/);
export const itemFoodGroups = z.array(z.strictObject({
  food_group: foodGroup, answer: z.enum(["had", "didnt_have", "not_sure"]), on_label: z.boolean().optional(),
})).min(1).max(12).refine((g) => new Set(g.map((x) => x.food_group)).size === g.length);
export const mealLabel = z.enum(["breakfast", "lunch", "dinner", "snack"]);
export const serving = z.strictObject({ text: z.string().nullable(), amount: z.number().nullable(), unit: z.enum(["g", "ml"]).nullable() });
const cursor = z.string().min(1).max(300);
/** Where a food comes from. bloat: our own dish names. A later service adds a value, so a screen must accept values it does not know. */
export const source = z.enum(["bloat", "usda", "fatsecret"]);
/** A credit that must be shown, unchanged, wherever foods of that source are shown. With a url it is a link. */
export const credit = z.strictObject({ source, text: z.string(), url: z.url().nullable() });
const credits = z.array(credit).max(3);

// ---- Meals: new optional fields on the existing requests ----
/** Added to the existing mealItemInput. Left out: unchanged (with an id) or not answered. null: cleared. */
export const itemFoodFields = {
  id: z.uuid().optional(),
  food: foodRef.nullable().optional(),
  amount: foodAmount.nullable().optional(),
  place: text(80).nullable().optional(),
  group: itemGroup.nullable().optional(),
  part_amount: partAmount.nullable().optional(),
  left_out: z.array(text(40)).max(12).optional(),
  food_groups: itemFoodGroups.nullable().optional(),
};
/** The fields the app already has today, repeated here so that this file stands on its own. */
const oldItemFields = {
  name: text(120),
  portion: z.enum(["small", "medium", "large", "not_sure"]).optional(),
  preparation: z.array(z.enum(["raw", "boiled", "steamed", "baked", "roasted", "grilled", "fried", "other", "not_sure"])).max(9).optional(),
  catalogue_key: z.string().max(60).optional(),
  manual_ingredients: z.array(z.strictObject({ name: text(60), answer: z.enum(["had", "didnt_have", "not_sure"]) })).max(30).optional(),
};
export const mealItem = z.strictObject({ ...oldItemFields, ...itemFoodFields })
  .refine((i) => !(i.food && i.catalogue_key), { message: "Send food or catalogue_key, not both." })
  .refine((i) => !(i.food_groups && i.manual_ingredients), { message: "One set of answers for an item." });
export const mealItems = z.array(mealItem).min(1).max(12)
  .refine((l) => { const ids = l.flatMap((i) => i.id ?? []); return new Set(ids).size === ids.length; }, { message: "Each item once." });
const eaten = z.union([
  z.strictObject({ mode: z.literal("now"), zone: z.string().max(64).optional() }),
  z.strictObject({ mode: z.enum(["exact", "approximate"]), local: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/), offset_min: z.number().int().optional(), zone: z.string().max(64).optional() }),
  z.strictObject({ mode: z.literal("unknown"), zone: z.string().max(64).optional() }),
]);
/** POST /v1/meals, the part food logging uses. The endpoint keeps every other field it has today. */
export const createMealBody = z.strictObject({
  save_key: z.string().min(8).max(128), dish_text: text(300), eaten, label: mealLabel.nullable().optional(),
  portion: z.enum(["small", "medium", "large", "not_sure"]).optional(),
  origin: z.enum(["home", "restaurant_or_takeaway", "someone_else_s_home", "other", "not_sure", "skip"]).optional(),
  items: mealItems.optional(),
});
/** PATCH /v1/meals/{id}. "items" is always the whole list. */
export const editMealBody = z.strictObject({
  dish_text: text(300).optional(), eaten: eaten.optional(), label: mealLabel.nullable().optional(),
  portion: z.enum(["small", "medium", "large", "not_sure"]).nullable().optional(),
  items: mealItems.nullable().optional(),
});

// ---- Foods: requests ----
/** Both searches take the same body. For a further page send the same q and kind again, with the cursor. */
export const searchBody = z.strictObject({ q: z.string().trim().min(2).max(120), kind: z.enum(["all", "everyday", "branded", "restaurant"]).default("all"), cursor: cursor.optional() });
export const detailBody = z.strictObject({ key: foodKey, copy: foodCopy.optional() });
const servingInput = z.strictObject({ text: text(60).optional(), amount: z.number().positive().max(10000).optional(), unit: z.enum(["g", "ml"]).optional() })
  .refine((s) => (s.amount === undefined) === (s.unit === undefined));
export const customFoodBody = z.strictObject({ name: text(120), brand: text(120).optional(), place: text(80).optional(), serving: servingInput.optional() });
export const editCustomFoodBody = z.strictObject({ name: text(120).optional(), brand: text(120).nullable().optional(), place: text(80).nullable().optional(), serving: servingInput.nullable().optional() });
export const favoriteBody = z.strictObject({ food: foodRef });
/** Saved meals hold foods and amounts, never ingredient answers. */
const savedItem = mealItem.refine((i) => i.food_groups === undefined && i.manual_ingredients === undefined && i.id === undefined);
export const savedMealBody = z.union([
  z.strictObject({ name: text(120), items: z.array(savedItem).min(1).max(12) }),
  z.strictObject({ name: text(120), from_meal: z.uuid() }),
]);
export const editSavedMealBody = z.strictObject({ name: text(120).optional(), items: z.array(savedItem).min(1).max(12).optional() });

// ---- Foods: answers ----
export const foodRow = z.strictObject({
  key: foodKey, food: foodRef,
  kind: z.enum(["everyday", "branded", "chain", "dish"]),     // dish: one of Bloat Buddy's own dish names
  name: z.string(), brand: z.string().nullable(), place: z.string().nullable(),
  package: z.string().nullable(), serving: serving.nullable(),
  sizes: z.number().int().min(1),                 // how many separate records of this product stand behind the row
  match: z.enum(["full", "close"]),               // close: say so, never present it as a hit
  record_date: z.iso.date().nullable(),           // USDA's date for this record. null for a dish
  menu_year: z.number().int().nullable(),         // set for older chain items: show it
  source,
  keep: z.enum(["anywhere", "meals_only"]),        // meals_only: can be logged, but not made a favorite or put in a saved meal
});
export const myRow = z.strictObject({
  type: z.enum(["custom", "favorite", "recent", "saved_meal"]), id: z.uuid().nullable(), name: z.string(),
  brand: z.string().nullable(), place: z.string().nullable(), package: z.string().nullable(), serving: serving.nullable(),
  food: foodRef.nullable(), amount: foodAmount.nullable(),
  item_count: z.number().int().min(1).max(12).nullable(),     // saved meals only. Read the items with GET …/saved-meals/{id}
  revision: z.number().int().nullable(),                      // for If-Match. null for favorites and recents
  source: source.nullable(),                                  // null: the person's own words
});
/** Whether the wider search can be offered now, whether to offer it first, and when to try again. */
export const wider = z.strictObject({
  state: z.enum(["ready", "off", "limited", "unavailable", "text_not_sent"]), suggested: z.boolean(), retry_after: z.number().int().positive().nullable(),
});
/** Every outside service, and what happened to it in this search. */
export const sourceState = z.strictObject({
  source: z.enum(["usda", "fatsecret"]), state: z.enum(["answered", "not_needed", "off", "not_in_country", "limited", "unavailable"]),
});
export const searchAnswer = z.strictObject({
  mine: z.array(myRow).max(10), foods: z.array(foodRow).max(20), best: foodKey.nullable(),
  searched: z.enum(["own_copy", "everywhere", "interrupted"]),   // what this answer covers
  result: z.enum(["found", "close_only", "none"]),               // the best match among foods and mine
  not_listed: z.boolean(),                                       // true: USDA was asked, answered, and lists no such food
  more: z.enum(["yes", "no", "refine", "later"]),                // further rows: yes; none; too many, add a word; not right now
  complete: z.boolean(),                                         // the same as searched === "everywhere"
  wider, sources: z.array(sourceState).max(4), did_you_mean: z.string().nullable(), chain_without_menu: z.string().nullable(), next_cursor: cursor.nullable(),
  credits, credit: z.string(),                                   // credit: the same texts in one line, for simple uses
}).superRefine((a, c) => {
  const no = (message) => c.addIssue({ code: "custom", message });
  if (a.complete !== (a.searched === "everywhere")) no("complete must follow searched");
  if (a.not_listed && (a.searched !== "everywhere" || a.result === "found" || a.more !== "no")) no("not_listed needs a finished search without a match");
  if ((a.next_cursor !== null) !== (a.more === "yes" || a.more === "later")) no("next_cursor must follow more");
  if (a.searched === "interrupted" && a.wider.state === "ready") no("an interrupted search says why");
  if (a.searched === "everywhere" && a.wider.suggested) no("nothing wider is left to suggest");
  if (a.searched === "everywhere" && a.sources.some((s) => s.state === "limited" || s.state === "unavailable")) no("a service that was needed did not answer");
  if (a.searched === "everywhere" && !a.sources.some((s) => s.state === "answered")) no("somebody must have answered");
  for (const f of a.foods) if (f.source !== "bloat" && !a.credits.some((k) => k.source === f.source)) no("a credit is missing");
});
const sizeRow = z.strictObject({ key: foodKey, food: foodRef, name: z.string(), package: z.string().nullable(), serving: serving.nullable(), record_date: z.iso.date().nullable(), label_differs: z.boolean() });
/** An amount the source itself offers, such as "1 slice". Send the food of the chosen one. */
const servingRow = z.strictObject({ id: z.string().nullable(), text: z.string(), amount: z.number().positive().nullable(), unit: z.enum(["g", "ml"]).nullable(), usual: z.boolean(), food: foodRef });
export const detailAnswer = z.strictObject({
  detail: z.enum(["full", "basic"]),              // basic: only the facts of the row, because the full record is not at hand
  food: foodRow, sizes: z.array(sizeRow).max(50),
  portions: z.array(z.strictObject({ label: z.string(), grams: z.number().positive() })).max(30),
  servings: z.array(servingRow).max(20),
  supplier_date: z.iso.date().nullable(),
  label_groups: z.array(foodGroup).nullable(),    // null: Free plan, or label suggestions are off
  label_vague: z.boolean().nullable(), favorite_id: z.uuid().nullable(), credits,
});
const totals = z.strictObject({ favorites: z.number().int(), custom: z.number().int(), saved_meals: z.number().int() });
export const homeAnswer = z.strictObject({ favorites: z.array(myRow).max(20), recent: z.array(myRow).max(20), custom: z.array(myRow).max(20), saved_meals: z.array(myRow).max(20), totals, credits });
/** GET /v1/foods/custom, /favorites and /saved-meals: newest first, 50 at a time. */
export const listAnswer = z.strictObject({ rows: z.array(myRow).max(50), total: z.number().int(), next_cursor: cursor.nullable(), credits });
export const customFoodAnswer = z.strictObject({ custom_food: myRow });
export const favoriteAnswer = z.strictObject({ favorite: myRow });
/** Where an item's facts come from now. The item can be used in every case. */
export const foodState = z.enum(["held", "copy_only", "own_food_deleted", "typed"]);
const facts = { brand: z.string().nullable(), place: z.string().nullable(), package: z.string().nullable(), serving: serving.nullable(), food_state: foodState, source: source.nullable() };
/** One saved meal with everything in it. Send items[].input to POST /v1/meals as they are. */
export const savedMealAnswer = z.strictObject({ saved_meal: z.strictObject({
  id: z.uuid(), name: z.string(), revision: z.number().int(), created_at: z.iso.datetime({ offset: true }),
  items: z.array(z.strictObject({ input: savedItem, ...facts })).min(1).max(12),
}), credits });
export const builderAnswer = z.strictObject({
  version: z.string(),
  meals: z.array(z.strictObject({
    id: z.string().regex(/^[a-z_]{2,40}$/), name: z.string().max(60),
    sections: z.array(z.strictObject({ id: z.string().regex(/^[a-z_]{2,40}$/), name: z.string().max(40), choose: z.enum(["one", "any"]), parts: z.array(z.string().max(60)).min(1).max(20) })).min(1).max(8),
  })).max(20),
  part_amounts: z.array(partAmount), most_items: z.literal(12),
});

// ---- Meals: answers ----
/** What happened to the food an item pointed to. The meal is saved in every case. */
export const foodDetails = z.enum(["saved", "not_available", "name_changed"]);
/** GET /v1/meals/{id}. Send items[].input back in PATCH, changed where the person changed something. */
export const mealAnswer = z.strictObject({
  meal: z.strictObject({
    id: z.uuid(), revision: z.number().int(), dish_text: z.string(), eaten_at: z.iso.datetime({ offset: true }), zone: z.string(), offset_min: z.number().int(),
    time_precision: z.enum(["exact", "approximate", "unknown"]), label: mealLabel.nullable(), portion: z.enum(["small", "medium", "large", "not_sure"]).nullable(),
    origin: z.string().nullable(), pace: z.string().nullable(), source: z.string(), ai_check_status: z.string(),
  }),
  items: z.array(z.strictObject({ id: z.uuid(), position: z.number().int().min(1).max(12), input: mealItem, ...facts })).max(12),
  credits,
  whole_meal_answers: z.array(z.strictObject({ id: z.uuid(), name: z.string(), food_group: z.string(), answer: z.enum(["had", "didnt_have", "not_sure", "unknown"]) })),
});
const savedItemRow = z.looseObject({ id: z.uuid(), position: z.number().int(), name: z.string(), food_details: foodDetails.optional() });
/** POST and PATCH answer as today. While food logging is on, "items" is always there and carries food_details. */
export const createMealAnswer = z.looseObject({ meal: z.looseObject({ id: z.uuid(), revision: z.literal(1) }), items: z.array(savedItemRow) });
export const editMealAnswer = z.looseObject({ meal: z.looseObject({ id: z.uuid(), revision: z.number().int().min(2) }), items: z.array(savedItemRow).optional() });

// ---- The person, and errors ----
/** Inside GET /v1/me/state, only while food logging is on. Missing: show today's screens. */
export const foodLoggingState = z.strictObject({
  contract: z.literal(CONTRACT), wider_search: z.boolean(), label_suggestions: z.boolean(), food_group_answers: z.boolean(),
  sources: z.array(z.enum(["usda", "fatsecret"])).max(4),        // the outside services this person may use
  limits: z.strictObject({ items_in_meal: z.literal(12), custom_foods: z.number().int(), favorites: z.number().int(), saved_meals: z.number().int() }),
});
export const errorAnswer = z.strictObject({ error: z.strictObject({ code: z.string(), message: z.string(), details: z.unknown() }), request_id: z.uuid() });
```

## 4. Searching

Both searches take the same body and give the same answer. The wider answer **replaces** the quick one, because our own matches are in it.

### What an answer covers

This is the most important part. Three different things must never look the same: *we have not looked everywhere*, *we looked everywhere*,
and *it is not there*.

| `searched` | Means |
|---|---|
| `own_copy` | Only our own copy was searched. Other foods may exist |
| `everywhere` | Every service that this search needed has answered |
| `interrupted` | A service was wanted, but did not answer or was not asked. `wider.state` says why |

| `result` | Means |
|---|---|
| `found` | At least one row holds every important word |
| `close_only` | Only near matches |
| `none` | No rows |

| Together | What may be said |
|---|---|
| `own_copy` or `interrupted`, any result | "More foods may exist." **Never "not found"** |
| `everywhere` and `found` | These are the foods |
| `not_listed: true` | Every service we may ask has answered, and none lists such a food. Now it may be said. Near matches may still follow |

`not_listed` speaks about the lists we may ask, not about the world: a food can exist and be missing there. `complete` says the same as
`searched === "everywhere"`. It stays for simple uses.

### Which service answered

`sources` names each outside service and what happened to it. Screens normally need only `wider.state`.

| `state` | Means |
|---|---|
| `answered` | It was asked and answered |
| `not_needed` | This search did not need it |
| `off` | Switched off |
| `not_in_country` | It may not be used where this person lives. FatSecret is for the US only |
| `limited`, `unavailable` | Its limit is reached, or it is silent |

**Which one is asked is decided by the server** ([CATALOGUE.md](CATALOGUE.md), section 8): FatSecret for restaurants, USDA for the rest, and FatSecret as
well when USDA has no full match. Rows of the two are never merged.

### Credits

`credits` lists what must be shown wherever these foods are shown: the `text` **unchanged**, as a link if there is a `url`. `credit` holds the same texts
in one line. FatSecret's licence prescribes its text. The same list comes with every answer that can name a FatSecret food: detail, home, the lists,
one meal, one saved meal, and the day.

### Further rows

| `more` | `next_cursor` | Means |
|---|---|---|
| `yes` | set | Ask again with the same `q`, `kind` and this cursor |
| `no` | null | That was everything |
| `refine` | null | USDA lists more, but we stop after 200 records. Ask for one more word |
| `later` | set | More exists, but not right now. The same cursor works later |

- 20 rows at a time. **Add them below. Earlier rows never move, change places or come twice**, because every page comes from one
  saved list.
- A list lives for 7 days. If it was renewed in between, the answer is 409 `LIST_CHANGED`: search again from the start.
- If a list could not be saved, `more` is `later`, and the next call may answer `LIST_CHANGED`.
- A cursor holds no food words and works for the same words only.
- Quick search has further rows too. They come from our own copy, so if that changed in between, the answer is also `LIST_CHANGED`.
- If a new page holds another size of a product that is already shown, it is not shown again. It appears among the `sizes` in the detail.
- For FatSecret, the cursor continues in FatSecret's own list, because we keep none. It ends at the total of the first page.

**Checked with USDA on 24 December 2026:** for ten broad searches, four pages of 50 gave 200 different records each, and a page asked
for twice was the same. Each further page brought 11 to 48 new products.

### Other fields

| Field | Meaning |
|---|---|
| `mine` | Matches among the person's own foods, favorites, recents and saved meals |
| `foods` | Already ranked and grouped |
| `best` | The row that matches every word best, or null. Always null on further pages |
| `match` | `close` is a near match, to be marked as one |
| `wider.state` | `ready`, `off`, `limited` (budget or personal limit), `unavailable` (USDA trouble), `text_not_sent` (looked personal) |
| `wider.suggested` | Our copy is probably not enough. Offer the wider search first |
| `wider.retry_after` | Seconds until it is worth trying again, or null |
| `did_you_mean` | A spelling suggestion. Never applied by itself |
| `chain_without_menu` | A chain was typed that we have no items for |
| `source` | `usda`, `fatsecret`, or `bloat` for our own dish names. A screen must accept values it does not know |
| `keep` | `meals_only`: this food can be logged, but not made a favorite or put in a saved meal. Hide those choices |
| `record_date` | null for FatSecret: it gives no dates. So the age of a menu item is unknown |

**USDA trouble is not an error.** The wider search then answers 200 with our own foods. The answer never says whether it came from the cache.
That would tell one person that somebody had searched for the same thing.

Sample: `wider-store-brand` in [search.json](fixtures/search.json), its first row.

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

## 5. Products, flavors and pack sizes

| Rule | Detail |
|---|---|
| One row is one product | The same brand and the same name. Only pack sizes are ignored when comparing |
| Flavor, fat level, "zero sugar", "organic" and every other word | Always a separate row |
| **Menu sizes: small, medium, large, 4 or 10 pieces** | Always separate rows. They are separate foods, and `sizes` is 1 |
| The same product from USDA and FatSecret | Never merged. In half of the pairs the servings differ |
| Records behind a row | `sizes` counts them. `POST /v1/foods/detail` lists them, newest first, each with its own `key` and `food` |
| What makes a separate choice | A different package, serving or ingredient label. Only exact repeats are dropped |
| `label_differs` | This record's ingredient label is not the same as the row's. Worth showing: the recipe may have changed |
| What a meal keeps | The chosen record: its key, name, brand, package, serving and date |

In a sample of 10,232 USDA records, 1,246 products had several records. In 766 of them (61%) the ingredient labels differ. So
picking "any size" for the person would often pick another recipe.

### Detail

`POST /v1/foods/detail` with the row's `key` and `copy`. Samples: [detail.json](fixtures/detail.json).

- `detail: "full"` has everything. `"basic"` means the full record is not at hand, because the wider search is off or USDA is silent.
  The facts of the row are still enough to choose an amount and save.
- `portions` holds weights from the record itself, such as "1 cup, cooked", 158 g. Many packaged foods have none.
- `servings` holds the amounts a source offers itself, each with a ready `food`. Send the `food` of the chosen one. Restaurant items often have only
  "1 serving", without a weight. **No weight is guessed.** An ounce stays text, because it can mean weight or volume.
- `label_groups` is a prompt, never an answer.
- 404 `FOOD_CHANGED` only if USDA no longer lists the food **and** no `copy` was sent.

## 6. Home, own foods, favorites and saved meals

| Call | Answer |
|---|---|
| `GET /v1/foods/home` | The newest 20 of each, with `totals` |
| `GET /v1/foods/custom` and the two others | All of them, 50 at a time, newest first |
| Adding | 201 with the record. Adding a favorite twice answers 200 with the first one |
| Over a limit (500 foods, 200 favorites, 100 saved meals) | 422 `LIMIT_REACHED` |
| Deleting | 204. Meals that used it keep their own copy |

### Everything in a saved meal

`GET /v1/foods/saved-meals/{id}` gives the complete meal. Each item has `input`, ready to send to `POST /v1/meals` unchanged, and the
facts to show.

| `food_state` | Means | Can it be used? |
|---|---|---|
| `held` | We still hold the food | Yes |
| `copy_only` | It has left our copy. The saved meal has its own | Yes |
| `own_food_deleted` | The person deleted that own food. Its name stays | Yes |
| `typed` | It was typed by hand | Yes |

- Lists show `item_count` only. The items come with this call.
- `POST` takes either `items`, or `from_meal` with the number of a logged meal.
- Ingredient answers are refused in a saved meal, and never copied into one.
- **A food with `keep: "meals_only"` is refused as a favorite and in a saved meal:** 422 `NOT_KEEPABLE`. FatSecret's written permission names logged meals
  only. If FatSecret agrees to more, `keep` becomes `anywhere`, and nothing else changes. Recents are not affected, because they are read from logged meals.
- Logging a saved meal makes a new, independent meal. Changing either one later does not touch the other.
- Pro's saved recipes and `/v1/dishes` are not changed.

## 7. Build a meal

`GET /v1/foods/builder` gives the parts. The wording is ours, not copied from a menu.

- Each chosen part becomes one item with the same `group` (number and name) and `place`. **There is no item for the bowl itself.**
- At most 12 items in a meal, counting drinks and sides.
- `part_amount` is optional. A part that was not picked is unknown: send nothing for it.
- `left_out` holds short notes. It never answers a food group.
- The parts carry no food group. The server does not guess one.

## 8. Saving a meal

`POST /v1/meals` as today, with the new optional fields. Samples: [meals.json](fixtures/meals.json).

For each item with a `food`, the server does this. **It never contacts any outside service here.**

| Order | Source | Result |
|---:|---|---|
| 1 | The signed `copy`, if the signature and the key are right | The meal keeps exactly what the person saw |
| 2 | Our small list or the cache | The same facts from there |
| 3 | Neither | The meal saves with the name only |

The answer says for each such item what happened, in `food_details`:

| Value | Means |
|---|---|
| `saved` | Brand, package and serving are kept with the meal |
| `not_available` | Only the name is kept. Also when the copy of a FatSecret food is older than 24 hours |
| `name_changed` | The item's name is not the food's name. The person's name wins, and the food is not linked |

Then, as today: answers without Pro are refused (403), answers for both the meal and its items are refused (422), and everything goes through one
`ctx.commit()`. All of it saves, or none. Each answer is stored under the group's own name, with the status `manual`, never `checked`.

**A food can never stop a meal from saving.** A cache that was emptied, a refreshed record, a changed secret or a silent USDA all end
in a saved meal.

### Existing answers that gain fields, only while the switch is on

| Answer | Gains |
|---|---|
| `GET /v1/me/state` | `food_logging` |
| `GET /v1/days/{date}` | `credits`, `label` for a meal, and for its items: `source`, `brand`, `place`, `package`, `serving`, `amount`, `group`, `part_amount`, `left_out` |
| Today, history and reports that name logged foods | `credits`, if one of the foods comes from FatSecret |
| `POST /v1/meals` | `food_details` on an item |
| `PATCH /v1/meals/{id}` | `items`, when items were sent |

## 9. Changing and deleting a meal

`GET /v1/meals/{id}` gives the meal with an `input` for each item. Change what the person changed, and send the whole list back in `PATCH`.

| In an item with an `id` | Means |
|---|---|
| A field is left out | Unchanged |
| `null` | Cleared |
| `left_out: []` | Cleared |
| The name changed, and no new `food` | A new thing: brand, serving and answers do not stay |
| Another `food` | Its facts replace the old ones. Old answers do not stay, because they were about the other food |
| An item is missing from the list | It is removed |
| An `id` that is not in this meal | 409 `REVISION_CONFLICT` |

- **An item keeps its `id`** through every change and reordering.
- `name`, `portion` and `preparation` work as today: they are always sent, and left out means not answered.
- `label` left out means unchanged. `null` means cleared.
- Deleting works as today.
- Reports that used the meal are marked out of date by the existing `staleReportOps`.

### Older open tabs

An older tab does not know the new fields, and sends items without an `id`. Today every change to items deletes them all and writes
the new list. So a changed portion would silently erase brands and amounts.

**The first plan matched items by name, taking the first one not used yet. That was wrong.** With two "Milk" items, one Great Value and
one Kroger, removing the first gave its brand to the second. The rule is now:

| # | Situation | What happens |
|---:|---|---|
| 1 | The meal has none of the new details | Exactly as today |
| 2 | A name that was not there before | A new item, without details |
| 3 | The name is there once, before and after | It keeps its details |
| 4 | Several items share a name, nothing was removed or renamed, and those items look the same as before | Each keeps its own |
| 5 | Several share a name and have the same details | They keep them |
| 6 | Anything else | 409 `REVISION_CONFLICT`. Nothing is changed. The tab offers "Reload this day", as it does today |

- **Tried with 200,000 random edits** with many equal names: no item got another product's details, and no detail was lost without a
  word. The first plan mixed up 12,275 and lost details in 10,050. In 2 cases the request was the same as for an unchanged meal, so
  nobody could tell.
- If a person removes an item and types the same name again, it keeps that name's details.
- An older tab that renames an item drops that item's details.
- **Food group answers keep their group.** An older tab sends them back by name only, and today's word list then guesses the
  group. Checked for all 12 groups: "Fruit sugars" comes back as "other". So an answer with the same name as a saved answer of the same
  item keeps that answer's group. Nothing else about today's guessing changes.

## 10. Waiting, limits and errors

| Limit | Value |
|---|---|
| Quick search | 250 ms after the last key. 60 a minute per person. The database stops after 1 second |
| Wider search and further pages | On request only. 30 an hour per person. For everyone, in any 60 minutes: 900 to USDA, 3,000 to FatSecret (our own choice) |
| One request | USDA 2.5 seconds, FatSecret 1.5. The whole wider search: 4 seconds |
| Search text | 2 to 120 letters. For USDA, at least 3, at most 8 words and 80 letters after cleaning |

The 60-a-minute limit is counted in each server's memory, so it is approximate. The two wider limits are counted in the
database, so they are exact.

Errors have the same shape as now. Samples: [errors.json](fixtures/errors.json).

| Status | Code | When | New? |
|---:|---|---|---|
| 401 | `UNAUTHENTICATED` | Not signed in | |
| 403 | `PLAN_REQUIRED`, `CAPABILITY_OFF` | Pro only, or country paused | |
| 404 | `NOT_FOUND`, `NOT_AVAILABLE` | Missing record, or switched off | |
| 404 | `FOOD_CHANGED` | The food no longer exists, and no copy was sent | New |
| 409 | `IDEMPOTENCY_KEY_REUSED`, `IN_PROGRESS`, `REVISION_CONFLICT` | As today | |
| 409 | `LIST_CHANGED` | The list was renewed between pages. Search again | New |
| 422 | `VALIDATION`, `IF_MATCH_REQUIRED`, `IDEMPOTENCY_KEY_REQUIRED`, `INGREDIENTS_CONFLICT` | As today | |
| 422 | `LIMIT_REACHED` | Too many own foods, favorites or saved meals | New |
| 422 | `NOT_KEEPABLE` | A food that may only be kept in logged meals. `details.positions` names the items | New |
| 429 | `TOO_MANY_SEARCHES` | More than 60 quick searches in a minute. Sends `Retry-After` | New |
| 500 | `SERVER_ERROR` | As today. Nothing was saved | |
| 503 | `UNAVAILABLE` | Our own database cannot be read | |
| none | `NETWORK` | No answer. The app's `api()` makes this one | |

## 11. Talking to USDA

| Topic | Rule |
|---|---|
| Address | One fixed address. No redirects followed |
| Key | In the `X-Api-Key` header, never in the address. This worked in all tests. USDA's guide shows only the address form |
| Sent | The cleaned food words, the page and the kind. Or one food number |
| Received | Checked against a strict shape. Barcodes and nutrients dropped. Text treated as plain text |
| Never sent | Who is asking, a session or request number, symptoms, diary entries, time zone or country |
| Who may ask | Only the one door in [ARCHITECTURE.md](ARCHITECTURE.md), section 4 |

## 12. Talking to FatSecret

| Topic | Rule |
|---|---|
| Address | One fixed address, and one for signing in. No redirects followed |
| Sign-in | A token from the server only, for the `premier` permission alone. Never for barcodes. Kept in memory for at most 24 hours |
| Sent | The cleaned food words and the page, **in the body of the request**. Or one food number |
| Received | Food ID, name, brand, kind and servings. Nutrition, pictures and links are dropped at once |
| Kept | Nothing, except what a person logs |
| Never sent | The same list as for USDA. Also never the country: our server checks it before |
| Its own diary, favorites and profiles | **Never used.** They would give FatSecret a record of what a person eats |

## 13. Staying compatible

- No existing field is removed, renamed or given a new meaning. All new fields are optional.
- Old requests give the same results with the switch on or off.
- If the switch is turned off after use, meals still show their names, portions and answers. Hidden details return when it is
  on again. The rules for older tabs stay active, so nothing is lost in between.
- Every existing API test must pass unchanged, in both positions of the switch.
- The export is the one exception. See [DATABASE.md](DATABASE.md), section 12.

### Added on 25 December, for FatSecret

| Addition | Where |
|---|---|
| `source` and `keep` | Every row. `source` also in the person's own rows and in items |
| `credits` | Every answer that can name an outside food |
| `sources` | Search answers, and `food_logging` |
| `servings` | Detail |
| `NOT_KEEPABLE` | A new error |

**No field was removed, renamed or given another meaning.** `credit` still holds one line of text. Thirteen samples were added.

### What changed between 23 and 24 December

| Change | Kind |
|---|---|
| `food` on every row, with a signed `copy` | Added |
| `searched`, `result`, `not_listed`, `more`, `wider.retry_after` | Added. `complete` keeps its meaning |
| `GET` for one saved meal, for one meal, and for the three complete lists | Added |
| `detail`, and in each size: `food`, `name`, `record_date`, `label_differs` | Added |
| `package`, `serving`, `item_count`, `revision` in the person's own rows | Added |
| `contract`, `food_group_answers`, `limits` in `food_logging` | Added |
| Items keep their `id`. Left out means unchanged. `food_groups: null` clears | Made exact |
| **`kind` can also be `dish`, and `record_date` can be null** | **A small change. Needs Astra's yes** |
| **`home` gives the newest 20 of each, not all** | **A small change. Needs Astra's yes** |
| Saving a meal no longer asks USDA for a missing food | Behavior. No shape changed |
| Older tabs with two same-named items may be asked to reload | Behavior. No shape changed |
