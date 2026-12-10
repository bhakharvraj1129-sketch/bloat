# E. Implementation record: functional upgrade v4.6 (P0 to P2)

Two parts: part 1 is the first round (9 Dec 2026); **part 2**, at the end, is the continuation (10 Dec 2026). Where they differ, part 2 is current: sections 5 to 7 of part 1 describe the earlier state.

## Part 1 (9 Dec 2026)

Branch `claude/bloat-continuation-9mjd46`. Baseline: `0c1e378`, the build the preview serves since Preview run 73. Nothing in this record has been published: the preview still serves `0c1e378`, the main addresses still serve `83fe4da`, and the hosted test database (`bloat-test`) has not been changed.

## 1. Commits

| Commit | What |
|---|---|
| `6f065c2` | A (audit) and B (reconciliation matrix) |
| `39f2ddb` | P0: new bowel scale, family history and tests retired, health note, observations instead of swap programmes, migration `20261209120000` |
| `52c0eb3` | P0: nested photo folders removed on account deletion, warning-signs review, legal drafts |
| `fb9c102` | P1: daily check (hours of sleep, mood, energy) |
| `9952ec5` | P1: period tracking as a choice, never offered with the answer Man; latest-answer tie-break |
| `3582ede` | P1: relief actions (slow breathing, a smaller next meal, a medicine as a record only) |
| `b5c03ad`, `e95c6b2` | P1: optional in-app reminders; lint fix |
| `6d3f52d` | P1: dish-name suggestions v2 (Hinglish spellings, typo tolerance, provenance) |
| `2d0dfba` | P2: bowel and daily-check comparisons behind the exploratory switch; D |
| `a32ae88` | C, and per-measurement detail in D |
| `48f4545` | Daily check, reminders and health note: a failed database read stops the save (found in the final self-review) |
| `d393445` | Drafts of E and F; P1 rows of the matrix |

## 2. Files changed (source, 0c1e378 to the head of this branch)

- **New API routes:** `v1/days/[date]/check`, `v1/health/notes`, `v1/insights/factors`, `v1/reminders`.
- **Changed API routes:** `account/delete`, `bowel`, `bowel/[id]`, `days/[date]`, `episodes/[id]/actions`, `experiments`, `health/conditions`, `health/family`, `health/lactose`, `health/tests`, `me/profile`, `me/state`, `onboarding/commit`.
- **New rules:** `lib/domain/factor-patterns.ts`, `lib/domain/reminders.ts`.
- **Changed rules:** `lib/dish-catalogue.ts`, `lib/domain/action-outcomes.ts`, `experiments.ts`, `insights.ts` (a "factor" target kind only), `periods.ts`, `report-privacy.ts`, `types.ts`, `lib/registry.ts`, `lib/wording.ts`.
- **Server:** `activity-records.ts`, `experiments.ts`, `export.ts`, `pdf/doctor.tsx`, `reports.ts`, `userdata.ts`.
- **Screens and components:** day page, doctor report, experiments, health background, You, Today, setup; new `reminder-settings.tsx`, `today/reminders-card.tsx`; changed `episode-actions.tsx`, `report/doctor-report.tsx`, `today/activity.tsx`, `today/types.ts`.
- **Data:** `docs/data/Bloat_Questions_v4.6_amendments.json` (new; the v4.3 files are unchanged); migration `supabase/migrations/20261209120000_functional_upgrade.sql`.
- **Tests:** new `unit/upgrade-p0` (8), `unit/upgrade-p1` (10), `unit/factor-patterns` (3), `api/upgrade-p0` (9), `api/upgrade-p1` (16), `api/factor-patterns` (2), `e2e/upgrade-p1` (5); changed `api/acceptance-round`, `helpers`, `photo-cleanup`, `privacy`, `report-privacy`, `report-staleness`, `slice-bd-pro`, `slice-ef`, `e2e/experience`, `mobile-review`, `mutations`, `navigation`, `time-edits`, `unit/rules`.

## 3. Features

| Kind | Features |
|---|---|
| Retained unchanged | Bloat Score and every existing threshold; meals save first; V5 saved recipes and versions; Had / Didn't have / Not sure answers; Possible triggers; meal timing (still behind its switch); cycle and medicine views; warning-sign routing and the NHS-adapted text; doctor report, export and sharing; charts; plans and prices; AI gates (off on the preview) |
| Added | Daily check (DC-01 to DC-03); health note; observations (OB-01, OB-02); period tracking choice (PROFILE-PERIODS); relief actions "Slow breathing", "A smaller next meal", "Took a medicine"; reminders; 20 dish names and spelling help; bowel and daily-check comparisons (behind the switch) |
| Modified | Bowel log uses the new consistency scale (BW-05) with rush (BW-06) and relief afterward (BW-07); period visibility follows the choice and is never offered with Man; latest profile answer wins on a tie by arrival time; account deletion finds photos in nested folders |
| Removed from collection | Family history (FH-01), medical tests (HC-04), the lactose breath test field; new starts of food swap programmes |

