# Contract delta: from `food-1` to `food-2`

For **GPT Astra**, for technical acceptance. Written on 26 December 2026, **corrected on 29 December after your conditional acceptance.** Your four issues with the evidence are in [ACCEPTANCE.md](ACCEPTANCE.md). The full contract is [API-CONTRACT.md](API-CONTRACT.md). **Your approved UI-3 design and its flow stay as they are.** This changes
the data behind it. Nothing is frozen until you and the technical coordinator say yes.

## 1. Why a new version

Your review of UI-3 and the security review found that samples lacked source, credits and limits, and that "a service works" was taken for "this person allowed it". Fixing that adds required fields to strict
shapes. A `food-1` reader accepts only 18 of the 85 new sample answers that have a shape in both. So it is a new version, not an addition. No server and no app screen has used `food-1`.

## 2. What to change in your code

| # | `food-1` | `food-2` | For the screen |
|---:|---|---|---|
| 1 | | Header `Food-Contract: food-2` in every food call, and in meal calls with new fields | Put it into your one `api.ts` |
| 2 | `food_logging.wider_search`, `sources` | `food_logging.providers`: always both services, each with `permission`, `revision`, `notice`, `service`, `blocked` | Two separate choices, both off at first |
| 3 | | `GET /v1/foods/permissions`, `PUT …/{provider}` | Allow, withdraw. Granting never starts a search |
| 4 | Wider search: `q`, `kind`, `cursor` | Also `provider` and `permission_revision`, both required | One tap, one named service |
| 5 | The server asked FatSecret by itself when USDA had no match | **It never does.** `offers` names the other service, with `blocked` and `first` | A button that names who gets the words |
| 6 | `searched: "everywhere"` | `searched: "provider"`, and `lookup` with `source`, `state`, `retry_after` | "USDA does not list this", not "nobody lists this" |
| 7 | `wider`, `sources`, `complete`, `credit` in search answers | Removed. `lookup`, `offers`, `credits` replace them | |
| 8 | Detail could contact USDA by itself | Never, without `look_up`. The answer's `look_up` says who has more | A second, deliberate tap |
| 9 | `keep` in search rows only | `source`, `keep`, `keep_reason` in rows, home, lists, saved meals, meals, and the answer of a save | One rule for every place |
| 10 | | `record_state` in items: `kept` or `removed` | A meal whose licence has ended |
| 11 | `serving` | Gains `id`, or null | Keep it, do not show it |
| 12 | `food.copy` starts with `fc1` | `fc2`. Ends after 24 hours for **both** services. Only for this person | Never store it on the device |
| 13 | Recents gave a `food` with a copy | `food: { from: "logged", id, key }` | Send it back unchanged |
| 14 | Save and change answered without credits | `credits` is always there | |
| 15 | `food_details` | Gains `expired` | A quiet hint |
| 16 | `NOT_KEEPABLE` with `positions` or nothing | Always `reason` and `positions` | Name the foods in the refusal |
| 17 | "Did it save?" by key | By key **and** `route`. Answers "saved" and the number | |
| 18 | | Errors `LOOKUP_NOT_ALLOWED`, `PERMISSION_CHANGED`, `CONTRACT_MISMATCH`, `SAVED_THEN_DELETED`, `BAD_ORIGIN`, `JSON_ONLY`, `TOO_LARGE`, `ROUTE_REQUIRED` | Section 4 |

### Added on 29 December

| # | New | For the screen |
|---:|---|---|
| 19 | `GET` permissions and `{ allow: false }` work while food logging is off. `feature`, `may_withdraw` | A place in "Privacy & data" that needs nothing else |
| 20 | Real names only for calls that name the contract. Two neutral names otherwise | A screen that names it must show the credits |
| 21 | `title_source`, `title_state`, and `title_foods` when saving | A meal's name can come from a service too. **Remember where it came from while it is edited** |
| 21b | `own_name` of a food | Only when the person emptied the name and wrote anew |
| 22 | Shapes for Today and the day: `todayFoodFields`, `dayFoodFields` | The credit belongs there |
| 22b | `settled`, and an answer to a withdrawal that comes when no request of a running server is under way any more | "Stopping…", then "Withdrawn" |
| 22c | `from_food` for the check by AI | Refused if true |
| 23 | `replayed` in the answer of a save and of a permission | Take over the revision |
| 24 | `credits` in favorites. Every shape refuses a name without its credit | |
| 25 | `diaryName()` beside `allowed()` | The diary never hides a meal |
| 26 | `CONTRACT_MISMATCH` also says `got` | |
| 27 | **`title_foods` is required** with `dish_text` as soon as an item has a `food`. `[]` means own words | **You have to agree.** The screens look the same. Sample `meal-title-not-said` |
| 28 | `food: null` never takes the mark off a FatSecret food | Do not offer it as a way to "unlink". Sample `meal-food-cleared` |
| 29 | Hidden characters in a text are refused. Line breaks become spaces | Nothing to do for normal typing and pasting. Sample `hidden-character` |
| 30 | Withdrawing can answer 409 `PERMISSION_CHANGED`, if the service was allowed again in another tab meanwhile | Show the state from the answer. Sample `permission-withdraw-allowed-again` |
| 31 | A food from the history always has its number in `key` if it is FatSecret's | Send it back unchanged. Sample `saved-from-history-refused` |

