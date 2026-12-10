# F. Release-readiness report: functional upgrade v4.6

Date: 10 Dec 2026, revised for the continuation brief. Branch `claude/bloat-continuation-9mjd46`; final commit tested `d0be096` (the app code last changed in `a88b12a`; `f63c3a3`, `be6c512` and `d0be096` change the workflow, tests and notes; later commits change notes only). The first round's report is in git history (`2e05ab6`).

**Short answer:** the work in the continuation brief that needed no outside approval is built, and the automated checks run so far passed locally on the final app commit (section 5; the last alternate-server checks were still running when this was committed). None of it is published. The preview still serves `0c1e378` (checked: `/v1/version`), and `bloat-test` was only read. The next publish needs two separate yeses from the owner: first apply the two pending migrations to `bloat-test` (D48, with D44; evidence in `migration-20261209120000.md`), then run the Preview workflow. This is not a public-launch candidate: legal review, the warning-sign routing review, real AI, payments and public sign-up are all still closed (section 6).

The status of every feature, with code and test references, is in the matrix (B). The evidence behind every field, pattern, score and claim is in the evidence register (G).

## 1. Implemented and verified (automated tests ran and passed on the final commit, locally)

| Feature | Evidence |
|---|---|
| Sleep: hours and minutes, Poor / Fair / Good / Not sure; Free; ACT-11 separate | `api/upgrade-p1` (7), `e2e/upgrade-p1` (2), `api/failed-reads` |
| Mood and energy removed everywhere (D51) | `api/upgrade-p1` (refused), `api/food-cycle-v5`, `api/factor-patterns` (output has neither word) |
| Bowel scale BW-05 to BW-07 with the approved categories and the relief wording (D49) | `api/upgrade-p0` (4) |
| Bowel coverage BW-08; absence only with complete coverage and known answers; conflicts listed and left out | `api/upgrade-p0` (4), `unit/factor-patterns`, `api/factor-patterns` (switched-on server) |
| Water amounts in ml or litres; edit and delete; no target | `api/water` (3), `e2e/upgrade-p1` (1) |
| Period tracking per D52 on every page, route, chart, report and reminder; records kept | `unit/upgrade-p1` (3), `api/upgrade-p1` (5), `e2e/upgrade-p1` (1) |
| Your cycle: 5 days before, during, 5 days after; 3 periods, 7 scores per window | `unit/insights`, `unit/food-cycle-v5`, `api/upgrade-p1` |
| Relief actions of section 9; medicine as a record only; relief figures from 3 pairs each; "Nothing tried" | `unit/upgrade-p1` (3), `unit/action-outcomes`, `api/upgrade-p1` (2) |
| Reminders: six Free in-app kinds, off by default | `unit/upgrade-p1` (4), `api/upgrade-p1` (7), `e2e/upgrade-p1` (1) |
| A failed read before a save changes nothing; a retry saves only the intended change (sleep, reminders, health note, day review) | `api/failed-reads` (4, real database fault injection) |
| Several items per meal with portion, preparation and per-item answers; exposure needs every item's Didn't have | `unit/upgrade-p1` (5), `api/upgrade-p1` (4), `e2e/upgrade-p1` (1) |
| Dish-name suggestions v2 | `unit/upgrade-p1` (5), `api/upgrade-p1` (1), `e2e/upgrade-p1` (1) |
| The six earlier corrections (own bowel scale, no family history, no medical tests, observations, urgency review open, legal pending) | `api/upgrade-p0`, `unit/upgrade-p0`, `api/slice-ef` |
| Everything that existed before (regression), export, deletion, privacy | the full suites in section 5 |

"Verified" means local automated tests in Chromium on emulated phone screens, against the local database. It does not mean a real phone, Safari, a screen reader, the hosted preview or real AI.

## 2. Implemented but not independently verified

| Feature | Why |
|---|---|
| "Recent items" chips in Add meal | The browser test opens the sheet with items but does not click a chip; the server list is covered by the meal tests only indirectly |
| Cuisine preference in dish-name order | The country order is tested; the cuisine order is not |
| Password reset by email | Passed on the local reset server with local mail capture (section 5); real email delivery has never been checked |

