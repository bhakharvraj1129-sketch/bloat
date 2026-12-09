# Full redesign (9 Dec 2026): review

One design system on every screen of Bloat Buddy, built in the real app and checked against the real local API and
database with made-up accounts. The decision record is DECISIONS.md choice 47; sources and licences are in
[SOURCES.md](SOURCES.md); exact test counts are in [TEST_RESULTS.md](../../../TEST_RESULTS.md) (first section).

## The build

| | |
|---|---|
| Working branch | `claude/bloat-continuation-9mjd46` |
| Last app-code commit | `3e7f306` (every later commit changes only review files and notes) |
| Started from | `ce9dca4`, the tested publishing build, plus the Today pass (`75e5f91`, choice 46) |
| Publishing | Approved by the owner on 9 Dec for the test preview only. Release commit `4bc29c7`, published by Preview run 71 as `dpl_CqwhawehhVUBmaJpePsJidKWSu59`; every check passed. Details: "Publishing" at the end |

How to open it:

- **On the test preview**: https://bloat-preview.vercel.app (sign in with your usual test account;
  `/v1/version` names the commit it serves, now `4bc29c7…`).
- **On a computer**, locally: `pnpm db:start`, then `./scripts/serve.sh`, then open http://127.0.0.1:3100 in a
  browser set to a phone size (390 by 844).

## Pictures and video (the same made-up diary before and after)

The diary: Alex, India, 21 Oct to 29 Nov 2026, Pro; on Mon 30 Nov two meals, an activity and bloating since 1:40 pm
(5, then 7 at 2:20 pm). "Before" is `ce9dca4`, the build the preview served before this pass; "after" is `3e7f306`.

| File | What it shows |
|---|---|
| [compare-today.png](compare-today.png) | Today's first screen on a 390 by 844 phone, light: ongoing, ended, empty day, meals without bloating |
| [compare-history.png](compare-history.png) | History: chart, calendar, list, a day, the morning review |
| [compare-patterns.png](compare-patterns.png) | Possible triggers (Balloons), Your journey, Weekly report, Observations, meal timing |
| [compare-logging.png](compare-logging.png) | The Log chooser, Log bloating, Add meal |
| [compare-you.png](compare-you.png) | You and its pages, reports, doctor report, health, periods, upgrade, Learn, experiments, cards, meal recall |
| [compare-entry.png](compare-entry.png) | Start page, sign-in, reset, expired link, shared report, privacy, help, offline, setup |
| [after-dark.png](after-dark.png) | The main screens in dark |
| [after-desktop.png](after-desktop.png) | Today, History and Possible triggers on a 1280 by 800 computer |
| [after-large-text.png](after-large-text.png) | The main screens with text at 200% |
| [video/today-log-history-patterns.mp4](video/today-log-history-patterns.mp4) | 48 seconds, phone. Take 1 (motion on): Log, Bowel movement, Save; the first save is refused by a **simulated** server failure (labelled on screen), the entries stay and the button reads Retry; Retry goes to the real local server and the toast appears only after its 201 reply; then History and Patterns. Take 2: the same path with the phone's reduce-motion setting on |

The raw screenshot sets (166 pictures each, about 13 MB) stay outside the repository; `screens.cjs` makes them again.

## What changed, screen by screen

**Every screen**
- The bottom bar floats with rounded ends, as in the approved prototype. The current tab's icon sits on a brand-tint pill. Every tab keeps its word at any text size.
- Switches (History's views, Patterns / Your journey / Reports, Meals / Actions) share one quiet track with a raised thumb.
- Motion is a plain ease-out on the base duration. Two curves that overshot by about 2% were fixed. Every pressed button shrinks to 0.97. An unused 650 ms animation was removed.
- Diary headings and the Observations averages used Georgia, a font outside the design tokens. They now use the display font.

**Today**
- The title and greeting share one line, and the week strip is shorter. Change strength and It's gone now sit above the bar on a 390 by 844 phone (32 px clear during an episode, 64 px after it ends).
- A truly empty day shows the logging actions first, with no blank chart and no zero counts.
- A day with meals or activity but no bloating keeps the timeline.
- Marks logged close together keep their real time and move to a lower lane. "Show as a table" lists every entry.
- Bloat Score ("set tomorrow") stays separate from the strength now.

**History and the day page**
- Figures come first, then the NHS note, then Chart / Calendar / List.
- Chart keeps Trend / Bars, the 7, 14 and 30-day ranges and the date arrows. Bars use the score colours with the number printed.
- Calendar and List select a day in place. The chosen day has its own card with its score and status in words, previous and next day, and its entries with editing.

**Patterns, Your journey, Weekly report**
- Balloons for With / Without are kept, with exact averages, day counts, differences and evidence labels.
- Your journey's weekly line is thicker. Missing weeks stay gaps, and a dashed line shows your usual (the server's figure).
- The review-coverage doughnut is thinner and its legend reads "N of total". The percentages are gone, so the screen shows only the server's counts.
- The Weekly report keeps seven day columns.

