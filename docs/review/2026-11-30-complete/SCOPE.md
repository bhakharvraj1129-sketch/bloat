# Bloat Buddy completion matrix, 30 Nov 2026

Sources read: Master Plan v4.5 (A05 screen inventory, 39 screens; release stages S0 to S3), Build Guide, `docs/data/`
(91 questions, config), DECISIONS.md (owner decisions, engineering choices, open D-items), PROGRESS.md, DEPLOYMENT.md,
`src/app` (33 screens), `src/app/v1` (90 API routes), `src/server`, `supabase/migrations`, `tests/` (unit 13, API 18,
browser 20 files). The current candidate is on `codex/ribbon-corrections`.
The previously recorded shared preview build is `96c31de`.

## Integration status after the design approval (D43, 30 Nov 2026)

Kept current while the approved prototype is built into the app. "Live" means the shared preview
(`bloat-preview.vercel.app`); nothing below is live until the owner approves publishing.

| Area | Implemented in the app | Tested | Externally blocked | Live |
|---|---|---|---|---|
| Design tokens, type, cards, shadows, light / dark / system | yes (choice 44) | browser: contrast in both themes, 44 px targets, 320 px and 200% zoom | none | no |
| Tab bar with Log chooser, computer sidebar | yes | browser: navigation, Back, zoom | none | no |
| Today: greeting, week strip, bloating card states, day ribbon, log tiles, timeline | yes | browser: today, mutations, focus | preferred name needs D44 on hosted | no |
| Log bloating, Bloating now, Bloating ended, suspected entry (D21) | yes (sticky Save) | browser + API (`suspicion`) | none | no |
| Activity, exercise, bowel movement | sticky Save and save status; time and logging fields follow the app's existing rules | see the Codex continuation in `TEST_RESULTS.md` | none | no |
| Morning review and shared feedback | review question cards, centered empty states, and floating save confirmations | see the Codex continuation in `TEST_RESULTS.md` | none | no |
| Add meal: Type it (save first, then check) | yes | browser: check, retry, failure, dishes; API `slice-a-meals` | real AI needs D46 (labelled mock locally) | no |
| Add meal: Photo with dish check (ML-07) and seen vs usual | yes | browser: fixture photo result, abstain path, consent | real AI needs D46 | no |
| Add meal: By hand food groups (D30), also after a failed check | yes | browser + API `food-groups` | none | no |
| History: figures, NHS note, chart / calendar / list, chosen-day panel on computers | yes | browser: charts, motion, zoom | none | no |
| Patterns: switch, balloons, Your journey, Weekly report | yes (restyled) | browser: balloons, charts | none | no |
| Sign-in frame, password reset and invitation pages | frame restyled; reset and invite built behind a switch | browser: password-reset (local mail capture) | email sender D45 | no (switched off) |
| Setup progress | segmented bar | browser: core sign-up flow | none | no |
| You | profile card added; settings stay on one page (departure 4, choice 45) | browser: chart preference, motion, delete | name needs D44 | no |

**Release being built:** the plan's S1 private beta: invitation-only, free, "Pro free" for every beta user, no payments
(D19 stays deferred). Pro checks stay in the code; in the beta every invited account has Pro switched on. No
subscription, upgrade or price screens are part of this release's design.

### Remaining layout comparisons

The prototype and app source show these differences. A side-by-side visual review is still open.

| Screen | Layout in the app |
|---|---|
| Day detail | Editable sections by record type, with the existing day timeline for Pro. The prototype groups its examples into one timeline with adjacent-day navigation. |
| Doctor report | Custom dates and inline preview. PDF download and link sharing appear after the snapshot is generated and keep their separate consent and privacy fields. |
| Export and settings | Export lives inside You and prepares a real download. The prototype uses individual settings and export screens. Splitting You is an owner decision (choice 45). |
| Setup and review | Setup uses the segmented progress bar. Review now groups questions into cards and keeps the app's three-step flow. |
| Experiments, Learn, daily cards, upgrade | The app uses shared cards and page styles. Experiments, Learn and daily cards are off in the private beta. Upgrade and paid plans are outside its design scope. |

