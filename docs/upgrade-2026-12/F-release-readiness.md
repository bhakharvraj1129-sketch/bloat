# F. Release-readiness report: functional upgrade v4.6

Date: 10 Dec 2026, revised for the owner's third brief of that day ("final founder decisions, legal boundary
corrections and release preparation"), and again that night after D59 and the test preview publication ("Final
approval: D59 and Bloat Buddy test preview publication"), and on 12 Dec 2026 after D61 ("YES. I approve D61"). Branch `claude/bloat-continuation-9mjd46`. Final app code `5c08344`; the
commits after it change notes, tests' bookkeeping and the Preview workflow only (section 5). The earlier versions of
this report are in git history (`c827710` for the continuation, `2e05ab6` for the first round).

**Short answer:** everything in the third brief that needed no outside approval is done, and the full set of automated
checks passed, locally and then twice on GitHub in the publishing gate (section 5). The four approved migrations,
including D59 and D61, are on `bloat-test` and were verified there; D61 changed privileges only, so the published
build needed no republishing. **Published to the test preview only:** `bloat-preview.vercel.app`
serves `14e30d0` (app code `5c08344`), built by Preview run 76 with the exploratory comparisons switched off; the main
addresses still serve `83fe4da`. Only account-free checks ran on the hosted preview; nothing signed in was checked
there. This is not a public-launch candidate and makes no claim of legal compliance, real AI accuracy or launch
readiness: legal, regulatory and statistical reviews, real email, real AI, payments and public sign-up are all still
closed (section 6).

Statuses are the brief's: **Complete**, **Tested locally**, **Hosted and verified**, **Disabled**, **Deferred**,
**Excluded**, **Blocked by external approval**, **Not checked**. Per-feature code and test references are in the
matrix (B); the evidence behind every field, pattern, score and claim is in the evidence register (G).

## 1. This brief, item by item

| Item | Status | Evidence |
|---|---|---|
| D44, D48: two migrations on `bloat-test` | Hosted and verified | Hosted versions `20261210125500`, `20261210125624`; checks before and after, existing records intact, the preview's six account-free checks passed afterwards (`migration-20261209120000.md` section 7; `876275c`) |
| Grants correction `20261210140000` (D59) | Hosted and verified | Applied as hosted `20261210183626` after pre-flight checks; 0 of 684 client write privileges left; 456 direct write and truncation attempts refused; isolation and counts unchanged (`migration-20261209120000.md` section 8). Gap found: MAINTAIN stayed on seven tables, closed by D61 (next row) |
| MAINTAIN correction `20261212153000` (D61) | Hosted and verified | Applied as hosted `20261212153520` (12 Dec 2026) after pre-flight checks and a local test; client MAINTAIN 0 of 14 left; no effective client right beyond reading, counting inherited rights and default privileges; 570 direct write, truncate and strong-lock attempts refused; isolation, reads, a server-side write and all counts and checksums as before (`migration-20261209120000.md` section 9) |
| Preview settings check before publishing | Complete, Tested | `scripts/check-preview-settings.mjs`, run by the Preview workflow before the checks and before the Vercel build; refuses exploratory comparisons, the test login, AI, real billing, recovery emails and the off features being switched on, and anything it cannot read; `unit/preview-settings` (14 cases) |
| D45: Resend SMTP for Supabase Auth | Complete as preparation; sending Disabled | `email-and-ai-setup.md` part 1; reset flow tested with local mail capture only |
| D46: real AI off, spending zero | Disabled; benchmark Blocked by external approval (budget) | `email-and-ai-setup.md` part 2; `docs/eval/README.md` (0 of 400 cases sourced) |
| D47: no urgency classification; records note | Complete, Tested locally | `d107c6b`, `5683537`; `api/medical-boundary` (every reachable API path), `api/slice-a-episodes`, `api/slice-a-days`, `unit/rules` |
| NHS terms: OGL attribution | Complete, Tested locally | `d148fc9`; `help-page-provenance.md`; `unit/rules`, `e2e/core` |
| D49: wording | Complete, Tested locally | `unit/d49-wording` |
| D50: legal drafts and country checklist | Complete as drafts; review Blocked by external approval | `legal/legal-review-checklist.md`, `legal/data-flow-inventory.md`, `legal/privacy-notice-draft.md`, `legal/terms-draft.md` |
| D51 to D53 | Complete (as built in choice 50) | `final-review-2026-12-10.md` sections 2 and 3 |
| D54, D55: exploratory analyses; sleep baseline without look-ahead | Tested locally; Disabled on the preview since run 76 (it was on there, unrecorded, from 3 Dec until run 74; `DEPLOYMENT.md`) | `unit/factor-patterns` ("D55 no look-ahead…"), `api/factor-patterns` on the switched-on server |
| D56: FoodData Central names | Complete, Tested locally | `5c08344`; `unit/food-names`, `api/upgrade-p1`, `e2e/upgrade-p1`; `food-catalogue.md` |
| D57: preparation comparison | Excluded | ML-13 recorded only |
| D58: amended Q166, contributing periods | Complete, Tested locally | `unit/insights`; `5683537` |
| Evidence register corrections (G) | Complete | `fc14e41` |
| Feature freeze, claims sweep | Complete (search and reading; not a legal review) | `final-review-2026-12-10.md` section 6 |
| Processors and data flows inventory | Complete as a draft for legal review | `legal/data-flow-inventory.md` |
| Preview workflow: password recovery checked on a fourth server | Complete; passed on GitHub in runs 74 and 76 (run 75 failed twice on two test timing races before the recovery server; `TEST_RESULTS.md`) | `.github/workflows/preview.yml`, `scripts/test-counts.mjs` |
| Test preview publication | Published (account-free checks only) | Run 74 published `dpl_7y6whzs5Qx19JC3YSj4LChdsbyns`; run 75 failed twice in the checks (two browser tests raced the app; nothing published); `14e30d0` made those tests wait for the app's step; run 76 published it with exploratory comparisons off as `dpl_GcRGyoASZeW3tGUVWhh3uDaAYhBn` (11 Dec, 00:59 UTC); `/v1/version` answers `14e30d0`; `DEPLOYMENT.md` |

