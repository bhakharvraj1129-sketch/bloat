# Bloat Buddy public launch readiness

Status on 1 Dec 2026. D43 remains the visual baseline. The shared S1 preview serves
`7e147bb60fadc34751aed14ddb6cf5b73fcf022f`, deployment `dpl_Bhmo2mbT7QU9pWQ2sLyZF5ZRW16W`,
as verified by the alias lookup, the version endpoint and [Preview run 37](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46644351765).
Its deployable code contains flows that the environment intentionally hides. Presence in the bundle,
a test reference, a passing synthetic test, and availability to hosted users are separate evidence.

## A05 screen inventory

“On” means available in the S1 preview, subject to its invite and Free/Pro limits. Auth and interactive
entries below use the stated test families in `tests/e2e` or `tests/api` as evidence references.
Run 37 passed typecheck, lint, 133 rule tests, 186 API tests, 346 phone-browser tests,
10 beta API checks and 65 beta browser checks. Six signed-out hosted checks passed
before alias assignment and six passed after it. The other server ran the
beta-only skips. The separately gated password-reset case remained skipped. Signed-in
shared-preview journeys, physical devices and screen-reader tests still need evidence.

| Plan | App entry | Test references | S1 preview and public launch gap |
|---|---|---|---|
| 01 | `/` | core, experience, hosted preview | On. Public activation gated. |
| 02 | `/start` | core, navigation | On. Country readiness still needs owner review (D2). |
| 03 | `/unavailable` | navigation, waitlist | On. |
| 04 | `/help` | rules, core, navigation | On. Verify helplines for launch and decide Q70 copy. |
| 05 | `/sign-in` | core, email-code, acceptance-round | S1 has password sign-in for provisioned testers. OTP is implemented locally. Hosted sender and Google remain pending. |
| 06 | `/sign-in/code` | email-code | Off. Local OTP verification and resend. |
| 07 | `/setup`, consent | core, navigation, onboarding API | On. Public Terms and Privacy pending. |
| 08 | Setup, location/time/units | core, time-edits | On. |
| 09 | Setup, bloating | core, onboarding API | On. |
| 10 | Setup, other symptoms | core, onboarding API | On. |
| 11 | Setup, food | core, onboarding API | On. |
| 12 | Setup, health context | core, onboarding API | On. |
| 13 | Setup, followed habits | core, onboarding API | On. v4.5 also adds a goals step. |
| 14 | Setup summary and `/how-bloat-works` | core, charts | On. |
| 15 | `/today` | today, accessibility, mutations | On. Signed-in hosted check pending. |
| 16 | Today, Log bloating | core, mutations, slice-a-episodes | On. |
| 17 | Today, ongoing | today, mutations, slice-a-episodes | On. |
| 18 | Today, end | core, mutations, slice-a-episodes | On. |
| 19 | Today, still happening | today, slice-a-episodes | On. Re-prompt behavior D1 open. |
| 20 | Today, Add meal | core, mutations, slice-a-meals | Typed and manual on. Photo is off. New picker, preview and capture controls are in this candidate. |
| 21 | Add meal, ingredient review | core, mutations, slice-c-meal-ai, photo-cleanup | Off. Mock/fixture paths exist. Real AI accuracy gate pending. |
| 22 | Today, Add activity | today, mutations, slice-bd-pro | On. Times on daily habit taps are D23. |
| 23 | Today, exercise dialog | today, mutations, slice-bd-pro | Pro. Create, edit and delete are implemented in the candidate. |
| 24 | Today, bowel dialog | today, mutations, slice-bd-pro | Pro. Create, edit and delete are implemented in the candidate. |
| 25 | `/review/[date]` | core, mutations, slice-a-days | On. |
| 26 | `/history` | history, charts, accessibility | On. Pro chart respects Hide charts. |
| 27 | `/day/[date]` | history, time-edits, mutations | On. Additional editable fields are D24. |
| 28 | `/report` | charts, mutations, report-privacy | Pro. |
| 29 | `/journey` | charts, slice-bd-pro | Pro. v4.5 replaces monthly screen. |
| 30 | `/insights` | balloons, charts, slice-bd-pro | Pro. |
| 31 | `/experiments` | mutations, slice-ef | Off in S1. Functional synthetic flow. Kiwifruit remains paused (D5). |
| 32 | Experiments, swap safety check | mutations, slice-ef | Off in S1. Synthetic eligibility/decline cases. |
| 33 | `/experiments/[id]` | mutations, slice-ef | Off in S1. Synthetic progress, pause/end and result. |
| 34 | `/cards` | cards, mutations, slice-ef | Off. Human source review and wording decisions pending. |
| 35 | `/learn` | cards, slice-ef | Off. Article outlines only (D16). |
| 36 | `/health` | navigation, mutations, slice-bd-pro | Pro. |
| 37 | `/doctor`, `/share/[token]` | mutations, report-privacy, report-staleness, slice-bd-pro | Pro PDF and consented sharing. Signed-in hosted check pending. |
| 38 | `/upgrade` | core, mutations, slice-bd-pro | Offer and upgrade tap. No provider checkout. |
| 39 | `/me` | mutations, chart-preference, redesign, privacy | On. D44 name column unavailable on hosted S1. Export and deletion synthetic-tested, including files and revoked shares. |

