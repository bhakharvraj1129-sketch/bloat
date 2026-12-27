# Food logging V1: milestones and files of Phase 2

Third version, 26 December 2026. **A proposal. Phase 2 has not started, and the implementation branch does not exist.** The feature stays switched off through all ten milestones.

## 1. Before the first line of code

| Needed | From | State |
|---|---|---|
| Acceptance of the architecture, database and contract | Technical coordinator | Open |
| Acceptance of `food-2` ([CONTRACT-DELTA.md](CONTRACT-DELTA.md)) | GPT Astra and the coordinator | Open |
| Acceptance of the six security designs ([SECURITY-DESIGN.md](SECURITY-DESIGN.md)) | Security agent | Open |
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
| 1 | Local database foundation, migrations and access controls | FL-06, FL-07 and FL-13 copied into the root `DECISIONS.md`. The three migrations, locally. Real parallel connections | sec H-01, H-02, H-03, M-02, M-04, M-07 (database part) | All existing tests pass unchanged. The 169 trial checks pass on PostgreSQL 17. Parallel tests SEC-07, SEC-08, SEC-11. Undo works |
| 2 | Shared contract types and pure rules | `src/lib/food/`: contract, words, rank, units. Drafts and serializing with Astra | sec L-02 | 123 samples pass against the real shapes. The order of results is the same as in [BENCHMARK.md](BENCHMARK.md), Part 3 |
| 3 | Local catalogue, own foods and saved meals | The small list, quick search, home, own foods, favorites, saved meals | sec H-01 (search part), M-07 | Two accounts cannot reach or influence each other. No outside request in any test |
| 4 | Existing meal calls, revisions and ingredients | Saving, reading, changing, older tabs, receipts, "Did it save?". The two faults in today's code | sec H-04, H-05, H-07, M-03, M-06, M-07 | Every existing meal test passes in both positions of the switch. SEC-10, SEC-11 |
| 5 | Restaurant meal builder | Parts, groups, amounts, left out | | The Chipotle example. A part not picked stays unknown. No double counting (FL-09) |
| 6 | Permission, **pretend USDA and pretend FatSecret** | Permissions, the door, both adapters, lists, paging, offers | sec H-02, H-06, M-01, M-02, M-08, L-01 | SEC-01 to SEC-09, SEC-12, SEC-13, SEC-16. Not one real request |
| 7 | Reusable screens by GPT Astra | Section 5. Works in today's app and in the later design | sec H-02, H-06 (screen part), L-02 | The states of [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md). SEC-15, SEC-19 |
| 8 | How long, what is logged, and safe saving | Clean-up with a moved clock, marker search through all logs, export, spreadsheet text, account deletion | sec H-03, H-07, M-05, M-03 | SEC-06, SEC-10, SEC-14, SEC-17, SEC-18 |
| 9 | The whole regression and accessibility test | Everything in [QA-GATE.md](QA-GATE.md), with the switch off and on | sec L-03 | Every "Must" that needs no real service passes. SEC-20 |
| 10 | Independent security audit of the code | The security agent, not Claude Code | All 18 | They close findings one by one, with evidence. Nobody else can |

```mermaid
flowchart LR
  M1[1 Database] --> M2[2 Contract and rules] --> M3[3 List and own foods] --> M4[4 Meals] --> M5[5 Builder] --> M6[6 Permission, pretend services] --> M7[7 Screens] --> M8[8 Privacy checks] --> M9[9 Whole test] --> M10[10 Audit]
```

Astra can build against the [samples](fixtures/README.md) from milestone 2 on, and connect to 3, 4, 5 and 6 as each is accepted.

### Gates after that. Each needs its own yes from the founder

| Gate | Also needs |
|---|---|
| A. The migrations on `bloat-test`, with the hourly job | FL-34, the log settings read |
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

### New

| Files | Milestone |
|---|---:|
| `supabase/migrations/<time>_food_people_and_meals.sql`, `<time>_food_lookup.sql`, `<time>_food_clock.sql` | 1 |
| `src/lib/food/contract.ts`, `words.ts`, `rank.ts`, `units.ts` | 2 |
| `src/server/food/own-copy.ts`, `search.ts`, `detail.ts`, `personal.ts`, `builder.ts`, `offers.ts` | 3, 5 |
| `src/server/food/meal-details.ts`, `receipts.ts`, `keep.ts` | 4 |
| `src/server/food/switches.ts`, `privacy.ts`, `permissions.ts`, `gateway.ts`, `lists.ts`, `signed.ts`, `label-groups.ts` | 6 |
| `src/server/food/providers/usda.ts`, `providers/fatsecret.ts` | 6 |
| `src/app/v1/foods/search/route.ts`, `detail/route.ts`, `home/route.ts`, `custom/route.ts`, `custom/[id]/route.ts`, `favorites/route.ts`, `favorites/[id]/route.ts`, `saved-meals/route.ts`, `saved-meals/[id]/route.ts`, `builder/route.ts` | 3, 5 |
| `src/app/v1/foods/search/live/route.ts`, `permissions/route.ts`, `permissions/[provider]/route.ts` | 6 |
| `content/food-names/chain-names.json`, `content/food-names/chain-items.json`, `content/food-builder.json` | 3, 5 |
| `scripts/build-food-list.mjs`, `scripts/food-parallel.mjs` (tests with many connections) | 1, 3 |
| `tests/unit/food-rules.test.ts`, `food-contract.test.ts`, `food-signed.test.ts` | 2, 6 |
| `tests/api/food-people.test.ts`, `food-meals.test.ts`, `food-permission.test.ts`, `food-gateway.test.ts`, `food-retention.test.ts`, `food-privacy.test.ts` | 3 to 8 |

