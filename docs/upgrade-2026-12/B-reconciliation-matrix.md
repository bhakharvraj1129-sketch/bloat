# B. Feature reconciliation matrix

Revised 10 Dec 2026 for the continuation brief, and again for the third brief of 10 Dec 2026 (final decisions). The statuses are the brief's own (section 17):

- **Implemented and verified**: built, and automated tests for it passed on the final commit (`TEST_RESULTS.md`). Locally, in Chromium on an emulated phone, against the local database. Never real phones, Safari, screen readers or real AI unless a row says so.
- **Implemented but not independently verified**: built and tested only by the tests written with it, or checked by hand only.
- **Implemented but disabled**: built and tested, switched off on the preview.
- **Partially implemented**, **Blocked by external approval**, **Deferred**, **Excluded**, **Missing**, **Not checked**: as named.

"Preview" says whether testers can use it on `bloat-preview.vercel.app` today. The preview serves `0c1e378`. Migrations `20261130120000` and `20261209120000` are on `bloat-test` since 10 Dec 2026 (owner's yes to D44 and D48; hosted versions `20261210125500` and `20261210125624`), so everything marked "local" now needs only a publish, with the owner's separate yes.

Test names: `api/x` is `tests/api/x.test.ts`, `unit/x` is `tests/unit/x.test.ts`, `e2e/x` is `tests/e2e/x.spec.ts`.

## Logging

| Feature | Status | Preview | Code | Tests (final commit) | Notes |
|---|---|---|---|---|---|
| Bloating episodes, strength readings, end, still happening | Implemented and verified | yes | `src/server/episodes.ts`, `/v1/episodes*` | `api/slice-a-episodes`, `e2e/today`, `e2e/core` | unchanged |
| Warning signs recorded; one fixed safety note with the local emergency line, the same for every choice (no urgency levels) | Tested locally | preview still shows the earlier per-sign sentences until a publish | `safetyNote`, `SAFETY_REFERENCE` in `src/lib/wording.ts`; `/v1/episodes`, `/warning-signs`, `/symptoms` | `api/medical-boundary`, `api/slice-a-episodes`, `unit/rules` | D47 decided (`d107c6b`); regulatory review: Blocked by external approval |
| Records note in place of the doctor line (count of days with bloating in the last 30 and one general sentence; no threshold, age or ovaries rule) | Tested locally | earlier doctor line until a publish | `src/lib/domain/records-note.ts` | `api/medical-boundary`, `unit/rules` | D47; retired line removed from stored reports on every read path |
| Help page attribution: Open Government Licence v3.0, licence linked, no NHS name | Tested locally | earlier NHS label until a publish | `helpPage` in `src/lib/wording.ts` | `unit/rules`, `e2e/core` | `d148fc9`, `help-page-provenance.md` |
| Bowel movement, new scale BW-05 (Hard, Usual for me, Soft, Loose, Watery, Not sure, Skip), BW-06 rush, BW-07 "relief from bloating afterward"; straining and completeness kept | Implemented and verified | local | `/v1/bowel*`, `bowel_movements.scale_version`, `consistency`, `urgency`, `relief_after` | `api/upgrade-p0` (4 tests on the scale) | D49 categories approved; earlier records keep scale 1, never converted |
| Bowel coverage in the day review (BW-08) | Implemented and verified | local | `/v1/days/{date}/review` (`bowel_coverage`); `bowelCoverage` in `factor-patterns.ts` | `api/upgrade-p0` (4 tests on coverage), `unit/factor-patterns` | replaces BW-01 for new reviews; BW-01 answers stay readable |
| Sleep: SL-01 hours and minutes, SL-02 Poor / Fair / Good / Not sure | Implemented and verified | local | `/v1/days/{date}/sleep`, `sleep_records`, `src/lib/domain/sleep.ts`, Add activity | `api/upgrade-p1` (7 sleep tests), `e2e/upgrade-p1` (2), `api/failed-reads` | Free (D51); ACT-11 stays separate |
| Mood | Deferred | no | removed from the daily check, API, screens, export and comparisons | `api/upgrade-p1` (refuses `mood`), `api/food-cycle-v5` (period observations no longer ask it) | D51; never reached `bloat-test` |
| Energy | Excluded | no | as mood | as mood | D51 |
| Stress (ACT-12), rushed day (ACT-13) | Implemented and verified | yes | habit taps | `api/slice-a-days`, `unit/rules` | unchanged; no scale or questionnaire |
| Water amount (ml or litres, date, optional time) | Implemented and verified | local | `/v1/water*`, `src/server/water.ts`, `water_records`, `src/components/water.tsx` | `api/water` (3), `e2e/upgrade-p1` (1) | no target, no comparison; ACT-17 separate |
| Other lifestyle (walking, exercise, sitting, eating speed, caffeine, fizzy drinks, alcohol, travel, eating out) | Implemented and verified | yes | habit taps ACT-01 to ACT-24, exercise records | `api/slice-a-days`, `api/slice-bd-pro` | unchanged |
| Periods: Man fully hidden; Woman shown by default and can turn off; others choose | Implemented and verified | local | `canSeePeriods` in `src/lib/domain/periods.ts`, `periodsAvailable` in `src/server/periods.ts`, every period route, History shading, Your journey, reports, reminders | `unit/upgrade-p1` (3), `api/upgrade-p1` (5), `e2e/upgrade-p1` (1) | D52; records never deleted by hiding; export and deletion kept |
| Medicines and changes | Implemented and verified | yes | `/v1/medicines*` | `api/slice-ef` | unchanged |
| Health conditions (HC-01, HC-02) | Implemented and verified | yes | `/v1/health/conditions` | `api/slice-ef`, `api/report-privacy` | unchanged |
| Family history, medical tests, breath test | Implemented and verified (no longer collected) | local | write routes answer 410; earlier records exportable and deletable | `api/upgrade-p0` (3), `unit/upgrade-p0` | correction kept |
| Health note (own words) | Implemented and verified | local | `/v1/health/notes`, `health_notes` | `api/upgrade-p0` (2), `api/failed-reads` | never analysed or sent to AI |

## Meals and food

| Feature | Status | Preview | Code | Tests (final commit) | Notes |
|---|---|---|---|---|---|
| Typed meal, saves first | Implemented and verified | yes | `POST /v1/meals` | `api/meal-save-first`, `api/slice-a-meals` | unchanged |
| Several items per meal, each with portion and preparation (ML-13) | Implemented and verified | local | `meal_items`, `mealItemInput` and `mealItemRows` in `src/server/meals.ts`, `src/components/today/meal-items.tsx`, day page and Edit meal | `unit/upgrade-p1` (5), `api/upgrade-p1` (4), `e2e/upgrade-p1` (1) | preparation recorded only (D57) |
| Ingredient answers per item (Had / Didn't have / Not sure) | Implemented and verified | local | `meal_ingredients.item_id`; `answeredForEveryItem` in `exposure.ts`; `refuseIfItemAnswers` | `unit/upgrade-p1`, `api/upgrade-p1` | Pro; never mixed with whole-meal answers |
| Answer source kept apart (AI suggestion, recipe hint, added by the person, confirmed) | Implemented and verified | yes (AI off) | `meal_ingredients.source` | `api/slice-c-meal-ai`, `api/food-cycle-v5` | AI omission is never absence |
| Recent items | Implemented but not independently verified | local | `recents()` in `src/server/today.ts`; "Recent items" chips | `e2e/upgrade-p1` (items test uses the sheet; the chips are not clicked) | last 30 days, up to 8 |
| Recent and saved dishes, recipe versions | Implemented and verified | yes | `/v1/dishes*`, `saved_dish_versions` | `api/food-cycle-v5` | unchanged (6d) |
| Dish-name suggestions (30 names, Hinglish, typos) | Implemented and verified | local | `src/lib/dish-catalogue.ts` | `unit/upgrade-p1` (5), `api/upgrade-p1` (1), `e2e/upgrade-p1` (1) | licence: written for the app |
| FoodData Central names (5,212, CC0, names only, with attribution and dataset versions) | Tested locally | local | `content/food-names/fdc-names.json`, `src/server/food-names.ts`, `POST /v1/food-suggestions/names` | `unit/food-names`, `api/upgrade-p1`, `e2e/upgrade-p1` | D56 yes (`5c08344`); provenance in `food-catalogue.md` |
| Indian food-name sources (ICMR-NIN, Open Food Facts) | Blocked by external approval | no | — | — | licensing permission needed; no claim of complete Indian coverage |
| Portion, pace, where eaten (whole meal) | Implemented and verified | yes | `meals.portion`, `pace`, `origin` | `api/slice-a-meals` | unchanged |
| By-hand food groups (D30) | Implemented and verified | yes | `PUT /v1/meals/{id}/food-groups` | `api/food-groups`, `api/upgrade-p1` (refused with item answers) | |
| Photo meal and AI checks | Implemented but disabled | no | `/v1/meals/photo` | `api/slice-c-meal-ai` (mock) | real AI blocked (D46) |
| Calories, macros, MyFitnessPal data | Excluded | no | — | `e2e/core` checks no "calorie" or "kcal" | |
| Barcode | Deferred | no | — | — | P3, architecture only (C section 13) |

## Analysis and scores

| Feature | Status | Preview | Code | Tests (final commit) | Notes |
|---|---|---|---|---|---|
| Bloat Score (daily worst), 7-day average (4 days), Your usual (14 days) | Implemented and verified | yes | `src/lib/domain/day.ts`, `insights.ts` | `unit/rules`, `unit/insights` | project-defined, not clinically validated (G, SC1) |
| Possible triggers: food groups and habits | Implemented and verified | yes | `insights.ts`, `exposure.ts` | `unit/insights`, `e2e/balloons` | 7 per group, both halves, 1.0 (project-defined) |
| Items that appear together | Implemented and verified | yes | co-occurrence in `insights.ts` | `unit/insights` | |
| Meal timing windows | Implemented but disabled | no | `src/server/meal-lag.ts`, `/v1/insights/meal-timing` | `api/food-cycle-v5`, `api/factor-patterns` (switched-on server) | D54; item exposure rule applied |
| Around your periods: 5 days before, during, 5 days after | Implemented and verified | local | `comparePeriods` in `periods.ts`, `cycleView` | `unit/insights`, `unit/food-cycle-v5`, `api/upgrade-p1` | no 28-day assumption; Q166 amended (D58) |
| Next-period estimate | Deferred | no | — | — | G F18: requires specific regulatory review |
| Medicine before and after (14 days, 7 usable) | Implemented and verified | yes | `medicineViews` | `unit/insights` | D15 still open |
| What helped: counts per action, Nothing tried | Implemented and verified | local (new kinds) | `src/lib/domain/action-outcomes.ts` | `unit/action-outcomes`, `api/upgrade-p1` | medicine never summarised |
| Relief figures: strength change, time to follow-up, length (3 each) | Implemented and verified | local | `actionSummary` and `startingStrength` in `action-outcomes.ts` | `unit/upgrade-p1` (2), `api/upgrade-p1` (1) | medians only, no verdict |
| Bowel comparisons with coverage | Implemented but disabled | no | `factor-patterns.ts`, `/v1/insights/factors` | `unit/factor-patterns`, `api/factor-patterns` (switched-on server) | D54 keeps it off |
| Sleep comparisons with a personal baseline | Implemented but disabled | no | `SLEEP_BASELINE` in `factor-patterns.ts` | `unit/factor-patterns` | baseline numbers accepted as project-defined for exploratory testing (D55, 10 Dec 2026), without look-ahead (`5683537`); off on the preview (D54); statistical review before public use |
| Mood and energy comparisons | Excluded | no | removed | `api/factor-patterns` (switched-on output has neither word) | D51 |
| Water, stress, activity comparisons beyond the habit taps | Missing | no | — | — | water not compared without a documented comparison (brief 7); stress and activity are compared as habit taps |
| Preparation comparison | Excluded | no | — | — | D57: the owner said no (10 Dec 2026); preparation is recorded only |
| Portion comparison (small, medium, large apart) | Missing | no | — | — | needs the owner's approval of groups and minimums; D section 4 |
| Eating frequency, repeated exposure, recipe-version comparison, symptom-free food occasions | Missing | no | — | — | each needs a documented method first (D section 4) |
| Previous-evening meal window | Implemented and verified | yes | `insights.ts` | `unit/insights` | |
| Episode frequency, duration, hours and weekdays | Implemented and verified | yes | `insights.ts` | `unit/insights`, `e2e/charts` | descriptive |
| Forbidden scores (gut health, intolerance probability, risk, sleep health, energy and others) | Excluded | no | — | `unit/upgrade-p0` (banned wording) | brief section 11 |

## Programmes, reminders, reports and account

| Feature | Status | Preview | Code | Tests (final commit) | Notes |
|---|---|---|---|---|---|
| Observations the person chooses (OB-01, OB-02) | Implemented but disabled | no | `experiments.type = 'observation'` | `unit/upgrade-p0` (4) | experiments are off on the preview |
| Swap and add-back programmes | Implemented and verified (no new starts) | no | | `unit/upgrade-p0` | correction kept |
| Kiwifruit experiment | Implemented but disabled | no | | `api/slice-ef` | D5 |
| Reminders: meals, evening check, review yesterday, period records, medicine record, relief follow-up | Implemented and verified | local | `src/lib/domain/reminders.ts`, `/v1/reminders`, `reminders`, `reminder-settings.tsx`, `reminders-card.tsx` | `unit/upgrade-p1` (4), `api/upgrade-p1` (7), `e2e/upgrade-p1` (1), `api/failed-reads` | Free, off by default, in-app only (D53) |
| Push and email reminders | Excluded | no | — | — | D53 |
| Failed reads before a save change nothing | Implemented and verified | local | sleep, reminders, health note, day review routes | `api/failed-reads` (4, real database fault injection) | brief section 13 |
| Doctor report, weekly report, shares | Implemented and verified | yes | `/v1/reports*` | `api/report-privacy`, `api/report-staleness`, `api/upgrade-p0`, `api/upgrade-p1` | new reports: two bowel scales apart, period count only when shown |
| Export and deletion | Implemented and verified | yes (new tables local) | `/v1/export*`, `/v1/account/delete` | `api/export`, `api/export-complete`, `api/water` | new tables included |
| Privacy (select-own, no client writes) | Implemented and verified | yes | RLS on every table, `srv_tx` | `api/privacy` | new tables included |
| Learn library, daily cards | Implemented but disabled | no | | | D4, D6, D7, D16 |
| Payments | Implemented but disabled | no | | | D19 |
| Legal texts | Partially implemented | stubs | `/privacy`, `/terms`; drafts in `legal/` | — | D50: lawyer's review is a launch requirement |
| Real phones, Safari, screen readers | Not checked | | | | `docs/beta/real-phone-checklist.md` |
