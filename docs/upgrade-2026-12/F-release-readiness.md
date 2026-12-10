# F. Release-readiness report: functional upgrade v4.6

Date: 10 Dec 2026, revised for the owner's third brief of that day ("final founder decisions, legal boundary
corrections and release preparation"). Branch `claude/bloat-continuation-9mjd46`. Final app code `5c08344`; the
commits after it change notes, tests' bookkeeping and the Preview workflow only (section 5). The earlier versions of
this report are in git history (`c827710` for the continuation, `2e05ab6` for the first round).

**Short answer:** everything in the third brief that needed no outside approval is done, and the full set of automated
checks ran locally on the final app code (section 5). The two approved migrations are on `bloat-test` and were
verified there. **Nothing was published:** the preview still serves `0c1e378` and the main addresses still serve
`83fe4da`. This is not a public-launch candidate and makes no claim of legal compliance, real AI accuracy or
launch readiness: legal, regulatory and statistical reviews, real email, real AI, payments and public sign-up are
all still closed (section 6).

Statuses are the brief's: **Complete**, **Tested locally**, **Hosted and verified**, **Disabled**, **Deferred**,
**Excluded**, **Blocked by external approval**, **Not checked**. Per-feature code and test references are in the
matrix (B); the evidence behind every field, pattern, score and claim is in the evidence register (G).

## 1. This brief, item by item

| Item | Status | Evidence |
|---|---|---|
| D44, D48: two migrations on `bloat-test` | Hosted and verified | Hosted versions `20261210125500`, `20261210125624`; checks before and after, existing records intact, the preview's six account-free checks passed afterwards (`migration-20261209120000.md` section 7; `876275c`) |
| Grants correction `20261210140000` | Tested locally; Blocked by external approval for `bloat-test` (D59) | `api/privacy` checks grants |
| D45: Resend SMTP for Supabase Auth | Complete as preparation; sending Disabled | `email-and-ai-setup.md` part 1; reset flow tested with local mail capture only |
| D46: real AI off, spending zero | Disabled; benchmark Blocked by external approval (budget) | `email-and-ai-setup.md` part 2; `docs/eval/README.md` (0 of 400 cases sourced) |
| D47: no urgency classification; records note | Complete, Tested locally | `d107c6b`, `5683537`; `api/medical-boundary` (every reachable API path), `api/slice-a-episodes`, `api/slice-a-days`, `unit/rules` |
| NHS terms: OGL attribution | Complete, Tested locally | `d148fc9`; `help-page-provenance.md`; `unit/rules`, `e2e/core` |
| D49: wording | Complete, Tested locally | `unit/d49-wording` |
| D50: legal drafts and country checklist | Complete as drafts; review Blocked by external approval | `legal/legal-review-checklist.md`, `legal/data-flow-inventory.md`, `legal/privacy-notice-draft.md`, `legal/terms-draft.md` |
| D51 to D53 | Complete (as built in choice 50) | `final-review-2026-12-10.md` sections 2 and 3 |
| D54, D55: exploratory analyses; sleep baseline without look-ahead | Tested locally; Disabled on the preview | `unit/factor-patterns` ("D55 no look-ahead…"), `api/factor-patterns` on the switched-on server |
| D56: FoodData Central names | Complete, Tested locally | `5c08344`; `unit/food-names`, `api/upgrade-p1`, `e2e/upgrade-p1`; `food-catalogue.md` |
| D57: preparation comparison | Excluded | ML-13 recorded only |
| D58: amended Q166, contributing periods | Complete, Tested locally | `unit/insights`; `5683537` |
| Evidence register corrections (G) | Complete | `fc14e41` |
| Feature freeze, claims sweep | Complete (search and reading; not a legal review) | `final-review-2026-12-10.md` section 6 |
| Processors and data flows inventory | Complete as a draft for legal review | `legal/data-flow-inventory.md` |
| Preview workflow: password recovery checked on a fourth server | Complete; not yet run on GitHub | `.github/workflows/preview.yml`, `scripts/test-counts.mjs` |

## 2. Implemented but not independently verified

| Feature | Why |
|---|---|
| "Recent items" chips in Add meal | The selection rule has direct tests (`unit/food-names`); no browser test clicks a chip |
| Password reset and invitation by email | Passed on the local reset server with local mail capture; real email delivery has never been checked |
| Emergency numbers per country (911, 911, 112) | The official pages refused automated reading; the numbers were confirmed from search results on the official domains (`help-page-provenance.md` section 5). A person should check them in a browser before launch |

## 3. Available in the preview

Nothing from this upgrade. The preview serves `0c1e378` (Preview run 73). The database under it now has the two new
migrations; that build works with them (its own API tests passed on the upgraded schema locally before applying, and
the six account-free checks passed on the preview afterwards). Its preferred-name save, which needed the new column,
now has it.

## 4. Implemented but disabled

| Feature | Switch | Where it is off |
|---|---|---|
| Bowel and sleep comparisons, meal timing comparisons | `BLOAT_EXPLORATORY_PATTERNS` | preview (D54) |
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

Status: Tested locally. Nothing here ran on GitHub, on the hosted preview, on a real phone, in Safari, with a screen
reader, with real AI or with real email.

## 6. Release blockers and external approvals

| Blocker | Needs | Decision |
|---|---|---|
| Publishing this work | a Preview run, with the owner's separate yes | - |
| Grants correction on `bloat-test` | the owner's yes | D59 |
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
- The hosted preview with this build (not published).
- Real AI accuracy, latency and cost; mock results are not evidence.
- Real email delivery.
- Legal compliance of any document, in any country. Nothing here is a legal opinion or a regulatory clearance.
- Whether the Hinglish and regional spellings read naturally to native speakers.
- Whether the project-defined thresholds are statistically adequate.
