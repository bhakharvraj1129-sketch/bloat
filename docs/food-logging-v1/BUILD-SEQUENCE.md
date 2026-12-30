# Food logging V1: milestones and files of Phase 2

Fifth version, 30 December 2026, after the independent review and its check. **A proposal. Phase 2 has not started, and the implementation branch does not exist.** The feature stays switched off through all ten milestones.

## 1. Before the first line of code

| Needed | From | State |
|---|---|---|
| Acceptance of the architecture, database and contract | Technical coordinator | Open |
| Acceptance of `food-2` ([ACCEPTANCE.md](ACCEPTANCE.md)) | GPT Astra and the coordinator | Astra: **with conditions**, answered on 29 December. Final yes open |
| Acceptance of the six security designs ([SECURITY-DESIGN.md](SECURITY-DESIGN.md)) and of the changes since ([SECURITY-DELTA.md](SECURITY-DELTA.md)) | Independent reviewer | **Conditional pass for isolated development,** 29 December. **The five corrections C1 to C5 were checked and are met in the plan.** They have to be shown again on the built code in milestones 1, 2, 4 and 6 |
| The end of the planning freeze (FL-01), and the yes for Phase 2 | Founder | Open |

## 2. The branch (a proposal)

| Topic | Proposal |
|---|---|
| Name | `feature/food-logging-v1-implementation` |
| Starts from | `6a06657be5e1ae3be35084a671b4e89b11853f19`, the last approved app version, on `claude/bloat-software-build-uxzoru` and `claude/bloat-redesign-silver`. **Check again on the day.** If the app has moved, start from the newest approved version and repeat the checks of [current-state.md](current-state.md) |
| How the plans come along | The accepted state of `docs/food-logging-v1/` is copied from this planning branch by its commit number, as the first commit, and nothing else. The commit message names that number. A comparison must show the folder identical and no other file changed |
| Why not go on here | This branch holds plans only. Its history proves that. Keeping code out keeps the proof |
| Pushing | It must not start the publishing workflow. [deploy-safety.md](deploy-safety.md) explains why this branch cannot. **The same check has to be repeated for the new name before the first push** |
| Merging | Not planned here. It needs its own yes |

**It is not created in Phase 1.**

## 3. The ten milestones

Each ends with something that can be shown. The next one starts when the one before is accepted.

| # | Milestone | Main work | Findings of the review it answers | Done when |
|---:|---|---|---|---|
| 1 | Local database foundation, migrations and access controls | FL-06, FL-07 and FL-13 copied into the root `DECISIONS.md`. The three migrations, locally. Real parallel connections | sec H-01, H-02, H-03, M-02, M-04, M-07 (database part) | **C1, C2 and N-1 shown on the built code.** All existing tests pass unchanged. The 235 trial checks, and the 85 of the independent review's findings, pass on the local Supabase stack, as they did on a plain PostgreSQL 17 ([LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md)). Parallel tests SEC-07, SEC-08, SEC-11, P-24. The steps after a restored backup (P-23). New functions run without superuser rights. Undo works |
| 2 | Shared contract types and pure rules | `src/lib/food/`: contract, words, rank, units. Drafts and serializing with Astra | sec L-02 | **C3 and C5 shown on the built code. `food-2` is frozen once Astra and the coordinator have said yes,** Astra also to `title_foods` by name. 162 samples pass against the real shapes. Hidden characters are refused in every text (P-22). The order of results is the same as in [BENCHMARK.md](BENCHMARK.md), Part 3 |
| 3 | Local catalogue, own foods and saved meals | The small list, quick search, home, own foods, favorites, saved meals | sec H-01 (search part), M-07 | Two accounts cannot reach or influence each other. No outside request in any test |
| 4 | Existing meal calls, revisions and ingredients | Saving, reading, changing, older tabs, receipts, "Did it save?", names and credits on old and new screens. The two faults in today's code | sec H-04, H-05, H-07, M-03, M-06, M-07 | Every existing meal test passes in both positions of the switch. SEC-10, SEC-11. Every way a name can come in (C-20, C-21) |
| 5 | Restaurant meal builder | Parts, groups, amounts, left out | | The Chipotle example. A part not picked stays unknown. No double counting (FL-09) |
| 6 | Permission, **pretend USDA and pretend FatSecret** | Permissions, also withdrawing while switched off, the door, both adapters, lists, paging, offers | sec H-02, H-06, M-01, M-02, M-08, L-01 | **C4 shown on the built code.** SEC-01 to SEC-09, SEC-12, SEC-13, SEC-16, and P-19 with two servers and a frozen one. No name goes to the AI service, over either route. Not one real request |
| 7 | Reusable screens by GPT Astra | Section 5. Works in today's app and in the later design | sec H-02, H-06 (screen part), L-02 | The states of [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md). SEC-15, SEC-19 |
| 8 | How long, what is logged, and safe saving | Clean-up with a moved clock, marker search through all logs, export with its new version, spreadsheet text, account deletion | sec H-03, H-07, M-05, M-03 | SEC-06, SEC-10, SEC-14, SEC-17, SEC-18 |
| 9 | The whole regression and accessibility test | Everything in [QA-GATE.md](QA-GATE.md), with the switch off and on | sec L-03 | Every "Must" that needs no real service passes. SEC-20 |
| 10 | Independent security audit of the code | Not Claude Code. The independent reviewer of 29 December was a Claude model too, and recommends **a reviewer who is neither** | All 18 | They close findings one by one, with evidence. Nobody else can |

