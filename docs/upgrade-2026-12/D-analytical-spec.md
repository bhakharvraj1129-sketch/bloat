# D. Analytical specification: the personal pattern engine

Part of the functional upgrade (owner's brief, 9 Dec 2026), P2. This describes every comparison the app makes from a person's own records, what makes a day or an occasion count, and which numbers decide each result. Every number below comes from `docs/data/Bloat_Config_v4.3.json` (`thresholds`) or is named in the code with the reason. Nothing here is a medical measure, and no AI writes any result.

Status words: **live** (on the preview for Pro testers), **flag** (built and tested, behind `BLOAT_EXPLORATORY_PATTERNS`, off on the preview), **specified** (written here, not built), **excluded** (see the exclusion register in C).

## 1. Shared rules

| Rule | Value | Source |
|---|---|---|
| Eligible day | A completed date with a confirmed Bloat Score (reviewed on time). Late, provisional, unknown and today's date are left out. A date in conflict stops the comparison until corrected ("Needs correction"). | `insights.ts` `compare()` |
| Unknown | Never counted as "without". A blank, "Not sure" or skipped answer leaves the day out of that comparison only. | CLAUDE.md, plan 0.3 |
| Group size | At least 7 eligible days with, and 7 without. | `comparison_min_each_group` = 7 |
| Worth watching | Difference in average score of 1.0 or more, in the same direction in both halves of the date range (halves fixed before looking at numbers). | `worth_watching_min_difference` = 1.0, `worth_watching_needs_both_halves` |
| Order | Alphabetical inside each section, never by the size of the difference. | `possibleTriggers()` |
| Shared context | If half or more of the "with" days also had poor sleep, stress, feeling unwell, travel, a period or a medicine change, the result says so with counts. | `confounding_note_share` = 0.5 |
| Wording | Fixed lines only: "This is a difference in your records, not a medical measure." and "These are patterns in your own records, not proof of a cause." | `wording.ts` |

## 2. Comparisons that already existed (unchanged by this upgrade)

| Comparison | Status | Eligibility and numbers |
|---|---|---|
| 7-day average | live | Average over the last 7 completed dates of confirmed and late scores (late ones are counted and labelled); shown only with at least 4. (`seven_day_average_min` = 4) |
| Your usual | live | Median of the last 28 confirmed scores; needs 14 confirmed days. A finished day is "above" or "below" your usual when 2 or more away from it. (`your_usual_min_confirmed_days` = 14) |
| Possible triggers: food groups | live (Pro) | "With": a meal that day with the group marked Had, on a day whose food coverage is All (or Mostly, for "with" only). "Without": coverage All and the group not had. Shared rules above. A group eaten on 80% or more of usable days after 21 days gets the "almost every day" notice instead. (`daily_food_notice`) |
| Possible triggers: habits | live (Pro) | The person's followed habits: Yes against No taps; Not sure and no tap are unknown. |
| Possible triggers: large meal | live (Pro) | A large portion that day, with All or Mostly coverage. |
| Items that appear together | live (Pro) | Two items each with 7 or more "with" days that share 80% of their days: all four counts are shown, and "can't separate them" unless each appears alone on 7 or more days. |
| Meal timing | flag | Windows 0–2, 2–6, 6–24, 24–48, 48–72 hours after a meal with an exact time and a known Had / Didn't have answer. Highest exact reading in the window; unlogged time is never a zero. Needs 7 occasions in each group; occasions with overlapping windows, a second meal on the same date or an unfinished window are left out. Competing context is reported when its share differs by 0.6 or more between groups. (`meal-lag.ts`) |
| Period comparison | live (Pro, when period tracking is shown) | Three groups: the 5 days before a period, period days, and other days. Needs 3 complete cycles and 7 confirmed scores in each group; both halves are shown. Not offered with perimenopause or menopause. (`cycle`) |
| Medicine before and after | live (Pro) | 14 days on each side of a recorded start or change, with at least 7 usable days on each side. (`medicine_before_after`) |
| What helped (relief actions) | live (Pro) | A summary for an action appears after 3 clear follow-ups (better, same or worse) with no other action overlapping. (`what_helps_min_tries` = 3) Since this upgrade, "Took a medicine" is saved as a record only: it takes no follow-up and never appears in a summary. |
| Hours and weekdays of episodes | live (Pro) | Counts of recorded episode start times. Descriptive only. |

## 3. New this upgrade: bowel and daily-check comparisons (flag)

Code: `src/lib/domain/factor-patterns.ts`, route `GET /v1/insights/factors` (Pro, 404 unless the flag is on). Tests: `tests/unit/factor-patterns.test.ts`, `tests/api/factor-patterns.test.ts`. They run through the same `compare()` as Possible triggers, so every shared rule in section 1 applies unchanged. No new threshold was added.

| Factor | "With" day | "Without" day | Unknown (left out) |
|---|---|---|---|
| Days with a bowel movement | Any bowel record that date | The day review answered "No" and nothing was recorded | Everything else |
| Hard, loose, watery (one each) | Any record that date with that consistency | Every record that date uses the new scale with a known consistency, and none is this one | A record on the earlier scale, a "Not sure" or blank consistency, or no record |
| Urgent bowel movement | Any record that date with urgency Yes | Every record that date says urgency No | Any "Not sure" or blank, or no record |
| Mood low | Daily check mood Low | Mood Good or Okay | Not sure, blank, or no check |
| Energy low | Daily check energy Low | Energy Good or Okay | Not sure, blank, or no check |

Points the owner is asked to approve (DECISIONS.md D54) before any of this is shown:

1. A day's bowel records are taken as all of that day's movements when deciding "without" for consistency and urgency.
2. Hard, loose and watery are compared one by one, not grouped.
3. Days with no bowel movement count only in "Days with a bowel movement".
4. The comparison is same-day, so it cannot say which came first. The fixed note says: "Bowel movements, mood and energy can follow bloating as well as come before it."

Not built: **hours of sleep**. Comparing them needs a cut-off, which would be a new threshold. Two options for the owner: a fixed line (for example under 7 hours, the figure most adult sleep guidance uses) or "shorter than your own usual" (below the person's median). Until the owner chooses, sleep hours are recorded and shown, never compared. Sleep quality is already compared through the "poor sleep" habit (ACT-11).

The earlier bowel shape descriptions (scale 1) are never converted to the new scale, so those days stay unknown for consistency.

## 4. Specified, not built

These were asked for in the brief. Each either needs data the app does not collect yet, or a new threshold. None is built.

| Idea | What it would need | Why not built now |
|---|---|---|
| Portion size within a food group (small against large) | The existing 7-per-group rule on meals that have a portion | Needs the owner to choose whether medium counts with small, with large, or neither |
| Preparation (fried, raw, cooked) | A new meal field | No field exists; adding one is a new question (spec in C) |
| Several items in one meal, per item | A new table for items, each with its own answers | Specified in C; the current meal is one item |
| Frequency (how many times a week) | A frequency cut-off | New threshold |
| Repeats of the same dish, recipe versions | Saved dish versions exist; a per-dish comparison needs 7 occasions of each version | Few people repeat one dish 14 times in 92 days; would mostly show "not enough" |
| Previous evening | The 18:00 boundary exists (`previous_evening_window_from`) | The meal-timing 6–24 h window already covers it behind the flag |
| Occasions with no symptoms afterwards | Readings of zero in a window | "No reading" is not "no symptom": only an explicit zero could count, and the timing comparison already handles readings |
| Combinations of two foods | The co-occurrence rule exists | A full two-factor comparison multiplies groups and would need far more than 7 days each |

## 5. What the engine never does

- No result, advice or health judgement is written by AI.
- No "safe", "bad", "cause" or "confirmed" wording (`BANNED_PHRASES`).
- No number is invented for a missing day: gaps stay gaps, and unknown is never 0.
- No comparison is sorted by how large its difference is.
- No medicine is suggested, and no comparison judges whether a medicine helped.

## 6. Each measurement in detail

The brief asks for the same twelve facts about every measurement. "Score" below always means the Bloat Score: the confirmed worst bloating for a completed date, 0 to 10 (`daily_worst_v1`). Acceptance test numbers (Q…) are the rows of `docs/data/Bloat_Acceptance_v4.3.json`; file names are in `tests/`.

### 6.1 Possible triggers (food groups, followed habits, large meal)

- **Inputs:** day summaries; meals with ingredient answers and food coverage; habit taps; day reviews (watched groups); periods, medicine changes and context habits for the shared-context note.
- **Eligibility:** a completed date in the range with status Confirmed and a score. Late, provisional, unknown and today are out; a date in conflict blocks the result.
- **Formula:** mean score on "with" days minus mean score on "without" days, rounded to 0.1. The same difference worked out separately for each half of the range.
- **Groups:** "with" and "without" as section 2 describes for each kind; unknown days in neither.
- **Time windows:** the chosen range (default: first recorded day to yesterday, at most 92 days); a food counts for a date from 18:00 the evening before, and meals after the day's strongest episode started move to the next date.
- **Minimum records:** 7 in each group.
- **Missing data:** never counted as "without"; a "Mostly" day can show a food was had, never that it was not.
- **Confounding:** shared-context note at 50% (section 1); items that appear together get the four-count note.
- **Output:** the section (worth watching, no clear difference, not enough yet, almost every day), counts, both means, the difference and both halves, with the fixed lines.
- **Limitations:** same-day association only; self-recorded; no adjustment for several comparisons made at once, which is why the both-halves check and the 1.0 difference exist.
- **Version:** `insights_v1`.
- **Acceptance tests:** Q12, Q13, Q16 to Q20, Q124, Q133 to Q138, Q141, Q146, Q149 to Q152, Q172, Q174 (`unit/insights.test.ts`); `api/slice-bd-pro.test.ts` and `e2e/balloons.spec.ts`.

### 6.2 7-day average and Your usual

- **Inputs:** day summaries. **Eligibility:** confirmed and late scores (average); confirmed only (usual). **Formula:** arithmetic mean to 0.1 (average); median of the last 28 confirmed scores (usual). **Window:** the last 7 completed dates; the last 28 confirmed dates. **Minimum:** 4 usable days; 14 confirmed days. **Missing data:** a missing day is a gap, never 0. **Confounding:** not applicable (descriptive). **Output:** the number with "Average of N days (L late)"; "above", "around" or "below" your usual at 2 points. **Limitations:** a person who reviews only bad days gets a higher average. **Version:** `daily_worst_v1`. **Tests:** Q207, Q173 (`unit/insights.test.ts`), `unit/rules.test.ts`.

### 6.3 Meal timing (flag)

- **Inputs:** meals with an exact time and a Had or Didn't have answer for the chosen ingredient or group (optionally one saved recipe version or portion); exact strength readings; context events (other meals, bowel, period, exercise, poor sleep, stress, feeling unwell, medicine change).
- **Eligibility:** exact meal time, known answer, window finished, first eligible meal of the date, window not overlapping the previous one.
- **Formula:** for each occasion, the highest exact reading inside the window; the group's average of those; the count of occasions with no higher reading than the one in the 2 hours before.
- **Groups:** occasions with the item against occasions without it. **Windows:** 0–2, 2–6, 6–24, 24–48, 48–72 hours. **Minimum:** 7 occasions each. **Missing data:** a window with no reading is counted as "not observed", never as 0. **Confounding:** each context's share per group; flagged when the shares differ by 0.6 or more. **Output:** occasions, observed, averages, exclusions by reason, context counts, one of "not enough" or a descriptive result. **Limitations:** depends on exact times; readings are logged when bloating is noticed, so quiet windows are usually unobserved. **Version:** `meal-lag-v1-exploratory`. **Tests:** `unit/food-cycle-v5.test.ts`, `api/food-cycle-v5.test.ts`.

### 6.4 Period comparison

- **Inputs:** period start and end records; day summaries; the cycle-context answer (ON-10). **Eligibility:** confirmed scores from 5 days before the first recorded start until 35 days after the last. **Formula:** three means (5 days before a period, period days, other days); differences "before minus other" and "period minus other", each also by half. **Minimum:** 3 complete cycles and 7 scores in each group. **Missing data:** a period with no end counts as its start day only; a gap over 14 days is not joined. **Confounding:** the result never claims a cause; it is not offered with perimenopause or menopause. **Output:** the three averages with counts and both halves. **Limitations:** irregular or partly recorded cycles reduce the usable days; no prediction of any kind. **Version:** `insights_v1`. **Tests:** Q164 to Q167 (`unit/insights.test.ts`), `api/food-cycle-v5.test.ts`, `api/upgrade-p1.test.ts` (who can see it).

### 6.5 Medicine before and after

- **Inputs:** medicine start dates and recorded changes for medicines with a group (MD-04); day summaries. **Eligibility:** confirmed scores in the 14 days before the date and the 14 days from it. **Formula:** mean before and mean after, to 0.1. **Minimum:** 7 usable days on each side; no numbers until both sides have them. **Missing data:** a start or change with no date, or a "not sure" date, is not used. **Confounding:** each start or change is shown on its own, newest first; other changes in the same window are not adjusted for, and the result never says the medicine worked. **Output:** both averages with day counts, or how many more days are needed. **Limitations:** many things change at the same time as a medicine. **Version:** `insights_v1`. **Tests:** Q168, Q169 (`unit/insights.test.ts`).

### 6.6 What helped (relief actions)

- **Inputs:** actions recorded on an episode and their follow-ups (better, same, worse, not sure). **Eligibility:** a follow-up after the action, with no other action on the same episode overlapping it; "Took a medicine" is never included. **Formula:** counts of better, same and worse for each action. **Minimum:** 3 clear follow-ups. **Missing data:** a missing follow-up is counted as missing and a "not sure" one as uncertain, never as "same"; only the latest follow-up per action counts. **Confounding:** overlapping actions are counted and left out. **Output:** counts only, never "it works", with the fixed captions "The summary uses the latest follow-up for each action. Several things can change during an episode." **Limitations:** bloating often eases by itself, and other things change during an episode. **Version:** the episode-action outcome rules of 3 Dec 2026 (`action-outcomes.ts`). **Tests:** `unit/action-outcomes.test.ts`, `api/action-outcomes.test.ts`, `api/upgrade-p1.test.ts` (record-only medicine).

### 6.7 Bowel and daily-check comparisons (flag, new)

- **Inputs:** bowel records (scale 2 only for consistency and urgency); the day review's bowel answer; daily check mood and energy. **Eligibility, formula, groups, minimum, output:** exactly as 6.1 (same `compare()`); the with and without days are in section 3. **Time window:** same date. **Missing data:** section 3, "Unknown" column. **Confounding:** the shared-context note of 6.1; the fixed note that these can follow bloating as well as come before it. **Limitations:** assumptions (a) to (d) in section 3, waiting for approval. **Version:** `factor_patterns_v1`. **Tests:** `unit/factor-patterns.test.ts` (3), `api/factor-patterns.test.ts` (2, one needing a second server with the flag on).

### 6.8 Hours and weekdays of episodes

- **Inputs:** episode start times in the person's local time. **Eligibility:** episodes that have ended, or whose end is marked unknown. **Formula:** counts per hour of the day and per weekday. **Minimum:** 10 such episodes (`hourPattern`). **Missing data:** an episode still open is not counted. **Confounding:** none claimed. **Output:** counts and a chart with its table. **Limitations:** shows when bloating was noticed and logged, not when it began. **Version:** `insights_v1`. **Tests:** `e2e/charts.spec.ts`.