### Existing files, with the smallest change

| File | Change | Why | Milestone | With the switch off |
|---|---|---|---:|---|
| `src/server/http.ts` | New options for a route: size, origin and kind of a request; receipt instead of a full answer; the receipt is read **after** plan, feature and country | sec H-07, M-03, M-06 | 4 | Only routes that ask for it change. **The other routes need FL-31** |
| `src/app/v1/commands/[key]/route.ts` | Reads `route` | sec H-07 | 4 | Without `route`, as today |
| `src/server/meals.ts` | `mealItemInput` gets the optional fields. `mealItemRows` asks `meal-details` what to keep | The feature | 4 | The fields are refused, as today |
| `src/app/v1/meals/route.ts` | The fields. **The ingredient state is decided before the write** | sec H-05 | 4 | **Changes:** the stored state becomes right |
| `src/app/v1/meals/[id]/route.ts` | The fields. New `GET` | The feature | 4 | `GET` answers 404 |
| `src/app/v1/meals/[id]/food-groups/route.ts` | Revision inside the save. Whole-meal answers by their own number. Reports marked | sec H-04 | 4 | **Changes:** no answer is lost any more |
| `src/app/v1/meals/[id]/ingredients/route.ts` | No saved recipe from a meal named by FatSecret | sec H-06 | 6 | Same |
| `src/app/v1/meals/recalled-check/route.ts` | Leaves out meals named by FatSecret | sec H-06 | 6 | Same |
| `src/server/userdata.ts`, `src/app/v1/days/[date]/route.ts` | The new facts and credits | The feature | 4 | Same answer as today |
| `src/app/v1/me/state/route.ts` | `food_logging` | The feature | 6 | Field missing |
| `src/server/export.ts` | Five more tables, withheld fields, safe spreadsheet text | sec H-06, M-05 | 8 | **Changes:** empty tables, safe text |
| `src/server/env.ts`, `scripts/check-preview-settings.mjs` | The new settings | The feature | 6 | |
| `tests/api/privacy.test.ts`, `tests/api/export-complete.test.ts` | The new tables are added to the lists they check | Both tests must cover them | 1, 8 | |
| `DECISIONS.md`, `PROGRESS.md`, `TEST_RESULTS.md` | Records | The project's rules | 1 on | |

**Three files behave a little differently with the switch off:** the stored ingredient state becomes right, no ingredient answer is lost any more, and the export has safe spreadsheet text and some empty tables.
The first two correct faults of today. All three should be accepted by name before their milestone.

## 5. Frontend files (GPT Astra)

Taken from Astra's UI-3 review. Astra decides on the details.

| New | Existing |
|---|---|
| `src/lib/domain/food-logging/draft.ts`, `serialize.ts`, `retention.ts` | `src/components/today/types.ts` |
| `src/lib/client/food-logging/api.ts`, `availability.ts`, `use-food-search.ts`, `use-food-library.ts`, `use-meal-draft.ts`, `use-provider-permissions.ts` | `src/components/today/meal.tsx` |
| `src/components/food-logging/food-flow.tsx`, `find-food.tsx`, `food-detail.tsx`, `meal-builder.tsx`, `food-library.tsx`, `meal-summary.tsx`, `provider-permissions.tsx`, `source-credit.tsx`, `food.module.css` | `src/components/today/meal-items.tsx` |
| `tests/unit/food-logging.test.ts`, `tests/api/food-logging.test.ts`, `tests/e2e/food-logging.spec.ts`, `food-logging-visual.spec.ts` | `src/app/(app)/day/[date]/day.tsx` |
| | `src/lib/wording.ts` (fixed texts, with the founder's yes) |
| | Only if needed: `src/components/today/log-surface.tsx`, `src/lib/client/api.ts` |
| | With its own public approval: `src/components/silver/home/silver-home.tsx` (the credit that is open without sign-in) |

`src/lib/food/contract.ts` and `units.ts` belong to Claude Code. Both sides use the same file. The two lists of files do not overlap.

## 6. What stays as it is

One diary, and today's quick typed meal. No change to sign-in, onboarding, bloating, symptoms, reports, navigation, billing, reminders, global styles or the design. The screens are
built as modules that work in today's app and in a later design. With the switch off, every workflow of today is the same, apart from these three.

## 7. What could stop the work

| Risk | Then |
|---|---|
| An existing test needs a change | Stop. Show it to the founder. Do not change the test quietly |
| `pg_trgm` or `pg_cron` is not available on the hosted project | Another way for "Did you mean…", or for the clock. Without a clock, no outside requests |
| A parallel test shows a lost count or a deadlock | Milestone 1 is not done. The design comes back first |
| FatSecret does not answer, or says no | It stays off. Restaurants use Build a meal and older items |
| The new design changes a screen's needs | The contract is discussed first, then the code |

## 8. Is it ready to be built?

| Part | Ready? | Why |
|---|---|---|
| Milestones 1 to 6, with pretend services | **Once accepted and authorized** | Designed, and tried with made-up data |
| Milestone 7 | Once `food-2` is accepted by Astra | UI-3 is approved by the founder |
| Either service for real people | **No** | Clearances, audit, FatSecret's answers |

**What blocks the start is acceptance and authorization, not missing knowledge.**
