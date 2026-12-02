# Bloat Buddy mobile review

The visual baseline is the [approved D43 prototype](../2026-11-30-complete/SCOPE.md). Product rules come from [Master Plan v4.5](../../source-pdfs/Bloat_Complete_Master_Plan_v4.5.pdf) and the [owner decisions](../../../DECISIONS.md). The prior S1 build is `49d7c0ed73a52fd18361d979ffe4be93d2e18042`, deployment `dpl_CHgLwGWCiTo1qTcvNSrXY9Xv9do7`. This review uses fictional records. The live alias is still on that release.

Bowelle informed the single diary-entry action. Bearable informed the separation of daily entries, calendar navigation, and comparisons. mySymptoms informed the date-range-first report form. [Bowelle](https://bowelle.com/) · [Bearable](https://bearable.app/support/tips/visualise-your-health-data-in-many-forms/) · [mySymptoms](https://www.mysymptoms.net/ios-user-guide/)

## Screen and field audit

Plan identifiers follow the [A05 inventory](../../public-launch-readiness.md#a05-screen-inventory). Several plan screens are steps in a single route. The table separates source review from the test results below.

| Plan | Screen and task | Fields and source | Finding and change |
|---|---|---|---|
| 01 | Start page, open sign-in | Existing session and the Auth mode | S1 offers sign-in. Signup stays off. |
| 02 | Country chooser, start setup | Supported country and region options from the registry | Keep the existing country rules and sign-in handoff. |
| 03 | Unavailable country, show available action | Country and optional waitlist address | Keep the form and closed rollout rules. |
| 04 | Medical help, read what action to take | Country-based NHS wording and emergency details | Preserve approved copy and symptom-flow links. |
| 05 | Sign in | Email and password via Supabase Auth | Keep the invited S1 sign-in and return path. |
| 06 | Verify email code | Email and six-digit code via Supabase Auth | Local route retained. S1 email-code rollout stays off. |
| 07 | Setup consent | Required agreements from the question registry | Preserve required wording and consent recording. |
| 08 | Setup place and units | Country, region, time zone, units | Profile owns region. Preferences owns units, analysis time zone and date format. |
| 09 | Setup bloating | Answers from the symptom questionnaire | Keep the existing questions and scoring. |
| 10 | Setup associated symptoms | Selected symptom codes | Keep optional answers and NHS advice. |
| 11 | Setup food | Cuisines and dietary choices from the registry | Keep existing fields and storage. |
| 12 | Setup health context | Optional context and medicines | Subsequent edits live under Health background. |
| 13 | Setup habits | Followed activity IDs and chosen goals | Subsequent edits live under Tracking setup. |
| 14 | Setup summary and how it works | Submitted choices and approved scoring explanations | Help now links to the same explanation page. |
| 15 | Today, see the current diary | Account date, latest episode reading, timeline, and review from `/v1/me/state` | One Log action. Static bloating status, chronological entries, separate day summary. Pro timeline remains below the summary. |
| 16 | Start bloating entry | Strength, time, optional symptoms and context | Same form and safety copy through Log → Bloating. |
| 17 | Update an active episode | Open episode, timestamped readings | Log → Bloating now opens the existing update flow. Card displays the latest reading and its time. |
| 18 | End an episode | End time and revision via the episode API | Same time handling. Current card distinguishes an actual end from a record with unknown end. |
| 19 | Confirm long-running bloating | Existing episode age and the still-happening answer | Preserve the prompt and its eligibility. |
| 20 | Add a meal | Typed dish, time, optional portion/pace and available photo options | Log → Meal opens the same form and keeps manual logging available. |
| 21 | Review proposed ingredients | Mock or real-provider suggestions, then explicit answers | S1 leaves AI and photo checks off. |
| 22 | Log a habit | Activity registry, selected answers, observation time | Log → Activity. The timeline shows its entry. |
| 23–24 | Log or edit exercise and bowel movement | Pro records, timestamps and revision-checked day edits | Added those entries to Today. Day detail remains the editor. |
| 25 | Morning review | Day score, coverage and applicable answers | Day summary links to the existing review. Confirmed Bloat Score remains distinct from a symptom reading. |
| 26 | History, find a day | Date and account date bounds from History | Added a date picker and Open day. List, calendar and chart keep their existing eligibility. |
| 27 | Day detail, review and edit | Day API summaries, records, revisions and optional context | Existing date links, editor and scoring are reused. |
| 28 | Weekly report | Finished-week snapshot and report versions | Reports opens the existing Weekly report page. |
| 29 | Your journey | Coverage and trend data from Insights | Its own Patterns destination. Removed repeated Today and History shortcuts. |
| 30 | Possible triggers | Examined date range, coverage and existing comparison calculations | Result and dates first. Explanations fold under How comparisons work. |
| 31–33 | Experiments, eligibility and ongoing trials | Existing plan eligibility, consent, daily answers and status | Existing screens stay off on S1. |
| 34–35 | Daily card and Learn | Existing editorial content, subject to feature switches | Cards and Learn stay off on S1. Learn has a direct destination when enabled. |
| 36 | Health background | Medicines, optional context, conditions, tests and family history | One destination. Existing Pro-only fields remain locked for Free. |
| 37 | Doctor report and shared report | Dates, report sections, optional questions, recipient, purpose, expiry and consent | Date presets, preview, PDF, and consented link creation. Reports lists active link metadata for the owner and supports revocation after refresh. |
| 38 | Pro plan | Effective access, entitlement status and available plan actions | Plan & billing distinguishes test access and billing. Paid checkout remains off. |
| 39 | You and settings | Verified session email, stored profile, preferences, tracking, consent history and exports | Overview is a short menu. Each task has a destination. Deletion has a separate confirmation sheet. |

## You field inventory

| Where | Field and source | Edit and persistence |
|---|---|---|
| Profile & account | Sign-in email from the verified Supabase session via `GET /v1/me/profile`. Residence country from `profiles`. | Read-only. Sign out and Change password are available when the configured method supports them. |
| Profile & account | Preferred name and supported state or province from the account profile. India PIN looks up a region. | Name can be added, edited or cleared after D44. Region is validated against the country list. The PIN itself is never stored in the account. |
| Preferences | Units, date format, chart visibility, and analysis time zone from the account profile. | Saved through the profile API. The time-zone preview gives the effective date, and earlier diary dates stay fixed. |
| Preferences | Theme and the app’s Reduce Motion choice. | Stored on the device. Operating-system Reduce Motion remains respected. |
| Tracking setup | Goals, cuisines and food preferences from the account profile. Followed habits from `followed_activities`. | Account settings use the approved question options and existing habits API. |
| Tracking setup | Logging mode and watched food groups. | Account settings for eligible Pro users via the logging-mode API. |
| Health background | Optional context from saved answers, medicines and supplements from the medicines API, and eligible conditions, family history and tests from the existing Health APIs. | Editable through the existing validation rules. Editing earlier report-sensitive information can mark a report stale and revoke its links. |
| Plan & billing | Current access, provider-confirmed status where available, interval, dates and supported actions from the entitlement API. | Read-only status. Existing mock subscriptions support Pause, Resume and Cancel. Pro test access has no billing. The current backend does not store a charged amount, masked payment method or receipt and supplies no hosted payment-management link. These fields stay absent. |
| Privacy & data | Consent history and permitted withdrawal, eligible photo retention, and account-owned export and deletion. | Consent and retention changes are persisted. Exports download only after the file is ready. Deletion requires confirmation. Report links are managed in Reports. |
| Help | App rules, support, installation help and approved medical-help wording. | Guidance. No new account fields. |

## Copy changes

| Before | Candidate |
|---|---|
| “Add to today” followed by buttons for each category, plus the tab-bar Log button | “Log” with one chooser on Today |
| “Nothing logged yet today” alongside a card with a gauge | “No bloating entry yet.” The status card contains text and the latest recorded time only. |
| “Switched on for testing. There is no subscription, so nothing renews and nothing is charged.” appeared among account settings | Plan owns subscription details. You shows the plan name. |
| “Preview: everything the PDF and the shared link will contain” | “Report preview” |
| “Free logging never expires. There is no trial: Free is yours to keep.” | “Free logging never expires.” |
| An Upgrade button returned an unavailable-payment message after a tap | “Payments are not switched on yet.” is visible while checkout is disabled. |

## Defect reproduction

- Today date navigation. Open Today on a narrow phone, move focus to the selected date, then use Left Arrow. Moving focus could scroll the page with the strip. The candidate keeps movement inside the strip. To check for stale results, hold the response for 30 November, move to 29 November, then release the earlier request. The heading, selected date and diary should still point to 29 November.
- Today bloating. Start a fictional episode and save a second reading. The previous card used a gauge and placed the current reading alongside daily values. The candidate shows the latest reading and time under Ongoing. Ending the episode shows its end time. With an empty account, the card says no entry exists.
- Profile. Sign in to S1, open You, and inspect the profile request. The email and preferences work, while `name_available` is false. A name write returns `NAME_NOT_AVAILABLE`. The disposable live account was deleted and its former session then returned HTTP 401. The candidate keeps the other account controls visible and explains the name restriction.
- Reports. Make a doctor report link, leave the report, then return or refresh. The old screen only retained link controls for the current report session. Reports now lists active links for the signed-in owner and lets the owner revoke them.

## Screenshots

The before images show the existing page or the corresponding section of You. After images show the candidate pages on the same 390 CSS-pixel emulation with the same fictional records.

- Today [before](today-before.png) · [after](today-after.png)
- You [before](you-before.png) · [after](you-after.png)
- Profile [before](profile-before.png) · [after](profile-after.png)
- Privacy & data [before](privacy-before.png) · [after](privacy-after.png)
- Plan & billing [Free](plan-free.png) · [Pro test access](plan-pro-test.png)

## D44 and release

A read-only Supabase schema query confirmed that `bloat-test` lacks `public.profiles.preferred_name`. The deployed source reads the profile and sets `name_available` from the column's presence. The current editor hides itself when that is false. The candidate explains the unavailable editor and keeps email, region, time zone and account actions available. Today keeps the generic greeting until a name exists.

The exact pending change is [20261130120000_preferred_name.sql](../../../supabase/migrations/20261130120000_preferred_name.sql). It adds one nullable text column with a 1–40 character constraint and excludes control characters. The existing owner-scoped profile API and write transaction handle it. Applying D44 to `bloat-test` needs separate owner approval. Hosted preferred-name persistence remains unchecked.

The candidate uses the existing `bloat` Vercel project and the gated Preview workflow after approval. The app and workflow changes require no separate staging project. No hosted resource is proposed for deletion in this pass.

## Existing S1 preview verification

Vercel mapped the preview alias to `dpl_CHgLwGWCiTo1qTcvNSrXY9Xv9do7`. The live version endpoint and the successful publishing run both named commit `49d7c0ed73a52fd18361d979ffe4be93d2e18042`. The signed-in API confirmed Pro with the `beta` interval for disposable fictional accounts only. [Live version](https://bloat-preview.vercel.app/v1/version) · [Publishing run](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46800023194)

| Result | Check |
|---|---|
| Passed | Signed-out fixture sign-in and onboarding. Signed-in screen opens for Today, You, History, Day, Patterns, Your journey, weekly report, Doctor report, Health, Pro details, How Bloat Buddy works, Medical help, Privacy, Terms, Contact and Review. |
| Passed | Typed meal and manual food groups saved with AI off. The manual meal was in the saved diary day. |
| Passed | Profile units write and generic Today greeting, logged and ended bloating, logged bowel and exercise, read History, started JSON export, generated weekly and doctor reports, read the doctor report, downloaded its PDF, created and revoked a fictional doctor report link. |
| Passed | Disposable account deletion returned HTTP 200. The old session returned HTTP 401, and a read-only database query found zero remaining test Auth and account rows. |
| Failed probe | The hosted medicine API rejected a direct test request missing the required `started_precision` field with HTTP 422. This confirmed validation. |
| Disabled | Photo is absent in Add meal. The Pro-only radio is rendered only if `meal_photos` is available. The deployment runs `BLOAT_AI_PROVIDER=off`, which adds `meal_photos` and `ai_ingredient_check` to `/v1/me/state.unavailable`. Camera and gallery entry, preview, retake, remove and cancel all sit behind the photo radio. They never need an AI call themselves. Checking an image and saving a confirmed photo-backed meal use the gated photo-check flow. Reopening a kept photo requires a previously saved photo and retention consent. Typed and manual meal logs remain available. |
| Disabled | Learn, daily cards, experiments and recalled AI meal check are off. Public sign-up, production email and live billing remain off. |
| Unchecked | Hosted D44 writes, physical-device camera and gallery, stored-photo reopens, a direct hosted medicine write with a complete request, final hosted review submission and all remaining less-used hosted actions. The in-app candidate checks below use isolated fictional data. |

## Mobile performance

Each figure is the median of five local production-build runs on the same emulated Pixel 7 with a 120 ms fixture response. Today measures navigation to the visible bloating card. You measures navigation to the account email. Log measures the tap to the visible chooser. These are separate from the hosted checks.

| Interaction | Existing S1 source | Candidate |
|---|---:|---:|
| Today card visible | 741 ms | 711 ms |
| You email visible | 839 ms | 767 ms |
| Log chooser visible | 1,020 ms | 296 ms |

The first build of the deferred Pro timeline delayed Today because the chart load could suspend the page. The timeline now loads in its own boundary and the Log forms load after a choice. The Today document references about 1.15 MB of uncompressed JavaScript, down from 1.48 MB.

## Candidate verification

- The production build and TypeScript passed. Lint on the changed code reported zero errors and one existing navigation warning in the account-deletion redirect.
- All 133 unit tests and seven selected Profile and report-privacy API tests passed. Tests used isolated Supabase-compatible Auth and Postgres with the repository’s D44 migration.
- The focused final-build browser pass covered static missing, latest reading with time, and ended bloating states. Date navigation passed direct taps, horizontal wheel, keyboard, previous/next and Back to Today. A delayed November response could not overwrite the newer selection across the month and week boundary. Chromium touch swipes passed with standard and reduced motion.
- With two disposable accounts, a failed name save kept its draft. The accepted name survived refresh and signing in again. Edits and clearing updated Today, and the other account’s API returned only its own identity and no name from the first account. India PIN fallback preserved a manually selected region. Analysis time zone, date format and food preferences persisted.
- Entitlement fixtures verified Free, test Pro, active, cancelled, paused, grace, pending, failed, expired, and retry after an unavailable response. The unavailable state never showed confirmed Free in either You or Plan & billing. The existing local mock supported pause, resume and cancellation. Provider billing and payment metadata stayed out of the test.
- Broader browser checks covered reachable screens and keyboard focus, warning-sign and ordinary bloating logging, typed meals, mocked photo input and manual fallback, medicines, bowel and exercise edits, morning review, History date selection, report section exclusions, PDF and share revocation, JSON and CSV export, and account deletion. The local storage gateway had an empty test bucket. Real stored-object deletion remains unchecked.
- Phone emulation covered 320 and 390 CSS pixels, dark and light, doubled root text and reduced motion. Physical iOS Safari and Android Chrome were unavailable. The full GitHub Preview gate and hosted candidate checks are pending approval to publish.
- Beta-settings regression checks passed for password sign-in and the Change password form, chart preferences across two sessions in one tab, and the Pro screens available with AI and experiments off. The final navigation checks verified that Change habits opens Tracking setup and that payments-off accounts see the status without an Upgrade action.
