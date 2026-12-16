# Progress

## Silver redesign: published to the test preview, and a closer match (16 Dec 2026)

Your approval of 16 Dec: push `claude/bloat-redesign-silver`, publish it through the existing Preview workflow only,
no merge into `main`, no production build, and improve the match with the reference. You also chose to move the
publishing branch `claude/bloat-software-build-uxzoru` to the redesign now and again after this work, always with a
normal push.

Done:
- **Pushed and published.** The 10 redesign commits were pushed (remote and local both `2c285ac`). Preview run 78
  (redesign branch, checks only) passed. The publishing branch was moved forward to `2c285ac` with a normal push, and
  Preview run 79 passed every job and published it: `bloat-preview.vercel.app/v1/version` answers `2c285ac`.
- **Second publication.** This pass was pushed as `28b0974` (both branches, normal pushes). Preview run 80 stopped in
  its checks, so it published nothing: one browser test waited a full minute for a reloaded page to finish loading.
  The cause is not proven, but one possible cause was this pass's own: the logging sheets' code was fetched while the
  browser was idle, which can be before the page has finished loading. It now waits for the page to load first; the
  test was not changed (TEST_RESULTS.md, first section). Run 81 passed every job and published the fixed commit, `0e930b3`.
- **Sheet titles:** a last live measurement found the sheet titles about half a pixel higher than the reference's
  (a different line height). Fixed; the sheet tops with the same title now differ by 1.8 to 4.0%, from sub-pixel
  smoothing of the letters. Run 82 passed every job and published it, `2241b00`; the preview was then checked in a
  browser at phone and laptop sizes.
- **Same content, side by side.** A synthetic local account was given the reference phone's own sample records and
  clock, so the app and the reference could be compared screen by screen with the same content. That separated
  real design differences from differences caused by real records and the app's own questions.
- **Design fixes it found** (choice 54 (21)): line height on the signed-in screens, the white in-phone background on
  phones, 17px card headings, Today's spacing, capital AM and PM, the morning review's title, the phone start page's
  sign-in link (now under the sample phone, so the phone sits where the reference puts it).
- **Motion fixes:** pages rise 8px like the reference; the morning review's steps slide and its step bar grows like the
  reference's setup steps, its rows rise one after another and its result fades in; the logging sheets' code is
  fetched while the screen is idle, so the first sheet opens sooner.
- **Measured with the same content** (TEST_RESULTS.md, first section): start page first screen 0.3 to 0.5% different at
  all five sizes (was 17% on phones); Today 5.4% (was 7.3%); History 8.3%; You 5.2%. The logging sheets' own top
  (handle, title, close button) differs by 1.8 to 4.0% where the title is the same and 6 to 8% where it differs; the rest of a sheet is the app's
  required questions, which make it taller than the reference's sample sheets.
- **Tests:** every suite passes on the final build, including the publishing gate's extra servers. One browser test
  expected the old grey background on Today on a phone; it now expects the reference's in-phone surface there and
  still checks the grey on pages outside the app.

Not changed: `main` stays `244c80b`; the three main addresses stay on `83fe4da`; no production build; no database
schema, sign-in or settings change; `bloat-test` was not touched for this work.

## Silver redesign (15 Dec 2026), on its own branch (published on 16 Dec, above)

Your brief of 15 Dec with `Bloat-Silver.html` (revision dc37bf18), the Inter font licence and `CLAUDE-REDESIGN.md`.
All work is on the branch `claude/bloat-redesign-silver`, made from `1dbb50a`, in local commits only. Nothing was
pushed, merged, published or changed on `bloat-test`; sign-in, the database, the API, scores and Free and Pro checks
are unchanged. DECISIONS.md choice 54 lists every place the app differs from the reference, and why.

Done:
- **Design system:** the reference's Inter fonts (taken out of the file by a script, with their licence), colours,
  shapes and motion timings, kept as tokens and shared code (`src/app/silver.css`, `src/lib/silver/`,
  `src/components/silver/`). The SVG drawings are the reference's own geometry; a rule test compares them as text with
  what the reference's drawing code prints. Light, dark and system themes. Reduce motion turns every animation off.
- **Start page:** the reference page as one component: headline, waves, metal phone, the sample phone that plays by
  itself and stops when off screen, Try the demo, Play tour (12 screens), speed menu, pause, scene jumps, replay, the
  three scroll pictures, the review explainer and the plan table. Real sign-in, sign-up, prices from the settings and
  the real public pages and footer. The sample phone saves nothing.
- **Signed-in app:** Today (score circle, "I feel bloated" turning into "Bloating ongoing", quick logs, "Today so far"
  with "Saving…" then "Saved", review banner), the logging sheets (bloating, ongoing, change strength, end, meal,
  activity, exercise, bowel) with the reference's chips and spring, Review with the score ring, History (daily chart,
  ranges, chosen day), Patterns, Your journey, You, daily card, Learn, Upgrade, experiments, setup and offline. Phones
  get the reference's bottom bar; computers keep the sidebar.