Extra D43 account screens include password reset, activation and expired-link handling under
`/sign-in`. Local mail-capture coverage exists. Hosted invitation and reset remain off.
The plan's prototype name step is currently an editable field in You. No new health fields are
needed for preferred name. The separate D44 migration is already in the repository and still
requires approval to apply on `bloat-test`.

## B03 endpoint cross-check

The route inventory below records the code surface. The same S1 flags as the screen table apply.
The planned `POST /v1/meal-photos/analyze` operation is combined into `POST /v1/meal-photos` so
photos can go straight to in-memory cleaning and the check. The candidate adds revision-checked exercise and bowel PATCH methods and invalidates affected stored reports and share links. Recalled foods currently use the implemented `GET/PUT` contract. Pause, resume, cancel,
ordering and webhook handling currently have synthetic billing evidence only. Provider checkout
still returns an unavailable response. The founder queue exists in the repo but is off on the
preview. Content publishing, processor notifications and a real restore rehearsal remain open.

| Route | Methods in source |
|---|---|
| `/v1/account/delete` | POST |
| `/v1/admin` | GET, POST |
| `/v1/auth/test-login` | POST |
| `/v1/billing/cancel` | POST |
| `/v1/billing/checkout` | POST |
| `/v1/billing/entitlement` | GET |
| `/v1/billing/mock-purchase` | POST |
| `/v1/billing/pause` | POST |
| `/v1/billing/resume` | POST |
| `/v1/billing/webhook` | POST |
| `/v1/bowel/[id]` | DELETE, PATCH |
| `/v1/bowel` | POST |
| `/v1/cards/[id]/feedback` | POST |
| `/v1/cards/today` | GET |
| `/v1/commands/[key]` | GET |
| `/v1/consents/[type]` | DELETE |
| `/v1/consents/reconfirm` | POST |
| `/v1/consents` | GET, POST |
| `/v1/days/[date]/activities` | PUT |
| `/v1/days/[date]/no-bloating-so-far` | POST |
| `/v1/days/[date]/review` | PUT |
| `/v1/days/[date]` | GET |
| `/v1/dishes/[id]/versions` | POST |
| `/v1/dishes` | GET, POST |
| `/v1/episodes/[id]/end` | POST |
| `/v1/episodes/[id]` | PATCH, DELETE |
| `/v1/episodes/[id]/samples` | POST |
| `/v1/episodes/[id]/still-happening` | POST |
| `/v1/episodes/[id]/suspicions` | POST |
| `/v1/episodes/[id]/symptoms` | POST |
| `/v1/episodes/[id]/warning-signs` | POST |
| `/v1/episodes` | POST |
| `/v1/exercise/[id]` | DELETE, PATCH |
| `/v1/exercise` | POST |
| `/v1/experiments/[id]/add-back` | POST |
| `/v1/experiments/[id]/days` | POST |
| `/v1/experiments/[id]/end` | POST |
| `/v1/experiments/[id]/result` | GET |
| `/v1/experiments/[id]/resume` | POST |
| `/v1/experiments/[id]/wellbeing` | POST |
| `/v1/experiments/checks` | POST |
| `/v1/experiments` | GET, POST |
| `/v1/export/[job]` | GET |
| `/v1/export` | POST |
| `/v1/food-suggestions` | POST |
| `/v1/health/conditions` | GET, PUT |
| `/v1/health/family` | PUT |
| `/v1/health/lactose` | PUT |
| `/v1/health/tests` | POST, DELETE |
| `/v1/help/ack` | POST |
| `/v1/help` | GET |
| `/v1/history` | GET |
| `/v1/insights/coverage` | GET |
| `/v1/insights/rhythm` | GET |
| `/v1/insights/suggestions/dismiss` | POST |
| `/v1/insights/suggestions` | GET |
| `/v1/insights/summary` | GET |
| `/v1/insights/triggers` | GET |
| `/v1/journey` | GET |
| `/v1/library` | GET |
| `/v1/me/followed-activities` | PUT |
| `/v1/me/logging-mode` | PUT |
| `/v1/me/profile` | PATCH |
| `/v1/me/state` | GET |
| `/v1/meal-photos` | POST |
| `/v1/meals/[id]/food-groups` | PUT |
| `/v1/meals/[id]/ingredients` | PUT |
| `/v1/meals/[id]` | PATCH, DELETE |
| `/v1/meals/recalled-check` | GET, POST |
| `/v1/meals` | POST |
| `/v1/medicines/[id]/changes` | POST |
| `/v1/medicines/[id]` | DELETE |
| `/v1/medicines` | GET, POST |
| `/v1/nudges/doctor/response` | POST |
| `/v1/onboarding/commit` | POST |
| `/v1/places/pincode` | POST |
| `/v1/reports/[id]/pdf` | GET |
| `/v1/reports/[id]` | GET, DELETE |
| `/v1/reports/[id]/shares` | POST, DELETE |
| `/v1/reports` | GET, POST |
| `/v1/version` | GET |
| `/v1/waitlist` | POST |

