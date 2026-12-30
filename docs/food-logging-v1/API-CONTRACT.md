# Food logging V1: the API contract `food-2`

Third version, 26 December 2026, **corrected on 29 December** after GPT Astra's conditional acceptance (B1 to B4) after the author's own security review (RV-01 to RV-16), and after the independent review of the same day (C1 to C5, [SECURITY-DELTA.md](SECURITY-DELTA.md)). **Nothing is built.** It waits for the final yes of GPT Astra and the technical
coordinator, and is frozen only then. It follows the app's existing API: the `route()` wrapper, `ctx.commit()`, `srv_tx`, and the same error shape. There is no barcode
endpoint or field (FL-05).

- **What changed since `food-1`, on one page:** [CONTRACT-DELTA.md](CONTRACT-DELTA.md).
- **Screen builders start with** [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md) and the [162 samples](fixtures/README.md).
- **The contract does not depend on any design.** It names foods, amounts, permissions and states, never screens, steps or colors.
- **`food-2` is not `food-1` with additions.** The two do not understand each other (section 13).

## 1. Rules for every endpoint

| Topic | Rule |
|---|---|
| Sign-in | Required. No public endpoint |
| Saving | Needs `Idempotency-Key`. **Withdrawing a permission does not** (section 4). The same key and body answers with the record **as it is now**, for 24 hours, after all checks. If it was deleted since: 410 `SAVED_THEN_DELETED`. The same key with another body is 409 |
| Changing | Needs `If-Match` with the record's revision. A stale revision is 409 `REVISION_CONFLICT` |
| Someone else's record | 404, the same as a missing one |
| Paused country | 403 `CAPABILITY_OFF` for saving, as today |
| Private text | Search text and food numbers go in the request body, never in the address |
| **Hidden characters** | Control characters, above all NUL, and half characters are refused in every text of a request, in the address, and in names of fields: 422 `VALIDATION`. A line break or a tab in pasted text becomes a space. **No call reaches our database before this check,** because the database would refuse it and write the text into its log |
| Logs and events | No food names, searches, amounts or food numbers |
| Trust | The server fills in brand, package, serving, source and dates. Unknown fields are refused in requests |
| **Version** | Every call names it: `Food-Contract: food-2`. Section 13. **Withdrawing a permission works without it, and with any version.** **Naming it is also a promise: this screen shows the credits.** Without it, names of FatSecret are neutral (section 8) |
| From another site | With a cookie sign-in, a change needs our own `Origin` and JSON. Otherwise 403 `BAD_ORIGIN` or 415 `JSON_ONLY` |
| Size | At most 64 KB. Otherwise 413 `TOO_LARGE` |
| Did it save? | `GET /v1/commands/{key}?route=POST%20/v1/meals`. It answers with "saved" and the number, never with the record. Without `route`: 422 `ROUTE_REQUIRED`. **One exception:** a screen of today names neither the contract nor the route. It gets today's answer while exactly one save has this key, and otherwise the same 422 |
| Browser caching | `no-store`, as every `/v1` answer today |

### Identifiers

| Identifier | Form | Use |
|---|---|---|
| Food | `key`, for example `fdc-2676443`, `fs-1641` or `dal-tadka` | **Opaque.** Compare it, never take it apart. Use `source` to learn where a food comes from |
| Food to send back | `food` | Every row gives it ready-made. Send it back unchanged |
| `food.copy` | A signed text, at most 2,000 letters | The facts as the server gave them, for this person, for 24 hours. Never read, change or store it |
| `food.from: "logged"` | The number of an item of an earlier meal | Log a food again. The server copies the person's own record with its source. It never ends |
| `revision` of a permission | A number | Send the one the person saw with every wider search |
| Own food, favorite, saved meal, meal, item | A UUID | |
| Item of a meal | A UUID that **stays the same** when the meal is changed | |

### Switches

All are off unless set.

| Setting | Values | Controls |
|---|---|---|
| `BLOAT_FOOD_LOGGING` | `1` | The whole feature |
| `BLOAT_USDA_LIVE` | `test`, `1` | USDA. `test` allows only the named made-up accounts |
| `BLOAT_FATSECRET` | `test`, `1` | FatSecret. The same meaning |
| `BLOAT_FOOD_TEST_ACCOUNTS` | Addresses of made-up accounts | Who may use `test`, for both services |
| `BLOAT_FOOD_WORDS_APPROVED` | `usda-clearance-1` | Without it, `BLOAT_USDA_LIVE=1` does nothing. **Not to be set before the clearance is written into [DECISIONS.md](DECISIONS.md)** |
| `BLOAT_FATSECRET_APPROVED` | `fatsecret-clearance-1` | The same for FatSecret. One clearance never covers the other service |
| `BLOAT_LABEL_SUGGESTIONS` | `1` | Food groups suggested from labels. Not allowed until the 200-label check has passed (FL-22) |
| `private.food_providers` in the database | on or off, test or people, countries, notice, limits | Stops a service at once, without a new release. **Not public** |

A service works for a person only if the setting, the database and **that person's own permission** all say yes.

Secrets, on the server only: `USDA_API_KEY`, `FATSECRET_CLIENT_ID`, `FATSECRET_CLIENT_SECRET` and `BLOAT_FOOD_SIGN_KEYS` (the present key, and for 24 hours the one before).

With `BLOAT_FOOD_LOGGING` off, new endpoints answer 404 `NOT_AVAILABLE`, and existing ones refuse the new fields with 422, exactly as
today. **Two things go on working:**

| While food logging is off | Why |
|---|---|
| Reading the permissions, and **withdrawing** one | A person must always be able to take a permission back. Nothing else can be started this way (section 4) |
| The names, sources and credits of records that exist, for a call that names the contract | The records are the person's, and the credit is owed for as long as a name is shown (section 8) |

 Phase 2 should add all settings to `scripts/check-preview-settings.mjs`.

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
| `POST /v1/foods/search/live` | Wider search at **one named service**. Also its further pages | Free | Food words, to that service only |
| `POST /v1/foods/detail` | One food, its sizes and weights | Free | **Only with `look_up`:** the food number, to that service |
| `GET /v1/foods/permissions`; `PUT …/{provider}` | What the person allows. Allow or withdraw one service. **Reading and withdrawing also work while food logging is off** | Free | Never |
| `GET /v1/commands/{key}?route=…` | Did it save? **Existing**, gains `route` | Free | Never |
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
right. On 29 December 2026 all 162 samples, and more than 80 requests and answers that must be refused, were checked against these shapes: 888
checks, all passed. A hidden character was put into every text of every sample request, 7,740 times. None got through.