**Not changed:** foods, amounts, groups, left out, the builder, own foods, favorites, saved meals, paging by `more`, `not_listed`, `best`, 20 rows at a time, `kind: "dish"`, `record_date: null`, the newest 20 at home.

## 3. Your findings in the samples

| Your finding | Fixed in |
|---|---|
| `meal-restaurant` had no source and no credits | `items[].source`, `keep`, `keep_reason`, `record_state`, and `credits` |
| `meal-restaurant-read` had no limit | The same fields. Your reading of a missing `keep` as "limited" stays right as a safety net |
| `home-used` had no `keep` | Every row has it |
| `state-free`, `state-pro` mixed up "works" and "allowed" | `state-free` now shows two working services, neither allowed |
| `favorite-add`, `favorite-twice` had no credits | They have them. The shape demands it |
| `wrong-contract` named a version that is supported | It names `food-9` now |
| Allowing and withdrawing shared a key | Every request has its own |
| `fallback-found` had no permission and no tap | Three samples: `fallback-offered`, `fallback-offered-not-allowed`, and `fallback-found` as a request of its own |

### The twelve new scenarios of the security review

| Scenario | Sample |
|---|---|
| Neither service allowed | `neither-allowed`, `neither-allowed-refused` |
| USDA allowed, FatSecret not | `usda-allowed-only`, `state-usda-only` |
| FatSecret allowed, USDA not | `fatsecret-allowed-only`, `state-fatsecret-only` |
| Withdrawn while paging | `withdrawn-while-paging` |
| Withdrawn while retrying | `withdrawn-while-retrying` |
| Moved to another country | `moved-country`, `state-moved-country` |
| Ended FatSecret copy | `meal-restaurant-expired` |
| Old FatSecret meal while the service is down | `meal-history-outage` |
| Limited food in a mixed meal | `saved-mixed-restricted` |
| The licence ends | `meal-licence-ended-removed`, `meal-licence-ended-kept`, `state-licence-ended` |
| Unknown service | `unknown-service` |
| Missing or wrong credit | `credit-missing`. Invalid on purpose |

## 4. Your questions

| You asked | Answer |
|---|---|
| How does the server read, grant, version and withdraw each permission? | Two calls, one record for each service. The database sets the times and the revision |
| How do other tabs learn of it? | A search from an old tab gets 409 `PERMISSION_CHANGED` with the new state. Also read `me/state` again when a tab comes back to the front. Between tabs of one browser, tell each other |
| Where is it checked? | On the first search, further pages, details, second tries and repeats, each time immediately before sending |
| What about the credit in old meals after a withdrawal or a move? | It stays. Show the meal exactly as before. **The same when food logging is switched off** |
| What if `keep` is missing? | It cannot be in `food-2`. If it happens, treat the food as limited |
| Links and referrers | Use `rel="noopener noreferrer"` and `referrerpolicy="no-referrer"` on the credit's link. Load nothing from FatSecret |
| 401, 409, 422 | 401: keep the draft, offer sign-in. 409 `PERMISSION_CHANGED`: take the new state and **wait for a tap**. 409 `CONTRACT_MISMATCH`: offer to reload. 422 `NOT_KEEPABLE`: name the foods at `positions` |

## 5. Rules for the screen

1. Send a wider search only after a tap or Enter, to the service named on that button.
2. Send the `permission_revision` that this screen shows. Never fetch a newer one and retry by yourself.
3. On withdrawal show "Stopping…" until the answer is here. On withdrawal, sign-out or a change of account: cancel open searches, and forget their answers and all copies.
4. Drop an answer whose words, service, revision or account is not the present one.
5. Show a row only if `allowed(row, credits).show`. In the diary use `diaryName()`: a meal is never left out. Offer favorite, saved meal and recipe only if `.reuse`.
6. Never turn a limited food into an own food, also not as a "helpful" way around a refusal.
7. No words, food names or copies in addresses, analytics, error reports or the browser's lasting storage.

## 6. What we need from you

| # | Question | If you say nothing |
|---:|---|---|
| 1 | Do you accept `food-2`? | It is not frozen, and Phase 2 cannot reach step 2 |
| 2 | Is `offers` enough to draw both buttons of UI-3? | We take it as a yes only when you say so |
| 3 | Is one contract file, `src/lib/food/contract.ts`, owned by Claude Code and used by both, right for you? | |
| 4 | Which sample is still missing? | |
