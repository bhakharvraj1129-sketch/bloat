# Bloat food and cycle engine: implementation handoff v0.1

Status: founder-requested design proposal, **not implemented or validated**. Prepared 2 December 2026. This extends the v4.5 general-wellness plan; it does not replace that plan, `DECISIONS.md`, or the release gates. Another engineer or AI should read this document before changing the food, photo, period, or insights modules. Record later decisions and test evidence separately. Do not publish a preview solely because this document was added.

## Product outcome and boundary

Help adults log meals and digestive experiences quickly, notice repeatable associations in their own records, understand uncertainty, and choose low-risk wellness observations. The app must not identify a medical cause, diagnose illness, prescribe a diet or medicine, tell users a food is unsafe, or promise a cure. A food's possible digestive relevance is general background, never proof it caused one user's symptoms. Safety information must not be suppressed by a reassuring pattern.

The confirmed user requirements are: country and cuisine inform dish discovery; photo or text suggests a dish; the user confirms the dish and actual recipe, answers Had / Didn't have / Not sure for suggested ingredients and can add others; the user's saved recipe is offered on later logs without repeating an AI call; meal, bowel, symptom, period, stress and other events inform descriptive analysis. Country is a hint, never a restriction or a substitute for user confirmation.

## Existing foundation, not a claim of completion

The repository currently has `src/components/today/meal.tsx`, `src/server/ai/`, `src/server/meals.ts`, `src/lib/domain/insights.ts`, saved dishes and tests. The photo path suggests dishes and ingredients, records the user's answers, and has a typed/manual fallback. Current Possible triggers chiefly compares **day-level food groups** with **confirmed daily scores**, using coverage and two halves of a date range. It does not implement a verified meal-level lag engine or a country-aware recipe knowledge base. `docs/eval/README.md` records that the required real-AI 300-dish/100-photo reference corpus is absent. Real hosted photo accuracy, physical camera behavior, and signed-in hosted end-to-end analysis are unverified. Check the current preview commit and feature flags again before any implementation; code on a branch is not evidence of availability to users.

## Meal capture and confirmed recipe

1. Entry: type, choose photo, take photo, select a saved recipe, or log manually. Show a useful save path when camera permission, network, budget, provider, or model validation fails. Never block a manual meal on AI.
2. Resolve dish: search the user's saved dishes first, then a maintained dish alias/recipe catalogue, then optional AI suggestion. Use country, optional cuisine, language, and user text to rank names; allow any cuisine anywhere. For a photo, distinguish visible evidence from common-recipe guesses. An unclear photo should abstain. No photo can establish hidden ingredients or exact quantities.
3. Confirm: user approves or changes dish name; show a short list of likely ingredients and ask targeted questions for consequential hidden items (for example onion or garlic in a sauce) without assuming their presence. Answers are Had / Didn't have / Not sure; permit add, remove, and correction. Ask portion and preparation only when useful. Unanswered stays unknown. No unconfirmed AI item becomes a confirmed exposure.
4. Persist: save original user entry, normalized dish identifier (if confidently matched), cuisine/country context, recipe version, ingredient answers and their provenance, amount/portion precision, local time and time zone, and model/catalogue version. Preserve corrections. Treat stored photo separately under existing consent, retention and deletion controls.
5. Repeat: suggest the **user's** saved recipe before a provider call. Ask “Same ingredients this time?” and let them edit the current meal without silently rewriting earlier meals. Reuse the recipe only when explicitly selected or confirmed. A changed recipe makes a new version. Cache catalogue matches by normalized query and locale with versioned expiry; never cache one user's private recipe for another user. Deduplicate concurrent requests and use existing idempotency keys.

Represent each ingredient answer with source `visible_suggestion | recipe_suggestion | user_added | user_confirmed` and answer `had | didnt_have | not_sure`; source alone does not establish answer. Do not create a universal list labelled “bloating-causing ingredients.” A reviewed taxonomy may describe relevant fermentable carbohydrates, lactose, polyols, carbonation, fat/meal size and eating behavior, with source, serving/preparation limitations, review date, and licence. Do not copy proprietary FODMAP data or assign laboratory FODMAP ratings from image or ingredient list. Review Open Food Facts' ODbL obligations before use and treat its crowd-sourced labels as unverified; USDA FoodData Central can support food names/composition but is not a bloating predictor. Recipe catalogue needs regional Indian variations and other cuisines, with explicit unknowns.

## Optional period tracking

Record actual period starts and ends, spotting and optional daily flow; allow uncertain dates, edits, irregular or missing cycles and historical entry. Optional daily context: cramps, pelvic discomfort, bloating, distension, bowel changes, mood, sleep and energy. Optional contraception or hormonal-change context is user reported; pregnancy, postpartum, perimenopause and menopause context should be minimized and user controlled. Never infer pregnancy, fertility, ovulation or a hormonal diagnosis. A predicted period or phase is an estimate, displayed separately from a recorded event. Consent, export, share-selection and deletion must cover cycle data separately; hide it when the module is disabled without silently deleting it.

Show a combined timeline of recorded meals, symptoms, bowel events and periods. Compare recorded symptom scores before, during and after *actual* period starts across multiple cycles; show number of cycles and missing records. Do not report a repeating cycle pattern from one cycle or treat no period log as absence of bleeding. Irregular cycles require event-relative dates, not a fixed 28-day phase. Medicine changes, stress and sleep may coincide; state those limitations on the result.

## Personal analysis engine

Use versioned, deterministic server calculations. AI may extract or explain user-confirmed facts, but must not calculate evidence, invent observations or turn correlation into causation. Maintain existing day-level comparisons until a separately tested meal-level view is ready; do not relabel old findings as lag analysis.

