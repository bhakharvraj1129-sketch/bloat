# 21st.dev redesign, first pass: review notes (8 Dec 2026)

Branch: `claude/bloat-21st-redesign` (started from `2f680cb`, which is the tested candidate `58eee4b` plus notes).
Nothing was published. Hosted Supabase, the tester accounts and Vercel were not touched.

This pass covers Today, Add meal, Log bloating, History and Possible triggers. It stops here for your visual review.
The other screens (Journey, Weekly report, day detail, the remaining log sheets, sign-in, setup, profile,
settings, reports, sharing, export, public pages) wait for your approval of the direction.

## What changed, in plain words

| Screen | Change |
|---|---|
| Today | The greeting, the profile picture and the calendar button now sit in one row. The week strip sits on a soft card. The day ribbon comes straight after the "Bloating today" heading and is a little taller (112 instead of 84 points), so it is the first thing you see. "Strength now" (tinted, tap to change), "Highest so far" and "Bloat Score: set tomorrow" are now three separate tiles. The Bloat Score tile has a dashed edge, so it never looks like a strength. After bloating ends, "Highest logged so far" and the episode count get their own tiles. |
| Log bloating, Bloating ongoing, Add meal | The Save button is the new Save button (below). It stays in the sheet's fixed footer, so it is always within thumb reach. A failure message sits right above it. |
| History | The Chart / Calendar / List switch and the Week / Month / All switch are the new segmented control with a sliding thumb. The chosen day now has its own card above the chart: its score, the date, the score in words ("Highest logged 7, not confirmed"), "1 bloating, 2 meals", Previous day / Next day buttons and "Open 30 Nov". You no longer need to hover to read it. |
| Possible triggers | Kept as approved (Balloons, fixed 0 to 10 scale, exact averages and day counts, evidence labels, swipe, arrows, "Hide charts" text and table). Checked again against the API (below). |

Honest note: the change is moderate, not dramatic. The Save button's new states only show while you are saving,
so the still pictures mostly show the Today tiles and the History card.

## Pictures (same made-up diary "Alex", same clock, before and after)

- `compare-phone-light.png`, `compare-phone-dark.png`, `compare-desktop.png`: top row is the current app, bottom
  row is this pass. Columns: Today, Add meal, Bloating ongoing, History, Possible triggers.
- `before/` and `after/`: every single picture, including History and Today on desktop in dark mode.
- `walkthrough-logging.png` (frames in `walkthrough/`): the logging and recovery walkthrough.

## Short walkthrough

1. **Logging.** Today shows "I feel bloated". The sheet opens; you pick a strength (6). Save turns into
   "Saving…" with a spinner and ignores further taps. When the server answers, the button shows a tick and
   "Saved" for 1.4 seconds, a "Bloating saved." toast appears, and the Today tiles show "Strength now 6".
   (Frames 1 to 4, all real.)
2. **Failure recovery.** If the server refuses, nothing you entered is cleared. The message above the button says
   "That didn't save. Nothing was stored. Try again." and the same button (same name, with a warning icon) saves
   again. (Frame 5, simulated.)
3. **Lost reply.** If the server saved but the answer never arrived, the button becomes "Check save status". It asks
   the server whether that exact save went through, and never saves a second time. The message explains this.
   Tapping it finds the saved meal, shows "Meal saved." and the entry appears once in "Today so far".
   (Frame 6 simulated, frame 7 real: the database held "Oat porridge" and "Rajma chawal" once each.)
4. **History.** Tab reaches the switch once; the arrow keys, Home and End move the choice. The chosen-day card reads
   "Mon 30 Nov, Highest logged 7, not confirmed, 1 bloating, 2 meals". Previous day and Next day move it without a
   mouse. A day with nothing logged reads "No score" and "0 bloating, 0 meals", never 0.
5. **Balloons.** Unchanged: "Ate quickly" shows 6.5 on 11 days with it and 2.3 on 12 days without, "+4.1 with it",
   "Same in both halves", the evidence label "Worth watching", swipe and arrows, and the table when charts are hidden.

## How to open the build

There is no hosted copy, because Vercel was out of scope. To open it on a computer with Docker:

