# Food logging V1: backend architecture

Written on 24 December 2026, after the technical review. **A design. Nothing is built.** It waits for the technical coordinator's
acceptance, the security audit, and separate Phase 2 authorization.

Other files hold the details: [API-CONTRACT.md](API-CONTRACT.md) (what screens can ask), [DATABASE.md](DATABASE.md) (tables),
[CATALOGUE.md](CATALOGUE.md) (where foods come from), [MIGRATION-PLAN.md](MIGRATION-PLAN.md) (applying and undoing) and
[BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) (the order of work).

## 1. In short

- **One meal system.** A meal with foods is an ordinary meal with extra, optional facts. There is no second diary.
- **The backend does not know which screen is asking.** Today's screens, the new design and any later one use the same calls.
- **Small modules with one job each,** and rules about which may use which. A test can check those rules.
- **One door to the outside.** Only one file may contact a food service. Every switch and privacy rule sits in that door.
- **Saving a meal never contacts anyone outside.** The first plan could. That path is gone.

## 2. The parts

```mermaid
flowchart TB
  UI1[Screens of today] & UI2[New design] --> C{{"Contract food-1"}}
  C --> R["/v1/foods and /v1/meals"]
  R --> SE[search] & DE[detail] & PE[personal] & MD[meal-details] & BU[builder]
  SE --> OC[own-copy] & CA[cache] & RK[rank] & GW
  DE --> OC & LG[label-groups] & GW
  PE --> CP[copy]
  MD --> CP & OC
  GW["gateway: switches, privacy, limits"] --> US[usda adapter]
  US -.-> USDA[(USDA)]
  OC & CA --> DB[(Supabase: catalogue)]
  PE & MD --> TX[srv_tx] --> ME[(Supabase: meals and own foods)]
```

| Module | Its one job | Must not |
|---|---|---|
| `src/lib/food/contract.ts` | The shapes of every request and answer. Shared by server and screens | Contain rules or read data |
| `src/lib/food/words.ts` | Clean typed words. Choose which are required | |
| `src/lib/food/rank.ts` | Group records into products, and order them | Know which service a food came from |
| `src/lib/food/units.ts` | The few allowed conversions. Screens may use it too | Guess a weight |
| `src/server/food/switches.ts` | Read every setting in one place. Unreadable means off | |
| `src/server/food/privacy.ts` | Decide whether words may leave | |
| `src/server/food/gateway.ts` | **The only door to outside services** | Be bypassed |
| `src/server/food/providers/usda.ts` | Turn a question into USDA's form, and USDA's answer into our own shape | Know who is asking |
| `src/server/food/own-copy.ts` | Read the small list and the cache | Cause an outside request |
| `src/server/food/cache.ts` | Save and read lists. Holds the size limits | Store typed words |
| `src/server/food/search.ts` | Put quick and wider search together, page by page. Decide what the answer covers | |
| `src/server/food/detail.ts` | One food, its sizes and weights | |
| `src/server/food/copy.ts` | Sign and check a food's facts, and page markers | |
| `src/server/food/personal.ts` | Own foods, favorites, recents, saved meals | |
| `src/server/food/meal-details.ts` | What an item keeps when a meal is saved or changed. Older tabs | Use the gateway or `label-groups` |
| `src/server/food/builder.ts` | Parts for Build a meal, and its rules | Answer a food group |
| `src/server/food/label-groups.ts` | Read a label and suggest groups to ask about (FL-22) | Be used while saving |

The routes in `src/app/v1/foods/` stay thin: check the request, call one module, answer.

### Rules a test can check

| Rule | Why |
|---|---|
| Only `gateway.ts` contains a call to an outside address | Every switch covers every path |
| `meal-details.ts` does not use `gateway.ts` | Saving a meal cannot leak anything or wait for anyone |
| `meal-details.ts` does not use `label-groups.ts` | A label can never answer for the person |
| `rank.ts` and `contract.ts` do not mention USDA or FatSecret | A new service changes no screen and no ranking |
| Nothing in `src/server/food/` writes with anything but `srv_tx` or `srv_food_…` | One way in, as today |

## 3. What is reused

| Already in the app | Used for |
|---|---|
| `route()` | Sign-in, plan checks, request checks, save keys, error shape |
| `ctx.commit()` and `srv_tx` | Every personal save: all of it, or none |
| `feature_flags` and `flag()` | The instant switch for each service |
| `featureOff()` and the settings check | Deployment switches |
| `staleReportOps` | Marking reports out of date after a change |
| `loadUser`, `resolveTime` | Time zones and "now" |
| The export and account deletion | New tables join them |
| The 5,212 everyday names and the 30 dish names | The start of the small list |
| `isProTestAccount` pattern | Naming the made-up accounts for the `test` setting |

### Existing files that Phase 2 has to change

| File | Change |
|---|---|
| `src/server/meals.ts` | `mealItemInput` gets the optional fields. `mealItemRows` asks `meal-details` what to keep |
| `src/app/v1/meals/route.ts`, `src/app/v1/meals/[id]/route.ts` | Accept the fields. Add `GET` for one meal |
| `src/server/userdata.ts`, `src/app/v1/days/[date]/route.ts` | Give the new facts of items, only while the switch is on |
| `src/app/v1/me/state/route.ts` | Add `food_logging` while the switch is on |
| `src/server/export.ts` | Three more tables. The version becomes `bloat-export-3` |
| `src/server/env.ts`, `scripts/check-preview-settings.mjs` | The new settings |