```ts
import { z } from "zod";
/** The version of this contract. Once it is frozen, any change to these shapes makes a new version. The browser names it: Food-Contract: food-2 */
export const CONTRACT = "food-2";
/** Fixed names. HIDDEN: what every screen gets that did not name the contract. CLOSED: the facts were taken out after a licence ended. */
export const HIDDEN = { food: "Food with a hidden name", meal: "Meal with a hidden name" };
export const CLOSED = { food: "Food from a closed source", meal: "Meal from a closed source" };

// ---- Small parts ----
/** No control character, above all no NUL, and no half of a character that needs two. The database would refuse the whole call, and write its text into its log. */
const PLAIN = /^[^\p{Cc}\p{Cs}]*$/u;
const plain = (max, min = 0) => z.string().min(min).max(max).regex(PLAIN, { message: "a character that is not text" });
/** Words of a person. A tab or a line break, as in pasted text, becomes a space. Every other control character is refused. */
const text = (max, min = 1) => z.string().overwrite((s) => s.replace(/[\t\n\r]+/g, " ")).trim().min(min).max(max).regex(PLAIN, { message: "a character that is not text" });
/** Names a food. Treat it as opaque: today "fdc-2676443" or "dal-tadka". Another service will have its own prefix. */
export const foodKey = z.string().regex(/^[a-z0-9][a-z0-9-]{1,59}$/);
/** The facts of a food as the server gave them, signed by the server for this person, for 24 hours. Send it back. Never read or change it. */
export const foodCopy = z.string().max(2000).regex(/^fc2\.[a-z0-9]{1,8}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
/** Points to a food. Every answer gives it ready-made: send it back unchanged. */
export const foodRef = z.discriminatedUnion("from", [
  z.strictObject({ from: z.literal("catalogue"), key: foodKey, copy: foodCopy.optional() }),
  z.strictObject({ from: z.literal("custom"), id: z.uuid() }),
  // An item of an earlier meal of this person. The server looks it up, and the item itself says where it is from, never this pointer.
  // For a FatSecret food every answer gives the key, so that the mark stays even if that meal is deleted meanwhile. null: the person's own words.
  z.strictObject({ from: z.literal("logged"), id: z.uuid(), key: foodKey.nullable() }),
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
const shown = (max) => z.string().min(1).max(max);
/** id: the service's own number for this serving, if it has one. It says which serving was chosen. */
export const serving = z.strictObject({ id: shown(40).nullable(), text: shown(60).nullable(), amount: z.number().positive().nullable(), unit: z.enum(["g", "ml"]).nullable() });
const cursor = plain(700, 1);
/** The outside services. One wider search asks exactly one of them. */
export const provider = z.enum(["usda", "fatsecret"]);
/** Where a food comes from. bloat: our own dish names. other: a service this version does not know. */
export const source = z.enum(["bloat", "usda", "fatsecret", "other"]);
/** anywhere: no limit. meals_only: it can be logged, but not made a favorite, put in a saved meal or recipe, or copied into an own food. */
export const keep = z.enum(["anywhere", "meals_only"]);
/** Why a food is limited. null: it is not. */
export const keepReason = z.enum(["provider_licence", "unknown_source"]).nullable();
/** kept: the record is complete. removed: the service's facts were taken out after its licence ended. The person's own amounts and answers stay. */
export const recordState = z.enum(["kept", "removed"]);
/** A credit that must be shown, unchanged, wherever foods of that source are shown. With a url it is a link. */
const FATSECRET_CREDIT = { text: "Powered by fatsecret Platform API", url: "https://platform.fatsecret.com" };
const rightCredit = (k) => !!k?.text && (k.source !== "fatsecret" || (k.text === FATSECRET_CREDIT.text && k.url === FATSECRET_CREDIT.url));
export const credit = z.strictObject({ source, text: shown(200), url: z.url().nullable() }).refine(rightCredit, { message: "a prescribed credit must not be changed" });
const credits = z.array(credit).max(3);
/** Every name that comes from a service needs its credit in the same answer. A removed record shows nothing of the service, so it needs none. */
function credited(list, creditList, c) {
  for (const f of list) if (f.source && f.source !== "bloat" && f.record_state !== "removed" && !creditList.some((k) => k.source === f.source)) c.addIssue({ code: "custom", message: "a credit is missing" });
}
/** What a screen may do with a food. Anything unknown or incomplete gets the narrowest answer. A source of null is the person's own words. */
export function allowed(food, creditList) {
  if (food.source === null || food.source === "bloat") return { show: true, log: true, reuse: true };
  if (food.record_state === "removed") return { show: true, log: false, reuse: false };      // only the fixed name and the person's own facts are left
  const known = food.source === "usda" || food.source === "fatsecret";
  // USDA's data is in the public domain: its credit is owed, but a missing one hides no name. FatSecret's licence is strict.
  const show = known && (food.source === "usda" || rightCredit((creditList ?? []).find((x) => x.source === food.source)));
  return { show, log: show, reuse: show && food.source === "usda" && food.keep === "anywhere" };
}
/** The name to show in the diary. A meal of the past never disappears: without its credit it keeps its place, time, amount and answers, under the fixed name. */
export const diaryName = (item, name, creditList, kind = "food") =>
  item.record_state === "removed" ? CLOSED[kind] : allowed(item, creditList).show ? name : HIDDEN[kind];

// ---- Permission: one for each outside service ----
export const permission = z.enum(["not_asked", "granted", "withdrawn", "expired", "notice_changed", "country_changed"]);
/** Why this person cannot ask this service now. null: they can. */
export const blocked = z.enum(["off", "not_in_country", "not_allowed", "withdrawn", "ended", "unavailable"]).nullable();
export const providerState = z.strictObject({
  source: provider, permission,
  revision: z.number().int().min(0),               // send it with every wider search. 0: never asked
  notice: z.string().max(40),                      // which text must be shown before the person agrees
  granted_at: z.iso.datetime({ offset: true }).nullable(), expires_at: z.iso.datetime({ offset: true }).nullable(),
  service: z.enum(["ready", "off", "not_in_country", "unavailable"]),
  blocked,
  settled: z.boolean(),                            // false: a request may still be on its way. Say "withdrawn" or "off" only when it is true
  may_withdraw: z.boolean(),                       // true while there is something to take back, also when the service or all of food logging is off
}).superRefine((p, c) => {
  if (p.may_withdraw !== (p.permission !== "not_asked" && p.permission !== "withdrawn")) c.addIssue({ code: "custom", message: "may_withdraw must follow permission" });
  const why = p.service === "off" || p.service === "not_in_country" ? p.service
    : p.permission === "withdrawn" ? "withdrawn" : p.permission === "not_asked" ? "not_allowed" : p.permission !== "granted" ? "ended"
    : p.service === "unavailable" ? "unavailable" : null;
  if (p.blocked !== why) c.addIssue({ code: "custom", message: "blocked must follow permission and service" });
});
const providers = z.array(providerState).length(2);
/** GET /v1/foods/permissions. This call and withdrawing are the only two that work while food logging is off. */
export const permissionsAnswer = z.strictObject({ feature: z.enum(["on", "off"]), providers })
  .refine((p) => p.feature === "on" || p.providers.every((x) => x.service === "off"), { message: "nothing can be asked while food logging is off" });
/** PUT /v1/foods/permissions/{provider}. Agreeing names the text and the revision the person saw, and needs food logging. Withdrawing needs neither:
 *  no version of this contract, no save key, no switch. Its request and its answer never change, in any later version. */
export const permissionBody = z.discriminatedUnion("allow", [
  z.strictObject({ allow: z.literal(true), notice: plain(40), revision: z.number().int().min(0) }),
  z.strictObject({ allow: z.literal(false) }),
]);
/** The answer to { allow: false }. It comes when no request of a running server is still under way, at most about four seconds later. The screen shows "Stopping…" until then.
 *  If the person has allowed the service again meanwhile, in another tab: 409 PERMISSION_CHANGED with the present state. */
export const withdrawAnswer = z.strictObject({ withdrawn: z.literal(true), provider: z.string().max(20), revision: z.number().int().min(0), settled: z.literal(true) });
/** The answer to { allow: true }. replayed: this key was used before. The state is the present one, and nothing was changed again. */
export const permissionAnswer = z.strictObject({ provider: providerState, replayed: z.boolean() });

// ---- Meals: new optional fields on the existing requests ----
/** Added to the existing mealItemInput. Left out: unchanged (with an id) or not answered. null: cleared.
 *  food: null clears brand, package and serving. A FatSecret food stays one: its mark, its limit and the origin of its name go only with the item itself. */
export const itemFoodFields = {
  id: z.uuid().optional(),
  food: foodRef.nullable().optional(),
  own_name: z.boolean().optional(),               // true: the person emptied the name of this food and wrote an own one. Left out: the name of a FatSecret food is the food's, also if a word was changed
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
  catalogue_key: plain(60).optional(),
  manual_ingredients: z.array(z.strictObject({ name: text(60), answer: z.enum(["had", "didnt_have", "not_sure"]) })).max(30).optional(),
};
export const mealItem = z.strictObject({ ...oldItemFields, ...itemFoodFields })
  .refine((i) => !(i.food && i.catalogue_key), { message: "Send food or catalogue_key, not both." })
  .refine((i) => !(i.food_groups && i.manual_ingredients), { message: "One set of answers for an item." });
export const mealItems = z.array(mealItem).min(1).max(12)
  .refine((l) => { const ids = l.flatMap((i) => i.id ?? []); return new Set(ids).size === ids.length; }, { message: "Each item once." });
const eaten = z.union([
  z.strictObject({ mode: z.literal("now"), zone: plain(64).optional() }),
  z.strictObject({ mode: z.enum(["exact", "approximate"]), local: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/), offset_min: z.number().int().optional(), zone: plain(64).optional() }),
  z.strictObject({ mode: z.literal("unknown"), zone: plain(64).optional() }),
]);
/** The places of the foods that dish_text was filled in from, also after the person changed it. []: the person emptied the field and wrote own words.
 *  It must be sent with dish_text as soon as an item has a "food". The server never has to guess where a name is from.
 *  Left out of a PATCH whose items have none: a name that was FatSecret's stays FatSecret's. If it was the person's own, was changed, and the meal has a FatSecret food: 422, say it. */
const titleFoods = z.array(z.number().int().min(1).max(12)).max(12);
const inList = (b) => !b.title_foods || !b.items || b.title_foods.every((n) => n <= b.items.length);
const titleSaid = (b) => b.title_foods !== undefined || b.dish_text === undefined || !b.items?.some((i) => i.food);
const SAY = { message: "title_foods: say which foods the meal's name was filled in from. []: none" };
/** POST /v1/meals, the part food logging uses. The endpoint keeps every other field it has today. */
export const createMealBody = z.strictObject({
  save_key: plain(128, 8), dish_text: text(300), eaten, label: mealLabel.nullable().optional(), title_foods: titleFoods.optional(),
  /** A field of today: what the person first typed, before picking one of our own dish names. The server empties it when dish_text comes from a FatSecret food, or when it is the name of one. */
  dish_entry_text: text(300).optional(),
  portion: z.enum(["small", "medium", "large", "not_sure"]).optional(),
  origin: z.enum(["home", "restaurant_or_takeaway", "someone_else_s_home", "other", "not_sure", "skip"]).optional(),
  items: mealItems.optional(),
}).refine(titleSaid, SAY)
  .refine((b) => inList(b) && (b.items || !b.title_foods?.length), { message: "title_foods names a food that is not in the list" });
/** PATCH /v1/meals/{id}. "items" is always the whole list. Without items, title_foods counts the foods the meal has now. */
export const editMealBody = z.strictObject({
  dish_text: text(300).optional(), title_foods: titleFoods.optional(), eaten: eaten.optional(), label: mealLabel.nullable().optional(),
  portion: z.enum(["small", "medium", "large", "not_sure"]).nullable().optional(),
  items: mealItems.nullable().optional(),
}).refine(titleSaid, SAY).refine((b) => b.title_foods === undefined || b.dish_text !== undefined, { message: "title_foods belongs to dish_text" })
  .refine(inList, { message: "title_foods names a food that is not in the list" });

// ---- Foods: requests ----
const words = { q: text(120, 2), kind: z.enum(["all", "everyday", "branded", "restaurant"]).default("all"), cursor: cursor.optional() };
/** POST /v1/foods/search. Never leaves our server. For a further page send the same q and kind again, with the cursor. */
export const searchBody = z.strictObject(words);
/** POST /v1/foods/search/live. Names the one service to ask, and the permission the person sees. Only ever sent after a tap. */
export const liveBody = z.strictObject({ ...words, provider, permission_revision: z.number().int().min(1) });
/** Without look_up, detail never leaves our server. With it, the food number goes to that service. */
export const detailBody = z.strictObject({ key: foodKey, copy: foodCopy.optional(), look_up: z.strictObject({ provider, permission_revision: z.number().int().min(1) }).optional() });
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
  name: shown(120), brand: shown(120).nullable(), place: shown(80).nullable(),
  package: shown(80).nullable(), serving: serving.nullable(),
  sizes: z.number().int().min(1),                 // how many separate records of this product stand behind the row
  match: z.enum(["full", "close"]),               // close: say so, never present it as a hit
  record_date: z.iso.date().nullable(),           // USDA's date for this record. null for a dish
  menu_year: z.number().int().nullable(),         // set for older chain items: show it
  source, keep, keep_reason: keepReason,
}).superRefine((f, c) => limits(f, c));
/** A limited food always says so, and says why. */
function limits(f, c) {
  const need = f.source === "fatsecret" ? "provider_licence" : f.source === "other" ? "unknown_source" : null;
  const ref = f.food ?? f.input?.food;
  if (f.source === "fatsecret" && ref && !(ref.key ?? "").startsWith("fs-")) c.addIssue({ code: "custom", message: "a FatSecret food always names its number" });
  if (f.keep_reason !== need || (f.keep !== null && f.keep !== (need ? "meals_only" : "anywhere"))) c.addIssue({ code: "custom", message: "keep and keep_reason must follow source" });
}
export const myRow = z.strictObject({
  type: z.enum(["custom", "favorite", "recent", "saved_meal"]), id: z.uuid().nullable(), name: shown(120),
  brand: shown(120).nullable(), place: shown(80).nullable(), package: shown(80).nullable(), serving: serving.nullable(),
  food: foodRef.nullable(), amount: foodAmount.nullable(),
  item_count: z.number().int().min(1).max(12).nullable(),     // saved meals only. Read the items with GET …/saved-meals/{id}
  revision: z.number().int().nullable(),                      // for If-Match. null for favorites and recents
  source: source.nullable(), keep: keep.nullable(), keep_reason: keepReason,   // all null: the person's own words
}).superRefine((f, c) => { limits(f, c); if ((f.source === null) !== (f.keep === null)) c.addIssue({ code: "custom", message: "source and keep go together" }); });
/** Another place to look. It is only an offer: nothing is sent until the person taps it. first: show it before the near matches. */
export const offer = z.strictObject({ source: provider, blocked, first: z.boolean() });
/** What happened to the one service that was asked. */
export const lookup = z.strictObject({
  source: provider.nullable(), state: z.enum(["not_asked", "answered", "limited", "unavailable", "text_not_sent"]), retry_after: z.number().int().positive().nullable(),
});
export const searchAnswer = z.strictObject({
  mine: z.array(myRow).max(10), foods: z.array(foodRow).max(20), best: foodKey.nullable(),
  searched: z.enum(["own_copy", "provider", "interrupted"]),     // what this answer covers: our own list; that and one service; it did not finish
  result: z.enum(["found", "close_only", "none"]),               // the best match among foods and mine
  lookup, offers: z.array(offer).max(2),
  not_listed: z.boolean(),                                       // true: the service in lookup.source answered, and lists no such food. Others may
  more: z.enum(["yes", "no", "refine", "later"]),                // further rows: yes; none; too many, add a word; not right now
  did_you_mean: shown(120).nullable(), chain_without_menu: shown(80).nullable(), next_cursor: cursor.nullable(), credits,
}).superRefine((a, c) => {
  const no = (message) => c.addIssue({ code: "custom", message });
  const want = { own_copy: ["not_asked"], provider: ["answered"], interrupted: ["limited", "unavailable", "text_not_sent"] }[a.searched];
  if (!want.includes(a.lookup.state)) no("lookup must follow searched");
  if ((a.lookup.source === null) !== (a.searched === "own_copy")) no("a lookup names its service");
  if (a.not_listed && (a.searched !== "provider" || a.result === "found" || a.more !== "no")) no("not_listed needs a finished lookup without a match");
  if ((a.next_cursor !== null) !== (a.more === "yes" || a.more === "later")) no("next_cursor must follow more");
  if (a.offers.some((o) => o.source === a.lookup.source && a.searched === "provider")) no("a service that has answered is not offered again");
  credited([...a.foods, ...a.mine], a.credits, c);
  for (const f of a.foods) if (f.source === "fatsecret" && a.lookup.source !== "fatsecret") no("FatSecret foods come only from a lookup at FatSecret");
});
const sizeRow = z.strictObject({ key: foodKey, food: foodRef, name: shown(120), package: shown(80).nullable(), serving: serving.nullable(), record_date: z.iso.date().nullable(), label_differs: z.boolean() });
/** An amount the source itself offers, such as "1 slice". Send the food of the chosen one. */
const servingRow = z.strictObject({ id: shown(40).nullable(), text: shown(60), amount: z.number().positive().nullable(), unit: z.enum(["g", "ml"]).nullable(), usual: z.boolean(), food: foodRef });
export const detailAnswer = z.strictObject({
  detail: z.enum(["full", "basic"]),              // basic: only the facts of the row, because the full record is not at hand
  food: foodRow, sizes: z.array(sizeRow).max(50),
  portions: z.array(z.strictObject({ label: z.string(), grams: z.number().positive() })).max(30),
  servings: z.array(servingRow).max(20),
  supplier_date: z.iso.date().nullable(),
  label_groups: z.array(foodGroup).nullable(),    // null: Free plan, or label suggestions are off
  label_vague: z.boolean().nullable(), favorite_id: z.uuid().nullable(),
  look_up: z.strictObject({ source: provider, blocked }).nullable(),   // this service has more about the food. Asking it is a new, deliberate tap
  credits,
}).superRefine((a, c) => credited([a.food], a.credits, c));
const totals = z.strictObject({ favorites: z.number().int(), custom: z.number().int(), saved_meals: z.number().int() });
export const homeAnswer = z.strictObject({ favorites: z.array(myRow).max(20), recent: z.array(myRow).max(20), custom: z.array(myRow).max(20), saved_meals: z.array(myRow).max(20), totals, credits })
  .superRefine((a, c) => credited([...a.favorites, ...a.recent, ...a.custom, ...a.saved_meals], a.credits, c));
/** GET /v1/foods/custom, /favorites and /saved-meals: newest first, 50 at a time. */
export const listAnswer = z.strictObject({ rows: z.array(myRow).max(50), total: z.number().int(), next_cursor: cursor.nullable(), credits })
  .superRefine((a, c) => credited(a.rows, a.credits, c));
/** An own food holds the person's words only, so it never needs a credit. */
export const customFoodAnswer = z.strictObject({ custom_food: myRow });
export const favoriteAnswer = z.strictObject({ favorite: myRow, credits }).superRefine((a, c) => credited([a.favorite], a.credits, c));
/** Where an item's facts come from now. The item can be used in every case. */
export const foodState = z.enum(["held", "copy_only", "own_food_deleted", "typed"]);
const facts = { brand: shown(120).nullable(), place: shown(80).nullable(), package: shown(80).nullable(), serving: serving.nullable(), food_state: foodState,
  source: source.nullable(), keep: keep.nullable(), keep_reason: keepReason, record_state: recordState.nullable() };   // the last four are null for the person's own words
const together = (i, c) => { limits(i, c); if ((i.source === null) !== (i.keep === null) || (i.source === null) !== (i.record_state === null)) c.addIssue({ code: "custom", message: "source, keep and record_state go together" });
  if (i.record_state === "removed" && (i.brand || i.place || i.package || i.serving)) c.addIssue({ code: "custom", message: "a removed record holds nothing of the service" }); };
/** Where a meal's name comes from. null: the person's own words. A name filled in from a food has the limits and the credit of that food. */
const title = { title_source: source.nullable(), title_state: recordState.nullable() };
const asTitle = (m) => ({ source: m.title_source, record_state: m.title_state });
/** One saved meal with everything in it. Send items[].input to POST /v1/meals as they are. */
export const savedMealAnswer = z.strictObject({ saved_meal: z.strictObject({
  id: z.uuid(), name: z.string(), revision: z.number().int(), created_at: z.iso.datetime({ offset: true }),
  items: z.array(z.strictObject({ input: savedItem, ...facts }).superRefine(together).refine((i) => i.keep !== "meals_only")).min(1).max(12),
}), credits }).superRefine((a, c) => credited(a.saved_meal.items, a.credits, c));
export const builderAnswer = z.strictObject({
  version: z.string(),
  meals: z.array(z.strictObject({
    id: z.string().regex(/^[a-z_]{2,40}$/), name: z.string().max(60),
    sections: z.array(z.strictObject({ id: z.string().regex(/^[a-z_]{2,40}$/), name: z.string().max(40), choose: z.enum(["one", "any"]), parts: z.array(z.string().max(60)).min(1).max(20) })).min(1).max(8),
  })).max(20),
  part_amounts: z.array(partAmount), most_items: z.literal(12),
});

// ---- Meals: answers ----
/** What happened to the food an item pointed to. The meal is saved in every case. A FatSecret food keeps its mark and its limit in every case. */
export const foodDetails = z.enum(["saved", "not_available", "name_changed", "expired"]);
/** GET /v1/meals/{id}. Send items[].input back in PATCH, changed where the person changed something. */
export const mealAnswer = z.strictObject({
  meal: z.strictObject({
    id: z.uuid(), revision: z.number().int(), dish_text: z.string(), ...title, eaten_at: z.iso.datetime({ offset: true }), zone: z.string(), offset_min: z.number().int(),
    time_precision: z.enum(["exact", "approximate", "unknown"]), label: mealLabel.nullable(), portion: z.enum(["small", "medium", "large", "not_sure"]).nullable(),
    origin: z.string().nullable(), pace: z.string().nullable(), source: z.string(), ai_check_status: z.string(),
  }),
  items: z.array(z.strictObject({ id: z.uuid(), position: z.number().int().min(1).max(12), input: mealItem, ...facts }).superRefine(together)).max(12),
  credits,
  whole_meal_answers: z.array(z.strictObject({ id: z.uuid(), name: z.string(), food_group: z.string(), answer: z.enum(["had", "didnt_have", "not_sure", "unknown"]) })),
}).superRefine((a, c) => credited([...a.items, asTitle(a.meal)], a.credits, c));
const savedItemRow = z.looseObject({ id: z.uuid(), position: z.number().int(), name: z.string(), food_details: foodDetails.optional(),
  source: source.nullable(), keep: keep.nullable(), keep_reason: keepReason, record_state: recordState.nullable() }).superRefine(together);
/** POST and PATCH answer as today, and with these fields when the call names the contract. */
const savedMeal = (least) => z.looseObject({
  meal: z.looseObject({ id: z.uuid(), revision: z.number().int().min(least), dish_text: z.string(), ...title }), items: z.array(savedItemRow), credits,
  replayed: z.boolean(),                          // true: saved before with the same key. This is the meal as it is NOW: take over its revision. No food_details
}).superRefine((a, c) => {
  credited([...a.items, asTitle(a.meal)], a.credits, c);
  if (!a.replayed && least === 1 && a.meal.revision !== 1) c.addIssue({ code: "custom", message: "a new meal has revision 1" });
  if (a.replayed && a.items.some((i) => i.food_details !== undefined)) c.addIssue({ code: "custom", message: "food_details belongs to the first answer" });
});
export const createMealAnswer = savedMeal(1);
export const editMealAnswer = savedMeal(2);

// ---- Answers of today that name meals: GET /v1/me/state, GET /v1/days/{date} ----
/** Only for a call that names the contract, whether food logging is on or off. Any other call gets the names in HIDDEN instead, and none of these fields. */
export const todayFoodFields = z.looseObject({
  timeline: z.array(z.looseObject({ kind: z.string(), text: z.string(), title_source: source.nullable().optional(), title_state: recordState.nullable().optional() })), credits,
}).superRefine((a, c) => {
  const meals = a.timeline.filter((e) => e.kind === "meal");
  if (meals.some((m) => m.title_source === undefined || m.title_state === undefined)) c.addIssue({ code: "custom", message: "a meal says where its name comes from" });
  credited(meals.map(asTitle), a.credits, c);
});
const dayItem = z.looseObject({ id: z.uuid(), position: z.number().int(), name: z.string(), amount: foodAmount.nullable(), group: itemGroup.nullable(), part_amount: partAmount.nullable(), left_out: z.array(z.string()), ...facts }).superRefine(together);
export const dayFoodFields = z.looseObject({
  meals: z.array(z.looseObject({ id: z.uuid(), dish_text: z.string(), ...title, label: mealLabel.nullable(), meal_items: z.array(dayItem) })), credits,
}).superRefine((a, c) => credited(a.meals.flatMap((m) => [...m.meal_items, asTitle(m)]), a.credits, c));
/** GET /v1/commands/{key}?route=POST%20/v1/meals. Did it save? The receipt only, never the meal. Without route: 422 ROUTE_REQUIRED. */
/** The same call from a screen of today, which names neither the contract nor the route. Only while exactly one save has this key. */
export const oldCommandAnswer = z.union([z.strictObject({ saved: z.literal(false) }), z.strictObject({ saved: z.boolean(), status: z.number().int(), response: z.unknown(), at: z.string() })]);
export const commandAnswer = z.strictObject({ saved: z.boolean(), type: z.enum(["meal", "custom_food", "favorite", "saved_meal", "permission"]).nullable(), id: z.uuid().nullable() });

/** POST /v1/food-suggestions, the check by AI, from a screen that names the contract: was the text filled in from a food? If so: 422 NOT_FOR_CHECK. */
export const checkFields = z.looseObject({ save_key: plain(128, 8), dish_text: text(300), from_food: z.boolean() });

// ---- The person, and errors ----
/** Inside GET /v1/me/state, only while food logging is on. Missing: show today's screens. */
export const foodLoggingState = z.strictObject({
  contract: z.literal(CONTRACT), label_suggestions: z.boolean(), food_group_answers: z.boolean(),
  providers,                                                     // both services, always: what this person allowed, and what works now
  limits: z.strictObject({ items_in_meal: z.literal(12), custom_foods: z.number().int(), favorites: z.number().int(), saved_meals: z.number().int() }),
});
/** details of the errors that food logging adds */
export const errorDetails = {
  LOOKUP_NOT_ALLOWED: z.strictObject({ source: provider, blocked: blocked.unwrap() }),
  PERMISSION_CHANGED: z.strictObject({ provider: providerState }),
  NOT_KEEPABLE: z.strictObject({ reason: z.enum(["provider_licence", "unknown_source"]), positions: z.array(z.number().int().min(1).max(12)) }),
  CONTRACT_MISMATCH: z.strictObject({ supported: z.array(z.string()).min(1), got: z.string() }).refine((d) => !d.supported.includes(d.got)),
};
export const errorAnswer = z.strictObject({ error: z.strictObject({ code: z.string(), message: z.string(), details: z.unknown() }), request_id: z.uuid() });
```