**Logging, edits and the morning review**
- Every form save uses the adapted Save button: the bloating, meal, activity, exercise and bowel movement sheets, the day page's three edits, bloating action and follow-up edits, meal recall, period records and the review's Finish.
- The button says Saved only after the server answers, Retry after a failure, and Check save status after a lost reply.
- A click inside a form can no longer also submit the form a second time.
- Unsaved-change checks, focus return and messages under the field are unchanged.

**Sign-in, setup and You**
- Setup shows numbered steps on a filling line, with ticks on finished steps. The steps are not buttons, so nothing can be skipped.
- Entry pages, invitation and reset states, and You keep their existing flows and consent rules in the shared frame.

**Reports, sharing and public pages**
- A shared report link that no longer works uses the entry-page frame.
- A live shared report shows the app's name above one plain title, "Bloating diary summary". It is said once now, with nothing dark, so it prints cleanly.
- The offline page has the app's name and the title panel.
- Report privacy, revoking, downloads and print behaviour are unchanged.

**Unchanged on purpose**
- No rule, threshold, price, safety wording, API, database, scoring, billing or consent change.
- Learn, experiments and daily cards keep their existing switches. The beta settings still turn them off, and the beta checks still run with them off.

## Component, behaviour and data source

| Component | Screen | Behaviour | Data source | Checked how |
|---|---|---|---|---|
| Floating tab bar | every signed-in screen | links with `aria-current`, pill on the current tab, Log button opens the chooser | none (navigation) | browser tests (navigation, motion, interface review); `widths.cjs` (nothing under the bar, focus visible) |
| Today card | Today | strength now, ribbon, actions; empty-day actions first | `/v1/me/state`, `/v1/days/{date}` | `today-pass.spec.ts` (9 checks: save, refresh, double tap, simulated failure and lost reply, lanes, clearance, 200% text, no animation) |
| Save button (adapted Loading Button) | every logging form, edits, review Finish | Saving, then Saved only after the reply; Retry; Check save status | the form's own POST/PATCH | `mutations.spec.ts` (per flow: saves and survives refresh; a server failure then the same button saves; a double tap writes once); `redesign-first-pass.spec.ts` (lost reply recovered once); the video (real 201 after a simulated 500) |
| History chart, list, calendar, chosen-day card | History | Trend/Bars, ranges, select a day in place, previous/next | `/v1/history` | `values.cjs`: every mark equals the server's score, every scored day in the shown range has a mark, one list row per day, the chosen day's card states the reply's score |
| Your journey line and doughnut | Your journey | gaps for missing weeks, usual line, counts "N of total" | `/v1/journey` | `values.cjs`: legend counts equal the reply, no percentage |
| Weekly report columns and doughnut | Weekly report | seven columns, "Bloat Score N" | `POST /v1/reports` | `values.cjs`: seven columns, scores and counts equal the reply |
| Observations | Patterns, Observations | With / Without averages and day counts | `/v1/insights/triggers` | `values.cjs`: 3 of 3 findings match |
| Balloons | Possible triggers | unchanged geometry and numbers | `/v1/insights/triggers` | `balloons.spec.ts` (normal and beta settings) |
| Setup stepper | setup | numbered steps, ticks, filling line; not clickable | none (local step) | browser tests (setup flows); screenshot `42-setup-steps` |
| Shared report page | `/share/{token}` | one title; expired link frame | `report_shares` snapshot | API tests (`report-privacy`, `report-staleness`); browser share and revoke flow |

All numbers on charts are figures the server already sends; no new number, judgement or label was added.

## Backend checks (real local API and database, made-up accounts)