## 200 acceptance cases

[Acceptance traceability table](acceptance-table.md) maps all 200 JSON IDs to the available
test references and known gaps. 173 have a test reference, 14 are partial, four are blocked and
nine are unimplemented under the current classification. A matching test title alone cannot
establish a pass. Use the run-level evidence in [TEST_RESULTS](../TEST_RESULTS.md) for execution.
The 200-case public-launch requirement remains open.

## Plan conflicts and owner prerequisites

- v4.5 section 0.4 sets a 1,600 px maximum and 2 MB provider cap. The legacy photo config says
  1,000 px. This candidate uses the v4.5 limits in the shared photo pipeline. The AI harness and
  live route both use that same server prep.
- The Build Guide specified hand-built SVG charts. The later D43 visual baseline retains the
  current chart implementation and its text/table alternatives. The Today change reuses the
  existing day summary and average functions.
- The public auth plan uses email codes and Google. The later password/invitation decision applies
  to S1. The Preview workflow verifies closed sign-ups. Public onboarding needs an isolated
  staging environment with sign-ups enabled, a verified sender, the code template and matching
  redirect URLs. Enable Google only after its consent screen and staging callback are configured.
- Gate 1 needs the support contact and approved Terms/Privacy, a source/content review and helpline
  check, a named incident owner and rehearsal, and founder MFA/queue access. D4, D5, D6, D7, D8,
  D11, D12 and D16 remain open. Legal and health copy were left as reviewed.
- The AI gate needs a separately scoped test key, spending approval and the sourced corpus of
  300 typed dishes and 100 photos. The existing runner reports US, Canada and India including the
  regional Indian subset. A mock or partial corpus cannot satisfy the accuracy gate.
- Gate 2 needs an entity, a selected US/Canada merchant of record, and Razorpay sandbox access for
  India. Provide sandbox plan IDs and hosted secret bindings after choosing the providers. The
  approved price book remains US$5.99/14.99/39.99, CA$7.99/19.99/54.99, and ₹199/549/1,999 for
  monthly/three-month/yearly respectively. Live charging also needs published refund, pause and
  cancellation terms, a paid-conversion test and a unit-economics model.
- Physical iOS Safari and Android Chrome camera tests, a real screen-reader pass, a backup/restore
  rehearsal and signed-in hosted checks with approved disposable accounts are still open.
