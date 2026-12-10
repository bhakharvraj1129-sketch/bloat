# C. Proposed Master Plan amendment v4.6: functional specification

Status: **proposed, 10 Dec 2026.** Written from the owner's functional upgrade brief of 9 Dec 2026. It does not replace the Master Plan v4.5 PDF or the extracted JSON files in `docs/data/`: until the owner approves it, v4.5 (with its section 0.4) stays the authority. The new questions are in `docs/data/Bloat_Questions_v4.6_amendments.json`, applied on top of `Bloat_Questions_v4.3.json`, which is unchanged.

It is reconciled with the V5 food and cycle engine (saved recipes with immutable versions, Had / Didn't have / Not sure answers with their source, the meal timing comparison and the cycle view). Nothing in V5 is removed.

Owner decisions this amendment depends on are listed in section 15 and in `DECISIONS.md` (D46 to D54).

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
| BW-07 "Did you notice relief afterward?" | Yes, No, Not sure. Optional. |
| Straining, completeness | Unchanged (BW-03, BW-04). |
| Earlier records | Keep their earlier shape description (`scale_version` 1). Never converted. A person can replace one with the new scale when they choose. Reports list the two scales apart. |
| Frequency | Counted from the records; a day review answer "No bowel movement" is an explicit no. |
| Never | Disease labels, "normal", scores, stool photos or alerts. |

Data: `bowel_movements.scale_version`, `consistency`, `urgency`, `relief_after` (migration `20261209120000`, not yet on `bloat-test`, D48).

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

## 5. Lifestyle details (brief section C; daily check built)

The brief's list, checked against what already exists. Nothing already collected is duplicated.

| Requested | Already collected as | Change in v4.6 |
|---|---|---|
| Water | ACT-17 "Drank less water than usual" (relative) | None built. A quantity needs a unit choice (glasses or millilitres) by the owner |
| Sleep duration | — | **DC-01 "Hours of sleep last night"**, 0 to 16 in half hours, optional |
| Sleep quality | ACT-11 "Poor or short sleep" | None |
| Stress | ACT-12 "Stressed or anxious", ACT-13 "Unusually rushed day" | None (a stress level scale would duplicate ACT-12) |
| Mood | — | **DC-02 "Your mood today"**: Good, Okay, Low, Not sure |
| Energy | — | **DC-03 "Your energy today"**: Good, Okay, Low, Not sure |
| Walking and exercise duration, intensity | Exercise records (type, minutes, intensity, relation to meals); ACT-08, ACT-09 | None |
| Sedentary | ACT-10 "Mostly sitting today" | None |
| Eating speed | Meal pace; ACT-01 "Ate quickly" | None |
| Meal timing | Meal times; ACT-05, ACT-07 | None |
| Caffeine, fizzy drinks, alcohol | ACT-24, ACT-22; food groups for caffeine, fizzy drinks and alcohol | None |
| Travelling, eating out | ACT-20; ACT-21 and meal origin | None |

The daily check (table `daily_checks`, one row per date) is Pro through the existing `habit_taps_context` key (D51). Each answer is optional; a blank stays unknown; clearing every answer deletes the row and works on any plan. It shows in Add activity and on the day page, and is part of the export.

## 6. Menstrual tracking (brief section D; built)

| Item | Specification |
|---|---|
| PROFILE-PERIODS "Show period tracking" | Yes or No, in setup and in You. |
| Who is offered it | Everyone except the gender answer Man. With Man it is never offered or shown, whatever was chosen before, on every screen, route and report. |
| Default with no choice | Woman: shown (as before v4.6). Every other answer, and no answer: hidden (D52). |
| Turning it off | Hides period screens and comparisons; deletes nothing. Records stay in the export and can be deleted. |
| Perimenopause or menopause (ON-10) | No cycle comparison is offered, as before. |
| Never | Fertility, ovulation or pregnancy prediction, contraceptive guidance, hormonal disorder detection. |

## 7. Relief actions and outcomes (brief section E; built)

New actions on a bloating episode: "Slow breathing", "A smaller next meal" and "Took a medicine". The first two work like the existing actions (optional follow-up: better, same, worse, not sure; a summary after 3 clear follow-ups). "Took a medicine" is a diary record only: it takes no follow-up, never enters a summary, and shows "Saved in your diary only. Bloat Buddy never suggests a medicine and doesn't work out whether one helped."

## 8. Reminders (brief section F; built)

Three optional reminders: Meals (no meals logged yet today), Evening check (no bloating episode, no open episode and no "none today" answer recorded yet today), Review yesterday (yesterday not reviewed). Each is off until switched on in You, with a local time. They appear only on Today, after that time in the person's own time zone, while the task is still open, with "Hide for today". No push messages, emails, streaks or missed-day counts. Free (D53). Table `reminders`.

## 9. Food logging (brief section A)

| Item | Status | Specification |
|---|---|---|
| Typed meal, saves first | existing | Unchanged. |
| Dish-name suggestions | built (v2) | 30 dish names written for the app, with Hinglish and everyday spellings and typo tolerance; country and cuisine only change the order. A suggestion fills in the name only. Provenance, licence and versions: `food-catalogue.md`. |
| Larger catalogue from a public source | proposed | FoodData Central (public domain) for food names only, after a licence review and the owner's approval; never nutrition values. Open Food Facts (ODbL) only with barcode work (section 13). |
| Recent foods, saved recipes, immutable versions | existing (V5) | Unchanged. An unchanged saved recipe never needs another AI request. |
| Ingredient answers Had / Didn't have / Not sure with source | existing (V5) | Unchanged: visible photo suggestion, recipe suggestion, added by the person and confirmed by the person stay distinct; guesses, omissions and untouched items are never presence or absence. |
| Portion | existing | Small, Medium, Large, Not sure. |
| Meal context | existing | Pace and where eaten (home, restaurant or takeaway, someone else's home, other, not sure). |
| Preparation | proposed, not built | Optional per meal: "How was it made?" with Fried, Roasted or baked, Boiled or steamed, Raw, Mixed, Not sure. Stored on `meals.preparation`; unknown by default; one new comparison would follow D section 4 rules. Needs the owner's approval of the question and options. |
| Several items in one meal | proposed, not built | See below. |
| Photo and AI checks | existing, gated | Off on the preview. Real AI needs D46 (key, spending limit) and the accuracy gate of 300 typed dishes and 100 photos. The mock results are not evidence of accuracy. |
| Editing and deletion | existing | Unchanged; corrections mark affected reports out of date. |

### Several items in one meal (specification only)

- **Data:** a new table `meal_items` (id, meal_id, user_id, position, name, portion, catalogue key and version, saved recipe and version, revision). `meal_ingredients` gains an optional `item_id`. A meal with no items stays exactly as today; old meals are never converted.
- **Exposure:** a food group counts as had for the meal when any item has it as Had; absent only when every item answered it as Didn't have (or the existing home-meal rule applies to every item). Any Not sure item keeps the group unknown.
- **Sheet:** "Add another item" under the name; each item opens its own ingredient step; AI is asked once per new item, never for an unchanged saved recipe.
- **Why not built now:** it changes the meal sheet, the meal API, exposure rules, the export and the doctor report together, so it needs its own round of tests and the owner's approval of the sheet.

## 10. Patterns (brief P2; see D)

Every comparison, its inputs, eligibility and minimums are in `D-analytical-spec.md`. New in v4.6: comparisons for bowel records, mood and energy, behind the existing exploratory switch and waiting for D54. Hours of sleep are not compared until a cut-off is approved. No new threshold was added.

## 11. Warning signs (brief 6.5; review only)

Unchanged. `urgency-review.md` sets out how the fixed look-up works today and the options (D47). No safety wording was changed.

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
| D46 | AI provider key and monthly spending limit (real AI stays off until then) |
| D47 | Warning-sign routing after a regulatory review |
| D48 | Applying migration `20261209120000` to `bloat-test` before the next publish |
| D49 | Wording of every new question and sentence |
| D50 | Legal drafts: business details, then a lawyer's review |
| D51 | Daily check on Pro |
| D52 | Period tracking default for Woman |
| D53 | Reminders Free, in-app only |
| D54 | Bowel and daily-check comparisons: assumptions, showing them, a sleep cut-off |
| New (not yet numbered) | Preparation question and options; several items per meal; a water quantity unit; a public food-name source |