## 4. Searching

Both searches give the same answer shape. The wider answer **replaces** the quick one, because our own matches are in it.

| | Quick | Wider |
|---|---|---|
| Call | `/v1/foods/search` | `/v1/foods/search/live` |
| Starts | While typing | **Only after a tap or Enter** |
| Names a service | Never | Exactly one: `provider` |
| Names the permission | | `permission_revision`, as the person sees it |
| Leaves our server | Nothing | The cleaned words, to that one service |

### What an answer covers

Three different things must never look the same: *we have not looked there*, *that service has answered*, and *that service does not list it*.

| `searched` | Means | `lookup` |
|---|---|---|
| `own_copy` | Our small list and the person's own foods | `not_asked` |
| `provider` | The same, and one service has answered | `answered`, with its name |
| `interrupted` | One service was asked for, and did not answer or was not asked | `limited`, `unavailable` or `text_not_sent`, with its name |

| Together with `result` | What may be said |
|---|---|
| `own_copy` or `interrupted`, any result | "More foods may exist." **Never "not found"** |
| `provider` and `found` | These are the foods |
| `not_listed: true` | **"USDA does not list this food."** Always with the name of the service. Others may still have it |

### Another place to look

`offers` names each service that could still be asked. **It is only an offer. Nothing has been sent, and nothing is sent until the person taps it.**

