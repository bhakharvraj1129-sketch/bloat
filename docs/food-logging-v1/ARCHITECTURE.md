# Food logging V1: backend architecture

Written on 24 December 2026, revised on 26 December after the independent security review and on 29 December after Astra's review. **A design. Nothing is built.** It waits for the technical coordinator's
acceptance, the security audit, and separate Phase 2 authorization.

Other files hold the details: [SECURITY-DESIGN.md](SECURITY-DESIGN.md) (permission, privacy, licence, how long), [API-CONTRACT.md](API-CONTRACT.md) (what screens can ask), [DATABASE.md](DATABASE.md) (tables),
[CATALOGUE.md](CATALOGUE.md) (where foods come from), [MIGRATION-PLAN.md](MIGRATION-PLAN.md) (applying and undoing) and
[BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) (the order of work).

## 1. In short

- **One meal system.** A meal with foods is an ordinary meal with extra, optional facts. There is no second diary.
- **The backend does not know which screen is asking.** Today's screens, the new design and any later one use the same calls.
- **Small modules with one job each,** and rules about which may use which. A test can check those rules.
- **One door to the outside.** Only one file may contact a food service. Every switch and privacy rule sits in that door.
- **Saving a meal never contacts anyone outside.**
- **The server writes FatSecret's text into one table only.** Whatever reads meals as the app does today finds neutral names.
- **Withdrawing a permission always works,** also while food logging is off. Nothing else does. **After "withdrawn" no new request starts, and no request of a running server is still under way.**
- **Searches of one account never help or reveal another.** Only our own small list is shared.
- **Nobody is asked without a tap and a permission** for that one service.

## 2. The parts

```mermaid
flowchart TB
  UI1[Screens of today] & UI2[New design] --> C{{"Contract food-2"}}
  C --> R["/v1/foods and /v1/meals"]
  R --> SE[search] & DE[detail] & PE[personal] & PM[permissions] & MD[meal-details] & BU[builder]
  SE --> OC[own-copy] & LI[lists] & RK[rank] & GW
  DE --> OC & LG[label-groups] & GW
  PE --> CP[signed]
  MD --> CP & OC
  GW["gateway: switches, privacy filter"] --> TK["database: permission, revision, limits"]
  GW --> US[usda adapter]
  US -.-> USDA[(USDA)]
  GW --> FA[fatsecret adapter]
  FA -.-> FS[(FatSecret)]
  SE --> OF[offers]
  OC --> DB[(Supabase: small list)]
  LI --> PL[(Supabase: lists of one account)]
  PE & PM & MD --> TX[srv_food_tx] --> ME[(Supabase: meals and own foods)]
```