## 4. Database migration and earlier records

One forward-only migration, `20261209120000_functional_upgrade.sql`. It adds columns and tables and rewrites no row:

- `bowel_movements`: `scale_version` (1 for every existing row, 2 for new ones), `consistency`, `urgency`, `relief_after`, and a check that a row uses one scale only.
- New tables, each with row-level security (read own rows only) and writes through `srv_tx`: `health_notes`, `daily_checks`, `reminders`.
- `episode_actions`: the three new action kinds. `experiments`: the observation type and `plan_text`.

Earlier records: bowel records keep their earlier description; family history, test and breath-test answers stay in the export, can be removed, and are left out of new doctor reports; swap programmes keep their lifecycle. Applied to the local database only. Applying it to `bloat-test` needs the owner's approval (D48), and the next publish needs it first.

## 5. Test results

All local, 10 Dec 2026 (full table, servers and reasons for every skipped test: F section 5):

- Typecheck clean; lint 0 errors and the same 4 warnings as before.
- Rule tests 161 passed. API tests 220 passed, 0 failed, 11 skipped. Browser tests on a phone screen 387 passed, 0 failed, 12 skipped.
- Each skipped test ran and passed on the server it needs: beta settings (API 10, browser 64, the gate's seven files), typed review with the mock provider (4), password reset (1), exploratory comparisons (2).

Nothing ran on a real phone, in Safari, with a screen reader, on the hosted preview or with real AI.

## 6. Known limitations

- Several items in one meal, a preparation question and a water quantity are specified (C) but not built.
- Bowel and daily-check comparisons have no screen yet and stay off until D54; hours of sleep are not compared.
- Reminders show only inside the app: there are no push messages or emails.
- The fix in `48f4545` (a failed read stops a save) has no automated test, because no test makes the database fail; it was checked by reading the code.
- The dish-name list is 30 names written for the app, not a full catalogue; no external food database is used.
- Real AI stays off (D46); the mock is not evidence of accuracy.
- Everything was checked on emulated phone screens in Chromium only, not on real phones or with screen readers.

## 7. Owner decisions still open

D46 (AI key and spending limit), D47 (warning-sign routing), D48 (apply the migration to `bloat-test`), D49 (wording of every new line), D50 (legal drafts), D51 (daily check on Pro), D52 (period default for Woman), D53 (reminders Free and in-app), D54 (bowel and daily-check comparisons, a sleep cut-off), and the unnumbered items in C section 15.

## 8. Reviews needed from outside the project

- **Legal:** the privacy notice and terms drafts (`legal/`), after the business details are filled in (D50, D12).
- **Regulatory:** whether the fixed warning-sign sentences stay within a general wellness product (`urgency-review.md`, D47).
- **Statistical:** the comparison rules are deliberately simple (7 days per group, both halves, a 1.0 difference, no correction for many comparisons). A statistician could review whether the wording and minimums are proportionate before public launch.
- **Language:** the Hinglish and South Indian dish spellings were written by the project and not checked by native speakers.


## Part 2: continuation (owner's brief of 10 Dec 2026)

Same branch. The preview still serves `0c1e378`, the main addresses still serve `83fe4da`, and `bloat-test` was only read, never changed.

### 2.1 Commits

| Commit | What |
|---|---|
| `7f4d969` | Sleep replaces the daily check (mood and energy removed); bowel coverage BW-08 and corrected absence rules; water amounts; six reminder kinds; Your cycle on before, during and after windows; failed-read fault-injection tests; migration updated (still unapplied) |
| `55898d3` | Period records hidden everywhere while tracking is hidden; relief summary figures; water browser test |
| `a88b12a` | Several items per meal with portion, preparation and per-item answers; migration compatibility script; rollback scripts; evidence register (G) |
| `f63c3a3` | Third server in the Preview workflow with the exploratory analyses on; C, D and DECISIONS |
| `be6c512` | Migration compatibility evidence; item API tests corrected |
| `d0be096` | Meal save test expects the new `item_id` field |

### 2.2 Files changed (source, `2e05ab6` to the head)

- **New API routes:** `v1/days/[date]/sleep`, `v1/water`, `v1/water/[id]`. **Removed:** `v1/days/[date]/check`.
- **Changed API routes:** `days/[date]`, `days/[date]/review`, `insights/action-outcomes`, `insights/factors`, `me/state`, `meals`, `meals/[id]`, `meals/[id]/food-groups`, `meals/[id]/ingredients`, `periods`, `periods/[id]`, `reminders`.
- **Rules:** new `lib/domain/sleep.ts`; changed `action-outcomes.ts`, `exposure.ts`, `factor-patterns.ts`, `insights.ts`, `periods.ts`, `reminders.ts`, `types.ts`, `lib/wording.ts`.
- **Server:** new `water.ts`; changed `export.ts`, `history.ts`, `insights.ts`, `meal-lag.ts`, `meals.ts`, `today.ts`, `userdata.ts`.
- **Screens and components:** day page, Patterns, Your journey, Periods, the review; new `today/meal-items.tsx`, `water.tsx`; changed `reminder-settings.tsx`, `today/activity.tsx`, `today/meal.tsx`, `today/reminders-card.tsx`, `today/types.ts`.
- **Data and database:** `docs/data/Bloat_Questions_v4.6_amendments.json` (SL-01, SL-02, BW-08, ML-13; DC-01 to DC-03 retired); migration `20261209120000` (unapplied, so edited in place); new `supabase/rollback/` scripts.
- **Checks:** `.github/workflows/preview.yml` (third server, no skipping), `scripts/test-counts.mjs`, new `scripts/migration-compat.sh`.

### 2.3 Features

| Kind | Features |
|---|---|
| Added | Sleep (SL-01, SL-02, Free); bowel coverage (BW-08); water amounts; reminders for period records, medicine records and relief follow-ups; relief figures (strength change, time to follow-up, length) and "Nothing tried"; several items per meal with portion, preparation (ML-13) and per-item answers; recent items; sleep comparisons with a personal baseline (behind the switch) |
| Modified | Bowel absence needs complete coverage and known answers; conflicts listed and left out; Your cycle compares 5 days before, during and 5 days after, with no "other days" group; period visibility per D52 on every page, route, chart and report; exposure needs every item's Didn't have; reminders Free |
| Removed | Daily check, mood, energy (never on `bloat-test`); the "A smaller next meal" action (never on `bloat-test`) |
| Not built | Next-period estimate (deferred); a comprehensive food catalogue (licensing, D56; part 3 adds FoodData Central names only); preparation, portion, frequency, repeat and recipe-version comparisons (need documented methods and approval) |

### 2.4 Migration

Unchanged in principle: one additive migration, now also creating `sleep_records`, `water_records` and `meal_items`, adding `day_reviews.bowel_coverage` and `meal_ingredients.item_id`, and no longer creating `daily_checks`. Compatibility evidence, recovery and rollback: `migration-20261209120000.md`.

### 2.5 Test results

All local, on the final app code (`a88b12a`; final tested commit `d0be096`): typecheck passed; lint 0 errors; rule
tests 181 passed; API 242 passed, 0 failed, 13 skipped; browser (phone) 389 passed, 0 failed, 12 skipped; beta
settings 10 API passed and 64 passed browser; typed meal review 4 passed; exploratory analyses switched on
4 passed; password reset 1 passed; migration compatibility passed. Each skipped test ran on its own server.
Details: TEST_RESULTS.md, first section; F section 5.

### 2.6 Known limitations

- Comparisons for bowel and sleep stay behind the switch (D54); the sleep baseline numbers wait for D55 (accepted for exploratory testing on 10 Dec 2026, part 3).
- The food-name list is still the 30 names written for the app (D56; part 3 adds 5,212 FoodData Central names).
- Reminders show only inside the app; no push or email.
- "Recent items" chips are shown in a browser test but not clicked by one.
- Everything was checked in Chromium on emulated phone screens only.


## Part 3: final decisions and release preparation (owner's third brief of 10 Dec 2026)

Same branch. Feature freeze: only the decided corrections were built. The preview still serves `0c1e378`, the main
addresses still serve `83fe4da`. `bloat-test` changed once, with the owner's yes (3.1); nothing was published.

### 3.1 Commits

| Commit | What |
|---|---|
| `876275c` | D44 and D48 applied to `bloat-test` (hosted versions `20261210125500` and `20261210125624`) and recorded in the ledger; new local migration `20261210140000` removes client write grants on seven tables (D59, not on `bloat-test`); `privacy.test.ts` checks grants |
| `d107c6b` | D47: no urgency levels in the app or the API; one fixed safety note; records note in place of the doctor line; retired line removed from stored reports on every read path; `tests/api/medical-boundary.test.ts` |
| `d148fc9` | Help page: Open Government Licence attribution, licence linked, no NHS name; `help-page-provenance.md` |
| `5683537` | D55 sleep baseline without look-ahead; D58 contributing periods shown; D49 wording locked; swap safety check without its own doctor recommendation; Bloat Score described as self-reported; claims sweep |
| `5c08344` | D56: 5,212 FoodData Central names, server-side search, provenance; recent-food rule moved to its own module |
| `fc14e41` | D45 and D46 setup steps, D50 legal review checklist, data-flow inventory, privacy draft and evidence register (notes only) |
| this round's last commit | Preview workflow: a fourth server with password recovery on (local mail capture), not skippable; documents |

### 3.2 Files changed (source, `a88b12a` to the head)

- **New API route:** `v1/food-suggestions/names`. **Changed:** `episodes`, `episodes/[id]/symptoms`, `episodes/[id]/warning-signs`,
  `experiments/[id]/result`, `history`, `me/profile`, `meals`, `meals/[id]`, `onboarding/commit`, `reports`, `reports/[id]`.
  **Removed:** `nudges/doctor/response` (the "I've spoken to a doctor" route).
- **Rules:** new `lib/domain/records-note.ts`, `recent-foods.ts`, `lib/food-names.ts`; removed `doctorline.ts` (and
  `components/doctorline.tsx`); changed `experiments.ts`, `factor-patterns.ts`, `insights.ts`, `periods.ts`, `report-privacy.ts`, `registry.ts`, `wording.ts`,
  `dish-catalogue.ts`.
- **Server:** new `food-names.ts`; changed `episodes.ts`, `export.ts`, `meals.ts`, `overview.ts`, `pdf/doctor.tsx`,
  `reports.ts`, `today.ts`.
- **Screens and components:** new `records-note.tsx`, `periods-used.tsx`; changed the bloating sheet, Add meal, help,
  About, How it works, Your journey, Periods, Patterns, History, the report, You, setup, the experiment result.
- **Data and database:** `content/food-names/fdc-names.json` (built by `scripts/build-fdc-names.py`); migration
  `20261210140000_client_grants_select_only.sql` (local only). The docs/data JSON files are unchanged.
- **Checks:** `.github/workflows/preview.yml` and `scripts/test-counts.mjs` (fourth server); new tests
  `api/medical-boundary`, `unit/d49-wording`, `unit/food-names`.

### 3.3 Features

| Status | Features |
|---|---|
| Complete, Tested locally | D47 safety note and records note; OGL attribution; D49 wording lock; D55 no look-ahead; D58 contributing periods; D56 food names |
| Hosted and verified | The two migrations on `bloat-test` (after-checks and the preview's six account-free checks, ledger section 7) |
| Disabled | Exploratory comparisons (preview); real AI; password recovery and invitation emails; observations, experiments, Learn, daily cards (beta settings) |
| Deferred | Next-period estimate; the 300 typed and 100 photo AI benchmark (needs a budget and a sourced reference set) |
| Excluded | Preparation comparison (D57); urgency classification (D47); mood and energy (D51) |
| Blocked by external approval | Legal review (D50); regulatory review of the medical boundary; statistical review of project-defined thresholds; Resend domain and key (D45); AI budget (D46); D59 grants migration on `bloat-test` |

### 3.4 Test results

All on one build, `fc14e4163f0d` (built from `fc14e41`; the app code is the same as `5c08344`), after `pnpm db:reset`,
with synthetic data only. Details: `TEST_RESULTS.md`, first section.

| Suite | Result |
|---|---|
| Typecheck and lint | passed; 0 errors, the same 3 warnings as before |
| Rule tests | 204 passed |
| API tests, normal server (port 3100) | 247 passed, 0 failed, 13 skipped (those run on the beta or exploratory server) |
| Browser tests, normal server (port 3100) | 387 passed, 0 failed, 12 skipped (those run on ports 3200, 3300 and 3500) |
| Beta settings (port 3200) | API 10 passed; browser 64 passed |
| Typed meal review (port 3300) | First run 3 passed, 1 failed: the test counted the new food-name search (`/v1/food-suggestions/names`) as an AI ingredient check. The test was corrected, not the app; re-run: 4 passed |
| Exploratory analyses switched on (port 3400) | 4 passed |
| Password recovery, local mail capture (port 3500) | 1 passed |
| Migration compatibility with the deployed app `0c1e378` | passed, the same as the ledger's section 3 |

Status: Tested locally. Nothing here ran on GitHub, on the hosted preview, on a real phone, in Safari, with a screen
reader, with real AI or with real email.

### 3.5 Known limitations

- Real email delivery, real AI, real phones, Safari and screen readers were not checked.
- The FoodData Central names are US survey and reference foods; Indian coverage comes only from the 30 dish names
  written for the app. No claim of complete coverage.
- The legal checklist is a developer's reading of public sources, not legal advice; some official sites refused
  automated reading and are marked "Listing" or "Not re-read".
