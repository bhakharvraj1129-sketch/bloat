# B. Feature reconciliation matrix

Status key, as the brief defines it:
1 implemented and verified · 2 implemented, not independently verified · 3 disabled by flags · 4 partial · 5 specified, not implemented · 6 missing · 7 requires modification · 8 requires removal · 9 blocked.

"Verified" means automated tests passed locally and in the publishing gate (run 73). It never means real phones, screen readers or real AI unless the row says so. "Before" is the state at `0c1e378`. "After" is the state at the end of this upgrade; the implementation record (E) gives the commits and test results.

Plan levels: Free / Pro as in Master Plan 0.4; every beta tester has Pro switched on.

## Logging

| Feature | Before | After | Entry point, API, tables | Logic, flags, plan | Tests and evidence | Change and dependencies |
|---|---|---|---|---|---|---|
| Bloating episodes, strength readings, end, still happening | 1 | 1 | Today; `/v1/episodes*`; `episodes`, `strength_samples`, `episode_symptoms` | `src/server/episodes.ts`; Free | `slice-a-episodes`, `today.spec`, `core.spec` | none |
| Warning signs and the NHS sentence | 1 | 1 (routing review: 9) | Log bloating; `/v1/episodes/{id}/warning-signs`; `warning_signs` | `warningAdvice` in `episodes.ts`, levels from `docs/data`; Free | `slice-a-episodes`, `rules.test` | 6.5: regulatory review written (`urgency-review.md`); any change waits for the owner (blocked by decision) |
| Bowel movement (BW-01 to BW-04) | 1 | 7 → 1 | Log chooser → Bowel; `/v1/bowel`, `/v1/bowel/{id}`; `bowel_movements` | Pro (`bowel_log`); BW-02 shape scale | `slice-bd-pro`, `time-edits.spec` | 6.1: new consistency scale, urgency, relief afterward; old answers kept with their scale version |
| Exercise | 1 | 1 | Log chooser; `/v1/exercise*`; `exercise_records` | Pro | `slice-bd-pro` | none |
| Daily habit taps (ACT-01 to ACT-24) | 1 | 1 | Today, morning review; `/v1/days/{date}/activities`; `activity_observations` | up to 3 followed; unknown stays unknown | `slice-a-days`, `rules.test` | lifestyle fields reuse these (see below) |
| Lifestyle: water, sleep hours and quality, stress, mood, energy, walking, exercise, sitting, eating speed, caffeine, fizzy drinks, alcohol, travel, eating out | 4 | 4 (daily check part: 2, local only) | ACT-17, 11, 12, 08, 09, 10, 01, 24, 22, 20, 21 and exercise records already exist; new daily check on Today and day detail; `/v1/days/{date}/check`; `daily_checks` | Pro, like ACT-11 and ACT-12; optional; a blank stays unknown; DC-01 to DC-03 in `docs/data/Bloat_Questions_v4.6_amendments.json` | `upgrade-p1` (unit, API, browser) | P1 built: hours of sleep, mood, energy. Sleep quality and fizzy drinks stay with the existing taps (ACT-11, ACT-20); C section 5 maps every field. Needs migration `20261209120000` on `bloat-test` (D48) |
| Periods (optional) | 1 | 7 → 2 (local only) | `/periods`; `/v1/periods*`; `cycle_events`; You → Health details | `periodsAvailable`: "Woman" with `cycle_logging` on, or a voluntary choice for "Another identity" and "Prefer not to say"; never offered with "Man" | `food-cycle-v5`, `upgrade-p1` (unit, API, browser) | P1 built: the choice, checked at navigation, page, API, report and analytics levels |
| Medicines and changes | 1 | 1 | You → Medicines; `/v1/medicines*`; `medicines`, `medicine_changes` | Free | `slice-ef` | none |
| Health background: conditions (HC-01, HC-02) | 1 | 1 | You → Health details; `/v1/health/conditions`; `health_conditions` | Pro; doctor report only | `slice-ef`, `report-privacy` | none |
| Lactose details: breath test (HC-03) | 1 | 8 → done | `/v1/health/lactose`; `lactose_details.breath_test` | doctor report | `slice-ef` | 6.3: stop collecting the breath test; keep "after dairy"; old values exported, not reported |
| Medical tests (HC-04) | 1 | 8 → done | `/v1/health/tests`; `health_tests` | doctor report | `slice-ef` | 6.3: stop collecting; old rows exported and deletable, not reported; optional notes kept |
| Family history (FH-01) | 1 | 8 → done | `/v1/health/family`; `question_responses` (FH-01) | doctor report only | `slice-ef` | 6.2: stop collecting; old answer exported and deletable, not reported |

## Meals and food