| Module | Its one job | Must not |
|---|---|---|
| `src/lib/food/contract.ts` | The shapes of every request and answer. Shared by server and screens | Contain rules or read data |
| `src/lib/food/words.ts` | Clean typed words. Choose which are required | |
| `src/lib/food/rank.ts` | Group records into products, and order them | Know which service a food came from |
| `src/lib/food/units.ts` | The few allowed conversions. Screens may use it too | Guess a weight |
| `src/server/food/switches.ts` | Read every setting in one place. Unreadable means off | |
| `src/server/food/privacy.ts` | Decide whether words may leave | |
| `src/server/food/gateway.ts` | **The only door to outside services.** Also the only place for FatSecret's token | Be bypassed. Send between a no and a new yes |
| `src/server/food/permissions.ts` | Allow, withdraw and read the permission for each service | Start a search |
| `src/server/food/present.ts` | Give a screen real names with credits, or neutral ones. Match names that come back. Choose the quick picks | Look at whether food logging is on |
| `src/server/food/keep.ts` | Which field of which service may go where ([SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 5) | Have a second copy elsewhere |
| `src/server/food/receipts.ts` | What a save leaves behind, repeats, "Did it save?" | Keep a meal |
| `src/server/food/providers/usda.ts` | Turn a question into USDA's form, and USDA's answer into our own shape | Know who is asking |
| `src/server/food/providers/fatsecret.ts` | The same for FatSecret. Also its token, and dropping nutrition | Know who is asking. Ask for barcodes. Write anything down |
| `src/server/food/offers.ts` | Decide which service to **offer** ([CATALOGUE.md](CATALOGUE.md), section 8). Holds our list of chain names | Contact anyone |
| `src/server/food/own-copy.ts` | Read the small list | Cause an outside request. Read what other people searched |
| `src/server/food/lists.ts` | Save and read one account's own USDA lists | Store typed words. Accept FatSecret |
| `src/server/food/search.ts` | Put quick and wider search together, page by page. Decide what the answer covers | |
| `src/server/food/detail.ts` | One food, its sizes and weights | |
| `src/server/food/signed.ts` | Sign and check a food's facts, and page markers. Change of keys | |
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
| Nothing in `src/server/food/` writes with anything but `srv_food_…` | One way in. `srv_food_tx` is `srv_tx`, without food names in the database's error log |
| Only `keep.ts` names the forbidden destinations | One list to audit |
| No file writes words, names or answers to `console` | |

## 3. What is reused

| Already in the app | Used for |
|---|---|
| `route()` | Sign-in, plan checks, request checks, save keys, error shape |
| `ctx.commit()` and `srv_tx` | Every personal save: all of it, or none. Also permissions |
| `featureOff()` and the settings check | Deployment switches |
| `staleReportOps` | Marking reports out of date after a change |
| `loadUser`, `resolveTime` | Time zones and "now" |
| The export and account deletion | New tables join them |
| The 5,212 everyday names and the 30 dish names | The start of the small list |
| `isProTestAccount` pattern | Naming the made-up accounts for the `test` setting |

### Existing files that Phase 2 has to change

The exact list, with the reason and the milestone of each, is in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md), section 4.

**Not changed:** everything in `src/lib/domain/` (exposure, insights, meal timing, experiments, reports), sign-in, onboarding, symptom logging, navigation, billing, reminders,
`src/server/reports.ts`, and all style files. Files under `src/components/` belong to GPT Astra's work.

## 4. Every way out

All requests go through `gateway.ts`. The 17 paths, with what leaves and what is counted, are in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 8.

| Order | Check | If it fails |
|---:|---|---|
| 1 | `BLOAT_FOOD_LOGGING` is `1`, and the service is one we have code for | off |
| 2 | The setting of **this** service: `test` lets named made-up accounts through. `1` also needs the clearance recorded for this service | off |
| 3 | Its key is set | off |
| 4 | The words pass the privacy filter, or the food number has the right form | words not sent |
| 5 | For FatSecret: a valid sign-in token, fetched now if needed | unavailable |
| 6 | **In the database, in one step:** switch, licence, clean-up, country, permission, revision, pause, the person's limit, the service's limits. A yes is written down with its last moment | the reason |
| 7 | Is the yes younger than one second, on two clocks: running time and time of day? | Asked again |
| 8 | Connecting: one fixed address, one new connection, no redirects, 2.5 or 1.5 seconds | |
| 8b | **After connecting, directly before the words are written: is the yes still younger than one second?** | The line is closed. Nothing was sent. Asked again |
| 9 | After the answer: the note of the open request goes. Is the permission still the same? | The answer is dropped |

A repeat, a second try, a further page and a look-up start again at step 4 or 5. **Tried on 29 December 2026** against the trial database with pretend services: 52 of 52 checks passed. A frozen server: 0 of 30 sent late.

`BLOAT_USDA_LIVE=1` is not enough by itself on purpose. The app already uses this pattern for AI: a second setting names the
clearance. **Until the clearances are recorded, real people's words cannot leave, even by mistake.**

## 5. Main flows

