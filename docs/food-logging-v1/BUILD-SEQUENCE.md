# Food logging V1: the order of the backend work

Written on 24 December 2026. **A proposal for Phase 2. It has not started.** Each step ends with something that can be tested. The
feature stays switched off until step 11.

## Before the first line of code

| Needed | From | State |
|---|---|---|
| The yes for Phase 2 | Founder | Open |
| Acceptance of the architecture, database and contract | Technical coordinator | Open |
| Review of the design, before the code | Security agent | Open |
| Agreement to the contract, with the two changes named in [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md) section 15 | GPT Astra and the coordinator | Open |
| Where the work happens: a new branch from the latest approved app, not this planning branch | Founder and coordinator | Open |

FL-16 (real people's words to USDA) is **not** needed to start. It is needed before real people use the wider search.

## Steps

| # | Step | Needs | Done when |
|---:|---|---|---|
| 1 | Copy FL-06, FL-07 and FL-13 into the root `DECISIONS.md`, and the plan into `PROGRESS.md` | Phase 2 | Founder agrees with the wording |
| 2 | The two migrations, locally | 1 | All existing tests pass unchanged. [MIGRATION-PLAN.md](MIGRATION-PLAN.md) section 2, steps 1 to 5 |
| 3 | `contract.ts`, `units.ts`, `words.ts`, `rank.ts`, `switches.ts` | 1 | The samples pass against the real code. The benchmark gives the same order as [BENCHMARK.md](BENCHMARK.md), Part 3 |
| 4 | The small list: a build script, weights, chain items with their year | 2, 3 | About 5,400 foods loaded locally. No "Quantity not specified" lines |
| 5 | Quick search, one food, home | 3, 4 | Search tests for plain foods. No outside request in any test |
| 6 | Own foods, favorites, saved meals | 2, 3 | Two accounts cannot reach each other's. Complete reading of a saved meal |
| 7 | Meals: saving, reading, changing, older tabs | 2, 3 | Every existing meal test passes in both positions of the switch. The older-tab tests |
| 8 | Build a meal | 7 | The Chipotle example. A part not picked stays unknown |
| 9 | The door, the USDA adapter, the cache and further pages, against a **made-up USDA** | 5 | Every switch stops every path. The limits hold with many callers |
| 10 | Label suggestions, switched off | 5 | The word list exists. It stays off until people have checked 200 labels (FL-22) |
| 11 | Export, account deletion, the settings check, then the whole of [QA-GATE.md](QA-GATE.md) with the switch off and on | 6 to 10 | Every "Must" test passes |
| 12 | The security agent's audit of the code | 11 | No finding they call blocking |

```mermaid
flowchart LR
  S1[1 Decisions] --> S2[2 Migrations] & S3[3 Pure rules]
  S2 & S3 --> S4[4 Small list] --> S5[5 Quick search]
  S2 & S3 --> S6[6 Own foods] & S7[7 Meals]
  S7 --> S8[8 Build a meal]
  S5 --> S9[9 Door, USDA, cache] & S10[10 Labels, off]
  S6 & S8 & S9 & S10 --> S11[11 Whole gate] --> S12[12 Audit]
```

Steps 4 and 5 can go on beside 6 and 7. They touch different files.

## Working beside GPT Astra

| When | Astra can |
|---|---|
| Now | Build against the [samples](fixtures/README.md). They cover every state |
| After step 5 | Connect quick search |
| After step 7 | Connect saving and changing meals |
| After step 9 | Connect the wider search, with the made-up accounts |

- Backend work touches no file in `src/components/` and no style file.
- The contract has a version, `food-1`. Fields may be added. Removing, renaming or changing the meaning of one needs Astra's and the
  coordinator's yes first.

## After step 12, each with its own yes from the founder

1. The migrations on `bloat-test`.
2. The small list there.
3. The preview, switched on, with the wider search for made-up accounts only.
4. Label suggestions, after the check of 200 labels.
5. The wider search for real people, after FL-16 and the audit.

## What could stop the work

| Risk | Then |
|---|---|
| An existing test needs a change | Stop. Show it to the founder. Do not change the test quietly |
| `pg_trgm` is not available on the hosted project | "Did you mean…" and one index need another way. The rest still works |
| USDA stops supporting required words | The looser second try still works, with worse results for store brands |
| The new design changes a screen's needs | The contract is discussed first, then the code |