| Field | Means |
|---|---|
| `source` | Which service would get the words. Show its name before the tap |
| `blocked` | null: a tap may start a search. Otherwise the reason below. A tap then opens the choice, never a search |
| `first` | Show it before the near matches |

An empty list: nothing else can be asked. USDA's answer can offer FatSecret and the other way round. **The server never asks a second service by itself.**

### Permission and state of a service

`providers` always holds both services, in `me/state` and in `/v1/foods/permissions`. **That a service works does not mean that it is allowed.**

| `blocked` | Means | What helps |
|---|---|---|
| null | It can be asked | |
| `not_allowed` | The person has never allowed it | Show the notice and the choice |
| `withdrawn` | The person took it back | The choice is still there. Do not ask again by yourself |
| `ended` | A year has passed, the notice changed, or the person moved, **also if they moved back** | Ask once more. `permission` says which |
| `off` | Switched off | Do not show it |
| `not_in_country` | Not open where the person lives | Do not offer it |
| `unavailable` | Paused after trouble | Try later |

- **Allow:** `{ allow: true, notice, revision }` with what the person saw. If something changed in between: 409 `PERMISSION_CHANGED` with the new state.
- **Withdraw:** `{ allow: false }`. It always works: also while food logging or the service is off, for every plan and country, from an old tab, **with any version of this contract or none, and without a save key.** Its request
  and its answer (`withdrawAnswer`) never change, in any later version. If there is nothing to withdraw, the answer is 200 and no record is made.