| Flow | Steps |
|---|---|
| Allowing a service | The notice, a tap, one save. Nothing is searched |
| Quick search | Own foods and the small list, then rank, then answer. Always `searched: "own_copy"`, with offers |
| Wider search at USDA | Does **this person** hold the list already? If not: the door, then USDA, then clean, rank, **save the list for this person**, then answer from that list |
| Wider search at FatSecret | The door, then the answer. Nothing is saved |
| The other service | Only offered. A new tap starts a new search |
| Further rows | From the person's own list. If its next 50 records are not held yet: the door again, and the new rows go below the old ones |
| Choosing a food | The facts we hold. More from the service only after a tap |
| Saving a meal | For each item: the signed copy, or the person's earlier item, or our own list, or just the name. Then one save, with a small receipt |
| Repeating a save | All checks again, then the record as it is now |
| Changing a meal | Items are matched by their id. Items from older tabs are matched by name only when there is no doubt |
| Saved meal | Read with everything in it, then sent to `POST /v1/meals` unchanged |

**The list is saved before the answer goes out.** It costs about 50 ms (measured in memory). In return, every page a person
reads comes from one fixed list, so rows never move or repeat. If saving fails, the first rows still show. Reading on may then need a new search.

## 6. Decisions behind this design

| Choice | Instead of | Why |
|---|---|---|
| Lists of one account | One cache for everybody | A shared cache tells one person what another searched (sec H-01). It costs more USDA requests |
| No shared store of USDA records found by searches | Keeping them for 90 days | The same reason. Less to keep, less to delete |
| The database decides on every request, in one step | Checks spread over the code | Permission, revision and limits cannot change between two checks |
| The door writes only after a second look at the clock, over Node's own `https.request` | `fetch()` | Between connecting and writing a server can stand still. `fetch()` gives no moment to look there |
| The other service is offered | Asked automatically | The person decides who gets the words (sec H-02) |
| A job in the database deletes every hour | Deleting at the next search | Without searches nothing was deleted (sec H-03) |
| A signed copy of the food travels with the row | Looking the food up again when saving | The meal keeps what the person saw. No outside request while saving |
| Whole pages of 50 records are kept | The first 20 rows | Further rows were impossible |
| Limits count the last 60 minutes | A clock hour | Around a full hour, the old plan could send almost twice the limit |
| An older tab is asked to reload when two items share a name and differ | Taking the first one with that name | The old rule gave items another product's brand |
| Every record stays its own choice | One row that hides its records | In 61% of the rows with several records, the ingredient lists differ |

## 7. A third service, one day

It would need one adapter file, one row in `food_providers`, its own permission and notice, its own column of rules in `keep.ts`, and **a new contract version**. Older screens would see it as
`source: "other"` and show nothing of it.

## 8. What was tried, and what was not

| Tried outside this repository, with made-up data | Result |
|---|---|
| The whole database design, after the app's 12 real migrations, on PostgreSQL 17 | 235 checks passed, 0 failed (29 December) |
| 50 real connections at once | 17 of 17 (29 December) |
| 320 withdrawals with a request under way | No word after "withdrawn" (29 December) |
| A server process frozen 30 times while a request is under way | 0 sent late. The way of before: 12 (29 December) |
| The findings of the independent review as tests. Every way a name can come in. Hidden characters | 85 of 85, 32 of 32, 15 of 15 (30 December) |
| Applying, undoing, logs, hourly clean-up | 16 of 16 (29 December) |
| Names, their origin, credits, withdrawing while switched off | 46 of 46 (29 December) |
| The door to outside services, against that database | 52 of 52 (29 December) |
| Signed references | 42 of 42 (26 December) |
| Saving, repeating, request checks, spreadsheet text | 40 of 40 (26 December) |
| The contract and 162 samples | 888 of 888 (29 December) |
| The FatSecret adapter, with made-up answers | 29 of 29 (again on 26 December) |
| The rule for older tabs, 200,000 random edits | No item got another product's details (again on 26 December) |
| The app's own analysis code on old-style and new-style meals | 56,000 results compared, 0 different (again on 26 December) |

**Not tried:** the hosted database, `pg_cron` itself, real speed, a browser, and any app code, because none exists. PostgreSQL 17 ran as a throwaway program on this computer
([LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md)). The tests that count are in [QA-GATE.md](QA-GATE.md) and run in Phase 2.
