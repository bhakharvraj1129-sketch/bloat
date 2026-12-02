# Food, periods and personal patterns review

The review branch starts from `1153fdd32d06c5c5db38cf98b9812dcd00046076`, the S1 publishing branch commit served by `bloat-preview.vercel.app` when this work began. See the [v5 proposal](food-cycle-engine-v5-spec.md), Master Plan v4.5 section 0.4 and A11–A16, [decisions](../DECISIONS.md), [test record](../TEST_RESULTS.md), and [deployment notes](../DEPLOYMENT.md).

| Area | Baseline | Review candidate |
|---|---|---|
| Meal entry | Typed-first check, manual groups, recent dishes, AI-gated camera and picker | Explicit named ingredients and unknown answers, dish-name suggestions, remembered recipes, one-off variants and immutable recipe versions, editable history portions and ingredients, exact/approximate/unknown meal time |
| Meal photos | Device picker/capture and checks when enabled; optional copy stored on check | Photo review includes editable dish and portion, explicit ingredient decisions, and manual fallback. The new UI initiates optional private retention after the meal saves, and can reopen a retained image. Deleting the meal removes its attached image. |
| Periods | Optional start/end marks from Activity | Private calendar and daily observations with uncertain dates, editing, JSON export, erasure, and link to the diary day. Confirmed Bloat Score comparison reports coverage over three recorded periods. There are no predicted phases. |
| Patterns | Existing whole-day triggers and summaries | A separate, experimental Pro meal-timing page for one chosen ingredient or manually marked group, with portion, immutable recipe and recorded bowel/period context filters. The flag is off by default. |

## Comparison rules

- 0–2, 2–6, 6–24, 24–48, and 48–72 elapsed hours, with an inclusive start and exclusive end. The meal instant itself is excluded. Known offset and zone remain stored, and diary dates use the saved analysis time-zone history.
- One nonoverlapping, exact-time anchor per analysis date. A comparison serving needs an explicit “Didn’t have” for the selected ingredient or food group. A recorded no-bloating check-in is an observed zero; a blank window is missing. Suggested or guessed ingredients and approximate or unknown times cannot count as exposures.
- Each observed occasion contributes the highest timed reading in its window. The result exposes counts, coverage, exclusions, recorded competing context, the date range, window, method, and contributing diary days. At least seven observed occasions and 50% coverage in each group are required. A large recorded context imbalance suppresses the difference.
- The period view uses exact paired boundaries and recorded scores in the five days before, during, and five days after. It needs three sufficiently covered periods and seven recorded scores in each window. A blank date can never become evidence of no bleeding. Date edits are reflected on the next read. Corrections flag affected report snapshots and revoke associated share links using the existing report mechanism.
- Time-of-day context is used when available. Date-only context is labeled through the method and has no implied clock time. Current comparison outcomes use Bloat Score or recorded bloating strength. The period observations are separately recorded; there is no inference about ovulation, pregnancy, fertility or disease.

## Setup and reversal

Run local migrations first, then build and run the tests against isolated Supabase. The additive migration is [20261202164610_food_cycle_v5.sql](../supabase/migrations/20261202164610_food_cycle_v5.sql). It keeps existing ownership policies and historical snapshots. New code expects the new columns. Applied to `bloat-test` with the owner's approval on 2 Dec 2026; Supabase recorded version `20261202164610`. The preview workflow checks the corresponding repository file locally. AI remains off.

For the local comparison page, set `BLOAT_EXPLORATORY_PATTERNS=1` during build and start. Use `BLOAT_AI_PROVIDER=mock` for local photo and typed-check flows. The normal mock abstains on image content. The successful photo browser test stubs a clearly identified fictional response and stores a matching suggestion in the isolated test database. The existing AI-off setting still hides Photo and AI checks, and keeps typed and manual logging available according to plan.

If this branch is published later and needs rollback, turn off the new comparison and restore the last healthy deployment to the preview alias with the Preview rollback procedure in [DEPLOYMENT.md](../DEPLOYMENT.md). Leave the additive schema and new records in place. An older app will not expose daily period records or new recipe metadata. Its compatibility with meals saved as `unknown` must be checked before reopening the preview. During rollback, keep the new branch available for data access and use authenticated exports where needed. Never drop the new columns as a rollback step.

## Pilot evidence and remaining work

The 12-case [pilot](eval/v5-pilot.json) contains nine authored typed cases and three synthetic images. The mock missed 4 of 27 expected group occurrences, suggested 11 unexpected groups out of 34, abstained on both unclear examples, and recognized 0 of 2 clear synthetic images. Spend was $0. These are fixture results. See the [evaluation procedure](eval/README.md) for the real-provider gate.

Pending independent verification includes real-device iOS/Android camera and permission prompts, real Supabase object retention and cleanup, a representative and independently labeled photo set, and real-provider accuracy. Longer-than-72-hour comparisons, automated ranking, and additional symptom outcomes were deferred. The v4.5 no-prediction rule remains in effect.