```mermaid
flowchart LR
  M1[1 Database] --> M2[2 Contract and rules] --> M3[3 List and own foods] --> M4[4 Meals] --> M5[5 Builder] --> M6[6 Permission, pretend services] --> M7[7 Screens] --> M8[8 Privacy checks] --> M9[9 Whole test] --> M10[10 Audit]
```

Astra can build against the [samples](fixtures/README.md) from milestone 2 on, and connect to 3, 4, 5 and 6 as each is accepted.

### Gates after that. Each needs its own yes from the founder

| Gate | Also needs |
|---|---|
| A. The migrations on `bloat-test`, with the hourly job | FL-34, the log settings read, and the steps for logs in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 6. RV-09, as a security workstream of its own |
| B. The small list there | |
| C. A preview with the switch on, made-up accounts only | The settings check of the Preview workflow |
| D. Real requests to USDA, made-up accounts | |
| E. Real requests to FatSecret, made-up accounts, from a registered address | FL-27 |
| F. Label suggestions | 200 labels checked by people (FL-22) |
| G. Real people's words to USDA | USDA's clearance (FL-16), findings closed that block it, FL-23 |
| H. Real people's words to FatSecret, in the US | FatSecret's clearance (FL-25), answers to questions 1, 3, 7, 8 and 9, FL-32, FL-27, FL-29 |
| I. Release | FL-12, legal and privacy review |

**H can be left out.** Food logging works without FatSecret, with weaker restaurants. **G can be left out too.** Then only our own list is searched.

## 4. Backend files (Claude Code)

**Checked again on 29 December against the app's code at `6a06657`.** Every existing file below was opened. New code goes into its own folder wherever it can.

### New