## 3. Available in the preview

Nothing from either round of this upgrade. The preview serves `0c1e378` (Preview run 73).

## 4. Implemented but disabled

| Feature | Switch | Where it is off |
|---|---|---|
| Bowel and sleep comparisons | `BLOAT_EXPLORATORY_PATTERNS` | preview (D54), no screen |
| Meal timing comparisons | `BLOAT_EXPLORATORY_PATTERNS` | preview |
| AI meal checks and photos | `BLOAT_AI_PROVIDER=off`, `meal_photos` | preview |
| Observations, habit and swap experiments, Learn library, daily cards | `BLOAT_OFF_FEATURES` | preview (beta settings) |
| Kiwifruit experiment | paused (D5) | everywhere |

Since this round the Preview workflow tests the exploratory analyses switched on, on a third server, and stops if those checks are skipped or empty.

## 5. Test results

All local, on the final app code (`a88b12a`; final tested commit `d0be096`), against the local database with synthetic data. Where each ran, the build of each run and why tests were skipped: TEST_RESULTS.md, first section.

| Suite | Result |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 4 warnings (unchanged) |
| Rule tests | 181 passed |
| API tests, normal server | 242 passed, 0 failed, 13 skipped (they need the beta or exploratory server and ran there) |
| Browser tests, phone (Pixel 7) | 389 passed, 0 failed, 12 skipped (they need the beta, typed-review or password-reset server and ran there) |
| Beta settings (port 3200): API, then the seven gate browser files | 10 passed; still running when this was committed |
| Typed meal review, mock provider (port 3300) | still running when this was committed |
| Exploratory analyses switched on (port 3400) | still running when this was committed |
| Password reset, local mail capture (port 3500) | still running when this was committed |
| Migration compatibility, local copy shaped like `bloat-test` | passed: existing records unchanged; the deployed app passed its own API tests on the upgraded schema (192 passed, 0 failed); rollback tested both ways |
| `bloat-test`, read-only | 8 migrations; none of the new objects present; 0 rows in the tables the migration changes |

The Preview workflow change (the third server) was checked by parsing the file and by running its commands locally; it has not run on GitHub yet, because no Preview run has started since. It first runs with the next publish.

## 6. Release blockers

| Blocker | Needs | Decision |
|---|---|---|
| Publishing this work | the two migrations on `bloat-test`, then a Preview run, each with the owner's separate yes | D48, D44 |
| Real AI meal checks | provider key, spending limit, then the accuracy check of 300 typed dishes and 100 photos | D46 |
| Warning-sign routing | a regulatory adviser's view | D47 |
| Privacy notice and terms | business details, then a lawyer | D50, D12 |
| Wording of the new questions and sentences | owner's reading | D49 |
| Payments, public sign-up, email sending | existing launch gates | D19, D45 |

Not blockers for the invited beta, but open: D55 (sleep baseline numbers), D56 (food-name source), D57 (preparation comparison), D58 (amended Q166).

## 7. Deferred

Next-period estimate (needs a documented method and a regulatory review, G F18); a comprehensive food-name catalogue (licensing, D56); portion, preparation, eating frequency, repeated exposure, recipe-version and symptom-free occasion comparisons (each needs a documented method and approval, D section 4); barcode scanning, wearables, an AI diary assistant and recipe discovery (C section 13).

## 8. Excluded

Everything in the exclusion register (C section 14), mood and energy (D51), push and email reminders (D53), calories and nutrition values, and every forbidden score type of the brief's section 11.

## 9. Not checked

- Real phones, Safari, screen readers.
- The hosted preview with this build (not published).
- The migrations on `bloat-test` (not applied).
- Real AI accuracy, latency and cost; mock results are not evidence.
- Real email delivery.
- Legal compliance of any document. Nothing here is a legal opinion or a regulatory clearance.
- Whether the Hinglish and regional spellings read naturally to native speakers.
- Whether the project-defined thresholds are statistically adequate (a statistician's review is suggested in E).