- **What "withdrawn" promises.** First the withdrawal is stored. From then on no server gets a yes to send. Then the call waits until the last request that was already under way has ended, at most about four seconds. Only then it answers.
  **After "withdrawn" no new request starts, and no request of a running server is still under way.** It does not promise that nothing can ever leave, whatever happens to a server ([SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 3).
- **If the person allows the service again in another tab while this one waits:** 409 `PERMISSION_CHANGED` with the present state. Show that state, not "withdrawn".
- Until the answer is here, show "Stopping…", stop every open request, and forget its answers. If the answer is lost, send the same again: it waits in the same way.
- `settled` in the state of a service says the same for reading: false means that a request may still be under way.
- **What has ended stays ended.** After a move to another country, or a new notice, moving back or going back to the old text does not help. Only agreeing again does.
- Allowing the same service works 10 times in 24 hours. Then 429 `TOO_MANY_CHANGES`. **Withdrawing is never limited.**
- **Allow while food logging is off:** 404 `NOT_AVAILABLE`. Nothing is recorded.
- `may_withdraw` is true while there is something to take back. **Show the choice in "Privacy & data" if food logging is on, or if `may_withdraw` is true for one of the services.** `GET /v1/foods/permissions`
  says in `feature` whether food logging is on. While it is off, `me/state` has no `food_logging`, so this call is the only place to learn it.
- **Repeating "allow" with an old key never allows again.** The answer is the present state, with `replayed: true`.
- A wider search with an old revision gets the same 409. **Take the new state, and wait for a new tap.** Never repeat it by yourself.
- A search that is not allowed gets 403 `LOOKUP_NOT_ALLOWED` with the reason. Nothing has left.
- **Which of the two:** never asked, wrong country, or switched off: always 403. Another revision than the one sent: 409. The right revision, but withdrawn or ended: 403.

### Credits

`credits` lists what must be shown wherever these foods are shown: the `text` **unchanged**, as a link if there is a `url`. FatSecret's licence prescribes its text. The same
list comes with every answer that can name a food of a service: search, detail, home, the lists, **favorites**, one meal, one saved meal, a saved or changed meal, **Today** and the day (which History shows as well).
**The shapes refuse an answer that names such a food without its credit.** An own food holds the person's words only, so it needs none.

| Where | If FatSecret's credit is missing or changed |
|---|---|
| Search, detail, lists | **No credit, no row** (`allowed()` in section 3) |
| The diary: Today, the day, History, one meal | **The meal never disappears.** It keeps its place, time, amount and answers, under the neutral name (`diaryName()`) |
| A record whose licence has ended | It shows nothing of the service, so it needs no credit |

A credit is text and a link. Nothing is loaded from a service to show it: no picture, no script. The link sends no referrer. USDA's data is in the public domain: its credit is owed, but a missing one hides no name.

### Further rows

| `more` | `next_cursor` | Means |
|---|---|---|
| `yes` | set | Ask again with the same `q`, `kind` and this cursor |
| `no` | null | That was everything |
| `refine` | null | USDA lists more, but we stop after 200 records. Ask for one more word |
| `later` | set | More exists, but not right now. The same cursor works later |

- 20 rows at a time. **Add them below. Earlier rows never move, change places or come twice**, because every page comes from one
  saved list.
- USDA's list belongs to this person and ends 7 days after the search. Reading does not extend it. The marker ends after one hour. If either has ended, the answer is 409 `LIST_CHANGED`:
  search again, after a tap.
- A cursor works for the same person, service, words, kind and permission only. Each further page is checked like a first search.
- If a list could not be saved, `more` is `later`, and the next call may answer `LIST_CHANGED`.
- A cursor holds no food words.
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
| `lookup.retry_after` | Seconds until it is worth trying again, or null |
| `did_you_mean` | A spelling suggestion. Never applied by itself |
| `chain_without_menu` | A chain was typed that we have no items for |
| `source` | `usda`, `fatsecret`, `bloat` for our own dish names, or `other` for a service that this version does not know |
| `keep` | `meals_only`: this food can be logged, but not made a favorite, put in a saved meal or recipe, or copied into an own food. Hide those choices |
| `keep_reason` | `provider_licence` or `unknown_source`. null when there is no limit |
| `serving.id` | The service's own number for the serving, if it has one |
| `record_date` | null for FatSecret: it gives no dates. So the age of a menu item is unknown |

**Trouble at a service is not an error.** The wider search then answers 200 with our own foods. A missing permission is an error, because then no search took place.

Sample: `wider-store-brand` in [search.json](fixtures/search.json), its first row.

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

- `detail: "full"` has everything. `"basic"` means the full record is not at hand. The facts of the row are still enough to choose an amount and save.
- **Without `look_up` in the request, this call never leaves our server.** In the answer, `look_up` says that a service has more, which one, and whether it may be asked. Asking it is a new
  tap: the same call, with `look_up: { provider, permission_revision }`. Then the food's number goes there.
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
| Recents | Come from logged meals. Their `food` is `from: "logged"`, so logging again needs no copy and no permission |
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
- **A food from the history** (`from: "logged"`) is looked up by the server, whatever `key` says. If it is FatSecret's: 422 `NOT_KEEPABLE`. The saved meal stores the food itself, never a pointer to a logged meal.
- `POST` takes either `items`, or `from_meal` with the number of a logged meal.
- Ingredient answers are refused in a saved meal, and never copied into one.
- **A food with `keep: "meals_only"` is refused as a favorite, in a saved meal and in a saved recipe:** 422 `NOT_KEEPABLE` with `reason` and the `positions` of these foods. Nothing is
  saved. Never drop them silently, and never save them as typed foods. FatSecret's written permission names logged meals only.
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
| 1 | The signed `copy`, if everything in it fits: person, food, service, permission, time. **If `key` and `copy` name different foods and one of them is FatSecret's, the food is FatSecret's** | The meal keeps exactly what the person saw |
| 2 | `from: "logged"`: the person's own earlier item. **The server reads its source from the item itself.** `key` only helps if that meal was deleted meanwhile, so every answer gives it for a FatSecret food | The same facts, with the same source |
| 3 | For USDA and our own foods: the small list, or this person's own list | The same facts from there |
| 4 | None of them | The meal saves with the name only. **A FatSecret food keeps its mark and its limit** |

The answer says for each such item what happened, in `food_details`:

| Value | Means |
|---|---|
| `saved` | Brand, package and serving are kept with the meal |
| `not_available` | Only the name is kept |
| `expired` | The same, because the food was picked more than 24 hours ago |
| `name_changed` | The item's name is not the food's name. The person's name wins. Brand, package and serving are not kept. A USDA food is not linked. **A FatSecret food keeps its mark, its limit and its credit** |

Then, as today: answers without Pro are refused (403), answers for both the meal and its items are refused (422), and everything goes through one
`ctx.commit()`. All of it saves, or none. Each answer is stored under the group's own name, with the status `manual`, never `checked`.

Every item of the answer also has `source`, `keep`, `keep_reason` and `record_state`, and the answer has `credits`.

### Saving the same thing again

If the answer was lost, the screen sends the same request with the same key. After all checks it gets **the meal as it is now**, with `replayed: true`.

| Field | In the first answer | In a repeat |
|---|---|---|
| `meal.revision` | 1 | **The present one, 1 or higher.** Take it over, or the next change is a conflict |
| `dish_text`, `items` | As saved | As they are now |
| `food_details` | What happened to each food | Missing. It belongs to the first answer |

Nothing is saved twice, however often it is sent. If the meal was deleted since: 410 `SAVED_THEN_DELETED`.

### Whose name is it?

**What counts is where a name came from, not how it looks now.** A name that a screen filled in from a food stays that food's name while the person changes words in it. It becomes the person's own when they empty
the field and write something new.

| Field | Send | Means |
|---|---|---|
| `title_foods` | `[1]` or `[1, 3]` | The meal's name was filled in from these foods, also if it was changed since |
| | `[]` | The person emptied the field and wrote own words |
| | Left out | **Refused if an item has a `food`** (422 `VALIDATION`). Otherwise see below |
| `own_name` of a food | `true` | The person emptied this food's name and wrote an own one |
| | Left out | The name of a FatSecret food stays the food's, also if a word was changed |

**`title_foods` goes with `dish_text` as soon as an item has a `food`.** So the server never has to guess. For a change without such an item, as from the day's own editor, it may be left out:

| The meal's name until now | Then |
|---|---|
| Unchanged | Nothing changes |
| FatSecret's, and words were changed | It stays FatSecret's |
| The person's own, changed, and the meal has a FatSecret food | 422 `VALIDATION`. Send `[]`, or the food it was filled in from |
| The meal has no FatSecret food, **and its name was never FatSecret's** | Nothing to say |

| The name | Then `title_source` is | Limits |
|---|---|---|
| Written by the person | null | None. It is theirs, everywhere |
| Filled in from a FatSecret food, changed or not | `fatsecret` | Those of the food: credit, neutral on old screens, no saved recipe, gone if the licence ends |
| Said to be own words, but it is the name of a FatSecret food of this meal, or holds such a name of several words | `fatsecret` | The same. **The server's safety net.** The screen takes over what the answer says |
| The name of a USDA food of this meal | `usda` | Credit |

- **Nothing is compared for a meal without a FatSecret food.** There a person can write anything.
- **The very name in another field of the same meal:**

| Field | What the server does |
|---|---|
| `dish_entry_text` (today's field: what was typed before picking one of our own dish names) | Empties it. Also always when the meal's name is FatSecret's |
| A second food, typed by hand | It counts as the same FatSecret food, with its mark and credit |
| The name of a group, or a note in `left_out` | Keeps it under the neutral name. A screen that names the contract sees the real one again, beside the credit, **if the meal has only one FatSecret name.** With several, the server cannot tell which one was meant, and the neutral name stays |
| The own name of another food | It counts as that food's name |
| A food with a number of USDA or of our own list, sent as `food` or as today's `catalogue_key` | Nothing. The number says whose name it is, and the server always stores it |
| Brands, ingredients, own foods, saved meals, recipes | Nothing. **The database does not compare them either** ([DATABASE.md](DATABASE.md), section 10) |

- A changed name is shown as the person wrote it, with the credit.
- The marks in every answer come from the database, never from what a screen sent. If the server's own check finds a name without its credit in the diary, it sends the neutral name. It never answers with an error page for that.

### Old screens, and food logging switched off

**FatSecret's names are in a table of their own.** The meal itself holds "Meal with a hidden name", and the food "Food with a hidden name". So nothing that reads meals the way the app does today can show them without a credit.

| Who asks | Gets |
|---|---|
| A call that names `food-2`, food logging on **or off** | Real names, sources, limits and `credits` |
| Any other call: an open old tab, a screen that shows no credit | Exactly today's fields. FatSecret's names are the neutral ones. Everything of the person is there |
| An older version of the app, published again | The same neutral names. It cannot replace foods that have a source, an amount, a group or a note: nothing is saved then, and nothing lost |
| The quick picks in "Add meal" | Without neutral and limited names, so no tap can turn one into a typed meal |
| The check by AI, saved recipes | Never FatSecret's names |

**Names that come back.** An old screen sends the neutral name back, the day's own editor the real one. Both are matched to the meal's own record and count as unchanged. If two foods of one meal cannot be told apart:
409, and nothing is changed. The record of the meal's name counts as well, also after its food was removed. A name that is none of these is the person's own.

**Nothing of the past is deleted or changed by switching food logging off.**

**A food can never stop a meal from saving.** An ended copy, a withdrawn permission, a changed key or a silent service all end in a saved meal.

### A meal of the past

`record_state: "kept"` is a complete record. `"removed"` means that the licence of the service has ended and its facts were taken out: show "Food from a closed source", the amount and the answers,
and let the person type a name. Withdrawing, moving, or trouble at a service never changes a meal.

### The check by AI

`POST /v1/food-suggestions` stays as it is for typed names. A screen that names the contract also sends `from_food`: was the text filled in from a food? If so, or if it is the name of a FatSecret food the person has logged,
the answer is 422 `NOT_FOR_CHECK`, and nothing goes to the AI service.

### Existing answers that gain fields, only if the call names `food-2`

| Answer | Gains |
|---|---|
| `GET /v1/me/state` | `food_logging`, only while food logging is on. This one field comes without naming the contract, because it tells which one to name |
| `GET /v1/days/{date}` | Shape: `dayFoodFields`. `credits`, `label`, `title_source` and `title_state` for a meal, and for its items: `source`, `brand`, `place`, `package`, `serving`, `amount`, `group`, `part_amount`, `left_out`, `keep`, `keep_reason`, `record_state` |
| `GET /v1/me/state`: "Today so far" | `title_source` and `title_state` for a meal, and `credits`. Shape: `todayFoodFields` |
| `POST /v1/meals`, `PATCH /v1/meals/{id}` | `credits`, and for each item `source`, `keep`, `keep_reason`, `record_state`, `food_details` |

## 9. Changing and deleting a meal

**Section 8 decides whose name it is. This section says the same for changes.**

`GET /v1/meals/{id}` gives the meal with an `input` for each item. Change what the person changed, and send the whole list back in `PATCH`.

| In an item with an `id` | Means |
|---|---|
| A field is left out | Unchanged |
| `null` | Cleared |
| **`food: null`** | Brand, package and serving go. **A FatSecret food stays one:** its mark, its limit and the origin of its name |
| `left_out: []` | Cleared |
| The name changed, and no new `food` | Brand, package, serving and old answers do not stay. **A FatSecret food keeps its mark, its limit and its credit,** and the changed name counts as FatSecret's |
| The name changed, with `own_name: true` | The name is the person's own, everywhere. A FatSecret food still keeps its mark and its limit |
| Another `food` | Its facts replace the old ones. Old answers do not stay, because they were about the other food |
| An item is missing from the list | It is removed. **Only this, or another `food`, ends the mark of a FatSecret food.** If its very name is typed again in the same save, it is still FatSecret's |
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
| Wider search, further pages and look-ups | On request only. 30 in any 60 minutes for each person, **both services together**. For everyone, in any 60 minutes: 900 to USDA, 3,000 to FatSecret (our own choice). Each service at most 5 a second |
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
| 422 | `NOT_KEEPABLE` | A food that may only be kept in logged meals. `details.reason` and `details.positions` | New |
| 403 | `LOOKUP_NOT_ALLOWED` | This service may not be asked for this person. `details.source`, `details.blocked` | New |
| 409 | `PERMISSION_CHANGED` | The permission is not the one this screen shows. `details.provider` is the new state | New |
| 429 | `TOO_MANY_CHANGES` | The same service was allowed 10 times in 24 hours | New |
| 422 | `NOT_FOR_CHECK` | A food service's name was sent to the check by AI | New |
| 409 | `CONTRACT_MISMATCH` | A version this server does not speak. `details.supported`, `details.got`. Nothing was saved. Offer to reload | New |
| 410 | `SAVED_THEN_DELETED` | A repeat of a save whose record was deleted since | New |
| 403, 413, 415 | `BAD_ORIGIN`, `TOO_LARGE`, `JSON_ONLY` | Refused before anything is read | New |
| 422 | `ROUTE_REQUIRED` | "Did it save?" without the address of the save, or, from a screen of today, if two saves have this key | New |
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
| Before each request | [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 3 |
| Received | Checked against a strict shape. Barcodes and nutrients dropped. Text treated as plain text |
| Hidden characters in an answer | Become a space before anything is done with it. The same for FatSecret |
| Never sent | Who is asking, a session or request number, symptoms, diary entries, time zone or country |
| Who may ask | Only the one door in [ARCHITECTURE.md](ARCHITECTURE.md), section 4 |

## 12. Talking to FatSecret

| Topic | Rule |
|---|---|
| Address | One fixed address, and one for signing in. No redirects followed |
| Sign-in | A token from the server only, for the `premier` permission alone. Never for barcodes. Kept in memory for at most 24 hours |
| Sent | The cleaned food words and the page, **in the body of the request**. Or one food number |
| Received | Food ID, name, brand, kind and servings. Nutrition, pictures and links are dropped at once |
| Kept | Nothing, except the permitted facts of what a person logs ([SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 5) |
| Never sent | The same list as for USDA. Also never the country: our server checks it before |
| Its own diary, favorites and profiles | **Never used.** They would give FatSecret a record of what a person eats |

## 13. Versions, and staying compatible

**`food-1` was a design. No server ever spoke it, and no screen was built on it.** So it can be replaced without a transition.

An earlier text called the changes of 25 December "only additions". That was wrong, for two reasons: some of the new fields are required, and the shapes are strict, so an
older reader refuses what it does not know. Checked on 26 December 2026 with both versions' own shapes:

| Question | Result |
|---|---|
| How many `food-2` answers would a strict `food-1` reader accept? | **18 of 85.** No search answer, no state |
| How many `food-1` answers would a `food-2` reader accept? | **2 of 61** |

### The rules from now on

| # | Rule |
|---:|---|
| 1 | **From the day it is frozen, any change of a shape makes a new version,** also a new optional field and a new value in a list. There are no silent additions. The corrections of 29 December are still `food-2`, because nobody has frozen or built it |
| 2 | The browser names its version in every call to `/v1/foods`, and in meal calls that use a new field or want one back. Without the name, meal calls behave exactly as today, with neutral names for FatSecret's |
| 3 | A version the server does not speak gets 409 `CONTRACT_MISMATCH`. **The one exception is withdrawing a permission: it works with every version.** Otherwise nothing is saved or sent. The screen keeps what was typed and offers to reload |
| 4 | `me/state` says which version the server speaks. If the screen does not know it, today's screens are shown |
| 5 | Once people use it, the server speaks the old and the new version together for at least 30 days, or until no call has used the old one for 7 days |
| 6 | An answer never holds a value that its version does not know. A new service is sent as `source: "other"` |
| 7 | A screen that still meets something unknown takes the narrowest reading: do not show it, do not log it, do not reuse it (`allowed()`) |
| 8 | Freezing `food-2`, and every later version, needs a yes from GPT Astra and the technical coordinator |

### The app of today

- No field of today's requests or answers is removed, renamed or given a new meaning.
- Old requests give the same results with the switch on or off.
- If the switch is turned off after use, screens that name the contract still show names, sources and credits. Other screens show the person's own names, and neutral ones for FatSecret. Nothing is lost.
- Every existing API test must pass unchanged, in both positions of the switch. **Three tests are the exception,** because they expect the export's version `bloat-export-2`: they are named in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md), section 4, and wait for the founder's yes (FL-36).
- The export is the one exception. See [DATABASE.md](DATABASE.md), section 11.

## 14. History

### Between 23 and 24 December, inside `food-1`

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

On 25 December came `source`, `keep`, `credits`, `sources`, `servings` and `NOT_KEEPABLE`, for FatSecret. On 26 December came `food-2`. On 29 December, before
freezing: withdrawing while switched off, neutral names, `title_source`, `replayed`, credits in every shape, `ROUTE_REQUIRED` made exact. Later that day, after the author's own security review: `title_foods` instead of `title_from`,
`own_name`, `settled`, the lasting answer to a withdrawal, `TOO_MANY_CHANGES`, `NOT_FOR_CHECK`. After the independent review, still before freezing: hidden characters are refused, `title_foods` is required with a food, `food: null` never takes a mark away, the source of a logged food is looked up, a FatSecret food always names its number, `dish_entry_text` is named, and a withdrawal answers 409 if the service was allowed again meanwhile. **Astra has to agree with `title_foods`,** because it changes what a screen must send.