| Files | Milestone |
|---|---:|
| `supabase/migrations/<time>_food_people_and_meals.sql`, `<time>_food_lookup.sql`, `<time>_food_clock.sql` | 1 |
| `src/lib/food/contract.ts`, `words.ts`, `rank.ts`, `units.ts` | 2 |
| `src/server/food/own-copy.ts`, `search.ts`, `detail.ts`, `personal.ts`, `builder.ts`, `offers.ts` | 3, 5 |
| `src/server/food/meal-details.ts`, `present.ts` (names, credits, quick picks), `receipts.ts`, `keep.ts` | 4 |
| `src/server/food/switches.ts`, `privacy.ts`, `permissions.ts`, `gateway.ts`, `lists.ts`, `signed.ts`, `label-groups.ts` | 6 |
| `src/server/food/clean.ts`: hidden characters, and the last check before every call of food code to the database | 2 |
| `src/server/food/providers/usda.ts`, `providers/fatsecret.ts` | 6 |
| `src/app/v1/foods/search/route.ts`, `detail/route.ts`, `home/route.ts`, `custom/route.ts`, `custom/[id]/route.ts`, `favorites/route.ts`, `favorites/[id]/route.ts`, `saved-meals/route.ts`, `saved-meals/[id]/route.ts`, `builder/route.ts` | 3, 5 |
| `src/app/v1/foods/search/live/route.ts`, `permissions/route.ts`, `permissions/[provider]/route.ts` | 6 |
| `content/food-names/chain-names.json`, `content/food-names/chain-items.json`, `content/food-builder.json` | 3, 5 |
| `scripts/build-food-list.mjs`, `scripts/food-parallel.mjs` (tests with many connections) | 1, 3 |
| `tests/unit/food-rules.test.ts`, `food-contract.test.ts`, `food-signed.test.ts` | 2, 6 |
| `tests/api/food-people.test.ts`, `food-meals.test.ts`, `food-permission.test.ts`, `food-gateway.test.ts`, `food-retention.test.ts`, `food-privacy.test.ts` | 3 to 8 |

### Existing files: required

| # | File | The smallest change | Why it cannot be avoided | Milestone | With the switch off |
|---:|---|---|---|---:|---|
| 1 | `src/server/http.ts` | New options for a route: size, origin and kind of a request, the contract's name, a receipt instead of a full answer. The receipt is read **after** plan, feature and country. Hidden characters in body, address and field names are refused for routes that ask for it | sec H-07, M-03, M-06. All routes run through it | 4 | Only routes that ask for it change. **The others need FL-31** |
| 2 | `src/app/v1/commands/[key]/route.ts` | Reads `route`. Without it: today's answer only if one save has the key | sec H-07, B3 | 4 | As today, except with two saves under one key |
| 3 | `src/server/meals.ts` | `mealItemInput` gets the optional fields. `mealItemRows` asks `meal-details` what to keep | The one place that writes items | 4 | The fields are refused, as today |
| 4 | `src/app/v1/meals/route.ts` | The fields. **The ingredient state is decided before the write.** No saved recipe named by FatSecret. `dish_entry_text` is emptied for such a meal | sec H-05, H-06 | 4 | **Changes:** the stored state becomes right |
| 5 | `src/app/v1/meals/[id]/route.ts` | The fields. New `GET`. Foods are changed in place, and names that come back are matched | B2 | 4 | `GET` answers 404. **Matching stays active** |
| 6 | `src/app/v1/meals/[id]/food-groups/route.ts` | Revision inside the save. Whole-meal answers by their own number. Reports marked | sec H-04 | 4 | **Changes:** no answer is lost any more |
| 7 | `src/app/v1/meals/[id]/ingredients/route.ts` | No saved recipe from a meal named by FatSecret | sec H-06. Without it, a recipe with the neutral name could be made | 4 | Same |
| 8 | `src/app/v1/days/[date]/route.ts` | One call of `present.ts`. It also leaves the new column out for old screens | B2, B4 | 4 | Old screens: exactly today's fields |
| 9 | `src/app/v1/me/state/route.ts` | One call of `present.ts` for "Today so far", and `food_logging` | B2, B4 | 4, 6 | Same |
| 10 | `src/server/today.ts` | One line: the quick picks get the person's own names only | B2 | 4 | The same picks as today for everybody without FatSecret meals |
| 11 | `src/server/export.ts` | Six more tables, withheld facts, safe spreadsheet text | sec H-06, M-05 | 8 | **Changes:** empty tables, safe text |
| 12 | `src/server/env.ts` | The new settings | | 6 | |
| 13 | `scripts/check-preview-settings.mjs` | The new settings must be off | | 6 | |
| 14 | `src/app/v1/food-suggestions/route.ts` | Refuses a name that comes from a food service, before anything goes to the AI service | sec H-06. Until 29 December only the screen saw to it (RV-13) | 6 | Same |

### Existing files: optional

