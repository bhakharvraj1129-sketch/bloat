# App experience checklist (integrated review candidate)

Started 29 Nov 2026 for the owner's request "Complete Bloat Buddy's charts, app experience and motion as one
integrated review candidate". Branch `patterns-charts`. One row per screen or shared part: the states it must
handle, what already existed, what this candidate changes, how it was checked, and what is still not proven.
Decisions: DECISIONS.md choices 38 (Balloons) and 39 (this candidate). Test counts: TEST_RESULTS.md.

Status words: **done** (built and checked here), **kept** (already right, checked, unchanged), **open** (not
done, with the reason).

Audit facts (29 Nov 2026):
- Branches: `claude/bloat-software-build-uxzoru` (publishing, `b6f38b2`, served on bloat-preview),
  `patterns-charts` (this candidate, on top of `b6f38b2`), `chart-previews` (the reviewed previews with
  synthetic data and instructions, pushed, never published), `main` (older).
- Installed: Next 16.4.6, React 19.3, Motion 14.14, Recharts 3.11.2, Radix 1.8, Vaul 1.1.2, Sonner 2.0.8,
  GSAP 3.15 (start page only), AutoAnimate 0.11, Lottie (installed, unused), Tailwind 4.3, Playwright 1.63,
  Vitest 5.1. No package was added.
- Browsers on this machine: Chromium only. Firefox and WebKit are not installed and this environment does
  not allow installing them.
- Service worker (`public/sw.js`, unchanged): caches only the public shell (start page, help, offline page,
  manifest, one icon); private pages and `/v1` answers always go to the network; sign-out clears every cache;
  it takes over at once and never caches app code, so a reload always gets the newest build.
- Signed-out visitors are redirected by the server (`src/proxy.ts`) before any private page renders, and come
  back to the same path (never the query string) after signing in; an expired session on a save does the same.

## Charts and patterns

| Part | States it must handle | Before | This candidate | Checked by | Limits |
|---|---|---|---|---|---|
| Possible triggers: Balloons | waiting, nothing compared, worth watching, no clear difference, five halves results, zero, missing, equal, extreme, Free, Hide charts, reduce motion | Bars and a halves strip | **done** (choice 38) | `balloons.test.ts`, `balloons.spec.ts`, `charts.spec.ts`, screenshots | Emulated phones only |
| History | loading, no days, sparse, month, unknown and not-confirmed days, late review, Free, Hide charts | Chart and calendar stacked; details only on hover or tap | **done**: Chart / Calendar switch kept for the tab; chosen day always shown with previous and next day; "Open" link 44 px tall | `charts.spec.ts` (switch, Back keeps the calendar, chosen day, previous day, tap), interface review, screenshots | |
| Your journey: weekly trend | gaps, one week, all weeks, Hide charts | Filled area; gaps marked by nothing | **done**: line only; a week with no scored days is a real gap ("?"), never joined, never 0; table says "No scored days"; Hide charts lists the weekly averages in words | `charts.spec.ts`, screenshots with a whole empty week | |
| Record doughnut | zero total, under 10 days (no percentages), late reviews, remainder, Hide charts | Segmented bar | **done**: confirmed, late review, no score yet (disjoint server counts adding up to the total, period named); percentages from 10 days, summing to 100; no ring for zero; counts in words with Hide charts | `charts.spec.ts` (labels add up), screenshots (40 days, 7 days) | "No score yet" is one group: the server sends one count |
| Small balloon rows | worth watching on Journey and the weekly report; missing average; zero | Value bars | **done**: same fixed scale as Possible triggers (0.3x); numbers and halves in words; balloons hidden with Hide charts and under 360 px | `charts.spec.ts`, screenshots | |
| Weekly report | finished week, missing days, date format, Hide charts, print | Badges, segmented bar, value bars; dates always day first | **done**: 7-day columns with a table twin, the week's doughnut, balloon rows, habit bars; dates follow the account (`date_format` beside the snapshot) | `experience.spec.ts` (India day first, US month first), screenshots | Print checked by its static markup, not printed on paper |
| When bloating starts | sparse, ties | Bars; labels could overlap | **done**: counts on the busiest bars, labels that never overlap; ties named ("Equally often in the hours starting …"); eligibility unchanged | screenshots | |
| Day timeline | 23, 24 and 25-hour days, cross-midnight, unknown end | Real-time placement (28 Nov fix) | **kept** | `charts.spec.ts` clock-change tests | |
| Count-ups (D39 yes) | Today's highest, History average, start page samples | Counted up over 400ms | **done**: removed; numbers appear at once | code search (no `CountUp` left), screenshots | |