- S3 consults, chatbot, label scanning and other later capabilities are outside this release.

## Performance evidence for this candidate

Five fresh Chromium contexts using the Pixel 7 preset, reduced motion and identical synthetic
responses with a fixed 120 ms delay per API request. Each run uses the production build and starts
from a fresh browser context. These are local interaction measurements, not real-network or
database benchmarks.

| Median endpoint | S1 baseline | Candidate |
|---|---:|---:|
| Open Today until the week shows a confirmed score | 522 ms | 431 ms |
| Today state/History requests before the week is ready | 2 | 1 |
| Open Log chooser | 82 ms | 105 ms |
| Save a manual meal to confirmation | 230 ms | 217 ms |
| Switch to History until a confirmed day is visible | 232 ms | 215 ms |
| Switch to Patterns until the empty result is visible | 209 ms | 205 ms |

The request sequence identified the state-to-History waterfall on Today. The candidate reuses the
day summaries in the state response. The other timing differences are from a small, variable
sample. Log opening measured slower in this run and needs a repeat on a real mobile device.

A repeat used five fresh Pixel 7 Chromium contexts on each of the production
builds, `c0c7820` and `7e147bb`, with the same 120 ms mock API delay, reduced
motion and the first context traced. Today was the improvement reproduced in
both runs. The other timings varied across runs.

| Action | Before, ms | After, ms |
|---|---:|---:|
| Today populated week | 548 | 446 |
| Open Log | 101 | 119 |
| Save a manual meal | 229 | 230 |
| Switch to History | 227 | 233 |
| Switch to Patterns | 205 | 231 |

Before the change, the Today trace started the state request, spent 128 ms on
it, and started the separate history request at +187 ms. The history request
took another 127 ms. After the change, the browser filled Today using its state
response in 129 ms without the second request. History still fetched its own
data when opened. These are synthetic client timings, without real backend
latency or real-device performance evidence.

The follow-on History build was checked with 30 fictional confirmed days and
four fresh phone-browser contexts. The Free list, the Pro list with Hide
charts, and the Pro calendar each loaded zero of the Recharts-containing
chunks, compared with one 478,687-byte decoded chunk in every view before.
The Pro chart loaded its chart chunk and rendered, and the calendar still
opened with its accessible heading. History waits for navigation to load the
chart-heavy report and journey routes. The one controlled load per view
measures inclusion of the chunk, with too little timing evidence to conclude
that every view is faster. The Pro chart waits for a separate download on a
cold load.

## Historical isolated staging verification

The former protected host `https://bloat-staging-ro5277lza-typeshi2.vercel.app` served `2971c158fd8ebb68c13a8f543d4d61257cf5c57d`, deployment
`dpl_6eqN4gk3YSUCXLyQyYkipQ15KxZk`. The full repository suite passed on
[the build run](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46691793370).
[The smoke-only rerun](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46700018905)
matched the served SHA to that run, confirmed protected access and checked
the signed-out sign-in page and private API response. See
[TEST_RESULTS](../TEST_RESULTS.md) for the CLI failure and credential cleanup.

On 1 Dec 2026, `bloat-staging` received all eight migrations, including the optional
preferred name, account deletion, and atomic founder review. The production-mode
app at `4a9cd1d` was run locally against this hosted Supabase project. Two confirmed
fictional accounts passed password sign-in, onboarding, empty preferred name,
preferred-name persistence after a fresh sign-in, row-level profile isolation,
and owner-only export with the right meal contents. A second pair also passed
Auth refresh, sign-out, doctor report and PDF isolation, and creating a
consented share. Deletion revoked the share, app access and Auth refresh tokens.
Deletion was also checked with a legacy photo in a nested Storage folder.
Direct database checks found zero remaining fixture accounts and photo objects. This
exercise used no email and no existing tester account.