| File | Change | If it is left out |
|---|---|---|
| `src/app/v1/meals/recalled-check/route.ts` | Leaves out meals with the neutral name | Nothing leaks. The person could be asked about "Meal with a hidden name" |

### Files the independent review named (FL-36)

**None of them is on the required list, and none may be touched without the founder's yes.** For each one: a yes, or a written "left out".

| File | Why | Our recommendation | If it is left out |
|---|---|---|---|
| `src/app/v1/food-suggestions/ingredient/route.ts` | **A second way to the AI service.** It sends any typed name. Number 14 above covers only the first | **Yes,** milestone 6. The same small check | FatSecret's names could reach the AI service this way. Then FatSecret stays off for real people |
| `tests/api/export-complete.test.ts`, `tests/api/slice-a-account.test.ts`, `tests/e2e/core.spec.ts` | They expect the export's version `bloat-export-2` | **Yes,** milestone 8: one value in each. Nothing else in them | The export keeps its version, although it has new tables. Or the export is not extended, and a person's data is missing in it |
| `src/app/v1/dishes/route.ts` | Saves a recipe under any name, and does not ask where it is from. No screen of today uses this save | **Yes,** milestone 4. It refuses the name of a logged FatSecret food | A direct call could make a recipe with such a name. No screen does |
| `src/app/v1/account/delete/route.ts` | A request under way can end up to about four seconds after "deleted" (IR-08). **And the deletion itself can fail** if a permission changes in the same instant (N-2). Today's app has the second fault too, with a changed meal | **Yes, if FL-35 is a yes** | FL-35 |
| `package.json` | A database package for tests with many connections | **No.** The rehearsal used a small helper of our own. It can live in `scripts/` | Nothing is missing |
| `.github/workflows/preview.yml` | The publishing checks with food logging switched on | **Not now.** Only at gate C, with its own yes | The checks run with the switch off, as the preview does |
| `src/server/supabase.ts`, `src/server/db.ts` | A database role of its own for the server (RV-09) | **Not in food logging.** A security workstream of its own, before real people | The secret stays an argument of every call |

### Looked at, and not changed

| File | Why not |
|---|---|
| `src/lib/domain/recent-foods.ts` | Its rule stays. `src/server/today.ts` gives it the person's own names only. Tried with the file as it is |
| `src/server/userdata.ts` | `present.ts` reads the new facts itself. This was on the earlier list, and is not needed |
| `src/server/history.ts`, `src/app/v1/history/route.ts` | They hold no meal names |
| `src/server/reports.ts`, the PDF files, `meal-lag.ts`, `insights.ts` | They count and compare groups. They show no food names |
| `src/server/ai/` | It gets only what a route or screen gives it, and that is neutral |

**Records and tests:** `DECISIONS.md`, `PROGRESS.md`, `TEST_RESULTS.md` by the project's rules. `tests/api/privacy.test.ts` gets the new tables in the list it checks. **"All existing tests pass unchanged" holds up to milestone 7.** In milestone 8 the export gets its new version, and the three tests above change with it, if the founder says yes.

**Three files behave a little differently with the switch off:** the stored ingredient state becomes right, no ingredient answer is lost any more, and the export has safe spreadsheet text and some empty tables.
The first two correct faults of today. All three should be accepted by name before their milestone.

## 5. Frontend files (GPT Astra)

From Astra's UI-3 review and the points of integration in the review of `food-2`. **Astra decides on the details.** The question for each file was: can a module of its own do it?

### New

| Files |
|---|
| `src/lib/domain/food-logging/draft.ts`, `serialize.ts`, `retention.ts` |
| `src/lib/client/food-logging/api.ts`, `availability.ts`, `use-food-load.ts`, `use-food-save.ts`, `use-food-search.ts`, `use-food-library.ts`, `use-meal-draft.ts`, `use-provider-permissions.ts` |
| `src/components/food-logging/food-flow.tsx`, `find-food.tsx`, `food-detail.tsx`, `meal-builder.tsx`, `food-library.tsx`, `meal-summary.tsx`, `provider-permissions.tsx`, `source-credit.tsx`, `food.module.css` |
| `tests/unit/food-logging.test.ts`, `tests/api/food-logging.test.ts`, `tests/e2e/food-logging.spec.ts`, `food-logging-visual.spec.ts` |