**Not changed:** everything in `src/lib/domain/` (exposure, insights, meal timing, experiments, reports), sign-in, billing, reminders,
`src/server/reports.ts`, and `/v1/dishes`. All files under `src/components/` and all style files belong to GPT Astra's work.

## 4. Every way out

There are six kinds of outside request. All go through `gateway.ts`, and all pass the same checks in the same order.

| Kind | When | What leaves |
|---|---|---|
| First search | The person asks for the wider search | Cleaned food words |
| Second try | Fewer than five foods came back | The same words |
| Repeat | USDA answered 502, 503 or 504, and time allows | The same words |
| Further page | The person asks for more rows | The same words, a page number |
| One food | A food is chosen and we do not hold its full record | The food's number |
| Daily check | Once a day, if it is ever switched on | One fixed search. Never a person's words |

| Order | Check | If it fails |
|---:|---|---|
| 1 | `BLOAT_FOOD_LOGGING` is `1` | off |
| 2 | The service is one we have approved code for | off |
| 3 | `BLOAT_USDA_LIVE`: `test` lets named made-up accounts through. `1` also needs `BLOAT_FOOD_WORDS_APPROVED=FL-16` | off |
| 4 | A key is set | off |
| 5 | The words pass the privacy filter, or the food number has the right form | words not sent |
| 6 | In the database, in one step: the `usda_live` switch, the pause, the person's limit, the shared limit | off, unavailable or limited |
| 7 | Only now: one fixed address, no redirects, 2.5 seconds | |

**Tried on 24 December 2026** with a small copy of this door and a made-up USDA: 108 of 108 checks passed. For each of the six kinds, each
of ten reasons to stop gave zero outside requests.

`BLOAT_USDA_LIVE=1` is not enough by itself on purpose. The app already uses this pattern for AI: a second setting names the
approval. **Until FL-16 is decided, real people's words cannot leave, even by mistake.**

## 5. Main flows

| Flow | Steps |
|---|---|
| Quick search | Own foods, small list and cache, then rank, then answer. Always `searched: "own_copy"` |
| Wider search | Is this list held already? If not: the door, then USDA, then clean, rank, **save the list**, then answer from that list |
| Further rows | From the saved list. If its next 50 records are not held yet: the door again, and the new rows go below the old ones |
| Choosing a food | Our record, with every pack size and label we hold. Otherwise the door. Otherwise the basic facts |
| Saving a meal | For each item: the signed copy, or else our own list, or else just the name. Then one `srv_tx` |
| Changing a meal | Items are matched by their id. Items from older tabs are matched by name only when there is no doubt |
| Saved meal | Read with everything in it, then sent to `POST /v1/meals` unchanged |

**The list is saved before the answer goes out.** It costs about 50 ms (measured in memory). In return, every page a person
reads comes from one fixed list, so rows never move or repeat. If saving fails, the first rows still show. Reading on may then need a new search.

## 6. Decisions behind this design

| Choice | Instead of | Why |
|---|---|---|
| A signed copy of the food travels with the row | Looking the food up again when saving | The cache can be emptied or refreshed at any moment. The meal keeps what the person saw. No outside request while saving |
| Whole pages of 50 records are kept | The first 20 rows | Further rows were impossible. It fills the cache faster: about 44 new foods a search, not 16 |
| Savers of the cache take turns | Tidying once an hour | Between two tidy-ups, the old plan could pass its limit by up to about 18,000 foods |
| Limits count the last 60 minutes | A clock hour | Around a full hour, the old plan could send almost twice the limit |
| An older tab is asked to reload when two items share a name and differ | Taking the first one with that name | The old rule gave items another product's brand |
| Every record stays its own choice | One row that hides its records | In 61% of the rows with several records, the ingredient lists differ |

## 7. Preparing for another service

A second service would add one adapter file and one line in the door. Its foods get their own key prefix. The screens treat keys
as opaque, so nothing changes for them. Its `storage` rules decide what may be kept. If a service may not be stored,
the server gives no signed copy and writes nothing to the cache.

FatSecret stays out until its five checks pass ([CATALOGUE.md](CATALOGUE.md), section 8). No code, table or key exists for it.

## 8. What was tried, and what was not

| Tried on 24 December 2026, outside this repository | Result |
|---|---|
| The whole database design, after the app's 12 real migrations | 135 checks passed, 0 failed |
| The door to outside services | 108 of 108 |
| The signed copy | 13 of 13 |
| The rule for older tabs, 200,000 random edits | No item got another product's details |
| The app's own analysis code on old-style and new-style meals | 56,000 results compared, 0 different |
| The contract and 74 samples | 274 of 274 |

**Not tried:** many real connections at once, real speed, the hosted database, and any app code, because none exists. This computer has
no PostgreSQL server or Docker. Those tests are in [QA-GATE.md](QA-GATE.md) and run in Phase 2.