Event contract: `user_id`, `event_id`, `kind`, `started_at`, optional `ended_at`, `zone`, `time_precision` (exact/approximate/date-only/unknown), `source`, `confirmation`, `created_at`, `updated_at`, and revision. Preserve original timestamps and edits. Handle travel and daylight-saving boundaries using the event's zone. In analysis, an uncertain time can support a day-level summary but must not be assigned to an exact-hour window.

For confirmed meals, predeclare analysis windows (for example 0–2 h, 2–6 h, 6–24 h, 24–48 h and 48–72 h). These are *comparison windows*, not claims about a biological latency; a separate, explicitly labelled exploratory 3–7-day summary may address repeated or cumulative records but must not attribute a symptom to a particular old meal. Avoid overlapping-window double counting; record all intervening meals and baseline symptoms. Compare occasions with and without a confirmed ingredient, including occasions where it was eaten without higher symptoms. Use date and exposure coverage rules: unlogged food is unknown, not absent; unlogged symptom is unknown, not zero. Do not infer absence from an AI omission. Only an explicit answer or sufficiently complete record can support the comparison group.

Account for portion, preparation and recipe changes when available; show concurrent constipation, menstrual timing, illness, sleep, stress, medication changes and other meals. Comparisons with sparse overlap, strong co-occurrence or missing data should abstain instead of ranking a trigger. Fix time windows, minimum sample counts and multiple-comparison policy *before* looking at scores; independently review statistical methods. A confounder note is not a causal adjustment. Do not present a numerical “confidence” as calibrated unless calibrated and validated.

Each evidence card contains: precise observation and date range; confirmed exposure and recipe version; predefined time window; counts with exposure, without exposure, and unknown; average or distribution of recorded symptom outcomes; occurrences without worsening; coverage; other recorded factors; limitation; calculation version; and a link to the underlying user entries. The safe output is “In your records, these events occurred together”; never “this food caused your bloating.” Suppress a comparison when its evidence rules fail and explain what additional logging would help.

## Optional action and follow-up

Offer a small, user-chosen observation such as tracking meal timing, portion, eating speed or comfortable movement; capture whether they tried it, whether it was practical and how their records changed. No automatic elimination diet, medication change, food-allergy challenge, supplement, or medical treatment. Allow dismiss, pause and stop. Review changes without claiming effectiveness. Report/export uses user-reported provenance and clearly distinguishes recorded facts, derived summaries and unknowns.

## Performance and reliability contract

Keep photo resizing/validation on device where practical; cap upload dimensions and bytes, retain a visible progress state and cancellation, and avoid sending full health history with a photo. The provider has a finite timeout and budget; on failure the meal remains loggable. Reuse saved recipe and recent meals without provider latency. Index private meal/user/time and ingredient/meal lookup paths after profiling actual queries, avoid N+1 database reads and unbounded client payloads, paginate history, and compute insights incrementally or cache by input revision and analysis version. Invalidate only affected ranges after edit or deletion; respect account isolation and consent. Instrument p50/p95 save, photo suggestion, cached-repeat and insight response times, error/abstain rates, and AI spend without logging meal text, photos or reproductive details. Establish target thresholds from current production-like measurements and run a representative load test before claiming speed improvement.

## Verification and release gates

- Unit fixtures: exact/approximate/unknown times, different zones and DST; delayed and overlapping meals; explicitly absent versus unknown ingredients; symptom-free exposure; missing symptoms; edited recipe; concurrent bowel, stress and period events; irregular periods and one-cycle abstention; small samples and confounded comparisons.
- API/database: idempotent repeat/save, per-user isolation and RLS, cancellation/retry, consent denial, source provenance, recipe versioning, historical edit/delete and export/deletion, analysis cache invalidation.
- Photo: build the human-reviewed 300 typed-dish and 100 photo corpus specified by `docs/eval/README.md`, including unclear images, regional dishes, hidden ingredients and varied preparation. Measure dish recognition, false ingredient suggestions, misses and abstentions separately; benchmark the real configured provider. A mock pass is plumbing evidence only.
- Hosted: a disposable eligible account on the **existing** preview, feature gates and real key when owner-approved; signed-in camera/gallery, denied permission, slow/offline network, manual fallback, saved recipe reuse without a new provider call, correct edit and insight after refresh. Test physical iOS and Android cameras and accessibility. Record deployment SHA and results in `TEST_RESULTS.md`.
- Privacy/content: review food taxonomy sources and licences, country eligibility, AI consent and deletion; clinician and legal review of user-facing wellness wording where required by the project's launch plan.

No real provider key, benchmark corpus, or hosted signed-in result is supplied by this document. Do not add a new staging account/project or move a Vercel alias as part of implementing it. Keep the existing controlled preview publication workflow and its independent release gate. Record passed, failed, blocked and not checked separately.

## Implementation sequence for the next developer

1. Verify current head, deployed SHA, database schema and feature flags; map current meal/period models, indexes and tests. Record baseline latency and failure data.
2. Write migrations for provenance and saved recipe versions only where the current schema lacks them; protect old records and backfill unknowns as unknown. Add contract and isolation tests.
3. Implement saved-recipe-first discovery and country/cuisine hints, then focused confirmation and provider fallback. Verify no repeat AI call when a saved recipe is chosen.
4. Expand optional period data and combined timeline with explicit actual versus estimated dates.
5. Add deterministic, predeclared meal-level lag comparisons behind a feature flag; validate on fixtures and compare with existing day-level results before exposing evidence cards.
6. Add optional action/follow-up, performance instrumentation and reviewed food reference content; run the accuracy, hosted and device gates before publication.

Any change to medical claims, automatic dietary restrictions or new market availability requires a new founder decision and appropriate review. The next developer must update this spec when choices are settled, rather than silently filling gaps with guesses.