### Existing files: required

| # | File | The smallest change | Why it cannot be avoided |
|---:|---|---|---|
| 1 | `src/lib/client/api.ts` | One optional field, `headers`, passed on to the request | The contract's name goes there. A second copy of this file would not be counted in "saves in flight", so a reload could lose an answer |
| 2 | `src/components/today/types.ts` | The new optional fields | Today and "Add meal" share these types |
| 3 | `src/components/today/meal.tsx` | Opens the food flow. It does not send a name that was filled in from a food to the AI check | The entry point |
| 4 | `src/app/(app)/day/[date]/day.tsx` | Shows amounts and `source-credit.tsx`. Loads with `use-food-load.ts` | It draws the day for the day page, Today and History |
| 5 | `src/app/(app)/today/today.tsx` | Two loads changed to `use-food-load.ts`. The credit beside "Today so far" | Without it, such a meal has its neutral name there |
| 6 | `src/app/(app)/history/history.tsx` | One load changed: the day that opens inside History | The same. The list of days itself holds no names |
| 7 | `src/app/(app)/me/me.tsx` | **One line in "Privacy & data":** `provider-permissions.tsx`, with "Stopping…" and "Withdrawn" | B1. Withdrawing needs a place that exists while food logging is off. **This file was not on Astra's list** |
| 8 | `src/lib/wording.ts` | The fixed texts, with the founder's yes | The project keeps fixed wording there |

### Existing files: optional

| File | What it would add | If it is left out |
|---|---|---|
| `src/lib/client/hooks.ts` | Loading and saving with a contract inside the shared hooks | `use-food-load.ts` and `use-food-save.ts` do it. **Recommended: leave it out** |
| `src/components/today/meal-items.tsx` | Numbers of the foods inside today's item editor | Two foods with the same name give "Reload this day" instead of a save |
| `src/components/today/log-surface.tsx` | Focus and motion for inner steps | As Astra decides |
| `src/app/(app)/review/[date]/review.tsx`, `src/components/day-timeline.tsx`, `src/app/(app)/upgrade/upgrade.tsx`, `src/app/(app)/meal/recall/recall.tsx` | Real names and credits there too | They show the neutral name. Safe |

**With its own public approval:** `src/components/silver/home/silver-home.tsx`, for the credit that is open without sign-in.

`src/lib/food/contract.ts` and `units.ts` belong to Claude Code. Both sides use the same file. The two lists of files do not overlap.

**In total: 14 required and 1 optional file in the backend, 8 required and 7 optional files in the frontend, and 1 with its own approval.** Nothing of this was changed in the app.

## 6. What stays as it is

One diary, and today's quick typed meal. No change to sign-in, onboarding, bloating, symptoms, reports, navigation, billing, reminders, global styles or the design. The screens are
built as modules that work in today's app and in a later design. With the switch off, every workflow of today is the same, apart from these three.

## 7. What could stop the work

| Risk | Then |
|---|---|
| An existing test needs a change, other than the three named in section 4 | Stop. Show it to the founder. Do not change the test quietly |
| `pg_trgm` or `pg_cron` is not available on the hosted project | Another way for "Did you mean…", or for the clock. Without a clock, no outside requests |
| A parallel test shows a lost count or a deadlock | Milestone 1 is not done. The design comes back first |
| FatSecret does not answer, or says no | It stays off. Restaurants use Build a meal and older items |
| The new design changes a screen's needs | The contract is discussed first, then the code |

## 8. Is it ready to be built?

| Part | Ready? | Why |
|---|---|---|
| Milestones 1 to 6, with pretend services | **Once accepted and authorized** | Designed, and tried with made-up data. The independent review passed them **with conditions** (C1 to C5) |
| Milestone 7 | Once `food-2` is accepted by Astra | UI-3 is approved by the founder |
| Either service for real people | **No** | Clearances, audit, FatSecret's answers |

**What blocks the start is acceptance and authorization, not missing knowledge.**
