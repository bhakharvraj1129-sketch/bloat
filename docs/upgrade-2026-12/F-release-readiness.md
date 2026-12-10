# F. Release-readiness report: functional upgrade v4.6

Date: 10 Dec 2026. Branch `claude/bloat-continuation-9mjd46`; code head `48f4545` (the last commit that changes the app; later commits change notes only).

**Short answer:** the P0, P1 and P2 work that needed no outside approval is built and passes the local checks below. None of it is published. The preview still serves `0c1e378` (checked: `/v1/version`), the main addresses still serve `83fe4da`, and the hosted test database is unchanged. The next publish needs two separate yeses from the owner: apply migration `20261209120000` to `bloat-test` (D48), then run the Preview workflow. This is not a public-launch candidate: legal review, real AI, payments and the open decisions below are still outstanding. Nothing here claims legal compliance or AI accuracy.

## 1. Implemented and verified (automated tests ran and passed locally)

| Feature | Evidence |
|---|---|
| Bowel log on the new consistency scale (BW-05 to BW-07); earlier records keep their scale | `unit/upgrade-p0`, `api/upgrade-p0`, `api/slice-bd-pro`, `api/acceptance-round`, browser `mutations`, `time-edits` |
| Family history, medical tests and the breath test no longer collected; earlier answers exportable and removable, left out of new reports | `api/upgrade-p0`, `api/report-privacy` |
| Health note (own words, report only) | `api/upgrade-p0`, `api/privacy` |
| Observations instead of swap programmes; old swaps keep their lifecycle | `unit/upgrade-p0`, `api/slice-ef` |
| Account deletion removes photos in nested folders | `api/photo-cleanup` |
| Daily check: hours of sleep, mood, energy (Pro); clearing on any plan | `api/upgrade-p1` (7), browser `upgrade-p1` (2) |
| Period tracking as a choice; never offered or shown with Man | `unit/upgrade-p1` (3), `api/upgrade-p1` (4), browser `upgrade-p1` (1), `mobile-review` |
| Relief actions; "Took a medicine" as a record only | `unit/upgrade-p1`, `api/upgrade-p1`, `api/action-outcomes` |
| Reminders: optional, in-app, local time, no streaks | `unit/upgrade-p1`, `api/upgrade-p1` (3), browser `upgrade-p1` (1) |
| Dish-name suggestions v2 (Hinglish spellings, typos, provenance) | `unit/upgrade-p1` (5), `unit/food-cycle-v5`, `api/upgrade-p1` (1), browser `upgrade-p1` (1) |
| Everything that existed before (regression) | the full suites in section 5 |

"Verified" here means local automated tests on emulated phone screens in Chromium. It does not mean a real phone, Safari, a screen reader or the hosted preview.

## 2. Implemented but not verified in the publishing gate

| Feature | Why |
|---|---|
| Bowel and daily-check comparisons (`/v1/insights/factors`) | Their full test needs a second server with the exploratory switch on. It passed locally (port 3300); the Preview workflow does not start such a server, so in the gate only the "switched off" test runs. |
| Password reset by email | Needs the password-reset server; passed locally (section 5). Real email delivery has never been checked. |

## 3. Available in the preview

Nothing from this upgrade yet. The preview serves `0c1e378` ([Preview run 73](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48362488273), `dpl_7bixPgmfshRCAfaYC1qMn3e6PiUe`).

## 4. Disabled by feature flags

| Feature | Switch | Where it is off |
|---|---|---|
| Bowel and daily-check comparisons | `BLOAT_EXPLORATORY_PATTERNS` | preview (also no screen yet) |
| Meal timing comparisons | `BLOAT_EXPLORATORY_PATTERNS` | preview |
| AI meal checks and photos | `BLOAT_AI_PROVIDER=off`, `meal_photos` | preview |
| Habit experiments, swap experiments, Learn library, daily cards | `BLOAT_OFF_FEATURES` | preview (beta settings) |
| Kiwifruit experiment | paused (D5) | everywhere |

## 5. Test results (10 Dec 2026, local)

Where it ran: local Supabase in Docker, and the app built from this branch on port 3100. Every check below ran on the final app code (`48f4545`) except the first full browser run, which ran on the build just before it (app code `2d0dfba`). The only change between them is the three route fixes in `48f4545` (a failed database read now stops a save instead of looking like "nothing saved yet"); the new-feature browser file was run again on the final build.

| Check | Server | Passed | Failed | Skipped |
|---|---|---|---|---|
| Typecheck | none | clean | 0 | none |
| Lint | none | 0 errors, 4 warnings (the same four as before this upgrade) | 0 | none |
| Rule tests (19 files) | none | 161 | 0 | 0 |
| API tests (27 files) | 3100 | 220 | 0 | 11 |
| Browser tests, phone (Pixel 7), full run, 25.6 min | 3100 (app code `2d0dfba`) | 387 | 0 | 12 |
| Browser `upgrade-p1.spec.ts` again, final build | 3100 | 5 | 0 | 0 |
| Beta-settings API checks (`acceptance-round`) | 3200, beta settings | 10 | 0 | 0 |
| Beta-settings browser checks (the gate's seven files) | 3200, beta settings, password sign-in | 64 | 0 | 0 |
| Typed meal review, mock AI provider (`launch-review.spec.ts`) | 3300, typed review | 4 | 0 | 0 |
| Password reset with local mail capture | 3300, reset on | 1 | 0 | 0 |
| Bowel and daily-check comparisons (`factor-patterns`) | 3300, exploratory switch on | 2 | 0 | 0 |

**Skipped, and why.** Each skipped test needs a server started with other settings, and each ran and passed on that server in the rows below it:

- API, 11: `acceptance-round` (10) runs on the beta-settings server; the "switched on" factor test (1) runs on the exploratory server.
- Browser, 12: 7 beta-settings tests, 4 typed-review tests and 1 password-reset test.

**Failed:** none. **Blocked:** none of the automated checks. **Not run:** the checks in section 9, which no automated test covers.

The mock AI provider gives fixed answers for testing; passing with it says nothing about real AI accuracy.

The three route fixes in `48f4545` change only what happens when a database read fails. No automated test makes the database fail, so that failure path itself is checked by reading the code, not by a test.

## 6. Blocked by approval

| Item | Needs | Decision |
|---|---|---|
| Publishing this work | migration on `bloat-test`, then a Preview run, each with the owner's yes | D48 |
| Real AI meal checks | provider key, spending limit, then the 300 typed dishes and 100 photos accuracy check | D46 |
| Warning-sign routing | a regulatory adviser's view | D47 |
| Wording of every new question and sentence | owner's reading | D49 |
| Privacy notice and terms | business details, then a lawyer | D50, D12 |
| Plan for the daily check; period default; reminders plan | owner | D51, D52, D53 |
| Showing bowel and daily-check comparisons; a sleep cut-off | owner | D54 |
| Payments, public sign-up | existing launch gates | D19 and earlier |

## 7. Deferred (specified, not built)

Several items in one meal; a preparation question; a water quantity; a public food-name source (FoodData Central); portion-level and frequency comparisons. Specifications: C section 9 and D section 4.

## 8. Excluded

Everything in the exclusion register (C section 14), and the P3 additions (barcode scanning, wearables, an AI diary assistant, recipe discovery), which are documented in C section 13 and not built.

## 9. Not checked

- Real phones, Safari, screen readers.
- The hosted preview with this build (it has not been published).
- Real AI accuracy, latency and cost (AI is off; mock results are not evidence).
- Real email delivery for password reset.
- Legal compliance of any document.
- Whether the Hinglish and regional spellings read naturally to native speakers.
