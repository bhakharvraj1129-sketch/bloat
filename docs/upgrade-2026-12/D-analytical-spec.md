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
