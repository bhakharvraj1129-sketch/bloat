# Integrated review candidate, 29 Nov 2026

Branch `patterns-charts`. Balloons on Possible triggers (DECISIONS.md choice 38) and the charts, motion and
app-experience work (choice 39), built and tested together on the local stack. Nothing here is published:
the shared preview stays as it is until the owner approves this candidate, and it then goes out through the
usual Preview workflow only.

Everything in this folder uses made-up data from disposable local accounts. No participant account, no
bloat-tester, no hosted Supabase project.

## What is in this folder

- `boards/`: screen-by-screen review boards (phone and computer, light and dark, 320 px, a 195 px viewport) and `5-large-text-before-after.png` (the bar, the calendar, Today and Your journey before and after the large-text fixes).
- `walkthrough.mp4`: about a minute on a phone-sized screen: the opening, logging with a lost reply and
  its recovery, the tabs, History's switch and chosen day, Balloons, and switching the theme.
- `scripts/`: the scripts that made them, so they can be made again after a restart.
- The checklist of every screen and state: `docs/design/app-experience-checklist.md`.

## Walkthrough, in words

1. **Opening.** The first screen of a visit shows the logo settling in and its wave drawing itself (400ms).
   Today's content appears as soon as it is ready; nothing waits for the logo. Later screens never replay it.
2. **Logging and failure recovery.** "I feel bloated", strength 5, Save. In the video the reply is lost on
   purpose: the sheet says "Connection lost. We can't tell yet whether this was saved." and offers "Check save
   status", which finds the saved record. A save is only called saved after the server confirms it.
3. **Navigation.** The bottom bar moves between Today, History, Patterns and You; the current tab is marked
   with a pill and its word. With little room (200% zoom, larger text) every tab still shows its word and the
   log button floats just above the bar.
4. **History.** One switch between the daily chart and the month calendar. The chosen day is always shown
   under the chart, with previous and next day, so nothing depends on hovering.
5. **Balloons.** On Possible triggers each item is two balloons, days with it and days without, sized by area
   on one fixed 0 to 10 scale, with the exact averages, day counts, difference and halves result.
6. **Themes and motion.** In You: Same as device, Light or Dark, applied at once and kept on the device; and
   Reduce motion, which only ever takes motion away.

## Make it again

From the repository root, with the local stack running (`pnpm db:start`), a production build served on port
3100 (`pnpm exec next build && pnpm exec next start -p 3100`) and Chromium from Playwright:

```bash
node docs/review/2026-11-29-candidate/scripts/cand-seed.cjs /tmp/review
```

This makes one disposable synthetic account with 40 days (a whole empty week, late reviews, meals) and
saves its sign-in state to `/tmp/review/state.json`. It needs the local database container
(`supabase_db_bloat`) to backdate the account.

```bash
node docs/review/2026-11-29-candidate/scripts/cand-shots.cjs /tmp/review
```

Screenshots of Today, History (chart and calendar), Possible triggers, Your journey, the weekly report and
You at 390 px light and dark, 320 px, 1280 px and 200% zoom; it reports sideways scrolling and page errors.

```bash
node docs/review/2026-11-29-candidate/scripts/walk.cjs /tmp/review /tmp/review/video
```

The walkthrough video (Playwright's recording, WebM; convert with ffmpeg if needed).

```bash
node docs/review/2026-11-29-candidate/scripts/bundle.cjs /tmp/review/state.json http://127.0.0.1:3100
```

Script size (gzip, as the browser receives it) and time until each screen's content shows, median of 3.
Run it against a build of the published commit on another port to compare.

`board.py` puts screenshots side by side with labels: `python3 board.py out.png "Title" 390 1700 "Label=a.png" "Label=b.png" …`. `overflow.cjs` lists anything wider than a 195 px screen (200% zoom on a phone).

## Verification scripts (29 Nov, second round)

- `nav-probe.cjs <variant> <runs>`: repeats a sign-in and first page load in fresh windows and records every
  navigation, failed request, `/v1` call and service-worker change. Variants: `none`, `controller`,
  `activated`, `blocked` (no service worker), `repeat`. Result: 0 cancelled loads in 170 runs.
- `sheet-race.cjs <none|old|settled> <runs>`: closes a sheet and loads a page at once. Result: 6 of 20 and 4 of 20
  loads cancelled without or with the old test wait, 0 of 20 when waiting for the sheet's history step.
- `largetext.cjs <state.json> <out>`: the bar, calendar, Today, Journey and You at a 195 px viewport and with
  the root text doubled (simulations; not real browser zoom or a phone's text setting).
- `overflow.cjs <state.json> [base] [zoom|text]`: lists anything wider than the window on every main screen.
- `perf.cjs <state.json> <base url> [runs]`: each screen's own script, the script prefetched for the tab bar, and
  time to content with Chromium throttled (1.6 Mbps, 750 kbps, 150 ms, CPU 4x slower).

## Not proven here

Real phones, screen readers, Firefox and WebKit (not installed on this machine), installing the app on a
phone, and anything on the hosted preview. Those need the owner's devices or the published build.