## Motion, themes and opening

| Part | States | Before | This candidate | Checked by | Limits |
|---|---|---|---|---|---|
| Reduce motion | device setting, app setting, both, storage blocked | Device setting only | **done**: setting in You, kept on this device; either one stops CSS animation and transitions, Motion, Recharts, AutoAnimate, the theme cross-fade and the start page's GSAP; never forced on | `experience.spec.ts` (app, device, reload, blocked storage), `motion.spec.ts` | |
| Themes | same as device, light, dark; refresh; device change; storage blocked; first paint | Set before first paint; cross-fade 250ms | **kept**, checked again | `experience.spec.ts`, screenshots in both themes | |
| Opening | first screen of a visit, later screens, reload, new tab, reduce motion, signed out, direct link | None | **done**: logo reveal (400ms) once per tab; nothing waits; Today shows the mark while loading; signed-out visitors still go straight to sign-in | `experience.spec.ts` | Web page only: an installed app's own splash screen is drawn by the phone and differs by platform |
| Motion timing | press 120ms, small 150ms, sheets and theme 250ms, nothing over 400ms, no bounce | Tokens in `globals.css` and `motion.ts` | **kept** (the logo reveal ends at 400ms) | `motion.spec.ts` | |

## Shell, controls and states

| Part | States | Before | This candidate | Checked by | Limits |
|---|---|---|---|---|---|
| Bottom bar at 200% zoom | 195 px wide | Words squeezed and overlapping | **done**: icons keep their names; only the current tab shows its word; text keeps its size; nothing removed | `experience.spec.ts` (names, 24 px targets, no overlap, no sideways scroll), screenshots | |
| Sidebar, public header and menu | keyboard, current page | Earlier rounds | **kept** | `navigation.spec.ts`, interface review | |
| Back, sheets, focus return, unsaved changes | Back trap, Escape, Cancel, browser Back | Earlier rounds | **kept** | `navigation.spec.ts`, `mutations.spec.ts`, interface review | |
| Buttons and pending states | pressing, "…" loaders, double taps | Press shrink, loaders, idempotency keys | **kept**; added "Preparing PDF…" and "Creating link…" | `motion.spec.ts`, `mutations.spec.ts` | |
| Loading, errors, offline, expired session | first load, refresh, server error, connection lost | Skeletons; "Connection lost" vs "This didn't load"; offline page; sign-in redirect | **kept**; added the offline line and "Back online" | `empty-states.spec.ts`, `experience.spec.ts` | Skeletons show at once (never a blank screen), so a very fast answer can flash one |
| Save feedback | saved only after the server confirms; lost reply | Toast with a tick; "Check save status" | **kept** (walkthrough shows a lost reply recovered) | `mutations.spec.ts`, walkthrough video | |
| Reports, exports, sharing | making, downloading, copying, revoking, printing | Existing; PDF as a plain link; no copy button | **done**: PDF fetched with pending and failure messages; "Copy link" with a fallback; "Creating link…"; privacy, snapshots and revocation unchanged | `report-privacy`, `export` API tests; code review | Copy and download not exercised in a browser test |
| Installed app | manifest, start page, install, update, offline | Manifest, icons, offline page, service worker | **done**: manifest id and language; install card ("Not now" for good); update notice (never over unsaved work, never by itself); offline line | `experience.spec.ts` | Install and standalone start only checkable on real phones |
| Cross-browser | Firefox, WebKit | | **open** | | Not installed here |
| Real phones and screen readers | | | **open** | | Emulation and automated checks only |