**Decisions taken from the owner's 30 Nov message** (recorded in DECISIONS.md): build D21 (the optional suspected
meal or activity question), D22 (photo dish check, ML-07), D30 (manual food groups without AI); add a preferred name;
design email-and-password sign-in with invitation activation, email verification and password recovery. Not
approved and not added: Google or other social sign-in buttons, reminders or notifications, payments, new
experiments, new health text.

Legend. Prototype: **P** in the new connected prototype. App: **built** (in the candidate), **part** (some states
missing), **no**. Beta: **on** now for testers, **off** (built, switched off for this round), **future**.

| Feature | Screens and states | Prototype | Frontend (app) | Backend | Tests | External setup | Beta |
|---|---|---|---|---|---|---|---|
| Personal Today (plan 15) | greeting with preferred name, date navigation, bloating component (nothing logged, no bloating so far, ongoing, strength changed, ended, review due, saving, failed, can't tell), quick log, timeline, next useful action | P | part: Today exists; no name, no date navigation, no day ribbon | `today.ts`, `/v1/days`, `/v1/episodes` | `today.spec`, `slice-a-days`, `mutations.spec` | none | on |
| Preferred name and profile | profile screen, avatar initial, edit name | P | no | **no field**: needs `profiles.preferred_name` (migration) and `/v1/me/profile` | to write | hosted migration needs approval | future (after approval) |
| Log bloating (16) | strength 1 to 10, start (now or earlier), what it feels like (Pro), anything worrying with fixed NHS sentences, suspected entry (D21) | P | part: no EP-04 step | `/v1/episodes`, `/warning-signs`, `/symptoms`, `/suspicions` (exists) | `slice-a-episodes`, `acceptance-round` | none | on (EP-04 to build) |
| Bloating ongoing / ended / still happening (17 to 19) | change strength, end now or earlier, ask again after 8 h | P | built | `/episodes/[id]/samples`, `/end`, `/still-happening` | `slice-a-episodes`, `day-span` | none | on |
| Add meal, typed (20) | dish, time, portion, pace, place, saved dishes, recent | P | built | `/v1/meals`, `/v1/dishes` | `slice-a-meals` | none | on |
| AI ingredient check, typed (21) | consent CN-04, checking, suggestions Had / Didn't have / Not sure, add own, timeout, unavailable, spending limit, save without check | P | built with the labelled mock | `server/ai` (kill switch, monthly cap, hourly and daily limits, one retry, Zod validation, never the same meal twice) | `slice-c-meal-ai`, `ai-eval` | API key and spending limit (owner) | off on preview (mock only) |
| Photo meal and dish check (20, 21, ML-07) | capture or upload, preview, replace, remove, permission denied, matching, "Looks like" Keep / Edit / Remove, seen in photo vs usually in recipe | P | part: photo goes straight to ingredients; ML-07 not built (D22) | `meal_photos`, resize and metadata removal, cleanup; `source_label` already separates seen and usual | `photo-cleanup` | API key; keep-photo rules unchanged | off (needs AI) |
| Manual food groups (D30) | add or correct food groups by hand, Had / Didn't have / Not sure, unknown kept | P | no | schema ready (`meal_ingredients.source = user_added`); route needs a non-AI path | to write | none | on (to build) |
| Edit a saved meal | name, time, ingredients, keep original time stamp | P | part (name and time; D24) | `/v1/meals/[id]`, `/ingredients`, `/dishes/[id]/versions` | `time-edits.spec` | none | on |
| Activity, exercise, bowel movement (22 to 24) | habit taps, exercise details (Pro), bowel details (Pro), delete | P | built | `/days/[date]/activities`, `/exercise`, `/bowel` | `slice-bd-pro` | none | on |
| Review yesterday (25) | morning review, weekly impact, late review, confirmed score | P | built | `/days/[date]/review` | `slice-a-days`, `acceptance-round` | none | on |
| History and day detail (26, 27) | chart, calendar, list, selected day, timeline (Pro), edit and delete with confirmations, lost reply recovery, report links made stale | P | built | `/v1/history`, `/days/[date]` | `history.spec`, `charts.spec`, `report-staleness` | none | on |
| Possible triggers (30) | Balloons, worth watching, no clear difference, not enough data, halves, experiment link, followed only | P | built (candidate) | `/insights/triggers`, `/coverage` | `balloons.spec`, `insights.test` | none | on (candidate, not yet published) |
| Your journey (29) | trend with true gaps, usual, coverage, hours, cycle, medicines | P | built | `/v1/journey`, `/insights/rhythm` | `charts.spec` | none | on |
| Weekly report (28) | week summary, comparison, notes | P | built | `/insights/summary`, `/v1/reports` | `report-privacy` | none | on |
| Doctor report, sharing, export (37) | period, privacy choices, preparing, preview, PDF download, link create, copy, revoke, failure | P | built | `/v1/reports`, `/pdf`, `/shares`, `/share/[token]`, `/v1/export` | `report-privacy.test`, `export*.test` | none | on |
| Experiments (31 to 33) | eligibility, swap safety check, active, daily answer, pause, end, result, not enough data | P | built | `/v1/experiments/*` | `slice-ef` | content decisions D5 | off |
| Daily cards (34) | today's card, hide, Not useful, source | P | built | `/cards/today`, `/feedback` | `cards.test` | D4, D6, D7 | off |
| Learn (35) | categories, article outline with source, missing content marked | P | part: outlines only (D16) | `/v1/library` | `cards.test` | sources and wording (D16) | off |
| Health background (36) | conditions, family, lactose, tests, medicines | P (entry) | built | `/health/*`, `/medicines` | `slice-bd-pro` | none | on |
| Help page (04) | fixed NHS-based copy, warning signs | P | built | `/v1/help` | `rules.test` | none | on |
| Sign in (05, 06) | password (testing), email code (plan default), Google (switched off in Supabase) | P (password) | built | Supabase Auth, `/auth/confirm` (PKCE `token_hash`) | `sign-in.test`, `email-code.spec` | none | on (password) |
| Invitation activation, verification, password recovery | activate, check email, resend, expired link, forgot, reset, reset done, session expired with return, sign out | P | **no** (testers ask the inviter; choice 27) | Supabase `inviteUserByEmail`, `resetPasswordForEmail`, `updateUser`, `/auth/confirm` | to write (local mail capture) | custom SMTP sender, support address (D11), redirect URLs | future (needs sender) |
| Setup (07 to 14) | consent (never preselected), location and time zone, about your bloating, other symptoms, your food, health context, habits, how it works; resumable | P | built, **not resumable** | `/v1/onboarding/commit`, `/v1/consents` | `slice-a-account` | none | on |
| You and settings (39) | profile, appearance, reduce motion, hide charts, logging mode, followed habits, account, change password, privacy, photos, export, delete account | P | built (no name) | `/v1/me/*`, `/account/delete` | `chart-preference.spec`, `motion.spec` | none | on |
| Public pages (01 to 03, 14) | start page, where do you live, not available, how it works, privacy, terms, about, contact | P | built (Terms and Privacy are stubs, D12) | `/v1/waitlist` | `navigation.spec` | legal text (D12), company and contact (D11) | on |
| Upgrade (38), billing | not part of the free beta | not shown | built (Pro test access wording) | mock billing | `slice-bd-pro` | D19 | hidden |

## Owner blockers (setup steps; never paste a secret into chat)

1. **AI provider.** In Vercel, Preview environment only, add `ANTHROPIC_API_KEY` and set `BLOAT_AI_PROVIDER=anthropic`; tell me the monthly spending limit you approve (the config cap is enforced in code). Needed before real recognition can be tested.
2. **Email sender.** A sending domain and provider for Supabase custom SMTP, plus a monitored support address (D11). Then the redirect URLs for `/auth/confirm` in Supabase Authentication settings. Until then, invitation, verification and reset emails are tested only with local mail capture.
3. **Hosted database change.** Approve the `preferred_name` migration on `bloat-test` (written and tested locally first).
4. **Content.** D4 card corrections, D6 unsourced cards, D7 source review, D16 Learn sources and wording, D5 kiwifruit.
5. **Legal and company.** D11 company name and support address, D12 Terms and Privacy text.
6. **Still open from before.** D27 backups, D29 leaked-password protection, D3 AI failure alert, D19 payments (deferred).
7. **Testing you or testers must do.** Real phones (iOS Safari, Android Chrome) and a screen reader pass.
