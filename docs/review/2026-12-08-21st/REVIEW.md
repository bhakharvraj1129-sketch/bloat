# 21st.dev redesign, first pass: review notes (8 Dec 2026)

Branch `claude/bloat-21st-redesign`, started from `2f680cb` (the tested build `58eee4b` plus notes only).
**Tested build: `c1fdf29`.** Later commits on the branch change only notes, pictures and review scripts (no app or test code).
Nothing was published. The shared preview, hosted Supabase, the tester accounts and Vercel were not touched. Everything ran on
the local app and the local Supabase in Docker, with made-up accounts.

This pass covers Today, Log bloating, Bloating ongoing, Add meal, History and Possible triggers, and stops here for your visual
review. The other screens wait for your approval of the direction.

## What changed, in plain words

| Screen | Change |
|---|---|
| Today | The greeting, profile picture and calendar button sit in one row. The week strip sits on a soft card. The day ribbon comes straight after "Bloating today" and is taller (112 instead of 84 points), so it stands out. "Strength now" (tinted, tap to change), "Highest so far" and "Bloat Score: set tomorrow" are three separate tiles; the Bloat Score tile has a dashed edge, so it never reads as a strength. After bloating ends, "Highest logged so far" and the episode count get their own tiles. |
| Log bloating, Bloating ongoing, Add meal | The new Save button, in the sheet's fixed footer (always within thumb reach), with five faces: ready, "Saving…", "Saved" (1.4 seconds), failed (same name, warning icon) and "Check save status" after a lost reply. The explanation sits just above it. What was entered stays after a failure. |
| History | Chart / Calendar / List and Week / Month / All are the new sliding switch. The chosen day has its own card above the chart, readable without hovering: score, date, the score in words ("Highest logged 7, not confirmed"), "1 bloating, 2 meals", Previous day and Next day, and "Open 30 Nov". A day with nothing logged reads "No score", never 0. |
| Possible triggers | Kept as approved: Balloons, fixed 0 to 10 scale, exact averages and day counts, evidence labels, swipe, arrows, and the "Hide charts" text. Checked again against the API. |

Honest note: the change is moderate. The Save button's new faces show only while saving, so the still pictures mostly show the
Today tiles and the History card.

## Pictures (same made-up "Alex" diary, same fixed clock: Mon 30 Nov 2026, 2:35 pm, India time)

- `before/`: a clean build of `58eee4b`. `after/`: the tested build `c1fdf29`. Both taken on 8 Dec with the same script
  (`docs/review/2026-11-30-complete/proto/scripts/current-app.cjs`).
- `compare-phone-light.png`, `compare-phone-dark.png`, `compare-desktop.png`: top row before, bottom row after. Phone columns:
  Today, Add meal, Bloating ongoing, History, Possible triggers. Desktop: Today, History, Possible triggers.
- `walkthrough-logging.png` and `walkthrough-history-balloons.png` (single frames in `walkthrough/`). `compose.py` rebuilds every sheet.
- Dark pictures use the device's dark setting with the app on "Same as device". The app's own Dark and Light choices are
  covered by the existing theme tests in the full suite.

## Short walkthrough

1. **Today** (strip 2, frame 1). Greeting, profile and calendar in one row; the ribbon first; "Strength now 7", "Highest so far 7"
   and the dashed "Bloat Score: set tomorrow" tile apart from each other; the next action ("Change strength", "It's gone") below.
2. **Logging** (strip 1, frames 1 to 4, all real). "I feel bloated", strength 6, Save. The button shows "Saving…" and ignores more
   taps; when the server answers it shows "Saved", the toast says "Bloating saved." and the Today tiles show the new reading.
3. **Failed-save recovery** (strip 1, frames 5 to 7). A simulated server failure on Add meal: the words typed stay, the message says
   "That didn't save. Nothing was stored. Try again.", and the same button saves again. A simulated lost reply (the server saved,
   the answer never arrived): the button becomes "Check save status", which asks the server about that exact save and never saves
   twice. Tapping it finds the meal, shows "Meal saved." and the meal appears once (the database held "Oat porridge" and
   "Rajma chawal" once each).
