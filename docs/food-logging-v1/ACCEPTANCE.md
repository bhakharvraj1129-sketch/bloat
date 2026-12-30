# Final acceptance handoff

29 December 2026, updated the same day after the author's own security review and after the independent review. Two short lists: one for GPT Astra, one for the reviewer. **Phase 2 has not started. The founder's separate yes comes after both, and after the technical coordinator.**

## 1. Astra's four blocking issues

| # | Issue | Solution | Where | Evidence |
|---|---|---|---|---|
| **B1** | Withdrawing did not work while food logging was off | Reading and withdrawing always work. Allowing, searching, signing in to a service and repeats do not. `may_withdraw` tells the screen whether to show the choice | [API-CONTRACT.md](API-CONTRACT.md), section 4. [SECURITY-DELTA.md](SECURITY-DELTA.md), section 2 | Samples `permissions-read-feature-off`, `permission-withdraw-feature-off`, `permission-allow-feature-off`. Tried against the database: with food logging off, the service off, and after a move to Canada |
| **B2** | Old screens could show FatSecret's names without a credit, or turn them into plain text | FatSecret's text is in a table of its own. Everything else holds neutral names. A screen gets real names only when it names the contract, on or off | [API-CONTRACT.md](API-CONTRACT.md), section 8. [DATABASE.md](DATABASE.md), section 10 | Samples `today-old-screen`, `day-old-screen`, `day-feature-off`, `old-screen-edits`, `day-editor-feature-off`. A search of every table found the names in one only. The app's own quick-pick function was run on it |
| **B3** | A repeated save returned the present meal, but the shape allowed revision 1 only | Any revision from 1, with `replayed`. A first answer still has revision 1 | [API-CONTRACT.md](API-CONTRACT.md), section 8 | Samples `meal-repeat`, `meal-repeat-after-edit` (revision 3). One save sent 50 times at once gave one meal |
| **B4** | Credits were missing in some answers. Removed records had no rule | Every shape refuses a service's name without its credit: search, detail, home, lists, favorites, saved meals, meals, saves, Today, the day. A removed record shows a fixed name and needs none | [API-CONTRACT.md](API-CONTRACT.md), sections 3 and 4 | 20 answers with a credit taken away are refused. Samples `favorite-add`, `favorite-twice`, `day-licence-ended`, `day-credit-missing`, `credit-changed` |

**Your report itself was not among the files Claude Code could read.** This follows the list in the founder's message of 29 December. If your report says more, please name it.

### The scenarios you asked for

| Scenario | Sample |
|---|---|
| A version that is really not supported | `wrong-contract` (it names `food-9`) |
| Different keys for allowing and withdrawing | `permission-allow`, `permission-withdraw`. No two different requests share a key in any sample now |
| Credited favorites | `favorite-add`, `favorite-twice`, `favorite-own-food` |
| Repeat after a change | `meal-repeat-after-edit` |
| Withdrawing while switched off | `permission-withdraw-feature-off`, `permission-withdraw-nothing`, `permission-allow-repeated` |
| Limited records after switching off | `today-feature-off`, `day-feature-off`, `today-old-screen`, `day-old-screen` |
| Wrong or changed credit | `credit-missing`, `credit-changed`, `day-credit-missing`. **Wrong on purpose** |
| Missing limit | `limit-missing`. **Wrong on purpose** |
| `ROUTE_REQUIRED`, and the exception | `meal-did-it-save-no-route`, `meal-did-it-save-old-screen`, `meal-did-it-save-old-screen-receipt`, `meal-did-it-save-old-screen-two` |

162 samples, 888 of 888 checks passed.

## 2. For GPT Astra: what we need

UI-3 needs no new design. **These things changed after your review,** because two security reviews found faults:

