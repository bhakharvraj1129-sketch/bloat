# App experience checklist (integrated review candidate)

Started 29 Nov 2026 for the owner's request "Complete Bloat Buddy's charts, app experience and motion as one
integrated review candidate". Branch `patterns-charts`. One row per screen or shared part: the states it must
handle, what already existed, what this candidate changes, how it was checked, and what is still not proven.

Status words: **done** (built and checked here), **kept** (already right, checked, unchanged), **open** (not
done, with the reason).

Audit facts (29 Nov 2026):
- Branches: `claude/bloat-software-build-uxzoru` (publishing, `b6f38b2`, served on bloat-preview),
  `patterns-charts` (this candidate: Balloons and test fixes on top of `b6f38b2`), `chart-previews` (the
  reviewed previews with synthetic data and instructions, pushed 29 Nov, never published), `main` (older).
- Installed: Next 16.4.6, React 19.3, Motion 14.14, Recharts 3.11.2, Radix 1.8, Vaul 1.1.2, Sonner 2.0.8,
  GSAP 3.15 (start page only), AutoAnimate 0.11, Lottie (installed, unused), Tailwind 4.3, Playwright 1.63,
  Vitest 5.1.
- Browsers on this machine: Chromium only. Firefox and WebKit are not installed and this environment does
  not allow installing them, so cross-browser checks are listed as open.
- Service worker (`public/sw.js`): caches only the public shell (start page, help, offline page, manifest,
  one icon). Private pages and `/v1` answers always go to the network. Sign-out clears every cache. It takes
  over at once (`skipWaiting`, `clients.claim`), and app code is never cached by it, so a reload always gets
  the newest build.
- Signed-out visitors are redirected by the server (`src/proxy.ts`) before any private page renders, and come
  back to the same path (never the query string) after signing in. An expired session on a save sends the
  person to sign in and back to the same screen.

## Charts and patterns

| Part | States it must handle | Before | This candidate | Checked by | Limits |
|---|---|---|---|---|---|
| Possible triggers: Balloons | waiting, nothing compared, worth watching, no clear difference, all five halves results, zero, missing, equal, extreme, Free, Hide charts, reduce motion | Bars and a halves strip | done (choice 38): balloons on one fixed 0 to 10 area scale, swipe and buttons on phones, grid on computers | unit `balloons.test.ts`, e2e `balloons.spec.ts`, `charts.spec.ts`, screenshots | Emulated phones only |
| History | loading, no days, sparse, full month, unknown and provisional days, Free, Hide charts | Daily chart and calendar stacked; details only on hover or tap | Chart / Calendar switch; the chosen day's details always shown with previous and next day | planned | |
| Your journey: weekly trend | gaps, one week, all weeks | Filled area | Line only; a week with no scores is a real gap, never joined | planned | |
| Record completeness doughnut | zero total, small totals (no percentages), late reviews, remainder | Segmented bar | Doughnut: confirmed, late review, no score yet (one disjoint group each, summing to the period) | planned | "No score yet" is one group: the server sends one count |
| Small balloon pairs | worth watching on Journey and the weekly report | Value bars | Same fixed scale as Possible triggers | planned | |
| Weekly report | finished week, missing days, account date format, print | Score badges, segmented bar, value bars; dates always day first | 7-day columns, doughnut, balloon pairs, habits as bars; dates follow the account | planned | |
| When bloating starts | sparse, ties for busiest hour | Bars, labels could overlap | Counts on the busiest bars, ties named, labels never overlap | planned | |
| Day timeline | 23, 24 and 25-hour days, cross-midnight, unknown end | Real-time placement (fix of 28 Nov) | kept | existing `time-edits`/`charts` specs | |

## Motion, themes and opening

| Part | States | Before | This candidate | Checked by | Limits |
|---|---|---|---|---|---|
| Count-ups (D39 yes) | Today's highest, History average, start page samples | Counted up over 400ms | Removed: numbers appear at once | planned | |
| Reduce motion | device setting, app setting, both | Device setting only | App setting in You, kept on this device; either one turns motion off | planned | |
| Themes | same as device, light, dark; refresh; device change; storage blocked; first paint | Set before first paint; cross-fade 250ms | kept, checked again | planned | |
| Opening | first open, later navigation, reload, reduce motion, signed out, direct link | No opening treatment | A short logo reveal on the first screen of a visit, never on later moves; no delay | planned | Web page only: an installed app's own splash screen is drawn by the phone and differs by platform |

## Shell, controls and states

| Part | States | Before | This candidate | Checked by | Limits |
|---|---|---|---|---|---|
| Bottom bar at 200% zoom | 195 px wide | Crowded: labels squeezed | planned | | |
| Sidebar, public header and menu | keyboard, current page | Done in earlier rounds | kept | `navigation.spec.ts`, interface review | |
| Back, sheets, focus return, unsaved changes | Back trap, Escape, Cancel | Fixed in earlier rounds | kept | `navigation.spec.ts`, `mutations.spec.ts` | |
| Buttons and pending states | pressing, "…" loaders, double taps | Press shrink, loaders, idempotency keys | kept | `motion.spec.ts`, `mutations.spec.ts` | |
| Loading, errors, offline, expired session | first load, refresh, server error, connection lost | Skeletons, "Connection lost" vs "This didn't load", offline page, sign-in redirect | audit | | |
| Save feedback | saved after the server confirms, lost reply | Toast with a tick, "Check save status" | kept | `mutations.spec.ts` | |
| Reports, exports, sharing | making, downloading, copying, revoking, printing | Existing | audit | | |
| Installed app | manifest, start page, update, offline | Manifest, icons, offline page, service worker | audit | | |