4. **History** (strip 2, frames 2 to 4). The chosen day reads "Mon 30 Nov, Highest logged 7, not confirmed, 1 bloating, 2 meals".
   Previous day shows "Sun 29 Nov, Bloat Score 3, 1 bloating, 3 meals". With the keyboard, the arrow key moves the switch to Calendar.
5. **Balloons** (strip 2, frames 5 to 7). "Ate quickly": 6.5 on 11 days with it, 2.3 on 12 days without, "+4.1 with it",
   "Same in both halves", "Worth watching". Next item shows "Talked a lot while eating". With "Hide charts" ticked in You, the
   same numbers appear as text: "Average 6.5 on 11 days with, 2.3 on 12 days without. Difference +4.1."

## How to open the build

There is no hosted copy (the shared preview stays untouched). On a computer with Docker, in order:

```bash
git switch claude/bloat-21st-redesign
```

```bash
pnpm install
```

```bash
pnpm db:start
```

```bash
./scripts/ci-env.sh
```

```bash
./scripts/serve.sh
```

Then open http://127.0.0.1:3100. To make the "Alex" account on the local database and take the pictures:

```bash
node docs/review/2026-11-30-complete/proto/scripts/current-app.cjs http://127.0.0.1:3100 /tmp/alex
```

`ci-env.sh` writes local-only test settings and refuses to overwrite an existing `.env.local`. These steps ran in this
session's container; they were not tried on a fresh computer.

## Results on the tested build `c1fdf29` (8 Dec 2026, local)

Main server on port 3100. Beta-settings server on port 3200 (same build, `BLOAT_AI_PROVIDER=off`,
`BLOAT_OFF_FEATURES=learn_library,daily_cards,experiments_habit,experiments_swap`, `BLOAT_SIGN_IN_METHOD=password`).
Password-reset server on port 3300 (same build, password sign-in and `BLOAT_PASSWORD_RESET=1`, local mail capture only).
The local database was reset before these runs.

| Check | Result |
|---|---|
| Type check | passed |
| Lint | 0 errors, 5 warnings (the same 5 as before this work) |
| Rule tests | 126 passed |
| Redesign tests (`tests/e2e/redesign-first-pass.spec.ts`) | 10 passed |
| API tests | 183 passed, **1 failed**, 10 skipped (the 10 run only on the beta server). The failure is explained below |
| Browser tests, phone (Pixel 7) | **353 passed, 0 failed, 8 skipped, 0 flaky** (21.4 min). The 8 run only on the beta or password-reset server |
| Beta-settings API checks | 10 passed, none skipped |
| Beta-settings browser checks (the seven gate files) | 65 passed, 0 skipped, 0 flaky |
| Password reset (port 3300) | 1 passed |
| Screen against API, same diary (`after/verify.json`) | History chosen day matches (latest day 30 Nov, "Highest logged 7", 1 bloating, 2 meals); first balloon matches ("Ate quickly", 6.5 on 11 days, 2.3 on 12 days) |

**The one API failure was there before this work.** `tests/api/slice-bd-pro.test.ts`, "Q177 a quarterly snapshot is created
after 90 days of Pro". It fails the same way on a clean build of `58eee4b`, and no server, API, rule or database file changed
since then. Cause: the test buys three months of Pro and asks for Your journey at day 91. Bought on 8 Dec, three calendar months
end after exactly 90 days (February is short), so at day 91 Pro has correctly ended and the Pro-only page refuses (checked
directly: day 89 allowed, days 90 and 91 refused). From most start dates three months is 91 or 92 days, which is why it passed
on 30 Nov. The app is right; the test depends on the date. Not changed in this pass.

**The 200% zoom and larger-text fix was proven, not only passed.** With the fix of `91fc627` undone and the app rebuilt, the new
checks failed exactly as the original problem did (page 227 px wide on a 195 px screen; 454 px on 390 px with larger text).
With the fix in place they pass. Zoom is simulated with a 195 px window and larger text by doubling the root text size;
neither is real browser zoom or a phone's own setting.