| Change | For the screen |
|---|---|
| `title_from` is gone. **`title_foods`** says which foods a meal's name was filled in from. `own_name` says that a food's name was written anew | Keep where a name came from while the person edits it. It becomes their own only when they empty the field and write anew |
| Withdrawing answers only when no request of a running server is under way any more, after four seconds at most. `settled` says the same when reading | One small state: "Stopping…", then "Withdrawn". Usually it is over at once |
| Withdrawing works with any version and without a save key. Its answer is always the same small one | Nothing to do |
| **`title_foods` is required** with `dish_text` as soon as an item has a `food` (C5). Without it: 422, nothing is saved | **Please agree to this one by name.** You already keep where the name came from. `[]` means own words |
| `food: null` never takes the mark off a FatSecret food | Nothing to draw. Removing the item does |
| Withdrawing can answer 409 `PERMISSION_CHANGED`, if the service was allowed again in another tab meanwhile | Show the state from the answer |
| Hidden characters in a text are refused. Line breaks become spaces | Nothing to do |

New samples: `meal-title-changed`, `meal-title-said-typed`, `meal-own-food-name`, `permission-withdraw-old-version`, `permissions-read-stopping`, `permissions-moved-and-back`, `permission-too-many`, `check-not-for-food-names`. After the independent review: `meal-title-not-said`, `meal-food-cleared`, `permission-withdraw-allowed-again`, `saved-from-history-refused`, `hidden-character`.

Please answer:

| # | Question |
|---:|---|
| 1 | Are B1 to B4 solved for you? Then `food-2` can be frozen together with the coordinator |
| 1b | **Do you agree with the changes above, and above all with the required `title_foods`?** They came after your conditional yes |
| 2 | Do you agree with the list of files in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md), section 5? It adds one that was not on your list: `src/app/(app)/me/me.tsx`, one line, so that withdrawing has a place. It leaves out `hooks.ts` and `recent-foods.ts` |
| 3 | The two neutral names, "Meal with a hidden name" and "Food with a hidden name", are wording. Do they fit? The final words need the founder's yes |

## 3. For the next independent check: what we need

**The independent review of 29 December gave a conditional pass for isolated Phase 2 development** ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 7). It asked for five corrections. They are written. **Their author cannot accept them.**

Somebody who did not write them:

| # | Reads | Repeats | Before |
|---|---|---|---|
| C1 | [DATABASE.md](DATABASE.md), sections 1 and 10. [API-CONTRACT.md](API-CONTRACT.md), section 8 | The reviewer's tests on where a name can stand | Milestone 1 |
| C2 | [DATABASE.md](DATABASE.md), section 4. [MIGRATION-PLAN.md](MIGRATION-PLAN.md), section 4 | The reviewer's tests on permissions, moves and a restored backup | Milestone 1 |
| C3 | [API-CONTRACT.md](API-CONTRACT.md), sections 1 and 3. [QA-GATE.md](QA-GATE.md), P-22 and SEC-18 | The reviewer's tests on hidden characters, in the shapes | `food-2` is frozen |
| C4 | [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 3. [ARCHITECTURE.md](ARCHITECTURE.md), section 4. [API-CONTRACT.md](API-CONTRACT.md), section 4 | The reviewer's test with a frozen server | Milestone 6 |
| C5 | [API-CONTRACT.md](API-CONTRACT.md), sections 3, 8 and 9 | The reviewer's tests on false or missing source data | `food-2` is frozen |

The author repeated these tests too, in a copy: [LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md), section 6. **That does not replace the check.** The founder has the reviewer's report and scripts. They are not in this public repository.

**The full audit need not be repeated.** The register of 18 findings is unchanged, and only an independent reviewer can change it.

## 4. Where every acceptance stands

| Who | What | State |
|---|---|---|
| GPT Astra | UI-3 | Done. Approved by the founder on 26 December |
| GPT Astra | `food-2` | **Accepted with conditions.** B1 to B4 are answered above. The later changes in section 2 are new to Astra, one of them needs a yes by name. Final yes pending |
| Technical coordinator | Architecture, database, contract, files | Pending |
| Independent reviewer | Six designs, the delta, D1 to D11 | **Conditional pass for isolated Phase 2 development,** 29 December, by a fresh Claude session that wrote none of it. No hosted change, no real people, no release |
| Somebody who did not write them | The five corrections C1 to C5 | **Pending** |
| FatSecret | Nine questions | Sent by the founder. No answer yet |
| Founder | FL-31 to FL-36, and Phase 2 | Pending |