- **Fixes found by the comparisons:** the bloating sheet now opens at once from Today (it briefly showed the "What do
  you want to log?" sheet first); sheet answers wrap as chips like the reference.
- **Fixes found by the publishing gate's beta checks:** the start page was built once with the build's settings, so
  a server with experiments switched off still offered them in the sample phone and the plan table; it is now made
  for each visit, like the sign-in and Upgrade pages. The sample phone's upgrade screen listed the reference's sample
  rows "Daily score chart" (free for everyone) and "Experiments" under "Included with Pro"; it now lists the Pro rows
  of the real plan table (choice 54 (20)).
- **Tests:** all suites pass locally, including the publishing gate's extra servers (TEST_RESULTS.md, first section).

Comparisons with the reference (kept outside the repository and sent to you separately): still pictures at 390x844,
430x932, 885x808, 1366x768 and 1440x900 and in-phone screens at 366x733, with overlays and pixel differences;
recordings at 1x, 0.5x and 0.25x and side-by-side videos. The app shows real records, so screens with data differ from
the reference's sample records by design.

Remaining differences (all recorded in choice 54): the name "Bloat Buddy"; real prices, sign-in, footer and public
pages; on phones the real "Get started" link sits under the hero buttons, so the sample phone starts a little lower;
"Plans" instead of "Sample plans"; "and" instead of "&"; the app's own wording where the reference has none or sample
text; the real logging sheets are taller and keep the app's questions, titles and "Save" labels, and nothing is picked
in advance; the review keeps its three steps and result wording; no greeting on Today (the preferred name shows in You
and the computer sidebar); on phones the log chooser opens from History's chosen day ("Add entry"); screens the
reference does not draw keep the app's text sizes; the old start page components are still in the repository, unused.

Answered on 16 Dec: pushed and published to the test preview (above).

## D61 and a settings check before publishing (12 Dec 2026), nothing published

Your approval "YES. I approve D61". Done:
- **D61 on the test database:** a small migration took away a maintenance permission (MAINTAIN) that the browser
  roles still held on seven empty tables, and changed the database's defaults so tables added later do not hand the
  browser roles write or maintenance rights. Tried on the local copy first, then applied to `bloat-test` only, where it
  is recorded as `20261212153520`. Afterwards the browser roles can only read, counting rights they could inherit;
  570 attempts to write, empty or lock tables were refused; each account still sees only its own rows; signed-out
  visitors still cannot read personal tables; a server-side save still works (tried and undone); nothing was lost
  (269 rows, the same checksums before and after). Details: `docs/upgrade-2026-12/migration-20261209120000.md`,
  section 9.
- **Privacy test:** it now asks the database what each browser role can really do, instead of reading a list that
  does not show MAINTAIN, so it would have caught this.
- **Safeguard against the wrong preview settings:** before every publication the Preview workflow now reads the
  preview's Vercel settings back and stops if exploratory comparisons, the test login, AI, real payments, recovery
  emails, the Learn library, daily cards or experiments would be switched on, or if it cannot read a setting. This is
  the check that would have stopped the exploratory switch problem found on 10 Dec. It passed against today's
  settings on GitHub.
- **Tests:** locally, rule tests 218 passed and API tests 247 passed (13 skipped). On GitHub, Preview run 77 (checks
  only, on the working branch, so no build and no publishing) passed every suite: rule 218, API 247, browser 387, and
  all the beta, exploratory and password-recovery servers, with no retries (TEST_RESULTS.md, first section).
- **Not published, on purpose:** D61 changes only database permissions, so the live preview (`14e30d0`, run 76) did
  not need a new build; its six signed-out checks passed again afterwards. The new test and the safeguard live on the
  working branch and take effect at the next publication you approve. No other database, address or setting was
  changed; the Vercel settings were only read.
- **Still off:** real AI and AI spending, real email, public sign-up, payments, real health data, exploratory
  comparisons, experiments, Learn, daily cards and the test login.
- **Next:** signed-in acceptance testing on the preview with the approved test account. Public launch stays blocked
  on the legal, regulatory and business items below.

## D59 and the test preview publication (10 and 11 Dec 2026), published by Preview run 76

Your approval "Final approval: D59 and Bloat Buddy test preview publication". Done:
- **D59 on the test database:** applied to `bloat-test` only, after read-only checks (recorded there as
  `20261210183626`). The app's browser roles can now only read, and each account still sees only its own rows; 456
  attempts to write to or empty tables directly were refused; nothing was lost (63 tables and 263 rows, the same
  checksum before and after). The free Supabase plan has no platform backup, so nothing was assumed there. One gap
  found: a maintenance permission (MAINTAIN) stays with the browser roles on seven empty tables. It does not let them
  read or change rows. Removing it needed your yes (D61; done 12 Dec, see above).
- **Published:** `bloat-preview.vercel.app` now runs the finished upgrade, commit `14e30d0` (the same app as
  `99bc2f3`), since 11 Dec 2026, 00:59 UTC. Every publishing check passed in run 76, as in run 74: the rule, API and
  browser tests, the four extra servers (beta settings, typed meal review, exploratory analyses, password recovery),
  and six signed-out checks on the hosted preview before and after publishing. `/v1/version` answers that commit.
- **Two test failures on the way:** run 75 stopped twice, each time on one browser test that acted before the app
  had finished a step (moving keyboard focus in a sheet; opening a new page after a save). The app was right both
  times. I made those two tests wait for the app's step instead of re-running a third time; they check the same
  things. Nothing was published by run 75.
- **One problem found and fixed:** a Vercel setting had switched on the exploratory comparisons (meal timing for
  everyone signed in, and in run 74's build also bowel and sleep comparisons for Pro) in every preview build since
  3 Dec. You asked for them to stay off, so I turned that setting off before the build that is now live (run 76). The
  older builds keep it on, but none of them is at the preview address. I could not see the switch signed in.
- **Still off:** real AI and AI spending, real email (password recovery and invitations), public sign-up, payments,
  real health data, exploratory comparisons, experiments, Learn, daily cards and the test login.
- **Not checked:** nothing signed in on the hosted preview. The test account's password is only in your password
  manager, and making run accounts needs your approval of the list. If you want, sign in with the test account and
  try a meal, a bowel record, sleep and water, then refresh.
- **Unchanged:** the main addresses still serve `83fe4da`; no other database, address or setting was touched.

Before any public launch (not development work): regulatory review of the intended use; legal review of the terms
and privacy notice; India's privacy and consumer-protection duties, including the DPDP Rules 2025 (Rule 8(3), the
Seventh Schedule, commencement dates and corrigenda); which data and logs must be kept, and deletion against legal
retention duties; business identity and support contact; review of the emergency information and medical content; a
statistician's review before exploratory comparisons are switched on for the public. Details: DECISIONS.md, "Open
decisions", and `docs/upgrade-2026-12/F-release-readiness.md`, section 6.

## Final decisions and release preparation (10 Dec 2026, third brief), published by run 76 (see above)

Same working branch. Your brief "final founder decisions, legal boundary corrections and release preparation".
Done:
- **Database:** your two approved migrations are on `bloat-test` (checked before and after; nothing lost; the current
  preview still works). A small fix that removes unused write permissions is ready locally and needs your yes (D59).
- **Medical boundary (D47):** the app no longer sorts symptoms into "call now", "today" or "book an appointment". Every
  warning sign or symptom shows the same note, with your country's emergency number and the help page. History shows a
  plain count of days with bloating instead of the doctor line. A new test checks every API path for removed advice.
- **Help page:** now says "Contains public sector information licensed under the Open Government Licence v3.0." with
  the licence link, and no NHS name. The warning signs are unchanged.
- **Food names (D56):** 5,212 names from USDA FoodData Central (names only, free to use), searched on the server.
- **Checks of your decisions:** wording locked (D49); the sleep comparison no longer peeks at later nights (D55); the
  period comparison shows which periods and days it used (D58); preparation is not compared (D57).
- **Prepared, not switched on:** Resend email setup steps (D45) and AI key, model and spending-cap steps (D46), in
  `docs/upgrade-2026-12/email-and-ai-setup.md`; the legal review checklist for India, the US and Canada (D50).
- **Publishing gate:** the Preview workflow now also tests password recovery on a fourth server.

**Tests:** All suites passed locally on the final build: 204 rule tests, 247 API tests and 387 browser tests, plus the
checks on the four other servers (beta settings 74, typed meal review 4, exploratory 4, password recovery 1). One
typed meal review test failed at first because the test counted the new food-name search as an AI check; I corrected
the test, not the app, and it passed on a re-run. The migration check with the preview's current code passed again.
Nothing ran on a real phone, Safari, a screen reader, real AI or real email. Details in
[TEST_RESULTS.md](TEST_RESULTS.md).

**Not published:** the preview still serves `0c1e378`; the main addresses still serve `83fe4da`. Publishing needs
your separate yes. Still waiting on people outside the project: a lawyer, a regulatory adviser, a statistician, the
Resend domain and key, and an AI budget (DECISIONS.md, "Open decisions").

## Functional upgrade continuation (10 Dec 2026), local only, not published

Same working branch. Your brief of 10 Dec ("final functional upgrade continuation") and your decisions D47 to D54.
Built and tested locally:
- **Sleep** replaces the daily check: how long you slept (hours and minutes) and how you slept (Poor, Fair, Good,
  Not sure). Free. Mood and energy are gone everywhere.
- **Bowel:** your approved categories and "Did you notice relief from bloating afterward?". The day review now asks
  whether every bowel movement was recorded; "no loose movement" is only read from a day where all were recorded.
- **Water:** an amount in ml or litres, with edit and delete. No target.
- **Periods:** never shown to Man (pages and API refuse); shown by default for Woman and can be turned off; anyone
  else chooses. Your cycle compares 5 days before, during and 5 days after each period. No next-period estimate.
- **Relief:** your list of actions, "Nothing tried", and typical change, time to follow-up and length (from 3 each).
- **Reminders:** six kinds, Free, inside the app only, off until switched on.
- **Meals:** several items in one meal, each with its own portion, "How was it made?" and (Pro) ingredients.
- **Checks:** a failed read before a save is now tested by really breaking the database read; the Preview
  workflow tests the analyses that stay off on the preview by switching them on on a third server.
- **Migration evidence:** on a local copy shaped like `bloat-test`, existing records stayed identical, the app the
  preview serves passed all its own API tests on the upgraded schema, and the rollback was tested both ways
  ([migration-20261209120000.md](docs/upgrade-2026-12/migration-20261209120000.md)).

**Tests (local, final app code `a88b12a`):** typecheck passed; lint 0 errors; rule tests 181 passed; API 242
passed, 0 failed; browser (phone) 389 passed, 0 failed. Every test skipped there ran on the server it needs: beta
settings (10 API, 64 passed browser), typed meal review (4 passed), password reset (1 passed) and the
exploratory analyses switched on (4 passed). Details in [TEST_RESULTS.md](TEST_RESULTS.md).

Documents: A to F updated and a new G (evidence register) in [docs/upgrade-2026-12/](docs/upgrade-2026-12/).
New open questions D55 to D58 in DECISIONS.md. **Not published:** the preview still serves `0c1e378`. Next, with
your separate yes each time: apply the two pending migrations to `bloat-test`, check them, then publish.

## Functional upgrade v4.6, P0 to P2 (9 and 10 Dec 2026), local only, not published

Same working branch. Your brief of 9 Dec ("complete functional upgrade"). Built and tested locally:
- **P0:** bowel movements use a plain consistency scale (Hard to Watery) with "rush" and "relief afterward"; earlier
  records keep their old description. Family history, medical tests and the breath test are no longer asked; earlier
  answers stay in the export and leave new doctor reports. An optional health note in your own words. Food swap
  programmes take no new starts; people choose something to observe instead. Warning signs: a review for an adviser,
  nothing changed. Legal drafts with placeholders.
- **P1:** an optional daily check (hours of sleep, mood, energy); period tracking as a choice, never offered with the
  answer Man; relief actions "Slow breathing", "A smaller next meal" and "Took a medicine" (a record only); optional
  reminders shown on Today in your own time zone, no streaks; 30 dish names with Hinglish spellings and typo help.
- **P2:** comparisons for bowel records, mood and energy, using the same rules as Possible triggers, behind the
  existing exploratory switch (off on the preview) and waiting for your decision D54. No new threshold.

Checks (local, app code `48f4545`): rule tests 161 passed; API 220 passed; phone browser tests 387 passed; beta
settings 10 and 64 passed; typed review 4, password reset 1 and the comparisons switched on 2 passed. Nothing failed;
every skipped test ran on the server it needs. Details: [TEST_RESULTS.md](TEST_RESULTS.md) (first section).

Not built (specified only): several items in one meal, a preparation question, a water amount. The six documents
are in [docs/upgrade-2026-12/](docs/upgrade-2026-12/): A audit, B matrix, C amendment v4.6, D analytical spec,
E implementation record, F release readiness. Open decisions D46 to D54 are in DECISIONS.md. **Not published:**
the preview still serves `0c1e378`. Publishing needs your yes twice: first to apply migration `20261209120000` to
`bloat-test` (D48), then to run the Preview workflow.

## Remaining design work (later on 9 Dec 2026), published by Preview run 73

Same working branch; app code commit `5d6e699`. Your three answers are in place: charts stay free (CLAUDE.md and DECISIONS.md now say so, and
the Pro page no longer lists charts as Pro); the sidebar on computers is built; preferred name, health details and
setup's last step use the new Save button. Also done: the Patterns switch sits under the title on every screen size,
the food comparison opens on a group with figures (not on Alcohol), and date fields show the app's focus ring on the
calendar button. The floating bar was checked with emulated phone edges; a look on a real phone is still needed
(`docs/beta/real-phone-checklist.md`, section 7b). Decision record: DECISIONS.md choice 48. Checks and pictures: the
review's [Follow-up](docs/review/2026-12-09-redesign/REVIEW.md#follow-up-the-remaining-design-work-later-on-9-dec)
section; test counts in [TEST_RESULTS.md](TEST_RESULTS.md) (first section). **Published** with your approval to the
[test preview](https://bloat-preview.vercel.app): [Preview run 73](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48362488273) built release commit `0c1e378` as
`dpl_7bixPgmfshRCAfaYC1qMn3e6PiUe`; every check passed, and the six hosted checks passed before and after the switch.
Run 72 (`a7575ab`) stopped on one browser test whose page load raced a closing sheet and published nothing; the
tests now wait for the sheet's history step. The main addresses stay on `83fe4da`.

## Full redesign (9 Dec 2026)

Working branch `claude/bloat-continuation-9mjd46`; the last app-code commit is `3e7f306` (later commits change only
review files and notes). One design system on every screen, built on the Today pass: Today, History and the day page,
Patterns, Your journey and the Weekly report, every logging sheet and edit, the morning review, sign-in and setup, You,
reports and the public pages, in light, dark and on computers. No rule, threshold, price, safety wording, API or
database change. Decision record: DECISIONS.md choice 47. Review with before and after pictures from the same diary,
a video, the checks against the API and what needs your input: [the review](docs/review/2026-12-09-redesign/REVIEW.md).
Test counts: [TEST_RESULTS.md](TEST_RESULTS.md) (first section). **Published** with your approval to the
[test preview](https://bloat-preview.vercel.app): Preview run 71 built release commit `4bc29c7` as
`dpl_CqwhawehhVUBmaJpePsJidKWSu59`; every check passed, and the six hosted checks passed before and after the switch.
The main addresses stay on `83fe4da`. Details at the end of the review.
What remains (your questions, design work, product and launch work, recommended order):
[REMAINING.md](docs/review/2026-12-09-redesign/REMAINING.md).

## Today pass (8 Dec 2026), carried into the full redesign

Branch `claude/bloat-today-pass`, final code commit `75e5f91`, local only, **not published**. It starts from the tested
publishing build `ce9dca4` and keeps the working Save feedback, the publishing branch's History controls and the
approved Balloons. Today now opens on one card: the current strength, the day ribbon at its centre, then the next
actions (Change strength and It's gone during an episode; the logging actions first on an empty day). Screens,
the video and what was checked: [the review notes](docs/review/2026-12-08-today/REVIEW.md); test results:
[TEST_RESULTS.md](TEST_RESULTS.md) (first section). Next: the owner's visual review; publishing only with separate approval.

## Codex continuation (1 Dec 2026)

The private-beta candidate is on `codex/ribbon-corrections`, in
[draft pull request #1](https://github.com/bhakharvraj1129-sketch/bloat/pull/1).
It includes the Today ribbon fixes, sticky Save on Activity, Bowel and Exercise,
the review and shared feedback styling, and the fix to the quarterly snapshot test setup.
See [TEST_RESULTS.md](TEST_RESULTS.md) for current verification and
[the completion matrix](docs/review/2026-11-30-complete/SCOPE.md) for remaining visual comparisons.
[Preview run 34](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46630070981) published `f332331` to the
[S1 testing preview](https://bloat-preview.vercel.app). All six post-publish smoke checks passed.
Preferred names on the hosted database still require D44 approval.

Last updated: 30 Nov 2026. **The approved design (D43) is built into the app** on the working branch (candidate `5e2ad47`, not published; see TEST_RESULTS.md for the final runs): Today with the greeting, week strip, bloating card and day ribbon, log tiles and timeline; the log chooser; Add meal with Type it (saves first, check after), Photo (dish check ML-07, then seen vs usual) and By hand, with food groups by hand after a failed check; the restyled bloating sheets with a sticky Save; History with figures, the NHS note, chart / calendar / list and a day panel on computers; the Patterns switch; the sign-in frame; setup progress; a profile card in You. Departures kept for technical or accessibility reasons are in DECISIONS.md choice 45; what you still have to decide or set up is in `docs/beta/owner-setup-2026-11-30.md`. It waits for your approval to publish through the Preview workflow. Before that: **The complete connected prototype was approved** (D43) (https://claude.ai/artifact/7irPi2Z796VmTpFPWmqqSP; `docs/review/2026-11-30-complete/`): every agreed screen and state with one made-up account, light and dark, phone and computer, a 70-second journey recording, reference and current-app comparisons with the same diary, and the completion matrix (`SCOPE.md`). In the real app, on the working branch only (not published): food groups by hand without AI (D30), the suspected meal or activity question (D21), a preferred name (local database change, D44), and password reset and invitation links behind a switch that stays off (D45). Two defects found and fixed on the way (an episode could name another person's meal as the suspicion; the email link route could lose the new session). Before that: **the visual sample was not approved** (it lacked personalisation and the complete experience). Before that: **A visual sample was ready for your visual approval** (https://claude.ai/artifact/CifxJG2qM5qeDnAus7fwta; `docs/review/2026-11-30-visual-sample/README.md`): Today composed after Bevel's Journal, Possible triggers with Balloons, and a working Add meal sheet, each beside its reference at the same size, with the rejected prototype beside it on the same made-up data, six feedback and empty states and a 43-second recording; 35 interaction checks pass. It is built from shadcn components (Drawer on Vaul, Toggle Group, Tabs, Item, Button), Motion, Sonner and Lucide. Isolated: the candidate, backend and shared preview are unchanged; History, the computer layout and dark mode wait for your approval. Before that: **the interactive "Summary first" prototype was rejected** as still too like the old interface (https://claude.ai/artifact/PYbm1Vj3H2pXcnWGyiHPtu; `docs/review/2026-11-30-prototype/README.md`). Before that: **A reference board is ready for your approval** (https://claude.ai/artifact/HujPPzUgKfpfM4Vu3fqjh7; notes in `docs/review/2026-11-29-references/README.md`; DECISIONS.md D42): you kept the candidate's functions but not its look, so twelve real app references (Oura, Apple Health, Bevel, Ultrahuman, Withings, stoic., Clearful, Sunsama, shadcn, Motion examples) were studied and one direction, "Summary first", is recommended. Nothing has been designed or built from it yet. Before that: **The integrated candidate has passed its second verification round** (branch `patterns-charts`, commit `04c3fa7`, local only, not published): the final full browser suite passed 343 of 350 with 0 failures (7 beta-only, all passing in the 65-test beta set), and it waits for your approval. Before that: **The integrated review candidate is built and tested locally** (branch `patterns-charts`, not published): Balloons, the approved chart system for History, Your journey and the weekly report, no count-ups, a Reduce motion setting, a short logo opening, a bottom bar that fits 200% zoom, an update notice, an offline line, an install card and clearer report states. It waits for your review; after your approval it goes out through the usual Preview workflow. Before that, **Balloons on Possible triggers are built and tested locally** (branch `patterns-charts`, not published; waiting for your approval to publish through the usual workflow), and a proposed chart system for the other screens is ready as local previews for your review. Before that, 28 Nov 2026: **The outside review is checked and fixed, and live** on the testing preview. All four findings were reproduced on the real app with tests that failed, then fixed: a record running through a whole day now shows on that day; "Hide charts" belongs to one account; the PIN code lookup answers only for the PIN on screen (and the PIN left the request address); the day picture is drawn to real time across clock changes. An interface review on the final candidate found and fixed six more (the Log button trapped the phone's Back, arrow keys in choice groups, an unreadable price, squeezed checkboxes, sign-in field messages, "territorys"). The publishing gate now also runs every beta-settings check on a second server and refuses to publish if one is skipped (DECISIONS.md choice 37). Published by run 26 as `96c31de` (`dpl_DnksGeN4cRVvviFHtwyeAW1vQwdL`); checked live and **frozen** again. Working branch `claude/bloat-continuation-9mjd46`; publishing branch `claude/bloat-software-build-uxzoru` (app at `96c31de`; notes commits after it carry `[skip ci]`). Only a push to the publishing branch runs the publishing workflow.

This file has four parts: **current status** (what is true now, with the evidence), **what remains** (your decisions, launch requirements, tests not yet performed), **your phone checklist**, and **history** (completed work by date, kept as it was then). How the preview is published and run is in `DEPLOYMENT.md`; what was tested, where and on which build is in `docs/verification-report.md`.

## Current status (verified 28 Nov 2026)

| What | State | How it was verified |
|---|---|---|
| **Testing preview (review fixes and stronger gate)** | `https://bloat-preview.vercel.app` and the branch address serve `dpl_DnksGeN4cRVvviFHtwyeAW1vQwdL`: run 26 (28 Nov 15:04 UTC) published `96c31de`. Same settings as before. Rollback targets: `dpl_7aBmbLFDaUjXm6WBcfqWm2XKDKG1` (run 25), `dpl_9ZxDR1j2tSNyrWqDRtqT1RB6CV9C` (run 24) and the accepted `dpl_2QsTiDKAVFB4NaQr99RVjTtAGdvt` | Run 26 green on every step, beta-settings gate included; both addresses read back from Vercel; all 234 repository files Vercel lists byte-identical to `96c31de`; live checks 16 of 16, 8 of 8, 1 of 1 and 3 of 3 (TEST_RESULTS.md) |
| **Integrated review candidate (29 Nov, not published)** | Branch `patterns-charts`, commit `04c3fa7`, pushed (pushing it publishes nothing). Final runs on that commit: rule 125, API 170 (+10 on the beta server), full browser 343 passed, 0 failed, 7 skipped (beta-only), 0 retried, 0 not run, of 350; beta-settings browser 65 of 65. Earlier failures this round are kept in `TEST_RESULTS.md`. Review folder: `docs/review/2026-11-29-candidate/`; checklist: `docs/design/app-experience-checklist.md` | `TEST_RESULTS.md`, 29 Nov |
| Main addresses | `bloat-olive.vercel.app`, `bloat-typeshi2.vercel.app` and `bloat-git-main-typeshi2.vercel.app` still show the **older** build `83fe4da` (`dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`), 55 commits behind. Left unchanged, as you asked; a plan to reconcile them and `main` is in DEPLOYMENT.md | Vercel aliases read on 28 Nov after run 26 |
| **Accepted** | You accepted `35c947b` for the planned fictional-data acceptance round (27 Nov). The redesign keeps that code's behaviour (every rule, score, safety sentence and confirmation is unchanged) and changes the look, the name and the layout of the start page, Today, the bottom bar and the Patterns empty state | Your message of 27 Nov; run 20 and the live checks |
| **Participant accounts** | 5 created on 27 Nov with your approval (none existed before), Pro without a subscription, marked as participants and kept out of test cleanup; names and addresses only in Supabase and the Vercel Pro list, not in the repository. Each checked on the live site after run 19: signs in, plan Pro, switched-off features refused. Temporary passwords: generated (24 characters, unique), never shown. **Handoff: partly done, otherwise unknown.** Read-only counts on 28 Nov (no names or addresses read): 1 of 5 has set up their account (so that person had their sign-in details); all 5 show a sign-in on record, but run 19's checks signed in to each, so that proves nothing for the other 4; one participant account was signed in to during 28 Nov (not by Claude). Whether the other 4 have received their details is known only to you: you hand them over personally, and Claude sends nothing | Read-only counts, 28 Nov 15:09 UTC |
| **Freeze** | **Frozen** on run 26. Nothing more is published and no setting changed without your instruction. Notes-only commits carry `[skip ci]` and cannot publish | Run list read 28 Nov |
| **Your decisions of 27 Nov** | 3 to 5 trusted testers, Pro test access without payment, experiments off, made-up data only; AI, photos, Learn, daily cards, payments and public sign-ups stay off; reporting through an existing channel (awaiting your selection) | `DECISIONS.md`, "The owner's decisions since" |
| **This round's fixes** | Experiments switched off everywhere (they were still offered on Today, in the morning review, Possible triggers, History, Your journey, the weekly report, the Pro page and the start page; records already made are kept); the Pro page no longer says "Manage, pause or cancel in Me." to Pro given for testing; no "save your usual dishes" suggestion while AI is off. Each first failed a check on the published code | Below; `TEST_RESULTS.md`, top |
| **Reviews** | All planned reviews are done: Today and logging, History and editing (26 Nov); Patterns, reports and sharing, exports, experiments, Learn, account and settings (26 Nov); and, for this round, the Pro features it keeps (27 Nov). Defects fixed: T1 to T4, R1 and H1, R2, X1 and A1 (26 Nov), and this round's E1 to E4, A1b and S1 (27 Nov): 15 in all. Missing capabilities recorded as decisions, not built: D21 to D24, D30 | Sections below |
| Round settings (Preview variables) | `BLOAT_AI_PROVIDER=off`, `BLOAT_OFF_FEATURES=learn_library,daily_cards,experiments_habit,experiments_swap` (experiments added on 27 Nov before run 18 built), `BLOAT_TEST_LOGIN=0`, `BLOAT_BILLING_PROVIDER=mock`, `BLOAT_SIGN_IN_METHOD=password`; `BLOAT_PRO_TEST_EMAILS` unchanged (testers' addresses are added when you invite them) | Variable changed and read back on 27 Nov |
| Tests on this build | Local and CI (run 26) gave the same counts: rule 107; API 170 passed, 10 skipped (run on the beta server); browser 319 passed, 7 skipped (run on the beta server); beta-settings server: API 10 and browser 41, none skipped. Live: 16 of 16 core, 8 of 8 round and motion, 1 of 1 reported-fixes, 3 of 3 charts. Real phones and screen readers: not performed | TEST_RESULTS.md |
| Sign-in | Email and password, for accounts you make in Supabase. Sign-ups off in Supabase itself. Test mode off. Testers change their password in You | Hosted checks "nobody can create an account" and the password change |
| Your test account | `bloat-tester@bloat.test` was not used or changed: 1 meal, 1 bloating record with 2 strength readings, 1 report, no share links; last updated 23 Nov 06:25 UTC, last sign-in 23 Nov 04:23 UTC; same password hash; Pro without a purchase; not staff | Read-only check before and after the run 22 live checks |
| Synthetic test accounts | None remain. The run 26 check used 10 (marker `2026-11-28-run26`, IDs tracked), all deleted through the app; 0 rows left in all 48 user tables, 0 files, 0 sessions. `bloat-tester` and the 5 participant accounts unchanged by the check (compared with a read-only snapshot taken just before it) | Read-only queries, 28 Nov 15:15 UTC |
| Experiment records on `bloat-test` | None existed before the switch (0 experiments, 0 experiment days, 0 checks), so none could be lost; keeping records was checked locally with a seeded experiment | Read-only count, 27 Nov |
| Supabase `bloat-test` | Same six migrations as the repository; no migration needed | Migration list read 27 Nov |
| Real AI, payments, email delivery, sign-ups | Off | Vercel variables read 27 Nov |

**What happens next:** testers can use the new version now. A tester who set up before today sees a short card on Today, "Bloat is now Bloat Buddy", to tick the two renamed sentences once; nothing else is asked again. Open decisions are in DECISIONS.md (D33 to D35 are settled).

## What remains

**Update, 10 Dec 2026 (third brief):** the open questions are now in DECISIONS.md, "Open decisions" (D44, D47 to D49 and D55 to D58 are settled; D59 and D60 are new). Added launch requirements: a regulatory review of the medical boundary (D47), a lawyer's review of the drafts and the country checklist, including DPDP Rule 8(3) on keeping data for a year (D50), a statistician's review of the project-defined thresholds before the exploratory analyses are ever shown (D55), the Resend domain, key and a real delivery test (D45), and an approved AI budget before the benchmark (D46). The lists below are older and kept for the record.

### Your decisions

All in one table: `DECISIONS.md`, "Open decisions" (D1 to D19), each with what is built now and a recommended default. They are grouped by **who can use the affected feature on the preview today**, not by whether people pay:

- **On now for every signed-in tester (5):** D1 ("Is it still happening?" asks again on every app open), D2 (countries not yet reviewed), D18 (account deletion during a storage outage), D23 (Add activity has no time choice), D24 (editing more than times).
- **On now for everyone, signed out too, on the public pages (3):** D8 ("English only" note), D11 (company name and support address), D12 (legal text).
- **On now for Pro testers (9):** D4, D7, D9, D13, D14, D15, D16, D21 (no screen asks EP-04, "something you suspect"), D22 (no "Looks like ... Is this right?" step after a meal photo).

The former D20 (the message after a failed account deletion) was a wrong message, not a product question: it is fixed (defect P2, below).
- **Not on for anyone (6):** D3, D5, D6, D10, D17, D19 (off, paused, hidden or not built).

- **Before real health data is entered (not needed for a made-up-data round):** D27 (where testers' records live: Supabase free plan without backups, or Pro), D28 (error alerts), D29 (leaked-password protection), D30 (food groups without AI). D11 and D12 above also matter: a contact for testers (for this round: the reporting channel you choose) and a short tester notice. D25 and D26 were decided on 27 Nov.

Settled questions, including the light-only design, are listed under "Settled" and are not reopened. None of D1 to D19 or D21 to D30 has been built yet (D20 is closed; D25 and D26 are decided).

### Launch requirements (before anyone outside is invited)

1. Email-code sign-in with a working email sender (`DEPLOYMENT.md`, "Before inviting anyone outside"). The password sign-in is for testing only.
2. A real AI provider: your approval of a key and a spending limit, then the accuracy test (reference sets: 0 of 300 dishes, 0 of 100 photos so far).
3. Plan gates: legal text (Gate 1); business entity, payment provider and real payments (Gate 2; payments stay off until then); the live project `bloat-live`.
4. Founder tools on a hosted site need a staff address in `BLOAT_STAFF_EMAILS` and an authenticator app.
5. Founder alert emails (Resend) and error monitoring (Sentry): not connected.
6. Google sign-in: off in Supabase, so not exercised (the button is hidden while it is off).
7. Backups with a tested restore, and alert delivery (D27, D28). Not needed for a few invited testers if you accept the weekly steps in `docs/beta/owner-checklist.md`; needed before a public launch.

### Tests not yet performed

1. Real phones (iOS Safari, Android Chrome), and any screen reader (VoiceOver, TalkBack, NVDA): none performed. (200% browser zoom and keyboard-only journeys pass in desktop Chromium, locally; keyboard focus after a sheet closes also passes live.)
2. A real AI provider (photo and typed dish).
3. Founder tools on the hosted preview (no staff account there, by design).
4. On the hosted preview: the doctor reminder in History (replaced by the records note since D47; not yet published), the experiment answer on Today and "Not useful" on Today (they need several days of records; checked locally and by the workflow).
5. On the hosted preview, the failure cases that can only be forced on a local database: a storage outage during account deletion and a refused write in the recalled-meals offer. Both pass locally, including a partial photo removal.
6. ~~The control crawl, the link-by-link navigation run and the five-width check on the final build.~~ Done on 28 Nov on `96c31de` and now in every workflow run (`tests/e2e/interface-review.spec.ts`; browser emulation only).
7. Whether Vercel's Ignored Build Step really blocks a Git build (configured and read back by every run; not proven).
8. A real backup restore on `bloat-test` (re-applying deletions after a restore is checked locally only).
9. The 19 screens without approved designs have not been compared with designs (only the 20 Slice A screens have them).
10. Any check on the three main addresses after 23 Nov (they serve `83fe4da`, which was tested on 23 Nov).
11. The new deletion message on the live preview (it needs a storage failure, which can only be caused locally).
12. On the hosted candidate, signed in, only some of the 26 Nov fixes were exercised (27 Nov): the save lines, the empty-time hint, habit deletion, password change, AI, Learn and cards not offered, and share links revoked after a bloating record is deleted or corrected and after a medicine is deleted. The other cases of R2 (tests, health background, lactose details, family history, context answers), X1 and A1 passed locally and in run 17, not signed in on the hosted preview.
13. The candidate on a real phone, and a tester's own first sign-in from an invitation (nobody is invited). The checklist is `docs/beta/real-phone-checklist.md`.
14. ~~The round's API and browser checks in the publishing workflow.~~ Done on 28 Nov: the workflow now runs them on a second server with the beta settings and blocks publishing if any is skipped (run 26: 10 and 41, none skipped).

### Account deletion when storage fails (message fixed, P2)

If storage fails while an account is being deleted, the account and the diary are **not** deleted and the person can try again. Photos are removed first, so kept photos removed before the failure stay removed. The sheet used to say "Nothing was deleted", which was wrong in that case. It now says: "We couldn't finish deleting your account. Your account and diary are still available, but some saved meal photos may already have been deleted. Try again to finish." (your wording). How deletion works did not change. Only Pro accounts can keep photos.

### Today and logging review (26 Nov 2026): fixed and published (run 15, `8ef62e7`)

Each defect was reproduced first by a check in `tests/e2e/today.spec.ts` that failed on the current preview code, then fixed. Nothing about what is saved changed; these are messages, focus and one disabled button.

| # | What was wrong | Now |
|---|---|---|
| T1 | A save started on Today said nothing. The sheet closed and, on a phone, the new meal was listed below the fold, so the screen looked the same as before. The plan's wording is "Meal saved." and "Noted: no bloating so far today." After a new strength reading, "Saved" disappeared with the form | A short line under the button that started it: "Bloating saved.", "Noted: no bloating so far today.", "Meal saved.", "Activity saved.", "Exercise saved.", "Bowel movement saved.". It is announced to screen readers, shown only after the server confirms, and cleared when another sheet opens. "Saved" stays after a new reading |
| T2 | "No bloating so far today", an experiment answer (Yes, Partly, No) and "Not useful" remove their own button once saved, and keyboard focus fell back to the page (the same kind of defect as K1) | Focus moves to I feel bloated, to Open experiment, or to the screen title |
| T3 | After "No bloating so far today" the score showed "0 / 10" but a screen reader was told "Nothing logged yet" | Both say 0 out of 10 |
| T4 | With "Earlier" or "Choose time" picked and the date field emptied, Save stayed on and the reply was only "Some answers were not valid." | Save waits for a time, and the field says "Choose a date and time to save." (Log bloating, Bloating ended, Add meal, exercise, bowel movement, and the edit sheets on the day screen) |

Gaps against the plan that need your decision (not built): D21 (EP-04 "something you suspect" is never asked, so "Your suspicion" and the P5 card cannot appear), D22 (no dish confirmation after a meal photo), D23 (no time choice on Add activity).

### History and editing review (26 Nov 2026): fixed and published (run 16, `0ffc99a`)

| # | What was wrong | Now |
|---|---|---|
| R1 | **Privacy rule.** The plan says a deleted or corrected record flags stored reports that used it and revokes their share links (B05; doctor PDF; tests Q54, Q89). Only meals did this. Deleting or correcting a bloating record, deleting a bowel or exercise record, removing a habit answer or changing a review left a shared doctor report live, still showing what had been removed | Every delete and correction flags the stored reports whose dates cover the record and revokes their links, in the same transaction. A flagged report keeps its snapshot unchanged. A weekly report asked for again after a correction is made anew (DECISIONS.md, choice 25, which you can reverse) |
| H1 | A habit answer could not be corrected anywhere: no Edit or Delete on the day screen, and Add activity can only add | Delete on each habit on the day screen; the answer becomes unknown, never "No" |

Gap that needs your decision (not built): D24 (only times, and a meal's name, can be edited; not strength readings, warning signs, symptoms, a meal's portion and ingredients, or bowel and exercise details). Looked at and found as the plan describes: the History list and statuses, Free locked cards, the 7-day average, the chart with Week / Month / All, report links, "your usual" markers, the day screen's sections, the review link for finished days, and "Reload this day" after a conflict. Looked at and found as the plan describes: the Today layout, the progress counter, warning chips, one open episode at a time, update, end with "I don't know", "Is it still happening?" and the Review yesterday steps.

### Patterns, reports, exports, experiments, Learn and account review (26 Nov 2026): fixed and published (run 17, `da4bb77`)

Looked at on a phone screen with 20 days of synthetic records (local): Patterns, Your journey, the weekly report, the doctor report, Experiments, Learn, the daily cards, You, Health background, History and the Pro page. Then the routes behind them.

| # | What was wrong | Now |
|---|---|---|
| R2 | **Privacy rule** (same as R1, plan B05). The doctor report also shows records without a date: medicines, tests, health background, lactose details, family history and the optional context answers. Deleting a medicine or a test, or correcting one of the others, left shared doctor reports live, still showing the old record | Every stored doctor report is flagged and its share links revoked, in the same transaction. Adding new information flags nothing. 6 new checks failed on `0ffc99a`; 15 of 15 staleness checks pass |
| X1 | The export (plan B04: "all owner-visible records") left out four tables the person can read: their report share links, saved ingredient suggestions, product events and export jobs | Added; hashes of link tokens stay out of the file. The file's version label is now `bloat-export-2` |
| A1 | Pro given for testing (no purchase) said "Renews on the end of the period." and offered Pause and Cancel; Pause wrote a billing record for a subscription that does not exist | You says "Switched on for testing. There is no subscription, so nothing renews and nothing is charged." and shows neither button; the server refuses Pause without a subscription (Cancel already did) |

Noted, not changed in this candidate (both small; neither can be reached through the app's own links by the account concerned):

- A Free account that types the doctor report's address sees the whole form, and learns that it is part of Pro only after pressing Preview report. From the app, Free accounts reach Pro features only through locked cards and rows that lead to the Pro page.
- A leftover of A1: an account with Pro given for testing that types the Pro page's address (`/upgrade`) reads "Manage, pause or cancel in Me.", although You no longer offers Pause or Cancel to it. Nothing in the app links a Pro account to that page. The fix is one line (say "Switched on for testing" there too); it was found after the candidate had been published and verified, so it waits for the next publish rather than a new publish and a new hosted run now.

Looked at and found as the plan describes: possible triggers with day counts, both halves and the "not a medical measure" line; Your journey; the weekly report with the NHS line; the doctor report's sections and share links (made, opened signed out, revoked); Experiments (one at a time, each with its source, "Check with your doctor before changing your diet. Stop if you feel worse."); Learn and the cards (outlines and unreviewed drafts, which is why the beta switches them off); units, time zone, medicines, export and delete account in You.

### Invited beta candidate without AI (26 and 27 Nov 2026)

Prepared with your approval, published by run 17, frozen. Everything was put in `docs/beta/` (rewritten for the acceptance round on 27 Nov, below). Two new switches (DECISIONS.md, choice 26), a password change for testers (choice 27) and A1 (choice 28). Nobody was invited, no domain was moved, sign-ups stay off, payments stay off.

### First invited acceptance round (27 Nov 2026): fixed and published (run 18, `35c947b`)

Your decisions: 3 to 5 trusted testers, Pro test access without payment, experiments off, made-up data only. Experiments went off with the existing switch (`BLOAT_OFF_FEATURES`). The experiment routes already refused; the screens below did not, which the round's checks showed on the published code `da4bb77` before the fix.

| # | What was wrong (with experiments switched off) | Now |
|---|---|---|
| E1 | Today showed a running experiment, its daily question and an Experiments shortcut; the morning review asked about it and the server accepted and saved the answer | Not shown or asked; an answer sent anyway is refused ("not available"). The experiment record stays as it was |
| E2 | Possible triggers offered "Try an experiment" and an Experiments button; History linked to experiments | No offer, button or link |
| E3 | Your journey's next step said "A short experiment can test one pattern at a time." and linked to experiments; the weekly report said the experiment was running | No experiment next step; earlier experiments still listed, without links; the weekly report shows none running |
| E4 | The Pro page listed "Habit and food-swap experiments"; the start page listed "Possible triggers and experiments" and "Ingredient check and saved dishes" | Left out (the start page says "Possible triggers") |
| A1b | The Pro page said "Manage, pause or cancel in Me." to Pro given for testing (the leftover of A1, reported on 27 Nov) | "Switched on for testing. There is no subscription, so nothing renews and nothing is charged." |
| S1 | With AI off, Today suggested "Try saving your usual dishes so meals are one tap.", which nobody can do without the ingredient step | Not suggested while AI is off |

A direct visit to an experiment page says "Not available" with a link to Today. Judgement calls (DECISIONS.md, choices 29 and 30) are easy to reverse.

**Review of the Pro features this round keeps** (local, round's settings, two made-up accounts with 15 days each): Today, Possible triggers, Your journey, the weekly report, the doctor report and preview, You, Health background, History, a day, the Pro page, the meal sheet. No console errors or failed requests. Besides S1, one missing capability, recorded as **D30**: typed meals carry no food groups without the ingredient step, so in normal logging Possible triggers compares habits only; Keep an eye on it mode still compares up to 5 food groups. The tester guide says so.

**Tester documents** (`docs/beta/`): `tester-guide.md`, `feedback-template.md`, `real-phone-checklist.md`, `owner-checklist.md` (replaces the runbook), `README.md`. No support address is invented: testers report to the person who invited them, through an existing channel that is **awaiting your selection**. The guide and form are also on a private page you can share: https://claude.ai/artifact/BPVEopLxQwbCRMfhNZBdv8.

## Owner checklist: the main journeys on your phone

Use `https://bloat-preview.vercel.app` and your test account `bloat-tester@bloat.test`. Type made-up entries only, never real health details. Tick each line only if you saw the result written after the arrow.

1. Open the address in your phone's browser. → The homepage shows "Sign in", not "Get started". No Vercel login page.
2. Sign in. → You land on Today. Pull to refresh → you are still signed in.
3. Log bloating, pick a strength, Save. → "Bloating saved." under the button, and it shows on Today as "Bloating ongoing". Update strength. → "Saved", and the new reading is listed. End it. → "Bloating ended" with how long it lasted.
4. Add a meal (type a dish), then Save. (The ingredient check and photos are switched off in the beta candidate.) → "Meal saved." under Add meal; the meal shows in "Today so far" and on History.
5. History: open today, edit the meal's text, Save. Then delete it. → After a refresh it is gone.
6. Log a bowel movement and some exercise (Pro). Delete one of them from the day screen. → It is gone after a refresh.
7. Patterns and Experiments: open both. → Patterns shows charts or says there is not enough yet; on Experiments, "Choose" is greyed out with a reason until you have 4 confirmed days in the past week.
8. You: change units; add a medicine, then remove it. → Each shows "Saved" and stays after a refresh.
9. Doctor report: make one with Medicines and Health switched off. → The preview leaves both out. Create a share link, open it in a private tab (it opens), revoke it, reload the private tab (it no longer opens).
10. Export JSON and CSV. → Both files download and open.
11. Back: use the app's Back and your phone's Back on a few screens, and with a sheet open. → You return to the screen you came from; an open sheet closes first.
12. Turn on flight mode, try to save a meal. → A clear message and your text is kept. Turn flight mode off, tap Save again. → It saves once (one entry, not two).
13. Sign out, then press Back. → You see Sign in, not your entries.

Do not use "Delete my account" on `bloat-tester@bloat.test`: it removes the account and its sample records for good. To change its password, use `DEPLOYMENT.md`, "Change the test account's password": that keeps the account and every record.

## Built and tested

| Slice | What | Tested by |
|---|---|---|
| Foundation | 56 tables with row-level security, server-only writes, idempotent saves, time-zone rules, design tokens, installable app shell | `tests/api/privacy.test.ts`, `tests/unit/rules.test.ts` |
| A Core diary | Landing, country, waitlist, help page, sign-in, consent, setup, Today, log/ongoing/end/still-happening, warning signs, meals, morning review, Bloat Score, History, day detail, edit, delete, export, delete account | `tests/api/slice-a-*.test.ts`, `tests/e2e/core.spec.ts` |
| B Habits and Pro | Habit taps, periods, medicines, bowel and exercise logs, Pro episode detail, server Pro locking | `tests/api/slice-bd-pro.test.ts` |
| C Meal AI | Text and photo check behind a provider layer, three-state answers, saved dishes, recalled check, spending limit, alerts, rate limits, retry rule, kill switch | `tests/api/slice-c-meal-ai.test.ts` |
| D Insights and reports | Coverage, previous-evening window, possible triggers, Your usual, baseline markers, cycle, medicine before/after, Personal Focus, next best log, charts, weekly report, Your journey, doctor PDF and share links, Keep an eye on it | `tests/unit/insights.test.ts`, `tests/api/slice-bd-pro.test.ts` |
| E Experiments and learning | 7 habit and 5 swap experiments with safety and wellbeing checks, daily cards, Learn library, What helps you | `tests/api/slice-ef.test.ts`, `tests/unit/cards.test.ts` |
| F Account and subscriptions | Mock billing with idempotent, ordered webhook; pause, resume, cancel; privacy-safe events; founder tools | `tests/api/slice-ef.test.ts` |

Screens: 39 of the plan's 39 have a working screen. The approved designs exist only for the 20 Slice A screens; the other 19 follow the same tokens and rules and have not been checked against approved designs.

## History: completed work by date

These entries record what was done and true **on that date**. Later work may have changed them; where an entry said something was still pending, a note in brackets says how it ended. For what is true now, use "Current status" above.

### 30 Nov 2026, the complete prototype and the agreed missing features

You did not approve the two-screen sample and asked for the complete experience. Reconciled the whole scope first (`docs/review/2026-11-30-complete/SCOPE.md`: 26 features against the plan's 39 screens, the decisions, the code and the tests). Opened the new references you named (Cronometer's photo logging flow, Lifesum's AI and manual switching, shadcn's login blocks, Supabase's password docs, Oura's app guide, Apple's health page, Headspace's library) after you approved seven more sites for this environment; Mobbin and Refero sign-in flows are members-only and were not used. Built the complete prototype (all routes, states, simulations labelled; 48 of 48 checks pass) and captured the current app with the same 40-day diary for a fair comparison. In the app: D30 and D21 built with API and rule tests; preferred name built with a local-only migration; password reset and invitation activation built behind `BLOAT_PASSWORD_RESET` and tested end to end with local mail capture. Waiting for your visual approval (D43) and the setup steps in D44 to D46.

### 30 Nov 2026, the visual sample after the design correction

You rejected the "Summary first" prototype: it still looked like the old Bloat interface. Built a smaller sample from the actual reference images instead: Today after Bevel's Journal, Possible triggers with Balloons (Apple Health's way of placing a summary), and Add meal after Ultrahuman's logging and stoic.'s answer tiles. Reusable code was found first: shadcn's Drawer, Toggle Group, Tabs, Item and Button (MIT), with Vaul, Radix, Motion, Sonner and Lucide; sources and licences are in the folder's README. Proposed: a neutral look with ink actions, Inter only and soft shadows; the Bloat Score colours stay. Checks: 35 of 35 interactions pass; typecheck and lint clean. Waiting for your visual approval; nothing published to the app.

### 30 Nov 2026, the "Summary first" prototype

You approved exploring the direction. Built an isolated prototype (React, Motion, Sonner, Lucide, bundled into one page) of Today, Possible triggers with Balloons, History with a chosen day and Add meal, with the references and the current screen beside each, current-versus-proposed images, a 78-second recording and the proposed token changes. Wording, thresholds, questions and balloon geometry come from the app's own files. Checks: 45 of 45 interactions pass; typecheck and lint clean. Waiting for your visual approval; nothing published.

### 29 Nov 2026, the reference board

You did not approve the candidate's appearance and asked for reference-led design. Opened and captured real screens from Oura and Apple Health (App Store listings, apple.com, help pages), public Mobbin pages (Apple Health, Oura, Bevel, Ultrahuman, Withings, stoic., Yazio, with two complete flows), public Refero previews (Clearful, Sunsama), shadcn's registry and pages, and 20 Motion examples (6 recorded live, 14 public previews). Fourteen sites were added to the environment's network with your approval. One direction recommended ("Summary first"); board at https://claude.ai/artifact/HujPPzUgKfpfM4Vu3fqjh7. Waiting for your approval before any prototype.

### 29 Nov 2026, the candidate's second verification round

- Your request: finish the remaining verification before asking to publish; correct the evidence; resolve the navigation-test flake properly; revisit large text; verify update and install; review performance; one review package. Local fixes and checks only.
- Evidence corrected: the first round's last full run had 341 tests and was not a clean pass (333 passed, 1 failed, 6 skipped, 1 not run).
- Flake resolved: a page load started while a closed sheet was still stepping the history back was cancelled; reproduced (4 of 20 with the old wait, 0 of 20 with the new), fixed in three tests; the service-worker explanation was wrong.
- Large text: the narrow rules now follow the room available in text units; every tab shows its word, the month becomes a dated list when it would not fit, and no main screen is wider than the window at a 195 px viewport or with doubled text (both simulations).
- Update notice: a real defect found and fixed: on hosted builds the build name was unknown, so the notice would never have appeared; saves on the network now count as unfinished; Reload re-checks at the tap. Install card: hidden for good after any answer to the browser's prompt.
- Performance: Balloons' drag code loads only with Balloons; the balloon rows left the Balloons file (Journey and the report 16 KB lighter).
- Final runs on `04c3fa7`: all passed (343 of 350 plus 7 beta-only that pass in the beta set's 65).

### 29 Nov 2026, the integrated review candidate

- Your request: complete the charts, app experience and motion as one candidate for your review; D39 yes, D41 no; keep the previews; publish nothing until you approve.
- Previews kept: `chart-previews` pushed to GitHub (synthetic data, reproduction steps, screenshot script; checked for secrets and personal data first). It never publishes.
- Built (choice 39): History's Chart / Calendar switch with the chosen day always shown; Your journey's trend line that stops at a week with no scores; the doughnut of how finished days ended; small balloon rows on Your journey and the weekly report; the weekly report's 7-day columns and dates in the account's format; counts on the busiest hours. No count-ups anywhere. Reduce motion in You. A short logo reveal on the first screen of a visit. The bottom bar at 200% zoom. Every main screen fits 195 px. An update notice that never reloads over unsaved work, an offline line, an install card, a manifest id. The doctor report's PDF and share link say what is happening and what failed.
- Found and fixed by the new tests: the Reduce motion setting was not read before the first paint; a 20 px link under the History chart; several screens wider than a phone at 200% zoom.
- The publishing gate's beta step now also runs the Balloons and experience tests.
- Not changed: scores, averages, thresholds, comparison rules, order, status meanings, privacy, sharing, Pro checks, Hide charts per account, time zones and clock changes, feature switches. The service worker still caches the public shell only.
- Not proven: real phones, screen readers, Firefox and WebKit, installing on a phone, anything hosted.

### 29 Nov 2026, Balloons and a chart system proposal

- Your request: build the approved Balloons for Possible triggers from the design canvas, and propose a coherent mix of balloons, doughnut, bars, trends, calendars and timelines for the other screens, with local previews before anything else goes into the shared release.
- Built (branch `patterns-charts`, DECISIONS.md choice 38): each item as two balloons (days with it, days without), the balloon's area following its average on one fixed 0 to 10 scale, the exact average printed, day counts, difference, the halves result in five honest states, "Usually with" only from the server's pairs, one card at a time on phones (swipe, arrows, position, list), a grid on computers, text with Hide charts, nothing moving with reduce motion. The waiting balloon fills with confirmed days and never promises a comparison at 14.
- Proposed (local previews only): History with one chart/calendar switch and the chosen day always shown; the weekly trend as a line with gaps; a doughnut of how finished days ended (replacing the segmented bar on Your journey and the weekly report); worth-watching items as small balloon pairs on Your journey and the weekly report; a 7-day column chart for the weekly report; the busiest hours labelled. The day timeline and the before-and-after dots stay.
- Two flaky tests fixed (test timing only): the PIN field tests and the interface review's drawer check.
- Not changed: scores, averages, thresholds, order, Pro checks, Hide charts per account, time zones and clock changes, the beta switches. Count-ups elsewhere stay until you answer D39. Nothing published (D41 open).

### 28 Nov 2026, the animated start page

- Your request: use the tools to decide every button and movement and the whole start page, at the level of countquill.com and metavixtechno.com (the Google link's final address), without copying them. Both were studied in a real browser after you allowed them.
- Built: a floating header with a progress line; a headline that rises word by word; a sample phone that logs bloating by itself, with a Pause animation button; a ticker; Try it (the real strength scale on a sample that saves nothing); Before and after (drag to compare phone notes with a record); A day with Bloat Buddy (a scroll story from morning to night); feature cards that each play a short picture; the promise lighting up as you scroll; step cards that flip; questions that open smoothly; a big faint name at the bottom. In the app: tab pill, plus that turns, chip tick, number pick, week fill, arrow nudge, theme cross-fade, smooth folded list. Details: DECISIONS.md choice 35.
- Found and fixed while testing: the day story could stop short of night on the invite-only page (it now follows its real position); start-page reveals were longer than your 400ms rule and were shortened; a test that broke just after midnight in New York.
- Published by run 24 as `dpl_9ZxDR1j2tSNyrWqDRtqT1RB6CV9C`; checked live with disposable accounts, deleted afterwards.

### 28 Nov 2026, the motion and design pass

- Your request: make the app feel quick, calm and consistent with the new tools. Built: press feedback on every button and tab; loaders on busy buttons; a tick and a short message after each save (instead of a line under the button); sheets that slide up from the bottom; pages that glide in; page outlines while loading; lists that rearrange smoothly; charts and numbers that grow in; searchable state and time zone pickers; PIN code to state in India (the PIN code is not saved); gentle form messages; the start page's slow dot pattern and scroll reveals. Nothing over 400ms, no bounce, and "reduce motion" turns it all off. Details: DECISIONS.md choice 34.
- Also tidied: "Review yesterday" is now a tinted card (one main button on Today); the History chart's Week, Month and All buttons sit on one row on a phone; the doctor PDF uses the new colours.
- Found and fixed while testing: when a sheet opened, keyboard focus stayed behind it.
- Published by run 22 as `dpl_FCsJjMaBkxJ87uNHu8tKyK8MUvGK`; checked live with disposable accounts, deleted afterwards. The tester guide mentions the PIN code; the phone checklist has the new save message and swipe-to-close.

### 27 Nov 2026, your answers on the redesign

- D33 "do it": the two consent sentences say Bloat Buddy; accounts that agreed to the old wording confirm once on Today, without blocking logging. D34: "Who we are" and "What we promise" on About, from true facts only. D35: kept.
- Your report "There is no state names there and many like these": the state, province or territory is now chosen from the country's list (checked on the server), the time zone by name; zone names replace IDs in You, the day screen and the doctor report; "in Me" now says "in You"; consent dates read as plain dates; the country in setup is plain text; "optional" is said once.
- The private copies of the participants' passwords were destroyed after you confirmed receipt.
- Published by run 21 as `dpl_9Gxh4m9E7Pf4d3nqvDoRnauck6R9`; checked live with disposable accounts, deleted afterwards.

### 27 Nov 2026, design v2 ("Bloat Buddy")

- Your request: the site looked unprofessional and confusing. Your answers: both light and dark themes, the recommended colour, no existing logo, rename to Bloat Buddy, nothing chaotic. You chose a design canvas first (https://claude.ai/artifact/QYeFHzB4QqFT9RvEAQ8XnB), liked every option and left the choice to Claude.
- Built: new tokens (light and dark), bundled fonts, theme choice in You, logo and app icons, the rename, a new start page, a bottom bar with a raised log button, a new Today (feeling card, week strip, quick-add tiles, first-patterns progress), and a progress card on Patterns before anything is compared. Two small API additions (the week list and the Patterns progress counts), real counts only. DECISIONS.md choice 31; open questions D33 to D35.
- Tests: updated for the new layout without loosening any; new API and browser checks; both themes checked for text contrast. Published by run 20 as `dpl_7DidTdSjyyaiPWeW52ER3docj8dm`; checked live with 8 disposable accounts, deleted afterwards. The tester guide and its shareable copies use the new name and the + button.

### 26 Nov 2026

- Started from a new Claude account. Checked the handoff against the repository, Vercel, GitHub and Supabase with this session's own access: D20 had already been fixed and published (P2, run 14), and the stale notes it mentioned had already been corrected. The preview addresses serve `dpl_7N1RRQjq8qFDNmw9x3ihfcxk9iBD` (`f8fcd9d`), the three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`), run 14 is the last workflow run, and `bloat-test` has the same six migrations as the repository. The `bloat-olive` bypass link expired on 24 Nov at 18:48 UTC. `bloat-tester` was not opened or changed.
- Local suites on `f8fcd9d` in a fresh session: rule 97, API 141, browser 261, all passed.
- Today and logging review: four defects found and fixed (T1 to T4, above); three gaps recorded as decisions D21 to D23. With your yes, published by run 15 as `8ef62e7` (`dpl_EZyj38upABHtKaQidLokQB4n6cxo`). Its first attempt stopped before any app test (port 54324 already in use on GitHub's machine; nothing published); the re-run passed and published. The main addresses were not moved.
- History and editing review: two defects found and fixed locally (R1, H1, above); one gap recorded as D24. Not published: the push to the publishing branch was held back because your yes covered the Today fixes only.
- A full work report for this session: `docs/session-reports/2026-11-26-work-report.md`.
- With your approvals (later on 26 Nov): the History fixes were published by run 16 (`0ffc99a`, `dpl_CoBNVMnW…`). The review of Patterns, reports and sharing, exports, experiments, Learn and account settings found R2, X1 and A1 (above). The invited beta candidate without AI was prepared (`docs/beta/`). A new branch `claude/unzip-push-main-04req7`, made by someone else and pointing at an old planning commit, was left untouched.

### 27 Nov 2026

- Set the two beta variables on Vercel (Preview only), then published `da4bb77` through the workflow (run 17, `dpl_DMcN8fjTd9f99QHXjxA5Rc7uerhR`). The main addresses were not moved.
- So that the signed-in hosted checks could reach `bloat-test`, this cloud session's network settings were widened to allow its Supabase address (your approval of the hosted run; it changes nothing in the app).
- Hosted run on the deployed candidate with 8 synthetic accounts made for it (marked as test-run accounts, password kept only in a private file that was destroyed afterwards): core suite 16 of 16 and beta checks 3 of 3 passed. All 8 accounts were deleted through the app and checked gone. `bloat-tester` was not used and is unchanged.
- Frozen for your acceptance.
- Later on 27 Nov, your decisions for the first invited acceptance round. Experiments switched off with the existing switch (`BLOAT_OFF_FEATURES` on Vercel, Preview), and the screens that still offered them fixed (E1 to E4), with the Pro page wording (A1b) and the dish suggestion (S1), each first failing a check on `da4bb77`. Review of the Pro features this round keeps; D30 recorded. Tester documents in `docs/beta/` and on a private page. Run 18 published `35c947b` as `dpl_LxVJ6VzoY4iswtpfhy78kN3B76jj` (06:58 UTC); the main addresses were not moved. Hosted run with 8 synthetic accounts: core suite 16 of 16, the round's checks 4 of 4; the accounts deleted through the app and checked gone; `bloat-tester` unchanged. No migration. No tester account made, nobody invited. Frozen.
- You accepted `35c947b` for the fictional-data round. Documentation-only corrections (`[skip ci]`): the tester guide now describes account deletion as it works (including a failed or interrupted deletion and the deletion record that is kept), says which day the morning review scores, and puts the food-comparison limit in its own section near the top; shareable copies in `docs/beta/share/` (PDF, HTML file, plain text); a first-session checklist and a tester roster template; the notes say plainly that the round's checks ran locally and live and were skipped in CI. Nothing published, no account created, nobody invited.
- With your approval, 5 participant accounts created and added to the Pro test list; run 19 rebuilt the accepted app code as `dpl_2QsTiDKAVFB4NaQr99RVjTtAGdvt`; each account checked on the live site (Pro, restrictions in place, signed out). Passwords not shown anywhere; handoff waiting for your choice. Nobody contacted by Claude.

### 24 Nov 2026

- Fixed P2 (formerly decision D20): after a failed account deletion the sheet said "Nothing was deleted", though kept photos removed before the failure stay removed. It now shows your wording on any server failure; a refusal before anything is removed still says nothing was deleted. Deletion itself is unchanged. The storage-down and partial-removal checks (API and screen) now check the message and the successful retry; they failed on the build before. Published as `f8fcd9d` (run 14); deployed source checked against the commit; `bloat-tester` untouched; the main addresses not moved. Stale notes corrected (K1 fixed; 200% zoom tested in desktop Chromium only; `CLAUDE.md` tells the preview apart from the main addresses). Frozen again.
- Fixed K1, found during the freeze: when a save removed the button that opened a sheet, keyboard focus fell back to the page. Focus now goes to the same button, else its replacement ("I feel bloated" and "Bloating ongoing" swap), else the section heading, else the screen title, and never takes focus back once the person moves on. The expected-failure check became 5 ordinary checks that also press Tab once. Published as `9c6ed14` (run 13); hosted suite 16 of 16 and a live keyboard-focus check passed; the 8 synthetic accounts were deleted and checked gone; `bloat-tester` untouched. The three main addresses were not moved (still `83fe4da`). The preview was then frozen again.
- Reporting corrected: the freeze-time browser count "256 of 256" counted the K1 expected failure as a pass (it was 255 passed and 1 expected failure); results now list passed, expected failure, skipped and not performed separately. The decisions table is grouped by who can use each feature now.

### 23 Nov 2026

- During the freeze (local only, no publish): the two failure tests (storage failure during account deletion, now including a partial removal; a failure midway through the recalled-meals offer, with rollback and a duplicate-free retry) pass on the frozen code. Keyboard-only journeys and 200% browser zoom tested; one defect found (K1; fixed on 24 Nov). The open owner questions became one table in `DECISIONS.md`.
- Fixed the four defects of the external report (B1 to B4), published as `0d537d2` (run 9) and re-checked live.
- Ran the full signed-in hosted suite on that build with 7 synthetic accounts: 16 of 16; the accounts were deleted and checked gone.
- Checked the 12 remaining actions of report section 5 on the screen. Three buttons showed nothing when their save failed; fixed in `7713098` (run 10).
- Reconciled every test count with the raw results. Fixed three more defects: the recalled-meals offer could be left half-saved, export said "check your connection" for a server error, founder tools sent two changes on a double tap. Published as `62431c7` (run 11); hosted suite 16 of 16.
- Deleting an account could leave kept photos in storage if storage failed. Photos are now removed first, with retries, and the account is deleted only when they are gone. Published as `83fe4da` (run 12); hosted suite 16 of 16; a live check kept 2 synthetic photos and saw them removed with the account. The preview was then frozen.

### 22 Nov 2026 (afternoon and evening): closing the gaps, publishing gate

Application commit `2f22cc4`.
1. The open actions from the morning were checked on the screen, three ways each (saves and persists, failure shown with retry, double tap saves once): "Is it still happening?", deleting bloating and bowel records, experiment daily answer, End early, weekly check, add back, resume, Learn "Un-hide", meal with ingredient check, share link create and revoke, account deletion. 51 actions in all, 159 of 159 passed.
2. Four defects found and fixed: no retry for a failed ingredient check; an experiment's End error hidden behind its sheet; account deletion with a lost reply ending at Sign in; and the Pro coverage endpoint, which `.gitignore` had kept out of every commit (found by the first CI run on a clean checkout).
3. What a deleted account's earlier tokens can still do was measured locally (report, section 6).
4. Publishing gate: Vercel's automatic builds off; the Preview workflow publishes only after the checks pass. (Its `VERCEL_TOKEN` secret was added by the owner the same evening; run 6 was the first publish.)
5. (The signed-in hosted checks and the clean-up of the 19 earlier temporary accounts were completed the same evening: the owner ran the guarded deletion, verified with read-only queries; hosted suite 15 of 15 on `adfe49b`.)

### 22 Nov 2026 (morning): verification round 1

See `docs/verification-report.md`. Outcomes checked, not just clicks: 37 save and edit actions (data change, refresh, failure with retry, double tap), and 238 link clicks (destination and Back) at phone and desktop width. Four defects found and fixed (hidden delete failure, experiments offered before they could start, two Back cases, sign-in steps left in history). The owner switched Supabase sign-ups off and made `bloat-tester@bloat.test`; the sign-up check passes and the owner's own sign-in journey was confirmed from server records.

### 19 Nov 2026 (afternoon): Bloat / Silver design applied

The owner attached the design package; it is in `docs/design/silver/`. Applied to the whole app:
1. Tokens: white, silver grey and black (`src/app/globals.css`, `docs/design/tokens.json` v2), system fonts, 12px controls, 20px cards, 3px ink focus ring, light theme only (DECISIONS.md, engineering choice 21).
2. Shared parts restyled once: buttons, options (selected = black with a tick), strength scale, score marks, cards, inputs, warning-sign advice (red kept, with an icon), sheets (bottom sheet on phones, centred dialog from tablet width).
3. New frames: signed-in sidebar from 768px and four bottom tabs on phones (Today, History, Patterns, You); public header with a phone menu listing every public page; footer.
4. Screens: homepage ("Sign in" while sign-ups are closed), new About page, Privacy, Terms, Contact and How Bloat works as reading pages, sign-in and country screens as a centred card, setup, Today as a two-column dashboard on desktop.
5. Defect found and fixed: filled link buttons had text in the same colour as their fill on the live site. A browser test now checks every filled control.
6. A dedicated address for the testing preview: `https://bloat-preview.vercel.app`. The production address `bloat-olive.vercel.app` stays unused: no production site.

### 19 Nov 2026 (morning): navigation and action repairs

1. Control ledger: a crawler lists and presses every control on 30 screens for signed-out, Free and Pro visitors (740 rows). Fixed build: 620 pass, 0 fail, 49 checked by named tests, 71 listed. Earlier build with the same crawler: 19 fail. See `docs/control-ledger.md`.
2. 14 defects reproduced first, then repaired: contextual Back with a safe parent; phone Back closes sheets; focus returns to the opener; setup steps in history; "close without saving?" and "leave without saving?"; honest "Check save status"; health background no longer hides failures; recall screen asks before turning on the AI check; confirm before withdraw and remove; single export on double tap; return to the same screen after an expired session; inline form messages; Help page Back on a direct link; profile switches that stay put while saving.
3. Every save button now uses the shared save hook: "Saving…", locked against double taps, clear error, and "Check save status" after a lost reply.
4. Five widths (320, 390, 768, 1024, 1440): no sideways scrolling on any of 23 screens.
(The design package could not be opened that morning; the owner attached it the same afternoon and it was applied, above.)

### 18 Nov 2026 (afternoon): email-and-password sign-in

1. `BLOAT_SIGN_IN_METHOD` switch: `password` on the preview, `email_code` (default) everywhere else. Only one sign-in is ever shown.
2. Sign-in form: email and password, accessible field errors, one generic "Email or password is incorrect." message, loading state, password cleared after each try, no way for the password to land in a URL.
3. No sign-up in the app; signed-in visitors are sent on; the 18+ confirmation is kept before setup.
4. The hosted test suite signs in through the real form and checks wrong details, refresh, sign-out (including that an older session's token stops working) and that nobody can create an account.
5. Hosted Supabase settings checked: Site URL and redirect are the preview's `/auth/callback`; custom SMTP is off. (Sign-ups were still on at the time; the owner switched them off on 22 Nov.)

### 18 Nov 2026 (morning)

1. Doctor report privacy: switched-off sections appear nowhere (summary, preview, PDF, shared page, old stored reports).
2. Exports: never partial, stable paging, clear retry, row counts.
3. Content: "Adapted from NHS, Bloating" everywhere; kiwifruit experiment paused and card kept as a draft; proposed source-backed corrections written for review.
4. Email sign-in screens: real failures shown, resend with the right cooldown, no account enumeration; Google button only when Google is on.
5. Public preview: test mode off, designated Pro test accounts, deployment protection removed, verified in a fresh browser.
6. Signed-in users can no longer call the 14 server functions; duplicate Vercel project's builds skipped; migration history reconciled.

## Later (ideas not in the plan, so not built)

(empty)