## Earlier results (kept apart; not the tested build)

| When and build | Result |
|---|---|
| 1 Dec, `58eee4b` (starting point) | Browser 343 passed, 0 failed, 8 skipped; API 184 passed; beta 10 and 65 passed; password reset 1 passed |
| 8 Dec, an in-progress build between `f660f2b` and `91fc627` | Browser 348 passed, **3 failed**, 8 skipped. Fixed: "Save strength" stayed on "Saved" and could not be found again (now shows "Saved" for 1.4 s); History too wide at 200% zoom and larger text (`91fc627`); the older "session runs out" test sometimes ended the session while a background load was still arriving (it now waits). After the fixes those 3 passed, the session test passed 8 runs out of 8, redesign tests 8 passed, beta 10 and 65 passed |

## Component by component

"Real" means the browser used the local app and local Supabase. "Simulated" means the browser was told to fake a failure.

| Component | Depends on | Checked | Result |
|---|---|---|---|
| Save button, Log bloating | `POST /v1/episodes`, `GET /v1/commands/{key}` | Real: reply 201, read back through `/v1/me/state` and the database, shown after a refresh. Real: double tap gives 1 request and 1 record. Simulated 500: strength stays, error shown, then a real save. Simulated lost reply: "Check save status" asks `/v1/commands/`, no second save, 1 record, shown after a refresh | passed |
| Save button, Bloating ongoing | `POST /v1/episodes/{id}/samples`, `GET /v1/commands/{key}` | Real: one tap adds one reading. Simulated lost reply recovered with no second reading | passed |
| Save button, Add meal (Free) | `POST /v1/meals`, `GET /v1/days/{date}`, `GET /v1/commands/{key}` | Real save, read back, shown after a refresh. Simulated failure keeps the words. Simulated lost reply recovered once | passed |
| Save button, Add meal food groups (Pro) | `POST /v1/meals/{id}/food-groups`, local mock AI (no paid AI) | Existing meal tests in the full suite | passed |
| Segmented control, History view | Pro check on the server (`charts`) | Real data: one Tab stop; arrows, Home and End move the choice and focus; Free sees the list and no switch | passed |
| Segmented control, range | `GET /v1/history` | List rows equal the API's days; the app's Reduce motion setting stops the slide; options stay inside the screen at 200% zoom and larger text | passed |
| History chosen-day card | `GET /v1/history` | Matches the API's latest and previous day; empty day reads "No score" and "0 bloating, 0 meals"; buttons inside the screen at 200% zoom and larger text and still work | passed |
| Today header, week strip, ribbon, tiles | `GET /v1/me/state`, `GET /v1/history` | Real data in the full suite and the pictures; "Highest logged" stays apart from the Bloat Score | passed |
| Possible triggers (Balloons) | `GET /v1/insights/triggers` | Same diary: first balloon equals the API (`after/verify.json`); `balloons.spec.ts`, `charts.spec.ts` and `chart-preference.spec.ts` on both servers | passed |

## Sources and licence

See `SOURCES.md` and `THIRD_PARTY_NOTICES.md`. Two 21st.dev components were retrieved and adapted: Segmented Control (21st id
23552) and Loading Button (21st id 23536), both from github.com/ddoemonn/interior. Read directly on 8 Dec: **MIT License,
Copyright (c) 2026 ozzy** (licence added 30 Jul 2026, the same day as both files). The code 21st.dev served matches those files.
The shadcn Chart page was read; nothing copied. Not retrieved (free plan, 2 a day; 21st.dev blocked by this environment's
network): Bottom Nav Bar (arunachalam), Stepper 01 (shadcnspace), Donut Chart from Marmo Chart (mahmoudilyan).

## Not verified

- Real browser zoom, a phone's own text-size setting, a real phone, a screen reader.
- The opening steps on a fresh computer.
- That the 21st.dev account `ddoemonn` and the GitHub account `ddoemonn` are the same person (the matching code makes it very
  likely), and 21st.dev's own site terms (the site is blocked here).