```bash
git switch claude/bloat-21st-redesign
pnpm install
pnpm db:start
./scripts/ci-env.sh
./scripts/serve.sh
node docs/review/2026-11-30-complete/proto/scripts/current-app.cjs http://127.0.0.1:3100 /tmp/alex
```

Then open http://127.0.0.1:3100. The last line makes the made-up "Alex" account on the local database and takes the
pictures. `ci-env.sh` writes local-only test settings; it refuses to overwrite an existing `.env.local`.

## Component-by-component checks

"Real" means the browser talked to the local app and the local Supabase. "Simulated" means the browser was told to
fake a failure (Playwright routes). Tests are in `tests/e2e/redesign-first-pass.spec.ts`.

| Component | Depends on | Checked | Result |
|---|---|---|---|
| Save button, Log bloating | `POST /v1/episodes` (via `useSave`), `GET /v1/commands/{key}` | Real: reply 201, read back through `/v1/me/state` and the database (`episodes`, `strength_samples`), still there after a refresh. Real: double tap gives 1 request and 1 record. Simulated 500: strength stays chosen, error shown, then a real save works. Simulated lost reply: "Check save status" asks `/v1/commands/`, 0 extra saves, 1 record, shown after a refresh | Passed |
| Save button, Bloating ongoing (Save strength) | `POST /v1/episodes/{id}/samples`, `GET /v1/commands/{key}` | Real: one tap adds one reading. Simulated lost reply recovered with no second reading (3 readings in the database, as expected) | Passed |
| Save button, Add meal (Free) | `POST /v1/meals`, `GET /v1/days/{date}`, `GET /v1/commands/{key}` | Real save, read back through `/v1/days/{date}`, shown after a refresh. Simulated failure keeps the typed words. Simulated lost reply recovered once | Passed |
| Save button, Add meal (Pro, food groups) | `POST /v1/meals/{id}/food-groups`, with the local mock AI (no paid AI) | Covered by the existing meal tests in the full suite | Passed |
| Segmented control, History view switch | Display only; Pro check (`charts` feature) on the server | Real data: one Tab stop, arrows, Home and End move the choice; Free shows the list with no switch | Passed |
| Segmented control, range switch | `GET /v1/history` | Real data: List rows equal the API's days; Reduce motion (the app's own setting) stops the thumb sliding | Passed |
| History chosen-day card | `GET /v1/history` | Real data: card matches the API's latest day and the previous day; empty day reads "No score"; 200% zoom and larger text fit (no sideways scroll) | Passed |
| Today header, week strip, ribbon, tiles | `GET /v1/me/state`, `GET /v1/history` | Real data in the full suite and the pictures; "Highest logged" stays separate from Bloat Score | Passed |
| Possible triggers (Balloons) | `GET /v1/insights/triggers` | Same seeded diary: first balloon "Ate quickly" 6.5 / 11 days vs 2.3 / 12 days equals the API (`after/verify.json`); `balloons.spec.ts` and `charts.spec.ts` | Passed |

Whole-app runs on this branch:

| Run | Result |
|---|---|
| Unit rules, type check, lint | Passed |
| Full browser suite (first run) | 348 passed, 3 failed, 8 skipped; the 3 were fixed (Save strength name after saving, History at 200% zoom, a timing problem in the "session runs out" test) and then passed |
| "Session runs out" test after its fix | 8 out of 8 runs passed |
| New redesign tests | 8 passed |
| Beta-settings gate (second server, AI off, features off, password sign-in) | API 10 passed; browser 65 passed |
| Dark and System appearance | Checked in the pictures (phone dark, desktop dark) and the existing theme tests |

## Sources

See `SOURCES.md`. Two 21st.dev components were retrieved and adapted (both MIT, from github.com/ddoemonn/interior):
the Segmented Control (21st id 23552) and the Loading Button (21st id 23536). The shadcn Chart page was read; the
app's chart kit already follows its pattern, so nothing was copied. Three were not retrieved (free plan: 2 a day,
and the 21st.dev site is blocked by this environment's network): Bottom Nav Bar (arunachalam), Stepper 01
(shadcnspace), Donut Chart from Marmo Chart (mahmoudilyan). Before publishing, the MIT copyright line from
ddoemonn/interior must be copied into a third-party notice.