## 2. Implemented but not independently verified

| Feature | Why |
|---|---|
| "Recent items" chips in Add meal | The selection rule has direct tests (`unit/food-names`); no browser test clicks a chip |
| Password reset and invitation by email | Passed on the local reset server with local mail capture; real email delivery has never been checked |
| Emergency numbers per country (911, 911, 112) | The official pages refused automated reading; the numbers were confirmed from search results on the official domains (`help-page-provenance.md` section 5). A person should check them in a browser before launch |

## 3. Available in the preview

Since run 76 (11 Dec 2026, 00:59 UTC) the preview serves this upgrade, on synthetic data and password sign-in for
owner-made test accounts only: bloating episodes and the Bloat Score; bowel records (consistency, coverage, straining,
completeness, urgency, relief); optional Free sleep (duration and quality), stress and water quantity; meals with
several items, each with portion, ingredients and preparation, the 5,212 FoodData Central names, regional dish names
and aliases, recent and saved foods; menstrual tracking with the approved eligibility rules and the before, during
and after comparison; relief actions; the six optional Free reminder types (in-app); personal descriptive
statistics; reports, exports and deletion; the help page with its licence attribution; the approved design.

Status: published, not checked signed in on the hosted preview. Every item above passed its automated checks on
GitHub against a local copy of the database; on the hosted preview only the six account-free checks ran.

## 4. Implemented but disabled

| Feature | Switch | Where it is off |
|---|---|---|
| Bowel and sleep comparisons, meal timing comparisons | `BLOAT_EXPLORATORY_PATTERNS` (`0`) | preview (D54), since run 76; on from 3 Dec until run 74, unrecorded |
| AI meal checks and photos | `BLOAT_AI_PROVIDER=off`, `meal_photos` | preview (D46) |
| Password recovery and invitation emails | `BLOAT_PASSWORD_RESET` unset; custom SMTP not set up | preview (D45) |
| Observations, habit and swap experiments, Learn library, daily cards | `BLOAT_OFF_FEATURES` | preview (beta settings) |
| Kiwifruit experiment | paused (D5) | everywhere |
| Public sign-up, payments, test login | Supabase sign-ups off; mock billing; `BLOAT_TEST_LOGIN=0` | preview |

## 5. Test results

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

Status: Tested locally, then in the publishing gate on GitHub on commits `99bc2f3` and `14e30d0` (the same app code):
Preview runs 74 and 76 each passed every suite above with the same counts (run 75 failed twice, each time on one
browser test that raced the app; `14e30d0` fixed both tests, not the app) and the six account-free checks on the
hosted preview before and after publishing (`TEST_RESULTS.md`, first section). Nothing here ran signed in on the hosted
preview, on a real phone, in Safari, with a screen reader, with real AI or with real email.

## 6. Release blockers and external approvals

| Blocker | Needs | Decision |
|---|---|---|
| Signed-in checks on the hosted preview | the owner's approval of run accounts, or the owner checking with the approved test account | - |
| Real email | sending domain and support address, Resend key set in Supabase by the owner, real delivery test | D45, D11 |
| Real AI meal checks | approved budget, key set by the owner, sourced reference set, then the benchmark | D46, D3 |
| Medical boundary | a regulatory adviser's view (CDSCO software guidance, FDA general wellness, Health Canada) | D47 (launch requirement) |
| Privacy notice and terms | owner details (checklist section 6), then a lawyer; DPDP Rule 8(3) retention question | D50, D12 |
| Project-defined thresholds and exploratory analyses | a statistician's review before any public use | D55 |
| Payments, public sign-up | existing launch gates | D19, D27 |

## 7. Deferred

Next-period estimate; the 300 typed and 100 photo AI benchmark (needs D46); a comprehensive Indian food-name
source (licensing); portion, eating frequency, repeated exposure, recipe-version and symptom-free occasion comparisons
(each needs a documented method and approval, D section 4); barcode scanning, wearables, an AI diary assistant and
recipe discovery (C section 13).

## 8. Excluded

Urgency classification and symptom-based recommendations (D47); preparation comparison (D57); mood and energy (D51);
push and email reminders (D53); calories and nutrition values; ingredient inference from a food name; everything in
the exclusion register (C section 14).

## 9. Not checked

- Real phones, Safari, screen readers.
- Anything signed in on the hosted preview: no approved account was available to this session, so the published
  features were checked there only through the six account-free checks.
- Real AI accuracy, latency and cost; mock results are not evidence.
- Real email delivery.
- Legal compliance of any document, in any country. Nothing here is a legal opinion or a regulatory clearance.
- Whether the Hinglish and regional spellings read naturally to native speakers.
- Whether the project-defined thresholds are statistically adequate.