| Feature | Before | After | Entry point, API, tables | Logic, flags, plan | Tests and evidence | Change and dependencies |
|---|---|---|---|---|---|---|
| Typed meal, saves first | 1 | 1 | Add meal → Type it; `POST /v1/meals`; `meals` | meals always save | `meal-save-first`, `slice-a-meals` | none |
| By hand food groups (D30) | 1 | 1 | `PUT /v1/meals/{id}/food-groups` | — | `food-groups` | none |
| Recents and saved dishes, immutable versions | 1 | 1 | `/v1/dishes*`; `saved_dishes`, `saved_dish_versions` | V5 | `food-cycle-v5` | none |
| Dish name suggestions (catalogue) | 4 | 7 → 1 | Add meal → Type it (chips under the name); `POST /v1/meals` checks `catalogue_key`; `src/lib/dish-catalogue.ts` (10 dishes, now 30) | names only, never food groups | `food-cycle-v5`, `upgrade-p1` (unit) | P1 done: `dish-names-v2`, provenance and licence (`food-catalogue.md`), Hinglish spellings, typo tolerance; keys unchanged |
| Ingredient answers Had / Didn't have / Not sure with source | 2 | 2 | `PUT /v1/meals/{id}/ingredients`; `meal_ingredients` | AI check is mock or off | `slice-c-meal-ai` | none; real AI blocked (D46) |
| Portion, pace, where eaten, preparation | 4 | 4 | `meals.portion`, `pace`, `origin` | — | `slice-a-meals` | preparation is not a field; see C (proposed, not built) |
| Several items in one meal | 6 | 5 | — | — | — | needs a new table and a new sheet layout; specified in C, not built this round (see E) |
| Photo meal and AI checks | 3 | 3 | Add meal → Photo; `/v1/meals/photo`, `/v1/meal-photos` | AI off on the preview | `slice-c-meal-ai` (mock) | blocked: D46 (provider key, spending limit), accuracy corpus |
| Barcode | 6 | 6 | — | P3 | — | document only |

## Analysis

| Feature | Before | After | Entry point, API, tables | Logic, flags, plan | Tests and evidence | Change and dependencies |
|---|---|---|---|---|---|---|
| Bloat Score, 7-day average (4 days), Your usual (14 days) | 1 | 1 | History, Today; `/v1/history` | `day.ts`, `insights.ts` | `rules.test`, `insights.test` | none |
| Possible triggers (food groups and habits, 7 per group, halves check) | 1 | 1 | Patterns; `/v1/insights/triggers` | `insights.ts`, `exposure.ts`; Pro | `insights.test`, `balloons.spec` | none |
| Meal timing windows (0–2, 2–6, 6–24, 24–48, 48–72 h) | 3 | 3 | `/v1/insights/meal-timing`; flag `BLOAT_EXPLORATORY_PATTERNS` | `meal-lag.ts`; 7 occasions, 50% coverage | `food-cycle-v5` | unchanged; stays behind its flag |
| Cycle comparison (3 periods, 7 scores) | 1 | 1 | Your journey; `cycleView` | — | `insights.test`, `food-cycle-v5` | report and summary use `periodsAvailable` |
| Medicine before and after (14 days, 7 usable) | 1 | 1 | Your journey | `medicineViews` | `insights.test` | D15 still open |
| Action outcome summary (3 clear follow-ups) | 1 | 1 (new actions: 2, local only) | Bloating sheet, episode | `action-outcomes.ts`; new actions: slow breathing, a smaller next meal, a medicine | `action-outcomes` (unit, API), `upgrade-p1` | P1 built: three relief actions; old records unchanged; needs migration `20261209120000` (D48) |
| Bowel, lifestyle and relief comparisons | 6 | 3 | `GET /v1/insights/factors` (Pro; 404 unless the flag is on) | `factor-patterns.ts` through the same `compare()`; 7 per group, both halves, 1.0; no new threshold | `factor-patterns` (unit 3, API 2 incl. a second server with the flag on) | built behind `BLOAT_EXPLORATORY_PATTERNS`; no screen yet; owner approves the assumptions in D54 before showing; sleep hours not compared (needs a cut-off); relief stays in "What helped" |
| Combinations, portion, preparation, frequency, repeats, recipe variants, previous evening, symptom-free occasions | 4 | 4 | co-occurrence note, previous evening window exist | — | `insights.test` | specified in D; only the parts with existing thresholds are built |

## Programmes, reports and account

| Feature | Before | After | Entry point, API, tables | Logic, flags, plan | Tests and evidence | Change and dependencies |
|---|---|---|---|---|---|---|
| Habit experiments | 3 | 7 → 3 | `/experiments`; `/v1/experiments*`; `experiments` | off on the preview | `slice-ef` | 6.4: replaced by observations the person chooses |
| Swap and add-back experiments | 3 | 8 → done | same | off on the preview | `slice-ef` | 6.4: no new starts; old records readable, can be ended |
| Kiwifruit experiment | 3 | 3 | — | paused (D5) | `slice-ef` | stays disabled |
| Doctor report, weekly report, shares | 1 | 7 → 1 | `/v1/reports*`; `reports`, `report_shares` | Pro; immutable snapshots | `report-privacy`, `report-staleness` | new reports leave out family history, tests and breath test; bowel uses both scales |
| Export and deletion | 1 | 1 | You; `/v1/export*`, `/v1/account/delete` | — | `export`, `export-complete` | new tables and columns added to export |
| Reminders | 6 | 2 in-app (local only) / 9 push and email | You → Reminders; `/v1/reminders`; `reminders` | optional, off by default, in the person's own time zone, no streaks; shown only while the app is open | `upgrade-p1` (unit, API, browser) | push and email blocked: no provider (D45) and no push keys; needs migration `20261209120000` (D48) |
| Learn library, daily cards | 3 | 3 | — | off; D4, D6, D7, D16 | — | none |
| Payments | 3 | 3 | — | off; D19 | — | none |
| Legal texts | 4 | 4 (drafts) | `/privacy`, `/terms` stubs | D11, D12 | — | 6.6: drafts and data-flow inventory written; approval blocked |
