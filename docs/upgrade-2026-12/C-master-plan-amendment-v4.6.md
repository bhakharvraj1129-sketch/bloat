# C. Proposed Master Plan amendment v4.6: functional specification

Status: **proposed, 10 Dec 2026.** Written from the owner's functional upgrade brief of 9 Dec 2026 and revised the same day for the continuation brief of 10 Dec 2026 (decisions D47 to D54) and for the third brief of 10 Dec 2026 (final decisions: D47 decided, D49 approved, D55 to D58 answered, section 15). It does not replace the Master Plan v4.5 PDF or the extracted JSON files in `docs/data/`: until the owner approves it, v4.5 (with its section 0.4) stays the authority. The new questions are in `docs/data/Bloat_Questions_v4.6_amendments.json`, applied on top of `Bloat_Questions_v4.3.json`, which is unchanged.

It is reconciled with the V5 food and cycle engine (saved recipes with immutable versions, Had / Didn't have / Not sure answers with their source, the meal timing comparison and the cycle view). Nothing in V5 is removed.

Owner decisions this amendment depends on are listed in section 15 and in `DECISIONS.md` (D46 to D58). The evidence behind every field, pattern, score and claim is in `G-evidence-register.md`.

## 1. Principles that do not change

- Bloat Buddy is a general wellness diary, never a medical product. It records, counts and compares a person's own entries.
- Unknown stays unknown: a blank, skipped, untouched or "Not sure" answer is never turned into "No".
- Meals always save, whatever the AI does. Every result is deterministic code; AI never writes a result, advice or health judgement.
- The Bloat Score (confirmed worst bloating for a completed date, 0 to 10, `daily_worst_v1`) is unchanged.
- Plans and prices are unchanged. Every new Pro item uses an existing feature key.

## 2. Digestive tracking: bowel movements (brief 6.1; built)

| Item | Specification |
|---|---|
| BW-05 "What was it like?" | Hard, Usual for me, Soft, Loose, Watery, Not sure. Plain descriptions written for the app; no numbered clinical scale and no pictures. |
| BW-06 "Did you need to rush to the toilet?" | Yes, No, Not sure. Optional. |
| BW-07 "Did you notice relief from bloating afterward?" | Yes, No, Not sure. Optional. A record of what the person noticed about their bloating, never a judgement about the bowel movement (D49). |
| BW-08 "Did you record every bowel movement on [date]?" (day review) | Yes, all of them; Some of them; I had some but recorded none; I had no bowel movements; Not sure. Replaces BW-01 for new reviews; stored BW-01 answers stay readable. Only "Yes, all of them" lets a missing consistency or urgency count as absent. A review that contradicts the records is shown as a conflict and left out of comparisons. |
| Straining, completeness | Unchanged (BW-03, BW-04). |
| Earlier records | Keep their earlier shape description (`scale_version` 1). Never converted. A person can replace one with the new scale when they choose. Reports list the two scales apart. |
| Frequency | Counted from the records; "I had no bowel movements" (or the earlier "No") is an explicit no. |
| Never | Disease labels, "normal", scores, stool photos or alerts. |

Data: `bowel_movements.scale_version`, `consistency`, `urgency`, `relief_after` (migration `20261209120000`, applied to `bloat-test` on 10 Dec 2026 as hosted version `20261210125624`, D48).

## 3. Health background (brief 6.2 and 6.3; built)

| Item | Specification |
|---|---|
| Family history (FH-01) | No longer collected. Earlier answers stay in the export, can be removed, and are left out of new doctor reports. |
| Medical tests (HC-04) and the lactose breath test (HC-03 field) | No longer collected, same handling. |
| Diagnosed conditions the person reports | Unchanged; always labelled as reported by the person, never detected. |
| Health note | Optional, the person's own words, up to 500 characters. Shown only to them and in their doctor report when they include Health background. Never analysed, never sent to AI. Table `health_notes`. |

## 4. Programmes: observations instead of swap programmes (brief 6.4; built)

| Item | Specification |
|---|---|
| Food swap and add-back programmes | No new starts. Programmes stored before keep their lifecycle and can be ended; they stay readable and exportable. Kiwifruit stays paused (D5). |
| OB-01 "What would you like to observe?" | The person chooses something from their own records to keep an eye on. |
| OB-02 "Your plan, in your own words" | Optional private text, up to 200 characters. The app never writes a plan. |
| Habit experiments | Unchanged, still switched off on the preview. |

## 5. Lifestyle details (brief section C; sleep and water built)

The brief's list, checked against what already exists. Nothing already collected is duplicated.

| Requested | Already collected as | Change in v4.6 |
|---|---|---|
| Water | ACT-17 "Drank less water than usual" (relative) | **Water records**: an amount in ml (10 to 5000) or litres (0.01 to 5) on a date, with a time if known; edit and delete. No target, no goal total, no dehydration judgement, not compared (table `water_records`). ACT-17 stays separate; neither fills the other |
| Sleep duration | ACT-11 "Poor or short sleep" (a tap) | **SL-01 "How long did you sleep last night?"** in hours and minutes, 0 to 16 hours, optional, Free (D51) |
| Sleep quality | ACT-11 | **SL-02 "How did you sleep?"**: Poor, Fair, Good, Not sure; optional, Free. No sleep score and no sleep-health label. SL-01, SL-02 and ACT-11 never fill each other |
| Stress | ACT-12 "Stressed or anxious", ACT-13 "Unusually rushed day" | None (a stress level scale would duplicate ACT-12) |
| Mood | — | Deferred (D51): not asked, not compared. DC-02 was never applied to `bloat-test` |
| Energy | — | Excluded (D51): not asked, not compared. DC-03 was never applied to `bloat-test` |
| Walking and exercise duration, intensity | Exercise records (type, minutes, intensity, relation to meals); ACT-08, ACT-09 | None |
| Sedentary | ACT-10 "Mostly sitting today" | None |
| Eating speed | Meal pace; ACT-01 "Ate quickly" | None |
| Meal timing | Meal times; ACT-05, ACT-07 | None |
| Caffeine, fizzy drinks, alcohol | ACT-24, ACT-22; food groups for caffeine, fizzy drinks and alcohol | None |
| Travelling, eating out | ACT-20; ACT-21 and meal origin | None |

Sleep (table `sleep_records`, one row per date, route `/v1/days/{date}/sleep`) is Free (D51). Each answer is optional; a blank stays unknown; clearing both answers deletes the row. It shows in Add activity and on the day page, and is part of the export. The earlier daily check (`daily_checks`, DC-01 to DC-03) was replaced before it reached `bloat-test`. Sleep is compared only behind the exploratory switch, against the person's own usual night (D section 3, D55).

## 6. Menstrual tracking (brief section D; built)

| Item | Specification |
|---|---|
| PROFILE-PERIODS "Show period tracking" | Yes or No, in setup and in You. |
| Who is offered it | Everyone except the gender answer Man. With Man it is never offered or shown, whatever was chosen before: the Periods page, the period routes, Your cycle, shading, counts, reminders and reports all refuse or leave it out (D52). |
| Default with no choice | Woman: shown, and can be turned off. Every other answer, and no answer: the person chooses; hidden until they do (D52). |
| Turning it off | Hides period screens, comparisons and reminders; deletes nothing. Records stay in the export and can be deleted from You. |
| Comparison | Three windows around each recorded period: 5 days before it started, during it, 5 days after it ended. Needs 3 periods with exact dates and 7 confirmed scores in each window. No 28-day cycle is assumed (D section 6.4). |
| Next-period estimate | Not built. Deferred until the owner decides and a regulatory review has been done (G, F18). |
| Perimenopause or menopause (ON-10) | No cycle comparison is offered, as before. |
| Never | Fertility, ovulation or pregnancy prediction, contraceptive guidance, hormonal disorder detection. |

## 7. Relief actions and outcomes (brief section E; built)

Actions on a bloating episode (brief of 10 Dec 2026, section 9): Walking, Resting, Slow breathing, Changing position, Applying warmth, Stretching, Drinking water, Other personal action, Nothing tried, and Took a medicine. "A smaller next meal" from the first draft was dropped before it reached `bloat-test`. Each has an optional follow-up (Better, Unchanged, Worse, Not sure) and a summary after 3 clear follow-ups. "Took a medicine" is a diary record only: it takes no follow-up, never enters a summary, and shows "Saved in your diary only. Bloat Buddy never suggests a medicine and doesn't work out whether one helped."

Since 10 Dec 2026 the "What helped" summary also counts "Nothing tried" and shows, only from at least 3 exact pairs each: the typical change in strength from just before the action to the follow-up, the typical time to the follow-up, and the typical length of the action. Medians, never a verdict (D section 6.6).

## 8. Reminders (brief section F; built)

Six optional reminders, Free (D53), each off until switched on in You:

| Reminder | When it shows |
|---|---|
| Meals | After its local time, while no meal is logged today |
| Evening check | After its local time, while no episode, open episode or "none today" answer is recorded today |
| Review yesterday | After its local time, while yesterday is not reviewed |
| Period records | After its local time; only while period tracking is shown |
| Medicine record | After its local time, one per medicine the person added; names the medicine only. No dose, schedule or "take" wording |
| After something you tried for bloating | 30, 60, 90 or 120 minutes after a recorded action without a follow-up, for up to 24 hours |

They appear only inside the app, on Today, in the person's own time zone, with "Hide for today". No push messages, emails, streaks or missed-day counts. Table `reminders`.

## 9. Food logging (brief section A)

| Item | Status | Specification |
|---|---|---|
| Typed meal, saves first | existing | Unchanged. |
| Dish-name suggestions | built (v2) | 30 dish names written for the app, with Hinglish and everyday spellings and typo tolerance; country and cuisine only change the order. A suggestion fills in the name only. Provenance, licence and versions: `food-catalogue.md`. |
| Larger catalogue from a public source | not built: requires licensing permission | FoodData Central names (CC0, names only) added on 10 Dec 2026 (D56 yes, `5c08344`, `food-catalogue.md`); ICMR-NIN and Open Food Facts need licensing permission. The per-source licence table is in `food-catalogue.md`. Never nutrition values. |
| Recent items | built | The last 30 days' item names, newest first, up to 8, as chips in the meal sheet (Free and Pro). |
| Recent foods, saved recipes, immutable versions | existing (V5) | Unchanged. An unchanged saved recipe never needs another AI request. |
| Ingredient answers Had / Didn't have / Not sure with source | existing (V5) | Unchanged: visible photo suggestion, recipe suggestion, added by the person and confirmed by the person stay distinct; guesses, omissions and untouched items are never presence or absence. |
| Portion | existing | Small, Medium, Large, Not sure. |
| Meal context | existing | Pace and where eaten (home, restaurant or takeaway, someone else's home, other, not sure). |
| Preparation | built, recorded only | ML-13 "How was it made?" for each item: Raw, Boiled, Steamed, Baked, Roasted, Grilled, Fried, Other, Not sure (several may apply; Not sure stands alone; blank is unanswered). Stored on `meal_items.preparation`, not on the meal. No comparison until the owner approves one (D57). |
| Several items in one meal | built | See below. |
| Photo and AI checks | existing, gated | Off on the preview. Real AI needs D46 (key, spending limit) and the accuracy gate of 300 typed dishes and 100 photos. The mock results are not evidence of accuracy. |
| Editing and deletion | existing | Unchanged; corrections mark affected reports out of date. |

### Several items in one meal (built 10 Dec 2026)

- **Data:** table `meal_items` (id, meal_id, user_id, position, name, portion, preparation, catalogue key). `meal_ingredients` gains an optional `item_id`. A meal with no items stays exactly as before; old meals are never converted. Deleting a meal removes its items and their answers.
- **Limits:** 1 to 12 items; a name of 1 to 120 characters; portion Small, Medium, Large or Not sure, optional; preparation as above.
- **Answers:** on Pro, each item can carry its own ingredient answers (Had, Didn't have, Not sure). A meal uses either item answers or whole-meal answers, never both: mixing them is refused (422), so one item's "Didn't have" can never speak for another.
- **Exposure:** a food group counts as had when any item answered Had; absent only when the answer was for the whole meal, or every item answered Didn't have (`answeredForEveryItem` in `exposure.ts`). Anything else stays unknown.
- **Sheet:** "Add items separately" in Add meal; "Add another item", "Remove [item]", "Recent items" chips; each item has its own portion and "How was it made?". The day page lists the items ("Rajma · Medium · Boiled") and Edit meal replaces the list as a whole.
- **AI:** a meal whose items carry the person's own ingredient answers is not sent for a typed dish check (the answers are already the person's); items without answers leave the typed check as before (off on the preview). Items are not offered on photo meals or saved recipes, which keep their earlier flow. Recipe versions (6d) are unchanged.
- **Code:** `src/server/meals.ts` (`mealItemInput`, `mealItemRows`, `refuseIfItemAnswers`), `src/app/v1/meals/route.ts`, `src/app/v1/meals/[id]/route.ts`, `src/components/today/meal-items.tsx`. Tests: `unit/upgrade-p1.test.ts`, `api/upgrade-p1.test.ts`, `e2e/upgrade-p1.spec.ts`.

## 10. Patterns (brief P2; see D)

Every comparison, its inputs, eligibility and minimums are in `D-analytical-spec.md`. New in v4.6: comparisons for bowel records and sleep (a poor night; a night at least 60 minutes shorter than the person's usual), behind the existing exploratory switch, which stays off on the preview (D54). The sleep baseline numbers are project-defined and wait for the owner (D55). Mood and energy are not compared (D51).

## 11. Warning signs (brief 6.5; decided 10 Dec 2026, D47)

No urgency classification. EP-08a's per-sign levels (`nhs_level`) are no longer loaded and nothing is worked out from the signs or symptoms chosen. Every warning-sign and symptom choice, and no choice, gets the same fixed note: "Bloat Buddy cannot assess how serious your symptoms are. See When to get medical help for general guidance. Seek medical care if you are concerned about your symptoms." with the local emergency line (`safetyNote` in `src/lib/wording.ts`). Warning signs are still recorded, free for everyone. The doctor line is replaced by a records note: the number of days with bloating in the last 30 and "Symptoms that keep coming back or that worry you may need attention from a health professional.", shown whatever the count; ON-15 is no longer asked. The help page keeps its 13 warning signs and carries the Open Government Licence attribution (`help-page-provenance.md`). A regulatory review stays a public-launch requirement. Built in `d107c6b` and `d148fc9`; `tests/api/medical-boundary.test.ts`.

## 12. Legal documents (brief 6.6; drafts)

`legal/` holds a data-flow inventory, a privacy notice draft and a terms draft, with placeholders for every business detail. They are not legal advice and are not live; the `/privacy` and `/terms` pages stay the preview stubs (D50, D12).

## 13. Future additions (P3): architecture and dependencies only

None of these is built, and none is a condition for P0 to P2.

| Addition | Architecture | Dependencies and limits |
|---|---|---|
| Barcode scanning | Camera scan in the meal sheet; look-up through a server route with a cache table of product names and ingredient lists; the person still confirms each ingredient. | A licensed product source (Open Food Facts under ODbL with attribution and share-alike for a derived database, or a commercial licence); caching and redistribution terms checked; never an allergen-free or "safe" claim. |
| Basic wearable data | Import of steps, walking distance, exercise minutes, sleep duration and general activity as dated records, each marked with its source, never overwriting what the person typed. | Apple Health and Health Connect need a native or wrapped app (this is a web app); each platform's review rules; a new consent; the owner's approval. Never ECG, blood oxygen, glucose interpretation or medical alerts. |
| Restricted AI diary assistant | Natural-language entry that fills the normal forms for the person to confirm; retrieval of their own records and of the deterministic results; app navigation. | Separate architecture and data-processing review; health data is still never sent to the meal AI provider; never interprets symptoms, diagnoses, recommends treatment or writes a trigger conclusion. |
| Recipe discovery | Search across the person's own saved recipes and the dish-name list, to log faster. | No meal plans, schedules or prescribed diets. |

## 14. Exclusion register

These are outside the product's scope. "How it is kept out" says what in the app enforces it today.

| Area | Excluded | How it is kept out |
|---|---|---|
| Medical | IBS diagnosis; intolerance or allergy detection; disease diagnosis or prediction; personalised treatment; medicine, supplement or dosage advice; drug interaction checks; medical AI chat; clinical reading of tests; genetic or hereditary risk | No such feature exists; `BANNED_PHRASES` test; family history and tests no longer collected; medicine is a record only; conditions the person reports are labelled as theirs |
| Food and nutrition | Calories, macronutrients, meal planners, deficiency estimates, automatic FODMAP scores, copying Monash or other restricted databases, elimination diets, prescribed restriction programmes, food safety guarantees | No nutrition fields (a browser test checks no "calorie" or "kcal" appears); swap programmes take no new starts; the dish list holds names only (`food-catalogue.md`) |
| Digestive | The official Bristol Stool Form Scale, copied clinical illustrations, stool photos, gut health scores, microbiome claims, bloating forecasts, automatic trigger diagnosis | Own plain consistency scale (section 2); no photo field for bowel records; results are counts and differences with fixed wording |
| Reproductive | Fertility, ovulation or pregnancy prediction; contraceptive guidance; hormonal disorder detection | Section 6; the cycle view only compares recorded scores |
| Unnecessary expansion | Public communities, leaderboards, streak displays, doctor consultations, medical-record integrations, weight-loss programmes | None exists; reminders never count missed days (test checks for "streak" and "missed"); private doctor reports, export and owner-controlled sharing are kept |

## 15. Owner decisions this depends on

| Decision | About |
|---|---|
| D46 | AI budget (real AI stays off and spending zero until then; decided 10 Dec 2026) |
| D47 | Warning signs: decided 10 Dec 2026, no urgency classification (section 11) |
| D48 | Applying migration `20261209120000` to `bloat-test`: done 10 Dec 2026 with the owner's yes |
| D49 | Bowel categories and the new wording: approved 10 Dec 2026 |
| D50 | Legal drafts: business details, then a lawyer's review |
| D51 | Mood removed, energy removed, basic sleep Free |
| D52 | Period tracking: Man fully hidden; Woman shown and can turn it off; others choose |
| D53 | Reminders Free, in-app only, off by default |
| D54 | Exploratory comparisons stay off on the preview |
| D55 | The sleep baseline numbers (14 records, 90 days, 60 minutes shorter): accepted 10 Dec 2026 as project-defined, exploratory only |
| D56 | FoodData Central names: yes (10 Dec 2026), names only |
| D57 | Preparation comparison: no (10 Dec 2026) |
| D58 | Amended Q166: yes (10 Dec 2026), with the contributing periods shown |