Email delivery was never verified in the isolated setup. The work above is historical evidence. Use [the S1 preview](https://bloat-preview.vercel.app) for current hosted checks and keep its invitation-only settings. Email code, reset and expired-link behavior can still be checked locally with synthetic accounts. The staging schema approval did not carry over to `bloat-test`.

## Safety-source verification on 1 Dec 2026

- Rechecked the original bloating source and the emergency, urgent and routine categories. The
  app's stored localized wording remains the approved adaptation. [NHS Bloating](https://www.nhs.uk/symptoms/bloating/)
- Verified the North American emergency number used in the country rules.
  [US National 911 Program](https://www.911.gov/calling-911/) ·
  [Parks Canada emergency contacts](https://www.parks.canada.ca/voyage-travel/securite-safety/urgence-emergency)
- Verified India's emergency number. [India Ministry of Home Affairs](https://www.mha.gov.in/emergency-response-support-system-erss)
- Checked the US and Canada eating-disorder support entries against published service references.
  [Mental Health America referral page](https://screening.mhanational.org/content/national-alliance-for-eating-disorders-referral-services/) ·
  [NEDIC contact page](https://nedic.ca/contact/)
- The India entry points to a general mental-health service. Confirm its country-specific
  description before marketing that entry as eating-disorder-specific.
  [Government of India Tele-MANAS briefing](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2321522&lang=1&reg=1)

The source review above checks public listings, with no test calls. Review every published card,
article and food-group source separately before signing off Gate 1.

## Founder beta cohort report

The follow-on code aggregates an eight-week onboarding cohort by residence
country from product-event categories and timestamps. The founder can compare
5–7 and 24–30 day retention with completed-window denominators, recent Upgrade
taps among active accounts, and outstanding or overdue safety reviews. The
report requires founder MFA and records each read in the audit log. It uses UTC
days and treats the onboarding day as day one. Local PostgreSQL fixtures
verified outcomes, denominators and RPC permissions for all three countries.
The rest of the D01 indicators still need instrumentation and pilot evidence.

## Gate 2 sandbox verification plan

The checkout route is still mock-only. The current API suite exercises app entitlements and the
internal event format. A pass there does not verify the chosen providers' checkout, callbacks or
billing controls.

| Country | Provider selection | Sandbox checks |
|---|---|---|
| US | Merchant of record pending | USD price IDs, tax added, hosted checkout, signed webhooks and customer cancellation |
| Canada | Same merchant of record pending | CAD price IDs, tax added, card-country routing independent of residence country |
| India | Razorpay | INR plan IDs, GST-inclusive totals, recurring authorisation and supported-provider pause/resume behavior |

For each supported price interval, record the checkout total and renewal date, the resulting
provider subscription and app entitlement, and renewal, pause, resume, cancel, failure/grace,
refund, dispute and expiry cases. A return URL alone must never grant Pro. Verify signature,
provider event ID deduplication, ordered updates, stale delivery, rejected currency, a mismatch
between the account's residence and billing country, and continued Free logging after downgrade.
Use provider-issued test payment methods and repository synthetic accounts.

For India, load test-mode credentials into the environment through a secret
store and run `pnpm exec tsx scripts/razorpay-sandbox-preflight.mts`. It accepts
`BLOAT_RAZORPAY_TEST_KEY_ID`, `BLOAT_RAZORPAY_TEST_KEY_SECRET` and the three
`BLOAT_RAZORPAY_TEST_PLAN_{MONTHLY,THREE_MONTH,ANNUAL}` IDs. It reads the plan
prices, currency and intervals from Razorpay and compares them with the
approved app tariff. It rejects live keys, never creates a subscription, and
does not print credentials or plan IDs. Run the checkout and lifecycle tests
separately. [Razorpay plan API](https://razorpay.com/docs/api/payments/subscriptions/fetch-plan/) ·
[Razorpay subscription webhooks](https://razorpay.com/docs/webhooks/subscriptions/)

### Unit economics worksheet

Supply sandbox or contract evidence for taxes, payment fees, refunds and chargebacks. Supply
hosting, database, AI usage, support, acquisition and expected retention from the staged pilot.
Use one currency per country worksheet.

- Net revenue per interval equals the charged total less embedded tax, provider fees, refunds
  and chargebacks.
- Contribution per paid month equals net interval revenue divided by interval months, less
  hosting, AI and support costs per paid month.
- Compare lifetime contribution over measured retained months against acquisition cost.
- Record web and future store price/fee scenarios separately. Replace assumptions with
  the approved paid-conversion test results before Gate 2 sign-off.
