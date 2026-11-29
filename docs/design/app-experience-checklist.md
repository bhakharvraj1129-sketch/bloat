# App experience checklist (integrated review candidate)

Started 29 Nov 2026 for the owner's request "Complete Bloat Buddy's charts, app experience and motion as one
integrated review candidate"; updated the same day after the owner's verification request ("Finish the
integrated candidate's remaining verification before asking me to publish"). Branch `patterns-charts`.
One row per screen or shared part: the states it must handle, what this candidate does, how it was checked,
and what is still not proven. Decisions: DECISIONS.md choices 38 and 39. Exact test counts: TEST_RESULTS.md,
first section.

Status words: **done** (built and checked here), **kept** (already right, checked, unchanged), **open** (not
done or not provable here, with the reason).

How things were checked (and what the words mean):
- "Phone emulation" = desktop Chromium imitating a Pixel 7. Not a real phone.
- "195 px viewport" = a 195 x 422 CSS px window: what 200% browser zoom gives a 390 px wide window. It is a
  simulation; this environment cannot use the browser's own zoom, so **real browser zoom is unverified**.
- "Larger text" = the root text size doubled with CSS on a 390 px window. It simulates a larger default text
  setting; a phone's own text-size setting was not used, so **real text-size settings are unverified**.
- Firefox and WebKit (Safari's engine) are not installed here and cannot be installed: unverified.

## Charts and patterns

| Part | States it must handle | This candidate | Checked by | Limits |
|---|---|---|---|---|
| Possible triggers: Balloons | waiting, nothing compared, worth watching, no clear difference, five halves results, zero, missing, equal, extreme, Free, Hide charts, reduce motion | **done** (choice 38). Drag code now loads only with Balloons | `balloons.test.ts`, `balloons.spec.ts`, `charts.spec.ts`, screenshots | Emulation only |
| History | loading, no days, sparse, month, not-confirmed and late days, Free, Hide charts | **done**: Chart / Calendar switch kept for the tab; chosen day always shown; "Open" link 44 px | `charts.spec.ts`, interface review, screenshots | |
| Month calendar, normal size | seven columns, day numbers, today ringed, late clock | **done** | `experience.spec.ts` (normal size keeps the grid), `charts.spec.ts` | |
| Month calendar, little room | 195 px viewport, larger text | **done**: a list of logged days, each with its full date ("Thu Nov 12"), number and status in words; the grid's tiny numbers are never the only way to read a date | `experience.spec.ts` (both modes), before/after board | Simulations only |
| Your journey: weekly trend | gaps, one week, all weeks, Hide charts | **done**: line stops at a week with no scores ("?"); words with Hide charts | `charts.spec.ts`, screenshots | |
| Record doughnut | zero, under 10 days, late, remainder, Hide charts | **done** | `charts.spec.ts`, screenshots | "No score yet" is one group: the server sends one count |
| Small balloon rows | worth watching on Journey and the weekly report | **done**; now in their own file (`balloon-rows.tsx`) so those screens do not load the swipe deck | `charts.spec.ts`, screenshots | |
| Weekly report | finished week, missing days, date format, Hide charts, print | **done** | `experience.spec.ts` (date format), screenshots | Not printed on paper |
| Hours, day timeline | ties; 23, 24, 25-hour days | **done** / **kept** | screenshots, `charts.spec.ts` | |
| Count-ups (D39) | everywhere | **done**: removed | code search | |

## Motion, themes and opening

| Part | States | This candidate | Checked by | Limits |
|---|---|---|---|---|
| Reduce motion | device, app setting, both, blocked storage | **done** | `experience.spec.ts`, `motion.spec.ts` | |
| Themes | device, light, dark; refresh; device change; blocked storage; first paint | **kept**, checked again | `experience.spec.ts` | |
| Opening | first screen of a visit, later screens, reload, new tab, reduce motion | **done** | `experience.spec.ts` | An installed app's own splash screen is the phone's and differs by platform |

## Large text and narrow screens

| Part | States | This candidate | Checked by | Limits |
|---|---|---|---|---|
| Bottom bar | 195 px viewport, larger text | **done**: every tab always shows its word (before: only the current one); when the bar has little room, the four tabs share it by their words' widths and the log button (48 px, named "Log bloating") floats just above the bar | `experience.spec.ts` (words visible, no overlap, 24 x 44 px targets, log button above the bar), before/after board | The floating button covers a small band of content above the bar while scrolling; the page's bottom padding lets everything scroll clear of it |
| How "little room" is decided | zoom and text size | **done**: container queries in rem (they follow both the window width and the text size); before, fixed 299 px rules missed larger text entirely | before/after board | |
| Every main screen fits | Today (with an ongoing record), History chart and calendar, Possible triggers, Journey, weekly report, You, doctor report, a day | **done**: no screen wider than the window in either mode (before: Today, History, calendar, Possible triggers, Journey and the report overflowed with larger text; Today overflowed at 195 px with records) | `experience.spec.ts` (both modes), `overflow.cjs` probe | Simulations only |

## Shell, navigation and reliability

| Part | States | This candidate | Checked by | Limits |
|---|---|---|---|---|
| Page loads after closing a sheet | Escape, Close without saving, save | **done (test fix)**: closing a sheet steps the history back a moment later; a page load started before that finishes is cancelled (net::ERR_ABORTED). Reproduced 4 of 20 with the old test wait, 0 of 20 with the new one. Three tests now wait for that observable state | `sheet-race.cjs`, `experience.spec.ts`, full suites | A person cannot tap that fast; the app's own navigation already waits (`sheetsSettled()`) |
| First visit, repeat visit, offline helper unavailable | | **done**: all load reliably (0 aborts in 170 probe runs, first visits and repeats, with and without the service worker, under full CPU load, on both servers) | `nav-probe.cjs`, `experience.spec.ts` | |
| Back, sheets, focus, unsaved changes, sidebar, public menu | | **kept** | `navigation.spec.ts`, `mutations.spec.ts`, interface review | |

## Installed app, update, offline, accounts

| Part | States | This candidate | Checked by | Limits |
|---|---|---|---|---|
| Version answer | fresh, names the deployed build | **done**: `Cache-Control: no-store`; the build name is Vercel's deployment id on hosted builds (the workflow uploads without Git history, so the commit was unknown and the notice would have stayed off), the git commit locally, never a guess | `build-name.test.ts`, `experience.spec.ts` | The hosted value is proven by the unit test of the naming rule, not on a real deployment |
| Failed checks | server error, offline, not JSON, no build, "local" | **done**: no notice | `experience.spec.ts` | |
| Update notice | sheet open, unsaved work, save on the network, Later | **done**: waits while busy; Reload checks again at the tap (a sheet opened or a save started after the notice keeps the page, and the notice says what to do); never reloads by itself; Later is final for that build on that page | `experience.spec.ts` (fake newer build, fake clock for "a minute later") | Not seen against a real new deployment |
| Offline line | offline, back online | **done** | `experience.spec.ts` | |
| Install card | browser prompt accepted, dismissed; iPhone steps; plain hint; Not now | **done**: any answer to the browser's prompt hides it for good | `experience.spec.ts` (prompt **simulated** in the test) | No real installation on a device |
| Sign-out and account switching | private pages cached?, stale records | **done**: the offline helper holds only public files; sign-out empties it; after sign-out a private page goes to sign-in; the next account sees only its own records | `experience.spec.ts` | |
| Reports, exports, sharing | PDF pending and failure, copy link, creating link | **done** (earlier this candidate) | code review, API tests | Copy and download not driven in a browser test |

## Performance (local, desktop Chromium; not a phone)

Measured with `docs/review/2026-11-29-candidate/scripts/perf.cjs` against the published code (`b6f38b2`): each
screen's own script (Next.js prefetching blocked), the extra script fetched ahead for the tab bar, and time to
content with Chromium throttled to 1.6 Mbps down / 750 kbps up / 150 ms and a 4x slower CPU. Results:
TEST_RESULTS.md. Changes made from the measurement: Balloons' drag code loads on demand; the balloon rows left
the Balloons file.

## Remaining unverified (needs your devices or the published build)

Real browser zoom; a phone's own text-size setting; real phones (iPhone Safari, Android Chrome); screen
readers; Firefox and WebKit; installing the app and starting it from the home screen; the update notice
against a real new deployment; printing; copy and download in a browser test; speed on a real phone or
network; everything on the hosted preview.

## This visual candidate versus the broader product

This checklist covers the visual and app-experience candidate only. The broader product's remaining work is
unchanged and lives in PROGRESS.md "What remains": your open decisions (DECISIONS.md D1 to D30), the launch
requirements (email-code sign-in with a working sender, a real AI provider, legal text and payments gates, the
live project, founder tools and alerts, backups) and the tests that need hosted builds or real devices.