- **Chart values:** `values.cjs` on `3e7f306`: 11 passed, 0 failed (each check compares the screen with the page's own API reply).
- **Save flows:** the mutation suite runs every save flow through the browser against the real API. Each flow saves and still shows after a refresh, recovers from a simulated server failure with the same button, and writes once on a double tap. It covers bloating, strength, ending, "No bloating so far", meal, activity, exercise, bowel movement, meal and time edits, deletes, the morning review and about 50 more.
- **Lost replies:** simulated lost replies are recovered by Check save status without a second record (Change strength, the logging sheets).
- **Video:** the simulated failure is labelled on screen; the toast appears only after the real server's 201.
- **Free / Pro, Keep an eye on it, beta switches:**
  - Free and Pro chart visibility: `chart-preference.spec.ts`.
  - Keep an eye on it: switched on through the mutation suite.
  - Beta settings (AI off; Learn, daily cards and experiments off; password sign-in): 10 API checks and 7 browser files on a second server, none skipped.
- **Privacy:** `tests/api/privacy.test.ts` and the report privacy tests pass. No client writes were added.
- **Layout from 320 to 1440 px** (`widths.cjs`, 17 pages, light at eight widths and dark at two, reduce motion on): 820 passed, 0 failed. It checks for sideways scrolling, controls left under the bar at the end of a page, a visible focus ring on the first 12 keyboard stops, and animations still running. The first run reported 20 failures that came from the check itself (TEST_RESULTS.md explains both).

## Devices and what could not be checked

- **Emulated only.** Everything ran in Chromium on Linux, using phone and computer sizes and the browser's light, dark and reduce-motion settings: Pixel 7 for the browser tests, 390 by 844 for the pictures, and 320 to 1440 px wide for `widths.cjs`. "Large text" is the page's text set to 200%. The System theme follows the browser's light or dark setting, which is how light and dark were set here.
- **Not checked here:**
  - No real phone, Safari, iOS or Android browser.
  - No screen reader.
  - No installed app (PWA) on a device.
  - No real email.
  - No hosted database writes. The hosted checks after publishing are account-free.

## The Preferences reload failure

- **What failed:** on `75e5f91` (8 Dec), `mobile-review.spec.ts`, "Tracking setup and Preferences show saved choices after refresh", failed with `page.reload: net::ERR_ABORTED` straight after a save in the Food preferences sheet. That failed run is kept in TEST_RESULTS.md.
- **Cause:** closing a sheet removes its history entry a moment later, and the test's reload started before that step, so the step cancelled it. The other sheet tests already wait for that step; this one did not.
- **Fix:** the test now waits too. The app was not changed.
- **Evidence**, on the final build, reported apart from the original failure:
  - The fixed test, 20 times: 20 passed.
  - The original test, unchanged, 20 times: 19 passed and 1 failed, with the same error at the same line.

## Needs your input (answered later on 9 Dec)

Your answers: (1) "charts stay free"; (2) "yes build the approved sidebar"; (3) "yes do the new save button also".
All three are done; see [Follow-up](#follow-up-the-remaining-design-work-later-on-9-dec). The questions as asked:

1. **Charts for Free, and Hide charts.** Your change of 4 Dec (`78964d9`) shows charts on Free and ignores a saved "Hide
   charts" choice. The test `chart-preference.spec.ts` now checks exactly that. CLAUDE.md and DECISIONS.md choice 36
   still say charts are Pro and that Hide charts hides them all. This pass keeps your change. Please say which is
   right, and I will bring the other in line.
2. **Computer layout.** On a computer the app keeps the phone's bottom bar (it was a full-width bar before; it floats
   now). The approved prototype had a sidebar on computers. Building one is a separate piece of UI work; say if you
   want it next.
3. **Three settings forms keep the older save button:** preferred name, health details (it saves in three steps, and
   the new button would say Saved after the first) and setup's last step. They have the same Saving, Retry and Check
   save status states.

## What remains

A fuller list with every open decision, its status and a recommended order: [REMAINING.md](REMAINING.md).

**UI work (not done in this pass; all done in the follow-up below, except a look on a real phone)**
- A sidebar layout for computers (above).
- Patterns on a computer puts the Patterns / Your journey / Reports switch above the title (as before this pass).
- The food comparison opens on the first food group, Alcohol. With AI off, food groups come only from manual entry, so a new diary can show "Not enough records yet" there. This is honest, but a group with records would be a friendlier start.
- On the doctor report's two date fields, keyboard focus on the calendar button shows the browser's own thin black ring instead of the app's ring. It is visible, but it does not match.
- Real-device checks of the floating bar against phone home indicators and browser toolbars.

**Product and launch work (unchanged by this pass)**

| Item | State |
|---|---|
| Real email for invitations and resets (D45) | awaiting your choice of sender; switched off |
| AI provider and spending limit (D46) | awaiting your key and limit; AI off on the preview |
| Payments (D19) | deferred; mock billing only |
| Backups for testers' data (D27) | awaiting your decision (Supabase Pro) |
| Preferred name on the hosted database (D44) | awaiting approval; the preview says "Hey there" without it |
| Real-device and screen-reader checks | not performed |

No mock flows were added. Future flows that have no implementation (real email delivery, real AI checks, payments)
show the app's existing switched-off or mock states, which are labelled as they were before.

## Publishing

Published on 9 Dec 2026, with your approval, through the existing gated Preview workflow only.

- **Release commit:** `4bc29c78a1b22ef72f73be3e9b61a5377ee82894` (`4bc29c7`). The publishing branch
  `claude/bloat-software-build-uxzoru` moved forward from `ce9dca4` to it (no merge, nothing rewritten). Its app code is
  the same as `3e7f306`; the commits after that change only review files, notes and one test.
- **Workflow run:** [Preview run 71](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48251090035), started
  by the push at 07:19 UTC. Every step passed:

  | Step | Result | Time (UTC) |
  |---|---|---|
  | Checks (block publishing) | passed | 07:19 to 07:51 |
  | Build on Vercel (not yet published) | passed | 07:51 to 07:53 |
  | Hosted checks on the new build | 6 passed, 0 failed, 0 skipped | 07:53 to 07:54 |
  | Publish to the beta preview address | passed | 07:54 |
  | Hosted checks on the public address | 6 passed, 0 failed, 0 skipped, and the address answered this commit | 07:54 to 07:55 |

- **Checks in the workflow** (GitHub's machine, a fresh local Supabase, the same build on two servers):

  | Suite | Passed | Failed | Skipped |
  |---|---|---|---|
  | Typecheck, lint | passed | | |
  | Rule tests | 140 | 0 | 0 |
  | API tests (normal server) | 192 | 0 | 10 |
  | Browser tests, phone screen (normal server) | 373 | 0 | 12 |
  | Typed meal review and episode outcomes (mock provider) | passed | | |
  | API, beta settings (second server) | 10 | 0 | 0 |
  | Browser, beta settings and password sign-in (second server) | 62 | 0 | 0 |

  The skips are expected: those tests need the beta settings, password sign-in or the typed-review server, and they
  ran on the server that has them, where the workflow allows no skip.
- **Deployment:** `dpl_CqwhawehhVUBmaJpePsJidKWSu59` (`bloat-nd3tk2iq7-typeshi2.vercel.app`). Vercel reports that
  https://bloat-preview.vercel.app serves it, and `/v1/version` there answers `4bc29c78a1b22ef72f73be3e9b61a5377ee82894`
  (read from this session after the run, too).
- **The six hosted checks**, before and after the switch: a private screen sends a signed-out visitor to sign in; Back
  works; empty forms explain what is missing; the preview opens with no Vercel login; signed-out requests and direct
  database calls cannot read or change private records; nobody can create an account and the old test login is gone
  (`BLOAT_TEST_LOGIN=0`).
- **Rollback target:** `dpl_D2hwnxojijjp2QfdzuyeproEsyHg` (run 70, commit `ce9dca4`), the build the preview served
  before.
- **Unchanged:** the three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`), read from Vercel
  after the run. No Vercel setting or variable, no hosted database setting or migration, no tester or participant
  account, no email, no paid AI and no payment was touched. No hosted account was made: the hosted checks need none.
- **Not checked on the preview:** signed-in screens. That needs a hosted test account, which needs your separate
  approval; the signed-in flows were checked locally and in the workflow against a local database.

## Follow-up: the remaining design work (later on 9 Dec)

Your request: "complete the remaining design work", with your three answers (charts stay free; build the approved
sidebar; do the new Save button too). All of it is built, checked on this computer and **published** to the test
preview by Preview run 73 (below). The full record is DECISIONS.md choice 48.

**What changed**

| Item | Before | Now |
|---|---|---|
| Computers (1024 px and wider) | the phone's floating bottom bar | a sidebar: Bloat Buddy, "Log something", Today, History, Patterns, Reports, You, then "When to get medical help" and your profile. A "Skip to content" link comes first for keyboards. At 200% text on a computer, and below 1024 px, the bottom bar stays. |
| Patterns, Your journey and Reports | on computers the switch sat above the title | the title first, then the switch, on every screen size |
| Food comparison | opened on the first group, Alcohol, even with no records | opens on a group that can be compared, or else the one with the most recorded days. Every group stays in the list, and your own choice wins. |
| Doctor report date fields | the browser's thin black ring on the calendar button | the app's ring and green border, whichever part of the field has focus |
| Save button | preferred name, health details and setup's last step kept the older button | the same adapted Save button as the other forms: Saving, Saved, Retry and "Check save status". Health details saves in three steps, so it shows Saving until the last step answers. |
| Charts | CLAUDE.md said Pro, with a Hide charts setting | CLAUDE.md now says charts are free for everyone, with no Hide charts setting (your change of 4 Dec already did this in the app). The Pro page no longer says "Charts:". |

Judgement calls you can reverse easily: Reports has its own place in the sidebar; the medical-help link is in it;
Experiments and Learn are not, as they are off for the beta.

**Pictures** (made-up diary, app code `5d6e699`; the pictures were taken on the same code before it was committed):

- `follow-up-sidebar.png`: the sidebar at 1280 by 800 on Today, History, Patterns, Reports and You, in light and dark,
  plus the "Skip to content" link and the "Log something" choice.
- `follow-up-details.png`: the Patterns title order on a phone and a computer; the food comparison opening on Onion and
  garlic; date focus in light and dark; the Save button (Retry, Saved, health's Saving, setup's last step); and the
  floating bar with emulated phone edges.

On the preferred name, the Save button is full width, like the other forms, so "Clear name" sits under it.

**Checks** (all on this computer, Chromium only):

- `follow-up.cjs`: 125 passed, 0 failed. It checks the sidebar at 1024, 1280 and 1440 px and in dark; the current
  place on each page; keyboard order, the skip link, and focus going back to "Log something" after the choice closes;
  the bottom bar at 200% text; the Patterns title order; the food start group (with a second diary that has food
  groups marked by hand); date focus; the three Save buttons; and the bar with emulated phone edges (notch,
  home-screen line, gesture bar, three Android buttons, sideways).
- `widths.cjs`, 17 pages from 320 to 1440 px: 764 passed, 0 failed. The earlier exception for the date fields' ring
  is gone, because the app's ring now shows there. (There are fewer checks than the 820 before: the "nothing under
  the bottom bar" check runs only where the bar shows, and at 1024 px and wider the sidebar replaces it.)
- The full suites, including the gate's extra servers: see TEST_RESULTS.md, first section. The first browser run had
  3 failures, all in the tests, not the app: two picked the hidden sidebar instead of the visible bottom bar, and one
  expected "Save" where the button now, correctly, says "Retry" after a failure. The tests were fixed and passed
  on re-run.

**Not checked:** a real phone (checklist section 7b, `docs/beta/real-phone-checklist.md`, is ready for you or a
tester), Safari, a screen reader, and signed-in screens on the hosted preview (the hosted checks after publishing
are account-free).

### Publishing the follow-up

Published on 9 Dec 2026, with your approval, through the existing gated Preview workflow only.

- **Release commit:** `0c1e378deec24868a15c6d2c253e234883405749` (`0c1e378`). It contains app commit `5d6e699` and the
  corrected tests. The publishing branch moved forward from `4bc29c7` (no newer work was on it; nothing merged or
  rewritten).
- **[Run 72](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48354423878)** on `a7575ab` stopped at the checks on one browser test and published nothing. The test loaded
  a page while a closed sheet was still stepping its history back. It failed 1 time in 20 here as well. A test-only
  commit added the existing wait there and before seven similar page loads; TEST_RESULTS.md has the details.
- **[Run 73](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48362488273)** on `0c1e378`: every step passed. Checks 17:30 to 18:00 UTC; published 18:04.

  | Suite | Passed | Failed | Skipped |
  |---|---|---|---|
  | Rule tests | 140 | 0 | 0 |
  | API tests | 192 | 0 | 10 |
  | Browser tests, phone screen | 374 | 0 | 12 |
  | Typed meal review (mock provider) | 4 | 0 | 0 |
  | Beta settings: API, then browser and password sign-in | 10 and 63 | 0 | 0 |
  | Hosted checks on the new build, then on the public address | 6 and 6 | 0 | 0 |

- **Deployment:** `dpl_7bixPgmfshRCAfaYC1qMn3e6PiUe` (`bloat-9oeaeqobx-typeshi2.vercel.app`). Vercel reports that
  https://bloat-preview.vercel.app serves it, and `/v1/version` there answers `0c1e378`.
- **Rollback target:** `dpl_CqwhawehhVUBmaJpePsJidKWSu59` (run 71, `4bc29c7`).
- **Charts in this release:** free on the screens Free users can open, each with its text and table view; there is
  no Hide charts switch (`chart-preference.spec.ts`, run on the beta-settings server, checks this for Free and Pro).
- **Unchanged:** the three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`). No Vercel setting
  or variable, hosted database setting or migration, tester or participant account, email, AI or payment was touched.
  No hosted account was made.
