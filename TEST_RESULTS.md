# Test results

Latest: 16 Dec 2026 (the Silver redesign pushed and published to the test preview by Preview run 79 as `2c285ac`, then the closer match with the reference, published by run 81 as `0e930b3`, and the sheet-title fix, published by run 82 as `2241b00`; first section). Before that: 15 Dec 2026 (the Silver redesign on the branch `claude/bloat-redesign-silver`, app code `5f45798`, local only at the time; second section). Before that: 12 Dec 2026 (D61 on `bloat-test`, the new privacy and preview-settings checks, locally and in Preview run 77, checks only, nothing published; second section). Before that: 11 and 12 Dec 2026 (the publishing gate on GitHub and the hosted checks: Preview runs 74 and 76 passed, run 75 failed twice on two test timing races; published commit `14e30d0`, app code `5c08344`; third section). Before that: 10 Dec 2026, evening (final decisions and release preparation, app code `5c08344`, tested build `fc14e41`, local only; second section). Before that: 10 Dec 2026, later (functional upgrade continuation, app code `a88b12a`, final tested commit `d0be096`, local only and not published). Before that: 10 Dec 2026 (functional upgrade v4.6, P0 to P2, app code `48f4545`, local only and not published). Before that: 9 Dec 2026, later (the remaining design work, app code `5d6e699`, release commit `0c1e378`, published by Preview run 73 as `dpl_7bixPgmfshRCAfaYC1qMn3e6PiUe`; first section). Before that: 9 Dec 2026 (the full redesign, app code `3e7f306`, release commit `4bc29c7`, published by Preview run 71 as `dpl_CqwhawehhVUBmaJpePsJidKWSu59`). Before that: 8 Dec 2026 (the Today pass, build `75e5f91`, local only, not published). Before that: 8 Dec 2026 (21st.dev redesign, first pass, `c1fdf29`). Before that: 1 Dec 2026 (Codex continuation, candidate `f332331`, below). Before that: 1 Dec 2026 (the approved design built into the app, candidate `58eee4b`, working branch, local only; see the first section). Before that: 30 Nov 2026 (the complete prototype and the agreed missing features, working branch, local only). Before that: 29 Nov 2026 (the integrated candidate's second verification round, commit `04c3fa7`, local only, not published; see the first section). Before that: 29 Nov 2026 (the integrated review candidate: charts, motion and app experience, local only on branch `patterns-charts`, not published; see the first section). Before that: 29 Nov 2026 (Balloons on Possible triggers, local only on branch `patterns-charts`, not published; see the first section). Before that: 28 Nov 2026 (the outside review checked and fixed, the interface review and the stronger gate, commit `96c31de`, published by run 26 as `dpl_DnksGeN4cRVvviFHtwyeAW1vQwdL`). Before that: charts, graphs and pattern diagrams, commit `0bfa329`, published by run 25 as `dpl_7aBmbLFDaUjXm6WBcfqWm2XKDKG1`. Before that: the animated start page with before-and-after and flip cards, commit `0fc6d11`, published by run 24 as `dpl_9ZxDR1j2tSNyrWqDRtqT1RB6CV9C` (run 23 did not publish). Before that: the motion and design pass, commit `7953a6a`, published by run 22 as `dpl_FCsJjMaBkxJ87uNHu8tKyK8MUvGK`. Before that: 27 Nov 2026 (the owner's answers D33 to D35 and the state list, commit `c91169c`, published by run 21 as `dpl_9Gxh4m9E7Pf4d3nqvDoRnauck6R9`). Before that: design v2, commit `3120a26`, run 20. Before that: the first invited acceptance round, commit `35c947b`. The newest results are first; older sections follow. Local, CI and hosted results are kept apart below. Synthetic accounts and mock billing everywhere; labelled mock AI in local tests only (the candidate has AI off).

Each result is one of: **passed** (it ran and the outcome was right), **expected failure** (marked to fail until a known defect is fixed; never counted as passed), **skipped** (did not run), **failed**, or **not performed** (nobody has run it).

## Silver redesign published, and the closer match (16 Dec 2026): branch `claude/bloat-redesign-silver`

**On GitHub (approved by the owner on 16 Dec):**

| Run | Branch and commit | Result |
|---|---|---|
| Preview run 78 | `claude/bloat-redesign-silver`, `2c285ac` | passed (checks only; other branches do not publish) |
| Preview run 79 | `claude/bloat-software-build-uxzoru`, `2c285ac` (moved forward with a normal push) | passed every job: checks, build on Vercel, hosted checks on the new build, publish to the beta preview address, hosted checks on the public address |
| Preview run 80 | `claude/bloat-software-build-uxzoru`, `28b0974` (this pass, moved forward with a normal push) | **failed** in "Checks (block publishing)", so nothing was built or published: browser tests 388 passed, 1 failed, 12 skipped. The failure is described below |
| Preview run 81 | `claude/bloat-software-build-uxzoru`, `0e930b3` (the fix below, moved forward with a normal push) | passed every job: checks, build on Vercel, hosted checks on the new build, publish to the beta preview address, hosted checks on the public address. `https://bloat-preview.vercel.app/v1/version` then answered `0e930b3` |
| Preview run 82 | `claude/bloat-software-build-uxzoru`, `2241b00`, the sheet-title fix (moved forward with a normal push) | passed every job: checks, build on Vercel, hosted checks on the new build, publish to the beta preview address, hosted checks on the public address |

**The published preview, checked in a browser after run 82** (public pages only; no sign-in): in Chromium at a phone
size (iPhone 13) and a laptop size (1366x768), `/v1/version` answered `2241b00`; the start page, `/sign-in` and `/help`
loaded (200); "Try the demo" opened and the sample phone's "I feel bloated" sheet rose; no page scrolled sideways. The
only browser errors were requests to `vercel.live`, the comment toolbar Vercel adds to preview builds, which this
machine's network does not allow; the app itself reported none. Plain requests from this machine sometimes get Vercel's
"verifying your browser" check instead of the page; a real browser passes it.

After run 79, `https://bloat-preview.vercel.app/v1/version` answered `2c285ac`. Read through Vercel the same day:
`bloat-olive`, `bloat-typeshi2` and `bloat-git-main-typeshi2` still point at `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`
(commit `83fe4da`), and `main` is still `244c80b`. Read again after run 82: unchanged.

**Local, on the final build of this pass** (local Supabase in Docker, synthetic accounts only):

| Suite | Result |
|---|---|
| Typecheck | passed |
| Lint | passed (0 errors; the 3 earlier warnings) |
| Production build (`next build`) | passed |
| Rule tests | 223 passed (23 files) |
| API tests, normal server (port 3100) | 247 passed, 13 skipped (29 files passed, 1 skipped) |
| Browser tests, normal server (port 3100), phone screen | 388 passed, 1 failed, 12 skipped (21.8 minutes); the failed test then passed after the change below |
| Beta settings: API (port 3200) | 10 passed |
| Beta settings and password sign-in: browser (port 3200) | 59 passed |
| Typed meal review, mock provider, photo off: browser (port 3300) | 4 passed |
| Exploratory analyses switched on: API (port 3400) | 4 passed |
| Password recovery, local mail capture: browser (port 3500) | 1 passed |

The one failure: `core.spec.ts:197` expected the grey page colour (`#fbfbfc`, dark `#0e0f11`) behind Today on a phone.
This pass puts the signed-in phone screens on the surface colour, as the reference puts its screens on its phone's
white glass (`.glass{background:#fff}`; choice 54 (21)). The test now expects the surface on Today (`#ffffff`, dark
`#17181b`) and also checks that a page outside the app (`/help`) keeps the grey in both themes. Its contrast,
sideways-scroll and 44px touch-target checks, which run first, had passed. Five expectations in `charts.spec.ts` now
read capital AM and PM, as the app now writes times (in place for the full run above). The full run was on the same
app code; only `core.spec.ts:197` was edited after it, and it was run again and passed.

**Run 80's failure, kept as it happened.** `mobile-review.spec.ts:122` ("Plan & billing separates access from the payment
status and recovers an entitlement error") timed out after 60 seconds inside `page.reload()`, which was still waiting for
the reloaded page's load event. The test normally takes 3 to 4 seconds (3.3s in run 79, 4.3s locally). The run's
failure files could not be read from here (their storage host is blocked in this environment), so the cause is not
proven. One cause this pass could have introduced: the logging sheets' code was fetched as soon as the browser was
idle, which can be before the page has finished loading, and a script added then holds back the load event. The app
now starts that fetch only after the load event (`src/app/(app)/shell.tsx`); the test was not changed. Afterwards,
locally: the sheets' 14 script files start after the load event; the test passed 20 times out of 20; the files
`mobile-review`, `core`, `today`, `motion` and `experience` passed (69 tests); typecheck and lint passed. Run 81 then ran the
whole gate again on the fixed commit and passed every job, with no retries.

**Sheet titles (found after run 80).** Measured live, the app's sheet title box was 31.25px tall at 31.4px from the
sheet's top, against the reference's 30px at 32px: the app's rule set a line height of 1.25, where the reference's
`.shead h3` keeps the font's normal one. `silver.css` now uses the normal line height there, and the title sits at
32px, 30px tall, as in the reference. On that build, locally: the browser test files `today`, `core`, `motion`,
`interface-review`, `mobile-review` and `silver-home` passed (69 passed, 2 skipped).

**Matched comparison** (not tests; evidence for review, kept outside the repository). A synthetic local account was
given the reference phone's own sample records and clock (Saturday 12 December 2026, 9:41, New York), so the app and
the reference show the same content. In-phone screens at 366x733; share of pixels that differ (measured again on the final build, `2241b00`, with the same
results):

| Screen | Before this pass | Now | What remains |
|---|---|---|---|
| Today | 7.3% | 5.4% | the app's region names and status line |
| History | 8.7% | 8.3% | safety notice, chart switches, "Confirmed late" key, today chosen by default |
| You | not measured | 5.2% | the app's rows |
| Morning review | 17.7% | 16.0% | the app's three steps and questions (choice 54 (18)) |
| Patterns | 14.8% | 15.0% | tabs, food-group comparison, extra sections, table twins |
| Your journey | 13.8% | 14.0% | the fixed 0 to 10 scale, extra sections, table twins |
| Logging sheets, top 72px aligned at the sheet's edge | 4.2 to 7.7% (first measured in this pass) | 1.8 to 8.0% | same titles (Log bloating 2.2%, Log exercise 1.8%, Log bowel movement 4.0%): sub-pixel smoothing of the letters; different titles (Add meal 6.0%, Add activity 8.0%): the wording |
| Logging sheets, whole screen | 50 to 77% (real records) | 47 to 64% | the app's required questions make the sheets taller |

Start page, first screen: 390x844 0.4% (was 17.0%), 430x932 0.4% (was 16.6%), 885x808 0.5%, 1366x768 0.4%,
1440x900 0.3%; what remains is the name "Bloat Buddy" and the real sign-in link.

**Motion, frame by frame** (each animation frame sampled in the app and in the reference, same tap):
- Page change: the same rise (8px) and fade curve, about one frame later.
- History bars: the same 450ms growth 15ms apart, numbers fading in after them; they start once the day data has
  arrived (the reference's own loading cards show meanwhile; nothing is cached, so nothing stale is shown).
- History range switch: the same 180ms slider and 450ms bar widths.
- Logging sheet: the same rise and veil curve; the first sheet of a visit shows its first frame 68ms after the tap,
  against 21ms in the reference (it builds its questions for the first time); later sheets 22ms, against 17ms.
- Morning review step change: the bar, the 26px slide and the fade match the reference's setup steps within 0.02 at
  every sampled frame, from the same frame.

## Silver redesign (15 Dec 2026): branch `claude/bloat-redesign-silver`, local only at the time

App and tests on the redesign branch (made from `1dbb50a`; app code as of `5f45798`), checked on this machine against
the local Supabase stack in Docker with synthetic accounts only. Not run on GitHub: the branch was not pushed (the
brief says not to push), so no Preview run exists for it. Nothing was published and `bloat-test` was not touched.

| Suite | Result |
|---|---|
| Typecheck | passed |
| Lint | passed (0 errors; the 3 earlier warnings) |
| Production build (`next build`) | passed |
| Rule tests | 223 passed (23 files) |
| API tests, normal server (port 3100) | 247 passed, 13 skipped (29 files passed, 1 skipped) |
| Browser tests, normal server (port 3100), phone screen, motion on | 389 passed, 12 skipped, 0 failed (401 tests, 20.6 minutes) |
| Beta settings: API (port 3200) | 10 passed |
| Beta settings and password sign-in: browser (port 3200) | 59 passed |
| Typed meal review, mock provider, photo off: browser (port 3300) | 4 passed |
| Exploratory analyses switched on: API (port 3400) | 4 passed |
| Password recovery, local mail capture: browser (port 3500) | 1 passed |

Every row above is the final build (app code `5f45798`). How it got there:
- The first full browser run (app code `2f6e09c`) had 384 passed, 3 failed, 11 skipped and 3 that did not run (they
  follow a failed one in a serial group). All 3 failures were test expectations the redesign had made out of date, and
  the tests were changed, not the app: `core.spec.ts:96` clicked "History" by name, and Today now also has the
  reference's round History button, so the click now looks in the main navigation; `core.spec.ts:357` expected the
  saved meal on Today while the meal sheet was still open on its existing "Your meal is saved." step, so it now reads
  that step, closes the sheet, then checks Today; `interface-review.spec.ts:266` pressed "Show as a table" twice, but
  the History table switch is now the chart kit's toggle, whose label becomes "Hide the table" while open.
- The first run of the publishing gate's extra servers on that build: 78 of 79 passed. The failure
  (`acceptance-round.spec.ts:94`) looked for the old start page's heading, but it also showed two real problems on a
  server started with experiments switched off: the start page had been built once with the build's settings, so its
  sample phone still offered the Experiments screen and its plan table said "Patterns and experiments"; and the sample
  upgrade screen listed the reference's sample rows "Daily score chart" (free for everyone) and "Experiments". Fixed in
  the app (choice 54 (20)); the test now also opens the sample upgrade screen and checks it.
- After that fix the start page was shot again at the five sizes and compared with the earlier shots: 0.00% of pixels
  differ, so making it for each visit changed nothing on screen.

Browser tests changed for the redesign check the same behaviour as before on the new screens (saves, failures,
retries, double taps, lost replies, focus return, keyboard use, Free and Pro, reduce motion). Where a test named an
element that the reference removed (the greeting, "Day details", the week strip, the day ribbon, the History slider,
the donut), it now checks the same fact on the element that replaced it. New: `tests/e2e/silver-home.spec.ts` (start
page and sample phone, motion on and Reduce motion) and `tests/unit/silver-art.test.ts` (the SVG geometry, compared
as text with what the reference's own drawing code prints).

Visual and motion comparisons (not tests; evidence for review, kept outside the repository):

| Comparison | Share of pixels that differ |
|---|---|
| Start page, first screen, 390x844 / 430x932 | 17.0% / 16.6% (the real "Get started" link under the hero buttons moves the phone down; choice 54 (4)) |
| Start page, first screen, 885x808 / 1366x768 / 1440x900 | 1.3% / 0.8% / 0.8% (the name "Bloat Buddy" and the real sign-in link) |
| Start page, whole page, 390 / 1366 wide | 13.1% / 1.1% |
| In-phone screens at 366x733 against the reference's phone screen | Today 7.8%, Today during an episode 10.8%, You 5.7%, Learn 7.5%, History 11.2%, Experiments 12.9%, Daily card 13.3%, Journey 15.0%, Patterns 15.4%, Review 18.7%, Offline 21.9%, Upgrade 24.1% (real records and the app's own wording against the reference's sample) |
| Logging sheets | 50 to 77% (the app's real, taller sheets; choice 54 (17)) |

Recordings of 8 scenes (start page load, sample phone log, Today log open and save, episode update and end, review,
History range, tab change) at 1x, 0.5x and 0.25x for both the reference and the app; frame sheets compare them at
fixed times after each tap. They found one real problem, now fixed: tapping "I feel bloated" showed the "What do you
want to log?" sheet for about 100 ms before "Log bloating". Timed from the click itself, the sample phone's save
shows "Saving…" within one frame in both, and closes the sheet about 30 ms later in the app than in the reference.

## D61 and the preview settings check (12 Dec 2026): commit `3ef7bd6`, Preview run 77 (checks only)

App code unchanged (`5c08344`). `3ef7bd6` adds migration `20261212153000_revoke_client_maintain.sql`, the rewritten
privacy check in `tests/api/privacy.test.ts`, `scripts/check-preview-settings.mjs` with `tests/unit/preview-settings.test.ts`,
and the workflow steps that run it. Synthetic data only.

| Suite | Local, before the migration (11 migrations) | Local, with the migration (12) | [Run 77](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48992742565), `3ef7bd6`, dispatched on the working branch, 12 Dec 15:39 UTC |
|---|---|---|---|
| Preview settings read back from Vercel | not performed | not performed (no Vercel token here; the missing-token case stops it, as intended) | passed (today's Preview settings allowed) |
| Typecheck, lint | not performed | passed (lint: 3 earlier warnings, 0 errors) | passed |
| Rule tests | not performed | 218 passed (204 before, plus 14 new preview-settings cases) | 218 passed |
| New privacy check (effective client permissions) | **failed, as intended**: listed exactly the 14 `public.<table>:<role>:MAINTAIN` entries | passed | passed (in the API suite) |
| API tests, normal server (port 3100) | not performed | 247 passed, 0 failed, 13 skipped | 247 passed, 0 failed, 13 skipped |
| Browser tests, normal server (port 3100) | not performed | not performed (D61 changes database permissions only; run 77 ran them) | 387 passed, 0 failed, 12 skipped, no retries |
| API, beta settings (port 3200) | not performed | not performed | 10 passed |
| Browser, beta settings and password sign-in (port 3200) | not performed | not performed | 64 passed |
| Browser, typed meal review, mock provider | not performed | not performed | 4 passed |
| API, exploratory analyses switched on (port 3400) | not performed | not performed | 4 passed |
| Browser, password recovery, local mail capture (port 3500) | not performed | not performed | 1 passed |
| Vercel build, hosted checks, publishing | - | - | skipped by design (only the publishing branch builds and publishes) |

The 14 preview-settings cases: today's settings pass and print only the switch names and values; refused are
exploratory comparisons on (`1`, or any value other than unset or `0`, or set only for the publishing branch), the test
login on, a missing or real AI provider, billing other than `mock`, recovery emails on, an off-features list missing an
experiment, a switch stored encrypted, a switch set twice, an unreadable settings file, a committed `.env.production`
and settings in `vercel.json`.

On `bloat-test` after applying it (hosted version `20261212153520`; details in
`docs/upgrade-2026-12/migration-20261209120000.md`, section 9), all **passed**:

| Check | Result |
|---|---|
| Client MAINTAIN entries | 0 (14 before) |
| Every rule of the new privacy check, run as SQL on `bloat-test` | passed: no effective client right beyond reading; no membership or special attribute; signed-in users can run no owner-rights function; signed-out callers only the 14 secret-gated ones; no `postgres` default in `public` beyond SELECT; signed-out callers read no personal table |
| Direct attempts by both client roles (always undone) | 456 writes and truncations and 114 strong locks: 570 refused, 0 allowed, 0 other errors |
| Account isolation | 9 accounts × 55 personal tables: 495 checks, 0 mismatches |
| Signed-out reads | 55 personal tables refused; `country_capabilities` 6 of 6 and `feature_flags` 3 of 3 readable |
| Server-side write | `srv_tx` saved a water record for the synthetic `example.com` account inside a transaction that was undone (0, 1, then 0) |
| Records and other settings | 63 tables, 269 rows, data fingerprint, 9 accounts, other grants, functions, 57 policies, row-level security 57 of 57: identical before and after |
| Six account-free hosted checks on `bloat-preview.vercel.app` (`14e30d0`) | 6 passed; `/v1/version` answers `14e30d0`; the old test login answers 404 |
| Signed-in use of the hosted app | not performed (the approved account's password is only in the owner's password manager) |

## Publishing gate and hosted checks (10 and 11 Dec 2026): commits `99bc2f3` and `14e30d0`, Preview runs 74 to 76

App code `5c08344` throughout, the same app as the local results in the next section. `99bc2f3` adds notes only;
`14e30d0` changes only two browser tests (below). Each run used the Preview workflow unchanged: on GitHub's machines,
against a fresh local Supabase copy in Docker with every migration and synthetic data only, then a Vercel build with
the Preview settings, account-free checks on that build, publishing, and the same checks on
`bloat-preview.vercel.app`.

| Suite | [Run 74](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48619442757), `99bc2f3`, push, 10 Dec 18:42 UTC | [Run 76](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48681427640), `14e30d0`, push, 11 Dec 00:25 UTC |
|---|---|---|
| Typecheck, lint | passed | passed |
| Rule tests | 204 passed | 204 passed |
| API tests, normal server (port 3100) | 247 passed, 0 failed, 13 skipped | 247 passed, 0 failed, 13 skipped |
| Browser tests, normal server (port 3100) | 387 passed, 0 failed, 12 skipped | 387 passed, 0 failed, 12 skipped, no retries |
| API, beta settings (port 3200) | 10 passed | 10 passed |
| Browser, beta settings and password sign-in (port 3200) | 64 passed | 64 passed |
| Browser, typed meal review, mock provider (port 3300) | 4 passed | 4 passed |
| API, exploratory analyses switched on (port 3400) | 4 passed | 4 passed |
| Browser, password recovery, local mail capture (port 3500) | 1 passed | 1 passed |
| Hosted, account-free, on the new build before publishing | 6 passed | 6 passed |
| Hosted, account-free, on `bloat-preview.vercel.app` after publishing | 6 passed | 6 passed |
| `/v1/version?build=<commit>` on the public address | passed | passed |
| Deployment published | `dpl_7y6whzs5Qx19JC3YSj4LChdsbyns` (exploratory switch on) | `dpl_GcRGyoASZeW3tGUVWhh3uDaAYhBn` (switch off), 00:59 UTC |

[Run 75](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48670539476) (started by hand on `99bc2f3`
at 23:15 UTC, after `BLOAT_EXPLORATORY_PATTERNS` was set to `0`; `DEPLOYMENT.md`) **failed** in the checks job on
both attempts, so nothing was built or published by it. In each attempt every step before the browser tests passed
(attempt 2: rule 204; API 247, 13 skipped), and the browser tests ended 386 passed, 1 failed, 12 skipped; the later
servers did not run.
- Attempt 1 failed `e2e/core.spec.ts:164` (Q59, keyboard alone): after Space on the bloating radio "4" it stayed
  unchecked. The sheet moves focus to its title one frame after it opens; the test had already focused "4", so the
  sheet's own focus move took it back.
- Attempt 2 (re-run of the failed job) failed `e2e/mutations.spec.ts` "Start your own observation (Pro)": the plan
  text was not on screen after the refresh. After saving, the app closes the sheet and then opens the new
  observation's page; the test's refresh raced that move.
- The failure pictures could not be downloaded from this session (the artifact host is blocked here), so the causes
  come from the error lines and the code. Both are timing in the tests: the same app passed both tests in run 74 and
  locally. `14e30d0` makes the first test wait until the sheet's title has focus and the second wait for the
  observation's page before refreshing. Both still check the same behaviour, and the second now also checks that the
  app opens that page. Checked locally before pushing: the keyboard test 10 times and the observation tests 18 times
  (6 repeats of 3), then both files whole: 212 passed; typecheck passed; lint 0 errors (3 old warnings in files not
  touched).

Skipped tests are not counted as passed. The 25 skipped on the normal server are the ones that need other settings,
and each ran on its own server, where the gate fails on any skip: the acceptance-round API tests (10) on the beta
server; three factor-pattern API tests on the exploratory server; seven browser tests (acceptance round 3, chart
preference 2, password forms 1, change-password motion 1) on the beta server; the four typed-review browser tests on
the typed-review server; the password-recovery browser test on the fourth server.

The checks the owner listed, and where they are: typecheck and lint; rule tests; API and browser tests; beta
settings; typed meal review; exploratory analyses; password reset (the rows above). Database privilege and privacy:
`api/privacy` (10 tests, including the read-only table grants) and `api/report-privacy` (4) in the API suite, plus the
D59 checks on `bloat-test` (`docs/upgrade-2026-12/migration-20261209120000.md`, section 8). Medical boundary:
`api/medical-boundary` (2 tests, every reachable API path). Food-name search: `unit/food-names` (16),
`api/upgrade-p1` (28) and `e2e/upgrade-p1` (the D56 test). Account deletion: `api/slice-a-account` (15). All passed in
runs 74 and 76.

Hosted, by this session, on 12 Dec 2026 (about 15:10 UTC), account-free, against run 76's build:
- `/v1/version` answers `14e30d04aa99222e3ffed891d9fe4e71341a21d7`; `bloat-preview.vercel.app` points at
  `dpl_GcRGyoASZeW3tGUVWhh3uDaAYhBn` (Vercel alias record); the six account-free checks passed again (16.9 s).
- The old test login answers 404; the test purchase route answers 401 signed out (it is 404 for everyone unless the
  test login is on, and the Preview variable `BLOAT_TEST_LOGIN` is `0`).
- The help page, in a browser: the Open Government Licence sentence and its link are there; no mention of the NHS, of
  "word for word" or of approval; the emergency line is there.
- The start page mentions neither experiments nor the ingredient check.
- Preview variables read on Vercel (values of secrets not read): `BLOAT_AI_PROVIDER=off`, `BLOAT_TEST_LOGIN=0`,
  `BLOAT_EXPLORATORY_PATTERNS=0` (changed before run 76's build), no password-reset or email setting.
- `bloat-test` lists 11 migrations, the same 11 names as `supabase/migrations/`, ending with D59's
  `20261210183626 client_grants_select_only`.
- The three main addresses still point at `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`), last changed 1 Dec
  (`bloat-olive`) and 23 Nov (the other two).

Not checked on the hosted preview: anything signed in (no approved account available to this session), so the
exploratory switch being off on the live build rests on the variable and the build time, not on a signed-in view;
real phones, Safari, screen readers, real AI, real email.

## Final decisions and release preparation (10 Dec 2026, third brief): app code `5c08344`, local only

Branch `claude/bloat-continuation-9mjd46`. Not published: the preview still serves `0c1e378` and the main addresses
`83fe4da`. `bloat-test` changed once, with the owner's yes: the two migrations of D44 and D48 (checks in
`docs/upgrade-2026-12/migration-20261209120000.md`, section 7). What was built: `E-implementation-record.md` part 3,
`F-release-readiness.md`, the matrix `B-reconciliation-matrix.md`.

The app code last changed in `5c08344`. `fc14e41` and the commit that records these results change only notes, the
Preview workflow, `scripts/test-counts.mjs` and one browser test (`tests/e2e/launch-review.spec.ts`, see the port 3300
row). `git diff 5c08344 HEAD -- src supabase content public package.json` is empty, so a build of any of them runs the
same app.

Where it ran:

- Local Supabase in Docker, every migration applied locally (including `20261210140000`, which is not on
  `bloat-test`), reset with `pnpm db:reset` at the start of the run. Synthetic data only.
- The app on port 3100, built from `fc14e41` (`/v1/version` answered `fc14e4163f0d`) at 17:24 UTC. Every suite below
  used that build, in one unattended run that started at 17:25 UTC.
- The same build on four more servers, one at a time, each stopped after its checks: port 3200 (beta settings,
  password sign-in), 3300 (typed meal review, mock provider, photos off), 3400 (exploratory analyses switched on) and
  3500 (password recovery switched on, local mail capture only).

None of this ran on a real phone, in Safari, with a screen reader, on the hosted preview, with real AI or with real
email.

| Suite | Result |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 3 warnings (the same three as before: two `location.href` navigations and one unused test constant) |
| Rule tests | 204 passed (21 files) |
| API tests, normal server (port 3100) | 247 passed, 0 failed, 13 skipped (29 files passed, 1 skipped; 171 s). The skipped tests need the beta or exploratory server and ran there |
| Browser tests, phone screen (port 3100) | 387 passed, 0 failed, 12 skipped (22.9 min). The 12 skipped tests need another server and ran there: 7 on port 3200, 4 on port 3300, 1 on port 3500. Includes the screenshot checks, the D47 safety note, the help page, the D56 food-name search and water |
| Beta settings (port 3200) | API 10 passed; browser 64 passed (7.2 min); 0 failed, 0 skipped |
| Typed meal review (port 3300) | First run: 3 passed, **1 failed**. "reviews a typed meal, reuses its recipe and keeps the action outcome after refresh" expected 2 ingredient checks and counted 3. The test counted every request to an address starting `/v1/food-suggestions`, and the D56 food-name search (`/v1/food-suggestions/names`, added in `5c08344`) now also starts that way. It makes no AI call. The app was not changed; the test now leaves that address out. Re-run on the same build (`fc14e4163f0d`), new server: **4 passed** (13.5 s). Without this fix the next Preview run would have stopped at this step |
| Exploratory analyses switched on (port 3400) | 4 passed |
| Password recovery with local mail capture (port 3500) | 1 passed (18.7 s) |
| Migration compatibility, `scripts/migration-compat.sh` with the deployed app `0c1e378` (rerun after the regression) | Passed, the same as the ledger's section 3. On a schema shaped like `bloat-test` before 10 Dec, the old app's own API tests: 190 passed, 2 failed (both preferred name, whose column was missing, as expected). 52 tables and 6,957 rows unchanged after applying the two migrations. After them: 192 passed, 0 failed. Rollback refused while new-app records existed, then ran with the override, and the schema matched the starting point. Applied again, and the normal local database restored. Then the port 3100 app was started again (same build) |

What the brief's test list maps to (all inside the suites above):

| Brief item | Where |
|---|---|
| Medical-boundary regression; no urgency or threshold advice on any API path, including paths no screen uses | `tests/api/medical-boundary.test.ts`; `tests/api/slice-a-episodes.test.ts` (Q114, Q160), `tests/api/slice-a-days.test.ts` (Q116, Q155 to Q158); `tests/unit/rules.test.ts` |
| Help page attribution (OGL, no NHS name) | `tests/unit/rules.test.ts`; `tests/e2e/core.spec.ts` |
| Authentication and password reset | `tests/api/slice-a-account.test.ts`, `tests/unit/sign-in.test.ts`, `tests/e2e/core.spec.ts`; password recovery with local mail capture on port 3500 |
| Database failures | `tests/api/failed-reads.test.ts` (real fault injection) and the storage-outage deletion tests |
| Migration compatibility | `scripts/migration-compat.sh` (row above) |
| Food autocomplete, recent foods, cuisine order, provenance | `tests/unit/food-names.test.ts`, `tests/api/upgrade-p1.test.ts`, `tests/e2e/upgrade-p1.spec.ts` |
| Menstrual visibility (D52) | `tests/unit/upgrade-p1.test.ts`, `tests/api/upgrade-p1.test.ts`, `tests/e2e/upgrade-p1.spec.ts` |
| Isolation and grants | `tests/api/privacy.test.ts` |
| Export and deletion | `tests/api/slice-a-account.test.ts`, `tests/api/upgrade-p0.test.ts`, `tests/e2e/core.spec.ts` (Download my data) |
| Exploratory analyses switched on | port 3400 row above |
| Wording (D49) | `tests/unit/d49-wording.test.ts` |
| Sleep baseline without look-ahead (D55) | `tests/unit/factor-patterns.test.ts` |

The Preview workflow change (the fourth server) was checked by parsing the file and by running the same commands
locally (port 3500 row). It has not run on GitHub, because no Preview run has started since; it first runs with the
next publish. Lint and typecheck were run again after the test fix: passed, the same 3 warnings.

## Functional upgrade continuation (10 Dec 2026): app code `a88b12a`, final tested commit `d0be096`, local only

Branch `claude/bloat-continuation-9mjd46`. Not published: the preview still serves `0c1e378` (checked with
`/v1/version`) and the hosted test database was only read. What was built, and what is still blocked:
`docs/upgrade-2026-12/E-implementation-record.md` (part 2), `F-release-readiness.md` and the matrix
`B-reconciliation-matrix.md`.

The app code last changed in `a88b12a`. The three commits after it change the Preview workflow, tests and notes only
(`git diff a88b12a d0be096 -- src supabase content public package.json` is empty), so a build of any of them runs the
same app.

Where it ran:

- Local Supabase in Docker, every migration applied locally (including the two that are not on `bloat-test`), reset
  with `pnpm db:reset` before the final runs. Synthetic data only.
- The app on port 3100. The full browser run used the build made at `f63c3a3`. After a worker restart the app was built
  again (`/v1/version` answered `8fa76a397ea2`, a notes-only commit on top of `d0be096`) and the full API suite and
  every alternate server below used that build.
- The same build on four more servers, one at a time, each stopped after its checks: port 3200 (beta settings,
  password sign-in), 3300 (typed meal review, mock provider, photos off), 3400 (exploratory analyses switched on) and
  3500 (password reset, local mail capture only).

None of this ran on a real phone, in Safari, with a screen reader, on the hosted preview or with real AI.

| Suite | Result |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 4 warnings (the same four as before) |
| Rule tests | 181 passed (19 files) |
| API tests, normal server (port 3100) | 242 passed, 0 failed, 13 skipped (29 files) |
| Browser tests, phone (Pixel 7), build of `f63c3a3` | 389 passed, 0 failed, 12 skipped (23.5 min) |
| Beta-settings API checks (port 3200) | 10 passed |
| Beta-settings browser checks (port 3200, the seven gate files) | 64 passed, 0 failed, 0 skipped (7.8 min) |
| Typed meal review, mock provider (port 3300, `launch-review.spec.ts`) | 4 passed, 0 failed |
| Exploratory analyses switched on (port 3400, `factor-patterns.test.ts`) | 4 passed, 0 failed (the 3 that need the switch, and 1 that checks the switched-off answer on the main server) |
| Password reset (port 3500, `password-reset.spec.ts`) | 1 passed |
| Migration compatibility (`scripts/migration-compat.sh`, local copy shaped like `bloat-test`) | passed: existing records unchanged; the deployed app (`0c1e378`) passed 192 of its own API tests on the upgraded schema, 0 failed, 10 skipped; rollback stopped while new records existed, then ran when allowed and gave back the starting schema exactly |
| Hosted `bloat-test`, read-only queries | done: 8 migrations listed, none of the new tables or columns present, 0 rows in the tables the migration changes (details in `migration-20261209120000.md`) |

Why tests were skipped on the normal server, and where they ran instead:

- API, 13 skipped: 10 in `acceptance-round.test.ts` need the beta-settings server (they ran there: 10 passed); 3 in
  `factor-patterns.test.ts` need the exploratory switch (they ran on port 3400).
- Browser, 12 skipped: 7 need the beta-settings server (3 `acceptance-round`, 2 `chart-preference`, 1
  `interface-review`, 1 `motion`), 4 the typed-review server (`launch-review`) and 1 the password-reset server. Each ran
  on its own server above.

Before the worker restart, on the build of `be6c512` (same app code), the full API suite had 1 failure: the Add meal
test in `slice-c-meal-ai.test.ts` expected ingredient answers without the new `item_id` field (null for a whole-meal
answer). The test was corrected in `d0be096`; the file then passed 20 of 20, and the full API run above includes it.
The item tests added in this round (`upgrade-p1.test.ts`, "several items") first failed with 422 because the test
sent a meal time in the wrong shape; corrected in `be6c512`.

In a Preview run the gate now starts the exploratory server too and stops if its checks are skipped or empty. The
password-reset check still runs only locally.

## Functional upgrade v4.6, P0 to P2 (10 Dec 2026): app code `48f4545`, local only

Branch `claude/bloat-continuation-9mjd46`. Not published: the preview still serves `0c1e378` and the hosted test
database is unchanged. What was built, and what is still blocked: `docs/upgrade-2026-12/E-implementation-record.md`
and `F-release-readiness.md`.

Where it ran:

- Local Supabase in Docker, with migration `20261209120000` applied locally only.
- The app on port 3100. The full browser run used the build of app code `2d0dfba`; everything else used the final
  build (`/v1/version` answered `d3934457e963`, whose app code is `48f4545`). The only change between the two builds is
  that a failed database read now stops a save in the daily check, reminders and health note routes.
- The same final build on port 3200 (beta settings, password sign-in) and on port 3300, three times: typed meal review
  with the mock provider, password reset with local mail capture, and the exploratory comparisons switched on. Each
  extra server was stopped after its checks.

None of this ran on a real phone, in Safari, with a screen reader, on the hosted preview or with real AI.

| Suite | Result |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 4 warnings (the same four as before) |
| Rule tests | 161 passed (19 files) |
| API tests | 220 passed, 0 failed, 11 skipped (10 need the beta-settings server, 1 the exploratory switch) |
| Browser tests, phone (Pixel 7), app code `2d0dfba` | 387 passed, 0 failed, 12 skipped (25.6 min) |
| `upgrade-p1.spec.ts` again on the final build | 5 passed |
| Beta-settings API checks (port 3200) | 10 passed |
| Beta-settings browser checks (port 3200, the seven gate files) | 64 passed, 0 failed, 0 skipped |
| Typed meal review, mock provider (port 3300, `launch-review.spec.ts`) | 4 passed |
| Password reset (port 3300) | 1 passed |
| Bowel and daily-check comparisons, switch on (port 3300, `factor-patterns.test.ts`) | 2 passed |

The 12 skipped browser tests each ran, and passed, on the server they need (7 beta settings, 4 typed review, 1
password reset). The publishing gate does not start an exploratory server or a password-reset server, so in a
Preview run those two checks would be skipped or run only in their "switched off" form.

## Remaining design work (later on 9 Dec 2026): app code `5d6e699`; release commit `0c1e378`, published by Preview run 73

Branch `claude/bloat-continuation-9mjd46`. The computer sidebar, the Patterns title order, the food comparison's
start group, the date fields' focus ring and the Save button on the last three forms (DECISIONS.md choice 48).

Where it ran:

- Local Supabase in Docker.
- The app on port 3100, built at 11:21 UTC from the working tree after the last code change (11:20). That tree's app
  code was then committed unchanged as `5d6e699`; `/v1/version` answered `522b0b04b51a`, the commit it was built on.
- The same build with the gate's settings on port 3200 (beta settings) and port 3300 (typed meal review with the mock
  provider, then password reset). Mail capture was local only.

None of this ran on a real phone, in Safari, or with a screen reader. The release itself is below ("Release: runs 72
and 73").

| Suite | Result |
|---|---|
| Typecheck | passed (re-run at 12:20 UTC on the final code) |
| Lint | 0 errors, 4 warnings (the same four as before, in lines this pass did not change) |
| Rule tests | 140 passed (16 files; re-run at 12:20 UTC) |
| API tests | 192 passed, 0 failed, 10 skipped (they run only on the beta-settings server) |
| Browser tests, phone (Pixel 7), first run | 371 passed, **3 failed**, 12 skipped (22.1 min) |
| Re-run of the two fixed test files | 34 passed, 0 failed (24 in `mutations.spec.ts`, 10 in `today-pass.spec.ts`) |
| Beta-settings API checks (port 3200) | 10 passed |
| Beta-settings browser checks (port 3200, the seven gate files) | 63 passed, 0 failed, 0 skipped (62 before; the new food start test adds one) |
| Typed meal review, mock provider (port 3300, `launch-review.spec.ts`) | 4 passed |
| Password reset (port 3300) | 1 passed |
| `follow-up.cjs` (sidebar, keyboard, title order, food start, date focus, Save buttons, emulated phone edges) | 125 passed, 0 failed |
| `widths.cjs` (17 pages, 320 to 1440 px, light and dark) | 764 passed, 0 failed |

The 12 skipped browser tests each ran, and passed, on the server they need (7 beta settings, 4 typed review, 1
password reset).

**The three browser failures** in the first run were all in the tests, not the app:

- `today-pass.spec.ts`, "the bottom bar leaves room for every control" and "at 200% text the card wraps": both
  measured the first `nav[aria-label="Main"]` in the page. There are now two, the sidebar (hidden on a phone) and the
  bottom bar, and the first is the hidden sidebar. The tests now measure the visible one.
- `mutations.spec.ts`, "Save health background (Pro): a server failure is shown, nothing changes, and the same button
  then saves": it looked for a button named "Save", but after a failure the adapted Save button reads "Retry", as on
  every other form. The test now accepts Save or Retry; it still checks that nothing changed and that the same button
  then saves.

`widths.cjs` ran 764 checks, fewer than the 820 on `3e7f306`: its "nothing under the bottom bar at the end of the page"
check runs only where the bar shows, and at 1024 px and wider the sidebar replaces it. Its exception for the date
fields' ring was removed; the app's ring now shows there.

### Release: runs 72 and 73

**[Run 72](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48354423878)** (release commit `a7575ab`, pushed 16:51 UTC) stopped at the checks and **published nothing**:
the build, hosted checks and publish steps were skipped.

| Suite (run 72) | Passed | Failed | Skipped |
|---|---|---|---|
| Rule tests | 140 | 0 | 0 |
| API tests (normal server) | 192 | 0 | 10 |
| Browser tests (normal server) | 373 | **1** | 12 |
| Beta settings (second server) | did not run | | |

The failure: `accessibility.spec.ts`, "sheets at 200%: the form scrolls inside the sheet and Save is reachable and
works", `page.goto: net::ERR_ABORTED at /day/…` at line 281, straight after the Add meal sheet closed.

- **Cause:** closing a sheet removes its history entry with a history step a moment later, and that step cancelled the
  page load the test had already started. The other tests in that file wait with `sheetHistorySettled()`; this one
  did not. Same cause as the Preferences reload failure of 8 Dec. The release did not change how sheets use history.
- **Reproduced** on the release build (`/v1/version` answered `a7575abff143`, local Supabase): the unchanged test 20
  times gave 19 passed and **1 failed**, with the same error at the same line. With the wait, 20 times: **20 passed**.
- **Fix (`0c1e378`, tests only):** the same wait before that page load, and before the seven other page loads or
  reloads that follow a closing sheet (`history`, `launch-review`, `redesign-first-pass`, `today-pass`, three in
  `today`). The five changed files on the normal server: 42 passed; `launch-review.spec.ts` on the typed-review server:
  4 passed. No app code changed between `5d6e699` and `0c1e378`.
- An earlier local reproduction attempt gave 20 failures that are **not** results: this machine had restarted and the
  local server and database were down, so no test could create its account. Docker, Supabase and the app were started
  again before the counts above.

**[Run 73](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48362488273)** (release commit `0c1e378deec24868a15c6d2c253e234883405749`, push at 17:30 UTC). Every step passed:

| Step | Result | Time (UTC) |
|---|---|---|
| Checks (block publishing) | passed | 17:30 to 18:00 |
| Build on Vercel (not yet published) | passed | 18:01 to 18:03 |
| Hosted checks on the new build | 6 passed, 0 failed, 0 skipped | 18:03 to 18:04 |
| Publish to the beta preview address | passed | 18:04 |
| Hosted checks on the public address | 6 passed, 0 failed, 0 skipped | 18:04 to 18:05 |

| Suite (run 73, GitHub's machine, fresh local Supabase) | Passed | Failed | Skipped |
|---|---|---|---|
| Typecheck, lint | passed | | |
| Rule tests | 140 | 0 | 0 |
| API tests (normal server) | 192 | 0 | 10 |
| Browser tests, phone screen (normal server, 18.9 min) | 374 | 0 | 12 |
| Typed meal review, mock provider | 4 | 0 | 0 |
| API, beta settings (second server) | 10 | 0 | 0 |
| Browser, beta settings and password sign-in (second server) | 63 | 0 | 0 |

The 12 skips need the beta settings, password sign-in or the typed-review server; they ran on the server that has
them, where no skip is allowed.

**The same revision here, alongside run 73** (checkout `0c1e378`; app built from `a7575ab`, whose app code is the
same): browser tests 374 passed, 0 failed, 12 skipped (24.6 min); beta-settings API 10 passed; beta-settings browser
63 passed.

**After publishing:** Vercel reports that https://bloat-preview.vercel.app serves `dpl_7bixPgmfshRCAfaYC1qMn3e6PiUe`
(`bloat-9oeaeqobx-typeshi2.vercel.app`, a preview deployment, not production), and `/v1/version` there answers
`0c1e378deec24868a15c6d2c253e234883405749`. The three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`
(`83fe4da`), unchanged. The six hosted checks (both times): a private screen sends a signed-out visitor to sign in;
Back works; empty forms explain what is missing; the preview opens with no Vercel login; signed-out requests and
direct database calls cannot read or change private records; nobody can create an account and the old test login
answers "not found" (`BLOAT_TEST_LOGIN=0`). Signed-in screens were not checked on the preview: that needs a hosted
test account, which needs your separate approval.

## Full redesign (9 Dec 2026): app code `3e7f306`; release commit `4bc29c7`, published by Preview run 71

Branch `claude/bloat-continuation-9mjd46`. The suites ran on build `92370cc`, whose app code is the same as `3e7f306`:
`92370cc` changed only a review script. Commits after it change only review files, notes and one test (below).

Where it ran:

- Local Supabase in Docker.
- The app on port 3100 (`/v1/version` answered `92370cc111e2`).
- The same build with the gate's settings on port 3200 (beta settings) and port 3300 (password reset, then the typed
  meal review with the mock provider). Mail capture was local only.

None of this ran on a real phone, in Safari, or with a screen reader. The Preview workflow ran the same suites again
on the release commit before publishing ("In the workflow", below).

| Suite | Result on `92370cc` (app code `3e7f306`) |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 4 warnings (all in lines unchanged since `ce9dca4`) |
| Rule tests | 140 passed (16 files) |
| API tests | 192 passed, 0 failed, 10 skipped (they run only on the beta-settings server) |
| Browser tests, phone (Pixel 7) | 372 passed, **1 failed**, 12 skipped (19.6 min) |
| Beta-settings API checks (port 3200) | 10 passed |
| Beta-settings browser checks (port 3200, the seven gate files) | 62 passed, 0 failed, 0 skipped |
| Password reset (port 3300) | 1 passed |
| Typed meal review, mock provider (port 3300, `launch-review.spec.ts`) | 4 passed, 0 skipped |

The 12 skipped browser tests each ran, and passed, on the server they need:

- 7 that need the beta-settings server.
- 4 that need the typed-review server.
- 1 that needs the password-reset server.

**The one browser failure** was `mutations.spec.ts`, "Add ingredients to an earlier meal on the recall screen (Pro), a
server failure is shown, nothing changes, and the same button then saves". After a simulated refused save, the test
looked for the button "Save and next". This pass changed that button to the adapted Save button, which reads "Retry"
after a failure, as every other logging save already does. The test was updated to accept "Save and next" or
"Retry", the same change as the other logging saves. No app code changed. Rerun of that group on the same build: 3
passed (save and refresh, failure then Retry, double tap).

**Preferences reload** (`mobile-review.spec.ts`, "Tracking setup and Preferences show saved choices after refresh"):

- **Original failure**, kept as it happened: on `75e5f91`, 8 Dec, in the full browser run, `page.reload` was cancelled
  (`net::ERR_ABORTED`) straight after a save in the Food preferences sheet.
- **Evidence:** closing a sheet removes its history entry with `history.back()` a moment later
  (`src/lib/client/nav.ts`), and a page load started before that step is cancelled by it. This is the same race that
  cancelled 4 of 20 loads in other sheet tests on 29 Nov. The other sheet tests wait for that step
  (`tests/e2e/sheet-history.ts`); this test did not. No file for You or Preferences changed since `ce9dca4`.
- **Fix:** the test now waits for the sheet's history step before reloading, as the other sheet tests do. The app was
  not changed: the step takes a fraction of a second, and only an automated reload starts that soon.
- **Reruns**, reported separately from the original failure, on build `92370cc`, one test at a time as in the suite:
  - The test as it is now, 20 times: **20 passed**.
  - The test exactly as it was on `75e5f91` (without the wait), 20 times, as a reproduction attempt: **19 passed, 1
    failed**. The failure was the same error at the same line: `page.reload: net::ERR_ABORTED; maybe frame was
    detached?` straight after the sheet closed. The cause is confirmed.

**Other checks** (review scripts in `docs/review/2026-12-09-redesign/`; values, video and pictures on build `3e7f306`, the
layout check on `92370cc`, the same app code):

- `values.cjs`, chart values against the page's own API reply: 11 passed, 0 failed.
- `walk-video.cjs`, the review video: both saves answered 201 from the real server. Take 1's first save was refused by
  a simulated failure, labelled on screen, then saved with Retry.
- `screens.cjs`: 166 pictures, no errors (one earlier attempt stopped on a cancelled page load after a sheet closed;
  the script now waits for the sheet's history step, as the tests do).
- `widths.cjs`, layout from 320 to 1440 px wide: 17 pages at 320, 360, 390, 430, 768, 1024, 1280 and 1440 px in
  light, and at 360 and 1280 px in dark, with the phone's reduce-motion setting on. It checks four things on each:
  sideways scrolling, controls left under the bar at the end of the page, a visible ring on the first 12 keyboard
  stops, and no running animation.
  - First run: 800 passed, 20 failed. Both causes were in the check itself, not the app:
    - On Observations, "Change habits" sits inside the closed "How comparisons work" section. It is laid out but not
      shown, and the last visible control ends 26 px above the bar.
    - On the doctor report, keyboard focus on a date field's calendar button shows the browser's own thin black ring.
      The page cannot read that ring (a picture confirms it is there), and it is not the app's green ring.
  - After the check learned both cases: **820 passed, 0 failed**.
  - The date-field ring is listed as a small follow-up in the review.

**In the workflow** ([Preview run 71](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/48251090035), release
commit `4bc29c7`, 9 Dec 07:19 to 07:55 UTC). This ran on GitHub's machine, with a fresh local Supabase and the same
build on two servers. It is CI, not a phone. Every step passed:

| Suite | Passed | Failed | Skipped |
|---|---|---|---|
| Typecheck, lint | passed | | |
| Rule tests | 140 | 0 | 0 |
| API tests (normal server) | 192 | 0 | 10 |
| Browser tests, phone screen (normal server) | 373 | 0 | 12 |
| Typed meal review and episode outcomes (mock provider) | passed | | |
| API, beta settings (second server) | 10 | 0 | 0 |
| Browser, beta settings and password sign-in (second server) | 62 | 0 | 0 |

- The skips are the same expected ones as locally. Each skipped test ran on the server that has its settings, where
  the workflow allows no skip.
- 373 browser passes here against 372 locally: the recall test that failed locally passes with the corrected test.

**Hosted** (account-free `@smoke` checks; no hosted account was made):

- On the new deployment before publishing: 6 passed, 0 failed, 0 skipped.
- On https://bloat-preview.vercel.app after the switch: 6 passed, 0 failed, 0 skipped.
- The workflow and this session both read `/v1/version` there as `4bc29c78a1b22ef72f73be3e9b61a5377ee82894`.
- Signed-in screens were not checked on the preview, because that needs a hosted test account (separate approval).

## Today pass (8 Dec 2026): build `75e5f91`, local only, not published

Branch `claude/bloat-today-pass`: the tested publishing build `ce9dca4`, with the 21st.dev first pass merged in (`9568cc4`), then the Today card (`42330f5`) and two small fixes (`75e5f91`). Notes commits after `75e5f91` change no code.

Where it ran:

- Local Supabase in Docker.
- The app built from `75e5f91` on port 3100 (`/v1/version` answered `75e5f91fba45`).
- The beta-settings server on port 3200 and the password-reset server on port 3300, both the same build with the gate's settings. Mail capture was local only.

Nothing here ran in CI, on the hosted preview, on a real phone or with a screen reader. Screens, video and what each check covers: `docs/review/2026-12-08-today/REVIEW.md`.

| Suite | Result on `75e5f91` |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 4 warnings (unchanged lines) |
| Rule tests | 140 passed |
| API tests | 192 passed, 0 failed, 10 skipped (beta-server only). `tests/api/slice-bd-pro.test.ts` (Q53/Q177) passed and is identical to `ce9dca4` |
| Browser tests, phone (Pixel 7) | 371 passed, **1 failed**, 12 skipped |
| New Today pass checks (`tests/e2e/today-pass.spec.ts`, included above) | 9 passed |
| Beta-settings API checks (port 3200) | 10 passed |
| Beta-settings browser checks (port 3200, the seven gate files) | 62 passed, 0 failed, 0 skipped |
| Password reset (port 3300) | 1 passed |

The 12 skipped browser tests are:

- 7 that run only on the beta-settings server (they passed there).
- 1 that runs only on the password-reset server (it passed there).
- 4 in `launch-review.spec.ts`, which run only against the typed-review mock server (`BLOAT_TYPED_REVIEW_E2E=1`), as on `ce9dca4`.

The one browser failure is `mobile-review.spec.ts`, "Tracking setup and Preferences show saved choices after refresh". `page.reload()` was cut off ("net::ERR_ABORTED; maybe frame was detached?") straight after a save in You. Run again on its own on the same build, it passed 5 times out of 5. No file for You or Preferences changed since `ce9dca4`. It is recorded as a failure, not explained away. The likely cause is a timing race between the test's reload and the page's own refresh after saving.

What the 9 new checks cover, all through the browser against the real local API and the database:

- **Change strength.** The sheet opens straight on the scale. One reading is stored (201). The number, the ribbon's words and "Highest today" change after the server's reply. Focus goes back to the card. The new value survives a refresh. The database holds "5,8".
- **It's gone.** The episode gets an end time in the database. The card says "Ended at" and offers I feel bloated again.
- **Change strength, server failure (simulated).** The chosen strength stays selected and nothing is stored. Retry then saves once.
- **Change strength, lost reply (simulated).** Check save status finds the reading and does not store it twice.
- **Empty day.** The logging actions come before the day. No bloating so far stores one `day_marks` row and survives a refresh. A simulated failure stores nothing, and the next tap saves.
- **Bottom bar.** At 390 × 844 it leaves every control reachable, both during an episode and on an empty day. The first screen shows the number, then the ribbon, then the actions, all above the bar.
- **200% text on a 320 px screen.** No sideways scrolling, nothing in the card cut off, every control reachable.
- **Reduce motion.** No animation runs on the card after a save.

Older Today checks were changed only where the layout moved. The ribbon is now in the card, so they no longer open Day details. The card now has its own buttons, and the Day summary became the card's supporting line. Files: `core.spec.ts`, `mobile-review.spec.ts`, `today.spec.ts`.

## 21st.dev redesign, first pass (8 Dec 2026): build `c1fdf29`, local only, not published

Recorded on branch `claude/bloat-21st-redesign` (built on `2f680cb`, before the publishing branch moved on to `ce9dca4`); brought onto `ce9dca4` by the Today pass of 8 Dec (section above).

Branch `claude/bloat-21st-redesign`. Local Supabase in Docker (reset before the runs); app built from `c1fdf29` on port 3100;
beta-settings server (same build, same settings as below) on port 3200; password-reset server (same build) on port 3300, local
mail capture only. Nothing here ran in CI, on the hosted preview, on a real phone or with a screen reader. Details and the
component-by-component checks: `docs/review/2026-12-08-21st/REVIEW.md`.

| Suite | Result on `c1fdf29` |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 5 warnings (unchanged) |
| Rule tests | 126 passed |
| API tests | 183 passed, **1 failed**, 10 skipped (beta-server only) |
| Browser tests, phone (Pixel 7) | 353 passed, 0 failed, 8 skipped (7 beta-server only, 1 password-reset only), 0 flaky |
| Redesign tests (included above) | 10 passed |
| Beta-settings API checks (port 3200) | 10 passed |
| Beta-settings browser checks (port 3200, the seven gate files) | 65 passed, 0 skipped |
| Password reset (port 3300) | 1 passed |

The API failure is `tests/api/slice-bd-pro.test.ts` (Q177, quarterly snapshot after 90 days of Pro). It fails the same way on a
clean build of `58eee4b` (no server, API, rule or database file changed since). Cause: the test checks at day 91 of a three-month
Pro purchase; bought on 8 Dec, three calendar months end after exactly 90 days, so Pro has correctly ended and Your journey is
refused (day 89 allowed, days 90 and 91 refused, checked directly). The test depends on the date; the app is right. Not changed.

Earlier on 8 Dec, an in-progress build between `f660f2b` and `91fc627` gave 348 passed, 3 failed, 8 skipped in the browser suite;
the three (Save strength name after saving, History too wide at 200% zoom and larger text, a timing gap in the "session runs out"
test) were fixed before `c1fdf29`.

## Codex continuation (1 Dec 2026): candidate `f332331`

[Draft pull request #1](https://github.com/bhakharvraj1129-sketch/bloat/pull/1) ·
[GitHub checks, run 33](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46625490402).
The pull request ran the checks with synthetic accounts and skipped the deployment jobs.
It passed typecheck, lint (0 errors, 5 warnings) and the build.

| Suite | Passed | Failed | Skipped |
|---|---:|---:|---:|
| Rule tests | 133 | 0 | 0 |
| API, normal settings | 184 | 0 | 10 |
| Browser, phone | 345 | 0 | 8 |
| API, beta settings | 10 | 0 | 0 |
| Browser, beta settings and password sign-in | 65 | 0 | 0 |

[Publishing run 34](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46630070981) repeated the results in the table, then passed six account-free
smoke tests on the new Vercel deployment and six again on the public alias after publication.
The public endpoint and Vercel alias both reported `dpl_DPTXKL4xgwnwvP7aJ9ZZ7pSwG1xr`. Signed-in hosted tests, physical
phones, screen readers and the disabled password-reset flow were not tested on this release.

The normal API skips are covered by the beta API suite. The normal browser skips include the
beta-only tests and the separately gated password-reset test.

- [Run 32](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46620435735) on `c9b0503`:
  typecheck, lint and build passed, with 133 rule tests and 184 API tests passing (10 beta-only API
  tests skipped). Both corrected Today tests passed. The phone suite had 344 passed, 1 failed and
  8 skipped. The session-expiry failure showed a correct sign-in redirect after cookies were removed
  while Today was still loading. The test had expected that redirect only after submitting the
  next save. Candidate `f332331` waits for the background request, edits the activity form, expires
  the session and then checks that the save itself returns 401 and redirects to the correct path.
- [Run 31](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46615715094) on `7fb65a5`:
  typecheck, lint and build passed, with 133 rule tests and 184 API tests passing (10 beta-only API
  tests skipped). The phone suite had 343 passed, 2 failed and 8 skipped. The two failures were Today
  tests with mismatched fixtures: one asked a Free account for a Pro-only chart, and the other asked
  an empty account for a table of entries. Commit `c9b0503` corrects both fixtures. Local browser
  checks with stubbed responses passed for keyboard focus and Free/Pro access, including the exact
  text and table when a Pro account hides charts. The beta settings suites did not run in run 31.
- Local: typecheck and build passed (79 pages generated). Lint and 133 rule tests also passed on
  the preceding candidate `90a4332`. GitHub reran them on `7fb65a5`.
- Local browser with stubbed API responses: verified sticky Save, the time-edit discard prompt,
  centered save confirmation and the morning review at 320, 390, and 1280 px. Captured the
  fixed-clock Today view at 2:35 pm and checked the Now marker against the displayed readings.
- Local Docker ran out of disk space unpacking Supabase's Postgres image. GitHub ran the local
  database-backed suites on its runner. The full database-backed screenshot gallery was not regenerated.
- D44 compatibility on 1 Dec: a read-only schema check confirmed the hosted `bloat-test` database
  has no preferred-name column. On the candidate's app code, synthetic browser responses without
  the column rendered "Hey there". The profile handler with a synthetic profile lacking the column
  prepared the existing settings update for units and Hide charts and refused a name with
  `NAME_NOT_AVAILABLE`. The earlier real local database check on `58eee4b` is recorded below.
- Run 28 on `703878f` stopped at one API test. Its three-month mock Pro plan had expired by the
  fixed quarterly snapshot request. Commit `1115e0f` uses an active annual mock plan, asserts that
  the snapshot request succeeds, and sends a fixed-date expiry event for the downgrade checks.

## Approved design integrated into the app (30 Nov to 1 Dec 2026): candidate `58eee4b`, local only, not published

Branch `claude/bloat-continuation-9mjd46`. Local Supabase stack in Docker; app built from `58eee4b` and served on port 3100;
the beta-settings server is the same build with `BLOAT_AI_PROVIDER=off`, `BLOAT_OFF_FEATURES=learn_library,daily_cards,experiments_habit,experiments_swap`,
`BLOAT_SIGN_IN_METHOD=password` on port 3200; the password-reset server is the same build with `BLOAT_SIGN_IN_METHOD=password BLOAT_PASSWORD_RESET=1`
on port 3300 (local mail capture only; nothing sent outside). Nothing here ran in CI, on the hosted preview, on a real phone or with a screen reader.

| Suite | Result on `58eee4b` |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 5 warnings (unused names in older files) |
| Rule tests | 126 passed |
| API tests | 184 passed, 0 failed, 10 skipped (the 10 run only on the beta-settings server) |
| Browser tests, phone (Pixel 7) | 343 passed, 0 failed, 8 skipped (7 run only on the beta-settings server, 1 only on the password-reset server) |
| Beta-settings API checks (port 3200) | 10 passed |
| Beta-settings browser checks (port 3200, the seven gate files) | 65 passed, 0 skipped |
| Password reset (port 3300) | 1 passed |

Also checked by hand on `58eee4b`: without the `preferred_name` column (renamed away locally, then restored), the state reports
`name_available: false`, a name save is refused with `NAME_NOT_AVAILABLE`, and other settings still save (DECISIONS.md choice 45).

How the earlier runs went (not hidden): a full run on `7ae02be` gave 333 passed, 7 failed, 7 skipped. The seven were fixed before `58eee4b`:
two real app defects (food groups marked by hand after a failed check were sent under the wrong field name and refused; screens wider than
the phone at 200% zoom and larger text on Today and History), one lost motion response (the strength "pick"), the ribbon not marking "no
bloating so far", and three tests still written for the old screens (History's list is now one of three views; the Log button opens the log
chooser). A Balloons swipe test touched the floating tab bar after the card grew; it now centres the card first, as a finger would.

## Complete prototype and the agreed missing features (30 Nov 2026): local results, branch `claude/bloat-continuation-9mjd46`, not published

Kept apart, as asked: prototype checks are not app tests, and nothing here ran in CI, on the hosted preview, on a real phone or with a screen reader.

**Prototype checks** (`docs/review/2026-11-30-complete/proto/scripts/walk.cjs`, desktop Chromium at phone and computer sizes): **48 passed, 0 failed.** They check outcomes in the prototype's own state: nothing counts as saved before the pretend server answers, a double tap saves once, failed and lost saves, Check save status, the unsaved-changes check, the suspicion leaves comparisons unchanged, by-hand food groups store only what was marked, the AI flow saves the meal first and keeps answers apart, AI failure and spending limit, camera denied, the photo dish check, sign-in errors that reveal nothing, password reset through the simulated mailbox, an expired session returning to History, setup never preticked and resumed, Balloons, Hide charts, Reduce motion, dark and the computer layout. Recording run (phone size): 47 passed (the computer-layout check is not in the recording).

**App tests, local stack** (Supabase in Docker, app built from the working tree, served on port 3100; a second server from the same build with password sign-in and `BLOAT_PASSWORD_RESET=1` on port 3200):
- New API tests: `tests/api/food-groups.test.ts` (6), `tests/api/suspicion.test.ts` (4), `tests/api/preferred-name.test.ts` (2): **12 passed.**
- Full API suite: **182 passed, 0 failed, 10 skipped** (the 10 run only against the beta-settings server).
- Rule tests: **126 passed** (13 files), including the new D30 exposure test.
- Browser tests on the normal server: `today`, `mutations`, `core`, `email-code`, `navigation`, `time-edits`: **258 passed, 0 failed**; `beta.spec.ts`: 6 passed.
- Browser tests on the beta-settings server: `acceptance-round`, `interface-review`, `chart-preference`: passed (26 in total with `beta.spec.ts`); one failure was `beta.spec.ts`'s "control" test, which expects a server with nothing switched off and is not meant for that server (it passes on the normal server above).
- New browser test `tests/e2e/password-reset.spec.ts` (local mail capture, port 3200): **1 passed**, after two fixes it found (see DECISIONS choice 43).
- Typecheck clean; lint 0 errors, 5 warnings, all in files this round did not change.

**Not done:** real email delivery (no sender yet, D45), real AI (no key, D46), the hosted database change (D44), CI, the hosted preview, real phones, Safari, Firefox and screen readers.

## Integrated candidate, second verification round (29 Nov 2026): local results, branch `patterns-charts`, not published

**Final candidate: commit `04c3fa7`** (app code last changed in `296a7ac`; `04c3fa7` changes one test). Built from that commit (`/v1/version` answered `04c3fa739124`). Two servers from the same build: normal (port 3100) and beta settings (port 3200: AI off, Learn, daily cards and experiments off, password sign-in). Local Supabase reset before the final runs (local only). Chromium only (Pixel 7 emulation); Firefox and WebKit are not installed here. Playwright retries are 0 (none configured); traces kept for any failure.

**Final complete runs on `04c3fa7`:**

| Run | Tests | Passed | Failed | Skipped | Retried | Not run | Notes |
|---|---|---|---|---|---|---|---|
| Typecheck | all | all | 0 | | | | |
| Lint | all | all | 0 | | | | 0 errors, 5 warnings in files this work did not change; review scripts linted as Node CommonJS |
| Rule tests | 125 | 125 | 0 | 0 | 0 | 0 | 5 new (`build-name.test.ts`) |
| API, normal | 180 | 170 | 0 | 10 | 0 | 0 | The 10 are beta-only |
| API, beta settings | 10 | 10 | 0 | 0 | 0 | 0 | |
| **Full browser suite, normal** | **350** | **343** | **0** | **7** | **0** | **0** | The 7 need the beta settings or password sign-in and run in the next row |
| **Browser, complete beta-settings set** | **65** | **65** | **0** | **0** | **0** | **0** | The gate's 41, Balloons 5, experience 19 |

**Earlier runs this round (kept, in order):**

| Run | Commit | Settings | Tests | Passed | Failed | Skipped | Not run | What happened |
|---|---|---|---|---|---|---|---|---|
| Experience file, first | working tree | normal | 19 | 16 | 3 | 0 | 0 | Three test-data mistakes (History lists days from the account's start); tests corrected |
| Full browser suite | `296a7ac` | normal | 350 | 342 | 1 | 7 | 0 | The new page-load test expected the new offline helper to control the first page within 10 s |
| Beta set | `296a7ac` | beta | 65 | 64 | 1 | 0 | 0 | Same test |
| Experience file | test fixed (uncommitted) | normal | 19 | 19 | 0 | 0 | 0 | |
| Every file before and including experience | test fixed (uncommitted) | normal | 74 | 72 | 0 | 2 | 0 | Then committed as `04c3fa7` |
| Sheet-close probe, old wait | `ba312bc` build | normal | 20 loads | 16 | 4 cancelled | | | Root cause of net::ERR_ABORTED reproduced |
| Sheet-close probe, new wait | same | normal | 20 loads | 20 | 0 | | | |
| First-visit probes | `ba312bc` build | normal, beta, under CPU load | 170 loads | 170 | 0 | | | First visit, repeat visit, service worker blocked: no cancelled load |

**Correction to the first round:** its last full run was not a clean pass. It had **341** tests (not 340; it included the new 195 px test): 333 passed, 1 failed, 6 skipped, 1 not run (the beta-only password-forms test, in the same in-order group after the failure); only targeted reruns passed after it. The two runs before it: 340 tests, 320 passed, 1 failed, 6 skipped, 13 not run; then 330 passed, 1 failed, 6 skipped, 3 not run.

**Navigation flake, root cause proven:** closing a sheet removes its history entry with history.back() a moment later; a page load the test started before that step finished was cancelled (net::ERR_ABORTED). The old test wait (dialog gone + network idle) did not cover it, because "network idle" returns at once on a page that is already idle. Fix: tests wait for that observable state (`tests/e2e/sheet-history.ts`), in three tests; a 300 ms pause in `beta.spec.ts` was replaced the same way. The earlier service-worker explanation was wrong and its extra wait was removed. A person cannot act inside that window; the app's own navigation already waits (`sheetsSettled()`).

**Large text (simulations, not real browser zoom or a phone's text setting):** checked with a 195 x 422 CSS px viewport and with the root text doubled on a 390 px window. Before: with doubled text the bar's words collided, Today, History, the calendar header, Possible triggers, Your journey and the weekly report were wider than the window; at 195 px Today with records overflowed, the bar showed only the current tab's word and the calendar's cells were unreadable. After: no screen wider than the window in either mode, every tab's word visible, the calendar a list of dated days where seven columns do not fit (`experience.spec.ts`; `boards/5-large-text-before-after.png`).

**Update and install:** the version answer is never stored (`Cache-Control: no-store`) and names the build (Vercel's deployment id on hosted builds, proven by the naming rule's unit tests, not on a real deployment); failed, offline, non-JSON, empty and "local" answers give no notice; the notice waits while a sheet is open; Reload checked again at the tap kept the page for a sheet opened and for a save started after the notice appeared; it never reloaded by itself; Later is final for that build on that page (fake clock). Install: the browser's prompt **simulated** in the test, accepted and dismissed, hides the card for good; no real installation. Sign-out: the offline helper held only public files, sign-out emptied it, and the next account saw only its own records.

**Performance** (median of 3, gzip as received, local server; "own" = Next.js prefetching blocked; "slow" = Chromium throttled to 1.6 Mbps / 750 kbps / 150 ms with a 4x slower CPU; a desktop profile, not a phone; the run-to-run spread was about 10%):

| Screen | Own script, before → now (KB) | Prefetched for the tab bar, before → now (KB) | Time to content, slow profile, before → now (ms) |
|---|---|---|---|
| Start page | 287 → 285 | 25 → 22 | 2528 → 2447 |
| Today | 275 → 269 | 247 → 260 | 3816 → 3724 |
| History | 442 → 438 | 53 → 65 | 3980 → 3918 |
| Possible triggers | 443 → 346 | 54 → 158 | 4226 → 3622 |
| Your journey | 432 → 463 | 68 → 51 | 4648 → 4344 |
| Weekly report | 431 → 462 | 70 → 54 | 4225 → 4335 |
| You | 409 → 411 | 180 → 182 | 4080 → 4109 |

Possible triggers no longer needs the chart library itself (its prefetch now fetches History's charts ahead instead). Your journey and the weekly report carry about 31 KB more of their own: the update, offline and install code every signed-in screen now has (about 11 KB), fixed wording used by the balloon rows (about 11 KB) and Motion's core for the doughnut (about 8 KB). Two avoidable loads were removed before this measurement: Balloons' drag code now loads only with Balloons, and the balloon rows left the Balloons file (Journey and the report were 479 and 478 KB before that).

**Not performed:** real browser zoom, a phone's own text size, real phones, screen readers, Firefox, WebKit, installing the app, the update notice against a real new deployment, printing, copy and download in a browser test, anything hosted.

## Integrated review candidate: charts, motion and app experience (29 Nov 2026): local results, branch `patterns-charts`, not published

DECISIONS.md choice 39 (and 38 for Balloons). Candidate commit: see PROGRESS.md. Local stack only (local Supabase, a production build on port 3100, the beta-settings server on 3200 from the same build), synthetic disposable accounts only; nothing was published, no shared address moved, no hosted Supabase project, participant account or bloat-tester touched. Browser checks are Chromium emulation (a Pixel 7 and other sizes); Firefox and WebKit are not installed on this machine. Automated accessibility checks are not a screen-reader test.

| Check | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|
| Typecheck, lint | all | 0 | | Lint: 0 errors, 5 warnings in files this work did not change (the review scripts in `docs/review/` are now left out of lint: they are plain Node tooling) |
| Rule tests (`pnpm test`) | 120 | 0 | 0 | Includes the banned-words scan over the new screen text |
| API tests, normal server | 170 | 0 | 10 | The 10 are the beta checks, run on the second server; `privacy.test.ts` 9 of 9 on its own (earlier run) |
| API, beta settings | 10 | 0 | 0 | |
| Browser tests, normal server (full suite, final candidate) | 333 | 1 | 6 | 341 tests in 19 files (corrected from 340; 1 more did not run, see below); 10 new in `experience.spec.ts`. Not a clean pass. The failure: the drawers check stopped at its first page load (`net::ERR_ABORTED`, test timing, the known flake of 29 Nov); 1 more (password forms, beta-only) did not run after it. The 6 skipped need the beta settings or password sign-in and ran on the second server. See the next row |
| Interface review again, after tightening its sign-in helper (wait until the offline helper is fully active) | 13 | 0 | 1 | The drawers check alone first: 10 of 10. The skipped one is the password-forms check; on the beta server the same file: 14 of 14 |
| Browser, beta settings and password sign-in | 56 | 0 | 0 | The gate's 41, the 5 Balloons tests and the 10 experience tests (the gate now runs the last two files too) |

**Found and fixed while testing (real problems, not test timing):**
- The Reduce motion setting was not read before the first paint: the key was imported into server code from a client-only module and came out undefined. Caught by the new experience test; the key now lives in `src/lib/motion.ts`.
- History's "Open <date>" link under the chart was 20 px tall (the interface review requires 24 px); now 44 px.
- At 200% zoom on a phone (195 px), History (the average card, the chosen-day panel, the day list, the calendar header), You, the weekly report and a day were wider than the screen, and Today's week strip, add tiles and Your journey's figures overlapped; the Journey trend's week labels overlapped. All fixed; a new test checks every main screen at 195 px without phone emulation (which had hidden the problem by widening the page).

**Tests changed for the new design (assertions kept, not weakened):** `charts.spec.ts` (History now opens on the chart and the calendar is behind the switch; the chosen day; the doughnut's three counts must add up to its total; the balloon rows; Hide charts keeps the numbers as text; bars are counted without the chosen-day outline); `interface-review.spec.ts` (the keyboard test switches to Calendar and back by arrow keys before using the month buttons).

**Earlier runs of the day, for the record:** two API tests (`photo-cleanup`, AI spending alerts) failed once on both this candidate and the published code: the admin view returns only the newest 50 founder alerts and many local runs had filled it. After resetting the local database (local only) both passed. One full browser run stopped at the 20 px link above (13 tests in the same in-order group did not run); the next stopped at the keyboard test above (3 did not run); both files then passed on both servers.

**Looked at in real screenshots** (synthetic account with 40 days, a whole empty week, late reviews and three worth-watching habits; `docs/review/2026-11-29-candidate/boards/`): Today, History (chart and calendar), Possible triggers, Your journey, the weekly report and You at 390 px light and dark, 320 px, 1280 px light and dark, and 200% zoom. Walkthrough video (27 s, `docs/review/2026-11-29-candidate/walkthrough.mp4`): opening, a lost reply recovered with "Check save status", the saved toast, History's switch and chosen day, swiping three Balloons, dark and device themes.

**Script size and speed** (gzip as the browser receives it, including what Next.js prefetches for the tab bar; time until the screen's content shows; median of 3, local server, same machine): published code `b6f38b2` → candidate. Start page 313 → 310 KB, 227 → 187 ms. Today 522 → 539 KB, 931 → 933 ms. History 495 → 518 KB, 428 → 429 ms. Possible triggers 505 → 519 KB, 974 → 956 ms. Your journey 501 → 515 KB, 992 → 971 ms. Weekly report 502 → 517 KB, 964 → 967 ms. You 589 → 602 KB, 970 → 968 ms. About 13 to 23 KB more on signed-in screens (mostly the Balloons card with swiping, about 15 KB, and the new chart pieces, fetched ahead for the tab bar); time to content unchanged within noise. Measured on the build before the last zoom fixes, which changed CSS classes only. Limits: one machine, a local server, no network throttling, no real phone.

**Not performed:** real phones, screen readers, Firefox, WebKit, installing the app on a phone, the update notice against a real new deployment, and anything hosted (nothing was published).

## Balloons on Possible triggers (29 Nov 2026): local results, branch `patterns-charts`, not published

DECISIONS.md choice 38. Code commit `6715e94`, test fixes `c84f90b` and `5668752` (the interface-review fix below). Local stack (local Supabase, a production build on port 3100, the beta-settings server on 3200 from the same build), synthetic accounts only; nothing was published and no shared address or Supabase project was touched. Browser checks are Chromium emulation of a Pixel 7 and other sizes, not real phones; automated checks are not a screen-reader test.

| Check | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|
| Rule tests (`pnpm test`) | 120 | 0 | 0 | 13 new in `tests/unit/balloons.test.ts`: area proportional to the average on one fixed scale (a pair's width ratio squared equals its averages' ratio), equal averages equal, small averages not enlarged, zero has no area, missing is never zero, five halves results, "Usually with" only from the server's pairs, deck order, the screen-reader summary, the waiting wording (14 is not a promise), no banned or causal words |
| Typecheck, lint | all | 0 | | Lint: 0 errors; 5 warnings, all in files this work did not touch |
| API tests, normal server | 170 | 0 | 10 | The 10 skipped are the beta checks, run on the second server; `privacy.test.ts` 9 of 9 on its own |
| API, beta settings (second server) | 10 | 0 | 0 | |
| Browser tests, normal server (full suite, second run) | 324 | 0 | 7 | 5 new in `tests/e2e/balloons.spec.ts`; `charts.spec.ts` now checks the balloons instead of the old bars. The 7 skipped need the beta settings or password sign-in |
| Browser, beta settings and password sign-in (second server) | 46 | 0 | 0 | The gate's 41 plus the 5 Balloons tests (experiments off: no experiment link on any card). Run again after the last test fix (`5668752`): 46 of 46 |
| Interface review on the normal server, after its fix (whole file, once more) | 13 | 0 | 1 | The skipped one is the password-forms check, which runs on the beta server |

**Two flaky tests found and fixed (test timing only; the app was right both times):**
- First full run: 323 passed, 1 failed: `pin-field.spec.ts` "leaving the screen drops a pending answer". Alone it failed in 2 of 22 runs. Cause: the tests typed in the first milliseconds after You appeared, before the field listened, so no lookup started and the held answer never came. Fix (`c84f90b`): wait for the screen to settle and for the lookup to start. After: 20 of 20 runs passed (80 test runs), then the full suite above.
- Beta server, first run: 44 passed, 1 failed: `interface-review.spec.ts` "drawers at 320 px in dark" (`net::ERR_ABORTED` on going to Today), 3 of 10 alone; later also once on the normal server. Causes: the test started a page load at a moment when another one was under way, either while the offline helper (service worker) took control on the first visit, or right after closing a sheet, which also steps the browser history back. Fix: the test waits until the helper is in control and until a closed sheet has gone and the page has settled. After: 0 of 25 failed (15 on the normal server, 10 on the beta server), then the two sets below.

**Looked at in real screenshots (the screen with 16 logged days, and with synthetic results for edge cases):** 320, 390, 768, 1024 and 1440 px; dark at 390 and 1280; 200% zoom on a phone (195 px of width) and on a computer. No sideways scrolling and no page errors at any size. Fixed after looking: at 195 px the second balloon was cut off (the balloons now wrap onto two rows and keep their size), the card's tag covered its name, and list names broke mid-word; on computers the fixed line was printed twice. Edge cases drawn correctly: 10.0 at full size, 0.0 as a labelled dashed outline, equal 4.3 and 4.3 the same size on one card and across cards, 0.4 kept small with its number above, and each halves result in words.

**Interactions checked (tests):** one card at a time; previous and next; the position; arrow keys with a visible focus ring; a sideways touch swipe moves a card and an up-and-down swipe scrolls the page and keeps the card; the list picks a card and marks it current; "Show as a table" has every item; the grid on a computer; Hide charts shows the same numbers as text and no balloons; a Free account gets the Pro screen and the API answers 403; reduce motion puts the next card in place at once.

**Chart system previews (local branch `chart-previews`, synthetic data):** History, Your journey, a day and the weekly report at 390 and 1280 px, dark, 320 px and 200% zoom: no sideways scrolling, no page errors. Checked: the chosen day shows without hovering and previous moves it; the switch shows the calendar and hides the chart; every History control is reached with Tab and shows a 3 px focus ring; the doughnut's screen-reader label gives the period, the total and the three counts (22 + 3 + 5 = 30). Fixed after looking: a cramped chosen-day panel at 320 px, repeated "not confirmed" wording, overlapping hour and date labels at small widths.

**Not performed:** real phones, screen readers, hosted checks (nothing was published).

## Outside review checked and fixed, interface review, stronger gate (28 Nov 2026): run 26, deployment `dpl_DnksGeN4cRVvviFHtwyeAW1vQwdL`

Published revision `96c31defb82148d43645cd916df16db969d921b7` on `https://bloat-preview.vercel.app` and the branch address (15:04 UTC). Preview variables unchanged. The three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`), read back from Vercel after the run.

| Check | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|
| GitHub run 26: rule tests | 107 | 0 | 0 | Clean checkout and empty database |
| GitHub run 26: API tests, normal server | 170 | 0 | 10 | The 10 skipped are the round's checks, run on the second server |
| GitHub run 26: browser tests, normal server | 319 | 0 | 7 | The 7 skipped need the beta settings or password sign-in, run on the second server |
| GitHub run 26: API, beta settings (second server, new) | 10 | 0 | 0 | |
| GitHub run 26: browser, beta settings and password sign-in (second server, new) | 41 | 0 | 0 | Includes the interface review and the password forms; "No beta check may be skipped" passed |
| GitHub run 26: typecheck, lint, Vercel build, account-free live checks before and after publishing | all | 0 | | |
| Tested = deployed | | | | Both preview addresses on `dpl_DnksGeN4cRVvviFHtwyeAW1vQwdL`; all 234 repository files Vercel lists are byte-identical to `96c31de`, 25 of the 37 files changed since run 25 among them; Vercel lists 497 of 719 files |
| Core hosted suite | 16 | 0 | 0 | Disposable accounts marked `synthetic_test_run = 2026-11-28-run26` |
| `beta-candidate.spec.ts` and `motion.spec.ts` | 8 | 0 | 0 | Includes the password change and the PIN lookup in its new form (POST body; the old address form answers 404 or 405) |
| `reported-fixes.spec.ts` | 1 | 0 | 0 | With a fresh Pro test account (the used one deleted through the app and made again, same marker) |
| `charts.spec.ts` | 3 | 0 | 0 | New: a record from three days ago to yesterday is listed on the middle day with 24 hours and drawn in its day picture (finding 1, live) |
| Cleanup: 10 accounts deleted through the app | 10 | 0 | | Each answered "deleted"; the same sign-in was refused (401) straight after; the one-off password file destroyed |
| Read-only check of `bloat-test` after the cleanup | | | | For the 10 tracked IDs: 0 accounts, 0 identities, sessions or refresh tokens, 0 rows in all 48 tables with a user column, 0 stored files; 0 accounts with a test-run marker; `bloat-tester` unchanged (1 meal, 1 bloating record, 2 readings, 1 report, same sign-in times and password hash); the 5 participant accounts unchanged by the check (the same IDs, sign-in and update times as the read-only snapshot taken just before it; that snapshot differed from the morning's, because a participant account was signed in to during the day, not by this session); 9 accounts in all, as before |

**Not performed:** real phones and screen readers.

## Outside review checked and fixed, interface review, stronger gate (28 Nov 2026): local results before run 26

DECISIONS.md choice 37. The outside review of app commit `0bfa329` reported four findings from isolated source-level checks. Each was first reproduced on the real local app (local Supabase, real HTTP, a real browser), with a test that failed on the unchanged code; then fixed. None was disproved or already fixed. Local stack, synthetic accounts only; a normal server (port 3100) and a second server from the same build with the preview's beta settings (port 3200: AI off; Learn, daily cards and experiments off; password sign-in).

| Finding | Reproduced on the old code | After the fix |
|---|---|---|
| 1. A record from Monday night to Wednesday morning missing from Tuesday's list | `tests/api/day-span.test.ts`: 3 of 4 failed (Tuesday's list empty while its summary counted 24 hours; 25 hours on the autumn clock-change day; a record ending exactly at midnight listed on the next day with 0 minutes). The open and unknown-end check already passed | 4 of 4, and the day and record API tests 38 of 38. Browser: Tuesday lists it as "Mon Nov 9, 10:00 pm – Wed Nov 11, 2:00 am" and draws it across the whole day |
| 2. Hide charts carrying over between accounts | `tests/e2e/chart-preference.spec.ts` (account switches signed in through the password form, same tab, no reload): B's day picture hidden after A (who hid charts) signed out; A's late answer switched B's charts on; after a temporary loading failure charts never came back. The failed-save check already passed | 4 of 4 on the password server three times (12 of 12); the settings save checks still pass |
| 3. PIN code lookup race | `tests/e2e/pin-field.spec.ts`, all 4 failed: the older Gujarat answer replaced the newer Karnataka one; a cleared field still got Gujarat; a state picked by hand (Kerala) was overwritten; after leaving You, Gujarat was saved | 4 of 4 twice; the PIN code is in neither the profile nor the browser's storage; the old address form answers 404 or 405 |
| 4. Day picture across clock changes | `tests/e2e/charts.spec.ts`: on 1 Nov 2026 (New York) the 1:05 am reading sat before its own record's start (drawn backwards); on 8 Mar 2026 a one-hour record was drawn two hours long | 7 of 7 chart checks twice; times in the repeated hour say "before" or "after the clocks went back" |

Interface review (new `tests/e2e/interface-review.spec.ts`; browser emulation, not a real phone or screen reader): a crawl of every main screen at 320 px and 412 px, light and dark, reduced motion, populated Pro and new account (names, fit, 24 px targets, text contrast, page errors, running animations); every in-app link followed and Back pressed; widths 320 to 1280; chart controls by keyboard; 200% zoom on the chart screens; drawers at 320 px in dark; the password forms. It found, and these were fixed: the tab bar's Log button trapped the phone's Back on Today (regression test in `navigation.spec.ts` failed first); radio groups ignored arrow keys; the selected price option's per-month text at 1.49:1; checkboxes squeezed to 13 px beside long labels at 320 px; sign-in field problems in red without an icon; "Search state or union territorys". Two first failures were the review's own mistakes (a link check that did not wait for its click, an account not dated back), corrected in the test.

Final candidate, the publishing gate's own commands, run locally (14:30 UTC):

| Suite | Passed | Failed | Skipped |
|---|---|---|---|
| Type check and lint | passed (lint: 0 errors, the same 5 old warnings) | | |
| Rule tests | 107 | 0 | 0 |
| API tests (normal server) | 170 | 0 | 10 (the round's checks, run below) |
| Browser tests (normal server) | 319 | 0 | 7 (need the beta settings or password sign-in, run below) |
| API, beta settings (second server) | 10 | 0 | 0 |
| Browser, beta settings and password sign-in (second server) | 41 | 0 | 0 |
| Live checks `tests/hosted/charts.spec.ts` against the second server | 3 | 0 | 0 (including the new middle-day check) |

**Not performed:** real phones and screen readers. The checklist (`docs/beta/real-phone-checklist.md`) now includes this round's items (7.5 to 7.8, 8.6 to 8.8).

## Charts, graphs and pattern diagrams (28 Nov 2026): run 25, deployment `dpl_7aBmbLFDaUjXm6WBcfqWm2XKDKG1`

Published revision `0bfa3291e224ff64bf45bf16f8f0d61d2ed11306` on `https://bloat-preview.vercel.app` and the branch address (10:27 UTC). Preview variables unchanged. The three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`), read back from Vercel after the run.

| Check | Passed | Failed | Notes |
|---|---|---|---|
| GitHub run 25 | Typecheck, lint, rule tests, API tests, browser tests (phone screen), the Vercel build, the account-free live checks before and after publishing | 0 | Clean checkout and empty database. The round's checks and the password form are skipped there, not passed |
| Tested = deployed | | | Both preview addresses on `dpl_7aBmbLFDaUjXm6WBcfqWm2XKDKG1`; all 235 repository files Vercel lists are byte-identical to `0bfa329`, 16 of the 22 files changed since run 24 among them; Vercel lists 497 of 713 files |
| Core hosted suite, 16 checks | 16 | 0 | Disposable accounts marked `synthetic_test_run = 2026-11-28-run25` |
| `tests/hosted/beta-candidate.spec.ts` and `tests/hosted/motion.spec.ts`, 8 checks | 8 | 0 | Includes the password change and the start page's sample phone, try-it sample, slider and step cards |
| `tests/hosted/reported-fixes.spec.ts`, 1 check | 1 | 0 | With a fresh Pro test account (the used one deleted through the app and made again, same marker) |
| `tests/hosted/charts.spec.ts` (new), 2 checks | 2 | 0 | On the live build: the How it works diagram (14 sample days, "6.0 − 3.0 = +3.0", "not proof that the habit caused anything"); with the Pro test account, the day at a glance draws today's entries and its table lists the meal; History's daily chart and month calendar show, today labelled "Highest logged 4, not confirmed", and its table says "Not yet confirmed"; ticking Hide charts in You hides the calendar, the daily chart and the day picture while the 7-day average and the entries stay; unticking brings them back |
| Cleanup: 10 accounts deleted through the app | 10 | 0 | Each answered "deleted"; the same sign-in was refused (401) straight after; the one-off password file destroyed |
| Read-only check of `bloat-test` after the cleanup | | | 0 accounts by ID or address, 0 with a test-run marker, 0 identities, sessions or refresh tokens, 0 rows in all 48 tables with a user column, 0 stored files; `bloat-tester` unchanged (1 meal, 1 bloating record, 2 readings, 1 report, same sign-in times and password hash); the 5 participant accounts unchanged (the same IDs, sign-in and update times as the read-only snapshot taken before the run); 9 accounts in all, as before |

**Not performed:** real phones and screen readers (browser emulation only).

## Charts, graphs and pattern diagrams (28 Nov 2026): local results before run 25

DECISIONS.md choice 36: one chart kit (details on hover or tap, a table one tap away, keys, Hide charts everywhere), a month calendar in History, labelled average bars and the halves check in Patterns, the weekly trend, how the days finished, bloating by hour, your usual and medicine changes as before-and-after, habit meters in the weekly report, a 24-hour picture of one day (Pro), and a drawn "How a comparison works" diagram. Local stack, synthetic accounts only, the normal server on port 3100 and the round's server on port 3200 (AI off, the round's switches, password sign-in).

| Suite | Result |
|---|---|
| Type check and lint | Passed (lint: 0 errors, the same 5 old warnings; none in the chart files) |
| Rule tests | 107 passed (including no banned phrase in any screen text; the new chart files were also checked against the 16 banned phrases directly: none) |
| API tests | 165 passed, 10 skipped (the round's checks, run below); no server code changed |
| API, the round's checks (second server) | 10 passed |
| Browser tests, new file `tests/e2e/charts.spec.ts` | 4 of 4: with 14 days logged through the real API, Patterns shows the with-and-without bars (7.0 on 7 days, 2.0 on 7 days) and "Both halves point the same way."; Your journey shows the weekly trend, how the days finished (Confirmed 14) and its table; with Hide charts the charts go and every number stays as text; History's month calendar labels each day ("Bloat Score 6", "Bloat Score 3, late review" with the small clock), its table opens and closes, pointing at a bar shows "Confirmed" and tapping it names the day with "Open this day"; the day at a glance draws the day's entries with a table for Pro and is not offered on Free; the How it works diagram has 14 sample days and "6.0 − 3.0 = +3.0". First run: 3 of 4, because the check pointed at the chart while it was below the screen; it now points at a real bar |
| Browser tests, full run | **296 passed**, 4 skipped (the round's checks and the password form, run below), 0 failed; then again on the final build after the polish below: **296 passed**, 4 skipped, 0 failed |
| Browser, second server (the round's 3 checks, 13 motion checks, 4 chart checks) | First 19 of 20: the start page's day story check ("Day done." after scrolling) failed 1 time in 3 on this server. Cause, measured: just after loading, the story can still be its short, unscripted height (1,397px instead of 3,020px), and the check worked out where to scroll from that first measurement; scrolled to the story's real end, "Day done." showed 6 times in 6. The page was not changed; the check now measures the story again before each scroll: 10 of 10 there and 5 of 5 on the normal server, then 20 of 20, and 40 of 40 on the final build (each check twice) |
| The new live check `tests/hosted/charts.spec.ts`, run against the second server | 2 of 2 on a fresh Pro account and again on one with earlier entries (the second try first found two identical sample meals and was made to take the first) |
| Looked at on a phone screen, light and dark | Every chart; fixed from the pictures: tied busiest hours are all named; the hour axis no longer cut off; late reviews in the calendar carry a small clock; the bars' scale lines up; the day timeline's times no longer wrap; the weekly trend's week labels are evenly spaced with the latest named (Oct 26 and Nov 16 had been dropped); exercise on the day timeline uses a neutral colour, not a Bloat Score colour, and every mark is in its key; the tick in the diagram's last note keeps its size. Also fixed: a not-yet-confirmed day is read out as "not confirmed" once, not twice; if saving Hide charts fails, the charts come back |

**Not performed:** real phones and screen readers (browser emulation only).

## Animated start page, before and after, flip cards (28 Nov 2026): run 24, deployment `dpl_9ZxDR1j2tSNyrWqDRtqT1RB6CV9C`

Published revision `0fc6d119f2994a19b5ba0fe7c8ab6cbc4c259346` on `https://bloat-preview.vercel.app` and the branch address (05:59 UTC). Preview variables unchanged. The three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`), read back from Vercel after the run. Run 23 (`40be915`) did not publish: it failed twice on two tests that break in the hour after midnight in New York (below); nothing from it went out.

| Check | Passed | Failed | Notes |
|---|---|---|---|
| GitHub run 24 | Typecheck, lint, rule tests, API tests, browser tests (phone screen), the Vercel build, the account-free live checks before and after publishing | 0 | Clean checkout and empty database. The round's checks and the password form are skipped there, not passed |
| Tested = deployed | | | Both preview addresses on `dpl_9ZxDR1j2tSNyrWqDRtqT1RB6CV9C`; all 231 repository files Vercel lists are byte-identical to `0fc6d11`, 19 of the 27 files changed since run 22 among them; Vercel lists 496 of 707 files |
| Core hosted suite, 16 checks | 16 | 0 | Disposable accounts marked `synthetic_test_run = 2026-11-28-run24` |
| `tests/hosted/beta-candidate.spec.ts`, 4 checks | 4 | 0 | Includes the password change |
| `tests/hosted/motion.spec.ts`, 4 checks (1 new) | 4 | 0 | New: on the live start page the sample phone plays and Pause stops the ticker, the try-it sample confirms and makes no request, the slider moves by keyboard, a step card flips, the day story is there. First try: 6 of 7 across the two files, because the start-page check still looked for run 22's headline marker; then the new check found the sample phone waiting off screen (it plays only while on screen, and the invite-only page puts it lower); both checks were corrected, not the app, then 4 of 4 |
| `tests/hosted/reported-fixes.spec.ts`, 1 check | 1 | 0 | With a fresh Pro test account (the used one deleted through the app and made again, same marker) |
| Cleanup: 10 accounts deleted through the app | 10 | 0 | Each answered "deleted"; the same sign-in was refused (401) straight after; the one-off password file destroyed |
| Read-only check of `bloat-test` after the cleanup | | | 0 accounts by ID or address, 0 with a test-run marker, 0 identities, sessions or refresh tokens, 0 rows in all 48 tables with a user column, 0 stored files; `bloat-tester` unchanged (1 meal, 1 bloating record, 2 readings, 1 report, same sign-in times and password hash); the 5 participant accounts unchanged by the check (one had signed in earlier that morning, before the check; the same IDs, sign-in and update times before and after it); 9 accounts in all, as before. The database tool returned three temporary 502 errors before this read-only check went through |

**Not performed:** real phones and screen readers (browser emulation only); swipe, drag and scroll feel on a real touch screen.

## Animated start page and in-app responses (28 Nov 2026): local results before run 23

DECISIONS.md choice 35: the start page as a story you can play with (floating header and progress line, word-by-word headline, self-playing sample phone with a pause button, ticker, try-it sample, day scroll story, animated feature cards, promise, steps, questions) and a deliberate response from every control in the app (tab pill, chip tick, number pick, week fill, arrow nudge, theme cross-fade, smooth folded list). Local stack, synthetic accounts only.

| Suite | Result |
|---|---|
| Type check and lint | Passed (lint: 0 errors, the same 5 old warnings) |
| Rule tests | 107 passed (including no banned phrase in any screen text) |
| API tests | 165 passed, 10 skipped (the round's checks, run below); no server code changed |
| API, the round's checks (second server) | 10 passed |
| Browser tests, first full run | 286 passed, 4 skipped, 1 failed: the reduce-motion check still looked for the old headline marker, which the word-by-word headline replaced. The check was updated (it now also checks the ticker, the sample phone's still state, no pause button and the day story as a list) |
| Browser tests, full run on the final build | **291 passed**, 4 skipped (the round's checks and the password form, run below). New (`tests/e2e/motion.spec.ts`): the sample phone plays and "Pause animation" stops the phone, ticker and dot pattern; the try-it sample uses the real scale, fills in, says nothing was saved or sent, and makes no request; the day story moves with the scroll from "Morning review." to "Day done."; the questions open one at a time and the medical answer links to When to get medical help; in the app the active tab has its pill, a chosen chip shows its tick, a picked number settles, logged days fill in |
| Browser, second server with the preview's settings (AI off, the round's switches, password sign-in) | First 14 of 15: the day story stopped short of night on the invite-only page. Cause: it measured its position once, and the invite-only label and the pause button changed the height above it afterwards. Fixed: the story works out its position from where it really is on every scroll, and the other scroll effects measure again when the page changes height. Then 30 of 30 (the round's 3 checks and the 12 motion checks, each run twice); on the normal server the motion, accessibility, core and navigation files 46 of 46 |
| Start page on a phone and a laptop | No sideways scrolling, no errors in the browser console, no request to any other site (the page loads nothing from outside); sun and moon stay above the words; recorded on video |
| Added after run 23 was started: before-and-after slider and flip cards | Motion file 12 of 12 (new: the slider moves by keyboard and reports how much record is shown; a step card shows its details before flipping and turns over on Enter); accessibility and core files 21 of 21 (no sideways scrolling, nothing cut off at 200% zoom, readable filled buttons in both themes, nothing fetched from other sites); second server 16 of 16 (the round's 3 checks and the 13 motion checks). One local run first failed every signed-in check at sign-in because the local database had stopped with a worker restart; after restarting it, all passed |
| Run 23 on GitHub (not published) | Failed twice, each time on one check that breaks in the first hour after midnight in New York (the test accounts' zone), when GitHub ran it: attempt 1 at 00:01 ("Hide today's card": the day turned between hiding the card and reading today's card), attempt 2 at 00:20 ("Edit the times of a bloating record": the record started 50 minutes earlier, which was yesterday, and the check looked on today's page). Not app faults; nothing was published. The second check now opens the day its record started on |
| Full browser suite run inside that hour (00:28 to 00:41 New York) | **292 passed**, 4 skipped, 0 failed, on the final build with the slider, the flip cards and the fixed check |

**Not performed:** real phones and screen readers (browser emulation only); swipe and scroll feel on a real touch screen.

## Motion and design pass (28 Nov 2026): run 22, deployment `dpl_FCsJjMaBkxJ87uNHu8tKyK8MUvGK`

Published revision `7953a6af42e37e87adccc5e065e7cc1a5beb692f` on `https://bloat-preview.vercel.app` and the branch address (00:25 UTC). Preview variables unchanged. The three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`), read back from Vercel after the run.

| Check | Passed | Failed | Notes |
|---|---|---|---|
| GitHub run 22 | Typecheck, lint, rule tests, API tests, browser tests (phone screen), the Vercel build, the account-free live checks before and after publishing | 0 | Clean checkout and empty database. The round's checks and the password form are skipped there (they need a server with the round's settings), not passed |
| Tested = deployed | | | Both preview addresses on `dpl_FCsJjMaBkxJ87uNHu8tKyK8MUvGK`; all 228 repository files Vercel lists are byte-identical to `7953a6a`, 44 of the 56 files changed since run 21 among them; Vercel lists 495 of 698 files |
| Core hosted suite, 16 checks | 16 | 0 | Disposable accounts marked `synthetic_test_run = 2026-11-27-run22` |
| `tests/hosted/beta-candidate.spec.ts`, 4 checks | 4 | 0 | Includes the password change through the new form |
| `tests/hosted/motion.spec.ts` (new), 3 checks | 3 | 0 | On the live build: the PIN lookup answers (380001 gives Gujarat and Ahmadabad, 999999 is 404, 012345 is 422), so its data file is in Vercel's server bundle; in You, 560001 shows "Bengaluru Urban, Karnataka", saves Karnataka, keeps it after a reload, and the PIN code is not in the saved profile; Add meal opens a 250ms bottom sheet with focus inside, and Save ends with "Meal saved.", a tick and the polite live region; the start page's sections end fully visible after scrolling |
| `tests/hosted/reported-fixes.spec.ts` (account in India, phone in Los Angeles), 1 check | 1 | 0 | Run with a fresh Pro test account: the one the suite had set up was deleted through the app and made again (same marker), as in run 21 |
| Cleanup: 10 accounts deleted through the app (9 roles, and the first Pro test account earlier) | 10 | 0 | Each answered "deleted"; the same sign-in was refused (401) straight after; the one-off password file destroyed |
| Read-only check of `bloat-test` after the cleanup | | | 0 accounts by ID or address, 0 with a test-run marker, 0 identities, sessions or refresh tokens, 0 rows in all 48 tables with a user column, 0 stored files; `bloat-tester` unchanged (1 meal, 1 bloating record, 2 readings, 1 report, same sign-in times and password hash); the 5 participant accounts unchanged by the check (same IDs, sign-in and update times before and after); 9 accounts in all, as before |

**Not performed:** real phones and screen readers (browser emulation only); swipe-to-close by touch.

## Motion and design pass (27 to 28 Nov 2026): local results before run 22

The owner's motion and design spec (DECISIONS.md choice 34): press feedback, loaders, toasts with a tick, Vaul bottom sheets, page glide, page skeletons, smooth lists, Recharts charts, count-up numbers, searchable state and time zone pickers, PIN code to state for India, gentle form errors, and the start page's hero and scroll reveals. Local stack, synthetic accounts only. The hosted results follow under run 22 once it is published.

| Suite | Result |
|---|---|
| Type check and lint | Passed (lint: 0 errors, the same 5 old warnings) |
| Rule tests | 107 passed |
| API tests | 165 passed, 10 skipped (the round's checks, run below). New: the PIN code lookup (a known PIN gives the listed state and the city, including the merged union territory and the Andaman and Nicobar Islands; an unknown PIN is 404 with a plain next step; a malformed one is 422; signed-in only) |
| API, the round's checks (second server) | 10 passed, plus the 3 PIN checks again |
| Browser tests, first full run | 282 passed, 4 skipped, **5 failed**. Two were real: when a sheet opened, keyboard focus stayed behind it (the new Vaul sheets do not move focus unless asked); fixed by turning on its focus-on-open, as the old sheets did. One more (the phone's Back button after closing a sheet with Escape left an extra history step) passed once focus moved into the sheet, and passed 3 runs of the whole navigation file in a row (42 of 42). Two were mistakes in the new tests (the built stylesheet writes 120ms as .12s; "Your days" appears twice on History); the tests were corrected, not the app |
| Browser tests, full rerun on the fixed build | **287 passed**, 4 skipped (the round's checks and the password form, run below). New (`tests/e2e/motion.spec.ts`): a pressed button shrinks to 0.97 at once and the timing tokens are 120, 150, 250 and 400ms; a sheet slides in over 250ms and a save ends with a tick and a toast inside the polite live region; with reduce motion on, the sheet, the start page's hero and its pattern do not animate; a slow History shows a skeleton and "Loading history", then the page; India: a wrong PIN gets a message under the field, 380001 shows "Ahmadabad, Gujarat" and saves Gujarat, and the PIN code is not in the saved profile; the History chart draws its bars and keeps its text alternative; the start page's sections end fully visible after scrolling. Updated: the saved notices are now toasts; setup and You use the searchable pickers |
| Browser, second server with the preview's settings (AI off, the round's switches, password sign-in) | 11 passed: the round's 3 checks and all 8 motion checks, including the password form (a short password and a mismatch each get a message under their field) |
| PIN data in the server bundle | The route's traced files include `india-pincode`'s data file (`pincodes.json.gz`) and its package link, so Vercel's build can read it; checked live after publishing |

**Not performed:** real phones and screen readers (browser emulation only). Swipe-to-close was not tested by automation.

## Owner's answers D33 to D35 and the state list (27 Nov 2026): run 21, deployment `dpl_9Gxh4m9E7Pf4d3nqvDoRnauck6R9`

Published revision `c91169c128b7936e900747ef0c2226eb9c524c25` on `https://bloat-preview.vercel.app` and the branch address (17:35 UTC). Preview variables unchanged. The three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`).

| Check | Passed | Failed | Notes |
|---|---|---|---|
| GitHub run 21, from its log | Typecheck, lint, rule tests, API tests, browser 280 (3 skipped), the account-free live checks before and after publishing | 0 | Clean checkout and empty database. **Skipped there, not passed:** the round's 10 API and 3 browser checks (run locally against the second server) |
| Tested = deployed | | | Both preview addresses on `dpl_9Gxh4m9E7Pf4d3nqvDoRnauck6R9`; all 220 repository files Vercel lists are byte-identical to `c91169c`, 28 of the 45 files changed since run 20 among them; Vercel lists 493 of 672 files |
| Core hosted suite, 16 checks | 16 | 0 | Disposable accounts marked `synthetic_test_run = 2026-11-27-run21` |
| `tests/hosted/beta-candidate.spec.ts`, 4 checks | 4 | 0 | |
| `tests/hosted/reported-fixes.spec.ts` (account in India, phone in Los Angeles), 1 check | 1 | 0 | Includes the day screen naming the zone ("India time (Kolkata)") on the live site. It needs a fresh account with Pro: the first two tries used accounts the suite had already set up (409 "already set up") or one without Pro (Patterns showed the Pro page). The used Pro test account was deleted through the app and made again fresh (same marker); then it passed. Not a product defect |
| Live screens with the fresh test account | | | You shows "State or union territory (optional)" as a list; "Gujarat" chosen and still there after a reload; the zone reads "India time (Kolkata)"; Change time zone offers names and "My time zone isn't listed"; About shows "Who we are" |
| Cleanup: 9 accounts deleted through the app (the 8 standard roles and one extra India account; the first Pro test account was deleted earlier the same way) | 10 | 0 | Each answered "deleted"; the same sign-in was refused (401) straight after; the one-off password file destroyed |
| Read-only check of `bloat-test` after the cleanup | | | 0 accounts by ID or address, 0 with a test-run marker, 0 identities, sessions or refresh tokens, 0 rows in all 48 tables with a user column, 0 stored files; `bloat-tester` unchanged (1 meal, 1 bloating record, 2 readings, 1 report, same sign-in times and password hash); the 5 participant accounts unchanged by the check (same IDs, sign-in and update times before and after) |

**Not performed:** real phones and screen readers (browser emulation only).

### Local results (D33 to D35 and the state list)

Changes: the two consent sentences say Bloat Buddy and existing accounts confirm them once (D33); "Who we are" on About (D34); the state or province and the time zone are chosen from lists of names; zone names instead of IDs; "in You" instead of "in Me"; plain consent dates (DECISIONS.md choice 32). Local stack, synthetic accounts only.

| Suite | Result |
|---|---|
| Type check and lint | Passed (lint: 0 errors, the same 5 old warnings) |
| Rule tests | 107 passed |
| API tests | 162 passed, 10 skipped (the round's checks, run below). New: the renamed consent sentences are asked once of an account that agreed to the old wording, Terms is not asked again, and both agreements stay in the record; the state is accepted only from the country's list, saved as listed, and can be changed or cleared. The first full run had 1 failure in the AI spending-limit test (Q190, Q191): the local database had collected 53 founder alerts over two days of runs, and the founder list shows the latest 50, so this month's budget alerts were no longer listed. After resetting the local database (synthetic data only) it passed with the rest. CI starts from an empty database |
| API, the round's checks (second server) | 10 passed |
| Browser tests | 278 passed, 3 skipped (the round's checks), 2 failed: both checked the old consent date format ("Withdrawn 2026-11-27"). They now expect the plain date and that no raw date or version code is shown; re-run: 4 of 4 passed. New: setup and You choose the state and time zone by name (57 state options for the US, zone names, "My time zone isn't listed"), and You shows them by name; the renamed sentences card on Today |
| Browser, the round's checks (second server) | 3 passed |

## Design v2, "Bloat Buddy" (27 Nov 2026): run 20, deployment `dpl_7DidTdSjyyaiPWeW52ER3docj8dm`

Published revision `3120a2643f88a23c529418aeed466f5337ab2c8b` on `https://bloat-preview.vercel.app` and the branch address (12:36 UTC). Preview variables unchanged (the round's settings). The three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`).

| Check | Passed | Failed | Notes |
|---|---|---|---|
| GitHub run 20, from its log | Typecheck, lint; rule tests; API tests; browser 278 (3 skipped); the account-free live checks before and after publishing | 0 | Clean checkout, one normal server. **Skipped there, not passed:** the round's 10 API and 3 browser checks (run locally against the second server, below) |
| Tested = deployed | | | Both preview addresses on `dpl_7DidTdSjyyaiPWeW52ER3docj8dm`; all 220 repository files Vercel lists are byte-identical to `3120a26` (SHA-1 of contents), 69 of the 96 files changed since `895a05a` among them; Vercel lists 493 of 667 files, so the rest could not be compared |
| Core hosted suite (`navigation`, `preview`, `signed-in-journey`, `signed-in-navigation`), 16 checks | 16 | 0 | 8 fresh disposable accounts marked `synthetic_test_run = 2026-11-27-run20` |
| `tests/hosted/beta-candidate.spec.ts`, 4 checks | 4 | 0 | The round's settings live: saves say what was saved, Pro test access, experiments not offered, AI and Learn not offered |
| Live screenshots (signed out, and a disposable Pro account in light and dark) | | | Start page shows "Invite-only test" and Sign in; Today shows the new layout and no Experiments shortcut |
| Cleanup: the 8 accounts deleted through the app | 8 | 0 | Each answered "deleted"; the same sign-in was refused (401) straight after; the one-off password file destroyed |
| Read-only check of `bloat-test` after the cleanup | | | 0 accounts by ID or address, 0 with a test-run marker, 0 identities, sessions or refresh tokens, 0 rows for them in all 48 tables with a user column, 0 stored files; `bloat-tester` unchanged (1 meal, 1 bloating record, 2 readings, 1 report, same sign-in times and password hash); the 5 participant accounts unchanged by the checks (same IDs, sign-in and update times before and after) |

**Not performed:** real phones and screen readers (browser emulation only).

### Local results

The owner's redesign (DECISIONS.md choice 31): new name, logo, colour, light and dark themes, start page, bottom bar with a log button, Today, and the Patterns card before anything is compared. Local stack, synthetic accounts only, the normal server on port 3100 and a second server on port 3200 with this round's settings (`BLOAT_AI_PROVIDER=off`, `BLOAT_OFF_FEATURES=learn_library,daily_cards,experiments_habit,experiments_swap`).

| Suite | Result |
|---|---|
| Type check and lint | Passed (lint: 0 errors, 5 warnings, all present before) |
| Rule tests | 107 passed |
| API tests (normal server) | 160 passed, 10 skipped (the round's checks, which need the second server). New: `tests/api/redesign.test.ts`, 3 passed (the week list is Monday first, sends no score and fills in a day only once something is logged, "No bloating so far today" included; Patterns sends real confirmed-day counts to Pro and nothing to Free) |
| API, the round's checks (`acceptance-round.test.ts`, second server) | 10 passed |
| Browser tests on a phone screen (normal server) | 277 passed, 3 skipped (the round's checks), 1 failed: the 200% zoom check counted screen-reader-only text (the week strip's day names and the log button's name, clipped to 1px on purpose) as "text cut off". The check now skips only text that is screen-reader-only by design; re-run: 9 of 9 passed in that file |
| Browser, the round's checks (`acceptance-round.spec.ts`, second server) | 3 passed |

Tests changed with the layout, none removed or loosened: the start page check looks for the "Patterns in your records" card instead of the old Free/Pro table row; the bottom bar lists Today, History, Log bloating, Patterns, You; Today is found by its "How are you feeling?" heading; T3 now checks that nothing (no figure, no "?") is shown before anything is logged and that "0 out of 10" is read and shown after "No bloating so far today". The phone layout test now checks text contrast on every filled button and link in **both** themes (12 screen visits instead of 6) and the two theme colours. New browser checks: the log button from another screen (opens Log bloating, then Bloating now once one is open; the address goes back to `/today`), the week strip, "It's gone", the Appearance switch (applies at once, kept after a reload, cleared by "Same as device") and the Patterns progress card with the folded list.

**Not performed:** real phones and screen readers (browser emulation only), and the hosted checks, which follow the publishing run.

## Participant accounts (27 Nov 2026): run 19, deployment `dpl_2QsTiDKAVFB4NaQr99RVjTtAGdvt`

Run 19 was started by hand on the publishing branch to apply the extended Pro test list. It built `9cb6ee3` (app code identical to the accepted `35c947b`) and passed every step: typecheck, lint, rule, API and browser tests on a clean checkout (the round's server-specific checks skipped there, as in run 18), the 6 signed-out live checks before and after publishing. All 221 repository files Vercel lists for the deployment (86 app files among them) are byte-identical to `9cb6ee3`.

| Check, on the live site | Result |
|---|---|
| Each of the 5 participant addresses checked before creating anything | None existed; all 5 created (confirmed, one identity each, marked as participants) |
| Each participant account: sign in once with its temporary password | 5 of 5 signed in |
| `/v1/me/state` | 5 of 5: plan Pro; not yet set up (`onboarded: false`, as intended: testers set up their own account and give their own consents) |
| Experiments, Learn, daily cards, the AI recalled-meals offer | 5 of 5: each answered 404 "not available" |
| Sign out, then the same sign-in again | 5 of 5 signed out; refused afterwards (401) |
| Read-only check of `bloat-test` afterwards | 0 open sessions and 0 live refresh tokens for the participants; no profile, entitlement or consent rows (nothing written by the check); 9 users (4 earlier, 5 participants); 0 test-run accounts; `bloat-tester` unchanged |

The check set each participant account's "last sign-in" time. No password or token was printed.

## First invited acceptance round (27 Nov 2026): commit `35c947b`

The owner's decisions: experiments off, Pro test access without payment, made-up data only. Changes: experiments switched off on every screen and route (choice 29), the Pro page's wording for Pro given for testing (A1, Pro page), and no "save your usual dishes" suggestion while AI is off (choice 30). Synthetic `@example.com` accounts on the local stack.

**Where each beta-specific check ran.** The round's checks were run locally and live; in CI they were skipped. They are not CI passes.

| Check | Local | CI (GitHub run 18, from its log) | Live (deployed candidate) |
|---|---|---|---|
| `tests/api/acceptance-round.test.ts` (10 checks) | Passed 10 of 10 against a second local server with the round's settings (7 failed on `da4bb77`) | **Skipped** (log: "10 tests, 10 skipped"): CI runs one normal server | Not run: these call the local stack |
| `tests/e2e/acceptance-round.spec.ts` (3 checks) | Passed 3 of 3 against the second local server (2 failed on `da4bb77`) | **Skipped** (log: "3 skipped") | Not run |
| `tests/hosted/beta-candidate.spec.ts` (4 checks) | Passed 4 of 4 against a local server with password sign-in and the round's settings | **Not part of CI** (CI runs only the 6 signed-out live checks) | Passed 4 of 4, run from this session with synthetic accounts |
| Core signed-in hosted suite (16 checks) | | **Not part of CI** | Passed 16 of 16, run from this session |
| Rule tests for the switches and the dish suggestion (`tests/unit/beta.test.ts`), and `tests/e2e/beta.spec.ts` (switched-off screens with the state answer changed in the browser; A1 and its Pro page) | Passed | Passed, within rule 107, browser 274 (they need no special server) | |

### Hosted, signed in (the deployed candidate, run 18)

Published revision `35c947bb1dc0c059a57e16db25a9f2221c3affb0`, Vercel deployment `dpl_LxVJ6VzoY4iswtpfhy78kN3B76jj` (made 27 Nov 06:56 UTC), on `https://bloat-preview.vercel.app` and the branch address. Preview variables: `BLOAT_AI_PROVIDER=off`, `BLOAT_OFF_FEATURES=learn_library,daily_cards,experiments_habit,experiments_swap`, `BLOAT_TEST_LOGIN=0`, `BLOAT_BILLING_PROVIDER=mock`. The three main addresses still serve `83fe4da`. 8 synthetic accounts made for the run (`@bloat.test`, marked `synthetic_test_run = 2026-11-27`, one password kept in a private file and never printed; the file was destroyed after the cleanup). Made-up entries only; `bloat-tester` not used.

| Check | Passed | Failed | Notes |
|---|---|---|---|
| GitHub run 18 (first attempt), from its log | Typecheck, lint; rule 107; API 157; browser 274; the 6 signed-out live checks before and after publishing | 0 | Clean checkout, one normal server. **Skipped there, not passed:** the round's 10 API checks and 3 browser checks. The signed-in hosted files are not part of CI. Controls read back; Vercel build; publish 06:58 UTC |
| Tested = deployed | | | Both preview addresses on `dpl_LxVJ6VzoY4iswtpfhy78kN3B76jj`; all 220 repository files Vercel lists are byte-identical to `35c947b` (SHA-1 of contents), 23 of the 29 changed files among them; the other 6 sit in folders Vercel lists only partly |
| Core hosted suite (`navigation`, `preview`, `signed-in-journey`, `signed-in-navigation`), 16 checks | 16 | 0 | |
| `tests/hosted/beta-candidate.spec.ts`, 4 checks | 4 | 0 | First attempt. Check 4 is new: Pro test access says there is no subscription (You and the Pro page; entitlement status "none"); experiment routes and an experiment answer in a review refused ("not available"); no link to experiments on Today, History, Possible triggers or Your journey; a direct visit says Not available; no "save your usual dishes" suggestion; Possible triggers, Your journey, History, health background, bowel and exercise logs, Keep an eye on it and the doctor report work; the start page lists neither experiments nor the ingredient check |
| Cleanup: the 8 accounts deleted through the app | 8 | 0 | Each answered "deleted"; the same sign-in was refused (401) straight after |
| Read-only check of `bloat-test` after the cleanup | | | 0 accounts by ID or address, 0 with a test-run marker, 0 identities, sessions or refresh tokens, 0 profiles, meals, bloating, bowel or exercise records, reports, share links, medicines, habit answers or photo rows for them; photo bucket empty; 4 users in all, as before. Experiment tables: 0 rows before the switch and after. `bloat-tester` unchanged: 1 meal, 1 bloating record, 2 strength readings, 1 report, 0 share links, last updated 23 Nov 06:25 UTC, last sign-in 23 Nov 04:23 UTC, same password hash |

**Not performed** (not counted above): real phones; any screen reader; a real AI provider; a backup restore; a tester's own first sign-in (nobody is invited).

### Local: before and after the fix

The round's checks need a server started with the round's settings, so two local servers ran from the same build and database: the normal one (port 3100, nothing switched off) and one with `BLOAT_AI_PROVIDER=off BLOAT_OFF_FEATURES=learn_library,daily_cards,experiments_habit,experiments_swap` (port 3200). The published code `da4bb77` ran the same way on port 3300 for the "before" runs.

| Check | Code | Passed | Failed |
|---|---|---|---|
| `tests/api/acceptance-round.test.ts` (10 checks; an account with a running experiment and typed meals, another with habit records) | Published `da4bb77`, round's settings | 3 (the settings are in place; every experiment route already refused; the other Pro features work) | 7, each at the defect: Today showed the running experiment "No straws"; the review accepted an experiment answer (200, and saved it for 10 Sep); Possible triggers offered "Eat more slowly"; Your journey said "A short experiment can test one pattern at a time."; the weekly report said the experiment was running; Today suggested `save_dishes`; the export then held the extra experiment day |
| The same 10 checks | Fixed, round's settings | 10 | 0 |
| `tests/e2e/acceptance-round.spec.ts` (3 checks, phone-sized browser) | Published `da4bb77`, round's settings | 1 (the other Pro screens open) | 2: a link to `/experiments` on Today; "Habit and food-swap experiments" on the Pro page |
| The same 3 checks | Fixed, round's settings | 3 | 0 |
| A1, Pro page (`tests/e2e/beta.spec.ts`) | Published `da4bb77` | 0 | 1 ("Switched on for testing. There is no subscription, so nothing renews and nothing is charged." not shown on `/upgrade`) |
| The same check | Fixed | 1 | 0 |
| Rule tests (102 before, plus 3 for experiments and 2 for the dish suggestion) | Fixed | 107 | 0 |
| API tests, all files, normal server | Fixed | 157 (10 skipped: the round's checks, which ran against the second server, above) | 0 |
| Browser tests, all files, normal server | Fixed | 274 (3 skipped: the round's checks, above) | 0 |
| The hosted file `tests/hosted/beta-candidate.spec.ts` (4 checks, including the new round check), against a local server with password sign-in and the round's settings | Fixed | 4 | 0 |
| Type check, lint | Fixed | 0 errors (the same 5 old warnings) | |

**On the way (test-side, not app defects):** the first "before" run had two checks that looked at a new field before the real behaviour, and a weekly report asked for an unfinished week; they were reordered and corrected, and the "before" run repeated. The export link in the new API check was first made on the test clock and had expired on the real clock; it is now made on the real clock. In the review walkthrough, the seed accounts were first set up on the real clock with records dated before they existed (an account never shows earlier days), and some seed days had a score lower than a logged reading (the app rightly asked for a correction); both were seed mistakes and were redone.

### Review of the Pro features this round keeps (local, round's settings, phone-sized browser)

Two made-up Pro accounts with 15 days of records on the test clock: one in normal logging (typed meals, two followed habits), one in Keep an eye on it mode (two watched food groups). Screens: Today, Possible triggers, Your journey, the weekly report, the doctor report and its preview, You, Health background, History, a day, the Pro page, the meal sheet. No console errors and no failed requests. Found: the "save your usual dishes" suggestion (fixed, above) and the food-groups gap (D30, not a defect): in normal logging "Ate quickly" became worth watching and every food group stayed at "No usable days yet"; in Keep an eye on it mode "Fizzy drinks" became worth watching.

## Invited beta candidate (27 Nov 2026): published build `da4bb77` (run 17), checked signed in on the hosted preview

Published revision `da4bb7752524758acc8447b9cd96b4910febcc64`, Vercel deployment `dpl_DMcN8fjTd9f99QHXjxA5Rc7uerhR` (made 27 Nov 03:56 UTC), served at `https://bloat-preview.vercel.app` and the branch address. Preview variables for this build: `BLOAT_AI_PROVIDER=off`, `BLOAT_OFF_FEATURES=learn_library,daily_cards`, `BLOAT_TEST_LOGIN=0`, `BLOAT_BILLING_PROVIDER=mock`. The three main addresses still serve `83fe4da`.

### Hosted, signed in (the deployed candidate, 27 Nov)

8 synthetic accounts made for the run in `bloat-test` (addresses ending `@bloat.test`, marked as test-run accounts, one password kept in a private file and never printed; the file was destroyed after the cleanup). Made-up entries only. `bloat-tester` was not used.

| Check | Passed | Failed | Notes |
|---|---|---|---|
| Core hosted suite (`navigation`, `preview`, `signed-in-journey`, `signed-in-navigation`), 16 checks | 16 | 0 | Includes signed-out access, sign-ups off, two accounts unable to see each other's records, the doctor report with sections left out, its share link, exports, Back and sheets |
| Beta check 1 (Free): "Bloating saved.", "Meal saved." and "Activity saved." lines; the empty-time hint with Save off; a habit deleted from the day screen stays deleted after a refresh and is not stored as No; no ingredient check or photo offered; Learn and the AI routes answer "not available" | 1 | 0 | First run |
| Beta check 2 (Free): change the temporary password (a too-short one is refused with "Use at least 10 characters."), the old password then fails, the new one signs in; the sign-in screen's "Forgot your password?" line | 1 (re-run) | 1 (first run) | **First run failed in the test itself**: it looked the first field up by its label, which also contains the field's hint, and timed out. The test now finds the two fields in order; nothing in the app changed. The re-run passed, and put the run's password back so the account could be deleted like the others |
| Beta check 3 (Pro test account): no ingredient check, photo or daily card; three reports shared; deleting yesterday's bloating record revokes the link of the report covering it, which a signed-out visitor then cannot open ("This link no longer works"), while a report not covering that day still opens; that flagged report cannot be shared again (409); correcting another day's time revokes the other report; deleting a medicine revokes a shared doctor report | 1 (re-run) | 0 | Did not run in the first attempt (the checks run in order and stop after a failure); passed in the re-run |
| Cleanup: the 8 accounts deleted through the app (You, Delete account, the same request) | 8 | 0 | Each answered "deleted"; the same sign-in was refused (401) straight after |
| Read-only check of `bloat-test` after the cleanup | | | 0 accounts by ID or address, 0 with a test-run marker, 0 sign-in identities, sessions or refresh tokens, 0 profiles, meals, bloating records, reports, share links, medicines, habit answers or photo rows for them; the photo bucket is empty. `bloat-tester` unchanged: 1 meal, 1 bloating record, 2 strength readings, 1 report, 0 share links, last updated 23 Nov 06:25 UTC, last sign-in 23 Nov 04:23 UTC |

### CI and publishing (run 17)

| Check | Where | Result |
|---|---|---|
| GitHub run 17 (first attempt) | CI and live | **All passed**: typecheck, lint, rule, API and browser tests on a clean checkout; controls read back; Vercel build; the 6 signed-out live checks on the new build, then publish, then the same 6 on the public address (finished 03:59 UTC) |
| Tested = deployed | Vercel | Both preview addresses on `dpl_DMcN8fjTd9f99QHXjxA5Rc7uerhR`; all 216 repository files Vercel lists for it are byte-identical to `da4bb77` (SHA-1 of contents). 26 of the 37 changed files are among them; the other 11 (the You and Pro screens and nine routes) sit in folders Vercel lists only partly, so they were not compared one by one |

### Local (synthetic `@example.com` accounts)

| Check | Code | Passed | Failed |
|---|---|---|---|
| New R2 checks in `tests/api/report-staleness.test.ts` (1 control, 6 kinds of change), with the 8 R1 checks | Before the fix (`0ffc99a`) | 9 (the R2 control and the 8 R1 checks) | 6, each at the defect (medicine deleted, test deleted, health background changed, lactose details changed, family history changed, context answers changed) |
| The same 15 checks | Fixed | 15 | 0 |
| New X1 check `tests/api/export-complete.test.ts` | Before the fix (the server running `0ffc99a`) | 0 | 1 (old version label `bloat-export-1`; the file also lacked the four tables, seen directly in the old server's export) |
| The same check | Fixed | 1 | 0 |
| A1 server check (Pause refused without a subscription, no billing record written), in `tests/api/slice-ef.test.ts` | Before the fix | 0 | 1 ("expected 200 to be 409") |
| The same check | Fixed | 1 | 0 |
| New browser checks `tests/e2e/beta.spec.ts` (AI off for Pro and for Free, Learn and cards off, a control with nothing off, A1 on You) | Before the fix (`0ffc99a`), final version of the checks | 1 (the control) | 4 |
| The same 5 checks | Fixed | 5 | 0 |
| Rule tests (97 before, plus 5 for the switch rule and the password messages) | Fixed | 102 | 0 |
| API tests, all files | Fixed | 157 | 0 |
| Browser tests, all files | Fixed | 272 in the full run, plus 1 re-run alone | 1 in the full run (below) |
| Type check, lint | Fixed | 0 errors (the same 5 old warnings) | |

**On the way:** (1) In the full browser run, the existing export check in `core.spec.ts` failed because it expected the old version label `bloat-export-1`; it was updated to `bloat-export-2` (the change X1 made on purpose) and passed when run again alone; CI then ran the whole suite on a clean checkout and passed. (2) A first version of the beta absence checks also passed on the old code, because it looked before the screen had loaded. The checks now wait for the loaded content first; on the old code they then failed 4 of 5, as they should. (3) Two checks left a page while a closing sheet was still undoing its history entry, which aborted the next navigation; they now wait for the sheet to close.

**Not performed** (not counted above): real phones; any screen reader; a real AI provider; a backup restore; on the hosted preview, the R2 cases other than a deleted medicine, and X1 and A1 (local and CI only).

## History and editing review (26 Nov 2026): local only, not published

*(Later on 26 Nov, with the owner's yes, published by run 16 as `0ffc99a`, deployment `dpl_CoBNVMnW9ivkcLvNRuKc3PML3eks`, finished 20:18 UTC; all 212 repository files Vercel lists for it are byte-identical to `0ffc99a`. Its fixes were checked signed in on the hosted preview on 27 Nov, in build `da4bb77`, above.)*

Fixes R1 (every delete or correction flags the stored reports that used it and revokes their share links) and H1 (habit answers can be deleted), commit `0ffc99a` on `claude/bloat-continuation-9mjd46`. Local stack, synthetic `@example.com` accounts only. Not published: the push to the publishing branch was held back because the owner's yes covered the Today fixes only.

| Check | Where | Passed | Expected failure | Skipped | Failed |
|---|---|---|---|---|---|
| New R1 API checks `tests/api/report-staleness.test.ts` (1 control, 7 kinds of change) | Local, code before the fix (`8ef62e7`) | 1 (the control) | 0 | 0 | 7, each at "report flagged: expected false to be true" (bloating time corrected, bloating deleted, bowel deleted, exercise deleted, habit removed, review changed, meal moved onto a reported day) |
| The same 8 checks | Local, fixed code | 8 | 0 | 0 | 0 |
| New H1 browser check `tests/e2e/history.spec.ts` | Local, code before the fix | 0 | 0 | 0 | 1 (no Delete on a habit) |
| The same check | Local, fixed code | 1 | 0 | 0 | 0 |
| Rule tests | Local, fixed code | 97 | 0 | 0 | 0 |
| API tests, all files | Local, fixed code | 149 | 0 | 0 | 0 |
| Browser tests, all files | Local, fixed code | 268 | 0 | 0 | 0 |
| Type check, lint | Local, fixed code | 0 errors (5 old warnings) | | | |

**On the way:** the first full API run on the fixed code had 1 failure: the weekly-report test labelled Q40 expected a week's report to be reused after a review in that week was changed. Under the plan's rule (B05) a changed review is a correction, so the stored week is now flagged (its snapshot kept exactly as stored) and the next request makes a new one; deleting a meal already worked that way. The test was made stricter, not looser: it still checks that asking again with nothing changed reuses the same snapshot, and now also checks that the stored snapshot is unchanged and flagged after a correction. This choice is recorded in `DECISIONS.md`, choice 25, and can be reversed.

**Not performed:** anything on the hosted preview (not published).

## Today fixes (26 Nov 2026): published build `8ef62e7` (run 15)

Published revision `8ef62e71c97310ac0ac332fad3287ee0f95a5e22`, Vercel deployment `dpl_EZyj38upABHtKaQidLokQB4n6cxo` (made 17:39 UTC), served at `https://bloat-preview.vercel.app` and the branch address. The three main addresses still serve `83fe4da` (`dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`).

| Check | Where | Result |
|---|---|---|
| GitHub run 15, first attempt | CI | **Stopped before any app test**: typecheck, lint and rule tests passed, then "Start the local Supabase stack" failed because GitHub's machine already had port 54324 in use (`failed to bind host port 0.0.0.0:54324/tcp: address already in use`). Nothing was built on Vercel or published |
| GitHub run 15, re-run of the failed job (same commit) | CI and live | **All passed**: typecheck, lint, rule, API and browser tests on a clean checkout; controls read back; Vercel build; the 6 signed-out live checks on the new build, then publish, then the same 6 on the public address (finished 17:42 UTC) |
| Tested = deployed | Vercel | Both preview addresses on `dpl_EZyj38upABHtKaQidLokQB4n6cxo`; all 211 repository files Vercel lists for it are byte-identical to `8ef62e7` (SHA-1 of contents), including 5 of the 7 changed files and the new checks. The Today screen and the day screen sit in folders Vercel lists only partly, so they were not compared one by one |
| `bloat-tester` read-only check after run 15 | `bloat-test` | Exists; 1 meal (the 23 Nov QA meal), 1 bloating record, 1 report; no account with a test-run marker |

**Not performed** (not counted above): the signed-in hosted suite on `8ef62e7` (needs accounts the owner approves); real phones; any screen reader.

## Today and logging review (26 Nov 2026): local results

New session, new Claude account. At the start the preview served `f8fcd9d` (`dpl_7N1RRQjq8qFDNmw9x3ihfcxk9iBD`). Local stack in Docker, synthetic `@example.com` accounts only. The fixes are commit `8ef62e7`, published later the same day (above).

| Check | Where | Passed | Expected failure | Skipped | Failed |
|---|---|---|---|---|---|
| Rule tests | Local, `f8fcd9d` (current preview code, fresh session) | 97 | 0 | 0 | 0 |
| API tests | Local, `f8fcd9d` | 141 | 0 | 0 | 0 |
| Browser tests (phone screen, plus keyboard and 200% zoom) | Local, `f8fcd9d` | 261 | 0 | 0 | 0 |
| New Today checks `tests/e2e/today.spec.ts` (T1 to T4, 6 checks), final version | Local, `f8fcd9d` app code (before the fixes) | 0 | 0 | 0 | 6, each at the defect: no "Bloating saved." line; no "Bowel movement saved." line; focus not on I feel bloated after "No bloating so far today"; focus not on Open experiment after an answer; focus on the page body after "Not useful"; no hint and Save still on with an empty time |
| T3 on the old code, by a separate walkthrough | Local, `f8fcd9d` | | | | After "No bloating so far today" the score showed "0 / 10" and its spoken name was "Nothing logged yet" |
| The same 6 checks | Local, fixed code | 6 | 0 | 0 | 0 |
| Rule tests | Local, fixed code | 97 | 0 | 0 | 0 |
| API tests | Local, fixed code | 141 | 0 | 0 | 0 |
| Browser tests, all files (the 261 before, plus the 6 new) | Local, fixed code | 267 (none retried) | 0 | 0 | 0 |
| Type check, lint | Local, fixed code | 0 errors (the same 5 old warnings) | | | |

**On the way:** the first version of the score fix put the spoken text in visually hidden text; the existing 200% zoom check counted that as cut-off text (1 failed, 266 passed). The score now has one spoken name instead (an image role with a label), with no hidden text, and the zoom check was not changed.

**Not performed** (not counted above): real phones; any screen reader; the signed-in hosted suite.

## P2 fix (24 Nov 2026): published build `f8fcd9d`, frozen again

Published revision `f8fcd9d4045ddf456d38bfd2e35283ec05d86f0d`, Vercel deployment `dpl_7N1RRQjq8qFDNmw9x3ihfcxk9iBD`, served at `https://bloat-preview.vercel.app` and the branch address (GitHub run 14). The fix: after a failed account deletion the sheet said "Nothing was deleted", though kept photos removed before the failure stay removed (formerly decision D20). The three main addresses still serve `83fe4da`.

| Check | Where | Passed | Expected failure | Skipped | Failed |
|---|---|---|---|---|---|
| Updated deletion checks: API storage down, API partial removal, screen storage down, screen partial removal, screen general server failure | Local, build before the fix (`9c6ed14`) | 0 | 0 | 0 | 5 (the old wording; the partial screen case failed exactly at the new sentence) |
| The same checks | Local, `f8fcd9d` | 5 (plus the 2 unchanged deletion API checks) | 0 | 0 | 0 |
| Rule tests | Local, `f8fcd9d` | 97 | 0 | 0 | 0 |
| API tests | Local, `f8fcd9d` | 141 | 0 | 0 | 0 |
| Browser tests (phone screen, plus keyboard and 200% zoom) | Local, `f8fcd9d` | 261 (none retried) | 0 | 0 | 0 |
| Type check, lint | Local | 0 errors (5 old warnings) | | | |
| GitHub run 14: all checks on a clean checkout, controls read back, Vercel build, 6 live checks before and after publishing | CI and live | all | 0 | 0 | 0 |
| Tested = deployed: both preview addresses on `dpl_7N1RRQjq8qFDNmw9x3ihfcxk9iBD`; 210 of 210 listed source files byte-identical to `f8fcd9d`; the changed route and screen found in it by content fingerprint | Vercel | yes | | | |
| `bloat-tester` fingerprint before and after run 14 | `bloat-test` | identical | | | |

**Not performed** (not counted above): the signed-in hosted suite on `f8fcd9d` (16 of 16 passed on `9c6ed14`, which differs only in this message); the new message on the live preview (it needs a storage failure); real phones; any screen reader; everything else listed under the K1 section below.

What each case shows now: storage down or partial removal (503), or a failure after the photos are gone (500): "We couldn't finish deleting your account. Your account and diary are still available, but some saved meal photos may already have been deleted. Try again to finish." A refusal before anything is removed (below 500): "That didn't work. Nothing was deleted. Try again." A lost reply: unchanged ("Connection lost..." with "Check and finish"). Inexact either way: a time-out reported by Vercel itself, with no answer from the app.

## K1 fix (24 Nov 2026): published build `9c6ed14`, frozen again

Published revision `9c6ed1428320a6ea316f7ed5d2efdf8d32f64d4f`, Vercel deployment `dpl_55jDsCf3AbLK5mYRCEBEnKqtN9Jc`, served at `https://bloat-preview.vercel.app` and the branch address (GitHub run 13). The three main addresses still serve `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn` (`83fe4da`, without this fix); the workflow does not move them.

| Check | Where | Passed | Expected failure | Skipped | Failed |
|---|---|---|---|---|---|
| Focus after a save removes the opening button (5 checks: Log bloating, ending bloating, deleting one of two meals, deleting the only bloating record, normal return kept and focus never taken back), each case followed by one Tab | Local, frozen code `83fe4da` (before the fix) | 1 | 0 | 0 | 4 (defect shown: focus on the page body) |
| Same 5 checks, now ordinary checks | Local, fixed code `9c6ed14` | 5 | 0 | 0 | 0 |
| Rule tests | Local, `9c6ed14` | 97 | 0 | 0 | 0 |
| API tests | Local, `9c6ed14` | 141 | 0 | 0 | 0 |
| Browser tests (phone screen, plus keyboard and 200% zoom) | Local, `9c6ed14` | 260 (none retried) | 0 | 0 | 0 |
| Type check, lint | Local | 0 errors (5 old warnings) | | | |
| GitHub run 13: all checks on a clean checkout (browser 260 passed), controls read back, Vercel build, 6 live checks before and after publishing | CI | all | 0 | 0 | 0 |
| Tested = deployed: both preview addresses on `dpl_55jDsCf3AbLK5mYRCEBEnKqtN9Jc`; 210 of 210 listed source files byte-identical to `9c6ed14` | Vercel | yes | | | |
| Full hosted suite, 7 fresh accounts marked `2026-11-24` | Live | 16 | 0 | 0 | 0 |
| Keyboard focus after the four sheet saves, and the next Tab from each, own account | Live | 1 | 0 | 0 | 0 |
| 8 accounts deleted through the app, then read-only checks | Live, `bloat-test` | 0 rows anywhere, no marked accounts, photo bucket empty; `bloat-tester` identical before and after | | | |

**Not performed** (not counted above): real phones; any screen reader; a real AI provider; founder tools on the preview; the 3 history-dependent screens on the preview; storage and recalled-offer failures on the preview (local only); the control crawl, link-by-link run and five-width check on the final code; any check on the three main addresses after 23 Nov.

**About account deletion when storage fails:** the account and diary are not deleted and the person can try again, but kept photos removed before the failure stay removed (local partial-removal check). At the time the message said "Nothing was deleted", which was wrong in that case; fixed later the same day (P2, above).

## During the freeze (23 Nov 2026): local checks on the frozen code `83fe4da`

Nothing was published then; the preview served `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`. Local stack, synthetic disposable accounts, local fault injection (temporary database triggers). `bloat-tester` was not used.

| Check | Result |
|---|---|
| Account deletion with kept photos: no failure; storage failing then recovering; failure clearing during the automatic retries; **partial removal** (storage removes 2 of 3 photos and silently keeps one) | **4 of 4 passed**. Partial removal: the route notices the photo left behind and does not delete the account; the account and diary stay, but the 2 photos already removed stay removed, although the screen says "Nothing was deleted" (decision D20); it alerts the founder (`files_left: 1`), and the retry removes the last photo and the account |
| Recalled-meals offer: the database refuses the answer, then (second check) the duplicate-tap record | **2 of 2 passed**: everything rolled back (offer not used up, no answer, no record); the same request then saves exactly once and a repeat writes nothing |
| Keyboard only (Tab, Shift+Tab, Enter, Space, Escape): sign in, log bloating, Escape, add, edit and delete a meal, units, export, sign out; desktop at 100% and at 200% zoom; both sign-in modes | **Passed**. Visible focus ring on every checked control; focus returns after Escape and after adding or editing a meal |
| Focus after a save that removes the opening button | **Failed: defect K1** (saving Log bloating, ending bloating, confirming Delete for a meal or a bloating record). Recorded as an expected-to-fail check; not fixed while frozen (fixed on 24 Nov, above) |
| 200% browser zoom (1280 x 800 window), 11 main screens | **Passed**: no sideways scrolling, no control off screen, no clipped text, nothing hidden under the tab bar |
| 200% zoom, sheets: Log bloating, Add meal, Edit meal | **Passed**: the sheet scrolls, Save is reachable and saves |
| Rule / API / browser suites | Rule 97 passed; API 141 passed; browser 256 run: **255 passed, 1 expected failure** (the K1 check, marked to fail until fixed), 0 skipped. (Corrected on 24 Nov: this row first said "256 of 256", which counted the expected failure as a pass.) |
| Screen reader | **Not performed** (none available here; accessibility-tree checks are not counted) |

## Last fix before the freeze (23 Nov 2026): published build `83fe4da`

Published revision `83fe4daf773f35b74b93b633db8a77b8f0f1f580`, Vercel deployment `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`, served at `https://bloat-preview.vercel.app` (GitHub run 12). Frozen for review until the K1 fix on 24 Nov.

| Check | Where | Result |
|---|---|---|
| Delete account with kept photos while storage refuses deletes (synthetic photos, disposable account) | Local, published code `62431c7` | **Failed**: answered "deleted"; account gone, photo row and file left in storage |
| Same, plus no-failure and recovery-during-retries checks (3 API checks) and the screen check | Local, fixed code | **4 of 4 passed**: no failure: photos then account removed; failing: nothing deleted, message shown, founder alert with counts only; after recovery: one tap removes photos and account |
| The earlier fixes R1 to R3 (recalled offer, export messages, founder double tap) | Local, final code | Passed again |
| Rule tests / API tests / browser tests | Local, final code | 97 of 97 / 140 of 140 / **251 of 251**, none retried |
| Type check, lint | Local | 0 errors (5 old warnings) |
| GitHub run 12 | CI | All checks passed (browser 251 of 251); built `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`; 6 of 6 live checks before and after publishing |
| Tested = deployed | Vercel | Both addresses on `dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`; 209 of 209 listed source files byte-identical to `83fe4da` |
| Full hosted suite, 7 fresh accounts | Live | **16 of 16 passed** |
| Export messages; kept photos then deletion | Live | **2 of 2 passed**; 2 synthetic photos stored, then 0 after "Delete my account" |
| 7 accounts deleted through the app, read-only checks | Live, `bloat-test` | 0 rows anywhere, no marked accounts, photo bucket empty; `bloat-tester` identical before and after |
| Real phones / real AI provider / founder tools on the preview / the 3 history-dependent screens on the preview / storage and recalled-offer failures on the preview | - | **Not performed** |

## Final round (23 Nov 2026): published build `62431c7`

Published revision `62431c71ffe13e48404db7b21e31c0823eb73dfb`, Vercel deployment `dpl_AvmuUC34HMhQpEj34UsAk6ekV2Lm`, served at `https://bloat-preview.vercel.app` (GitHub run 11).

| Check | Where | Result |
|---|---|---|
| Counts reconciled with the raw results file | Local | 250 browser checks; save file 63 x 3 + 9 = 198; section 5: 36 + 4. One wording error corrected ("207 of 629") |
| Recalled-meals offer, database refuses the answer, then its duplicate-tap record (2 checks) | Local, published code `7713098` | **2 failed**: offer left used with no answer; the same request again refused (409) and the answer lost |
| Same 2 checks | Local, fixed code | **2 of 2 passed**: nothing left behind; the same request then saves once |
| Export: server error vs lost connection, for the request and the file | Local, published code / fixed | **Failed** (a server error said "Check your connection") / **passed** |
| Founder tools: double tap side effects | Local, published code | Measured: 2 requests, 2 setting writes, 2 change and 2 reload audit records; lost connection showed nothing |
| Founder tools check: 1 request, 1 write, 1 change record, 1 reload record; slower second tap ignored; lost connection shown | Local, fixed code | **Passed** |
| Rule tests / API tests | Local, final code | 97 of 97 / 137 of 137 |
| Browser tests, all | Local, final code | First full run: 249 of 250 (the delete-account check raced the app's own move to the start page; 45 of 45 on repeat). Check fixed (test only). Then **250 of 250**, 0 retried |
| Type check, lint | Local | 0 errors (5 old warnings) |
| GitHub run 11 (push of `62431c7`) | CI | All checks passed (API 137, browser 250); controls read back; built `dpl_AvmuUC34HMhQpEj34UsAk6ekV2Lm`; 6 of 6 live checks before publishing; published; served deployment confirmed; 6 of 6 again after |
| Tested = deployed | Vercel | Both addresses on `dpl_AvmuUC34HMhQpEj34UsAk6ekV2Lm`; 207 of 207 listed source files byte-identical to `62431c7` (490 of 630 files listed) |
| Full hosted suite, first attempt (7 accounts) | Live | 15 of 16: the diary check's navigation raced the app's history step after a sheet closed; data saved correctly. Check fixed (test only) |
| Full hosted suite, repeat with 7 fresh accounts | Live | **16 of 16 passed** |
| Export messages | Live | **Passed** |
| 14 accounts deleted through the app, then read-only checks | Live, `bloat-test` | 0 rows anywhere, no marked accounts; `bloat-tester` identical before and after |
| Real phones / real AI provider / founder tools on the preview / the 3 history-dependent screens on the preview | - | **Pending** |

## Hosted suite on the published build, then section 5 on the screen (23 Nov 2026)

**Hosted, on `dpl_59A4HADi2dEAD26ivcfdoXVWPf9K` (`0d537d2`), not republished for it.** Seven separate synthetic accounts, created with only a password hash; the owner's `bloat-tester@bloat.test` and its sample entries were not used or changed.

| Check | Where | Result |
|---|---|---|
| Full hosted suite: the 15 existing checks plus Your journey with no finished day (no backwards date range) | Live, 09:28 to 09:30 UTC | **16 of 16 passed** |
| The 7 accounts deleted through "Delete my account" | Live | 7 of 7 deleted; each token refused at once |
| Read-only database check afterwards (repeated about 10:00 UTC) | `bloat-test` | 0 users by ID and email, 0 marked accounts, 0 sessions, identities, files, profiles, meals, bloating records. `bloat-tester` unchanged (1 meal, 1 bloating record) |

**Local, section 5 actions on the screen** (local Supabase, synthetic accounts, labelled mock AI, no paid AI call). Each action: saves and persists after a refresh; a server failure is shown and nothing changes, then the same button saves; a double tap sends one write.

| Check | Result |
|---|---|
| 12 new actions x 3 outcomes, on the published app code (`d0d7383`) | 33 passed, **3 failed**: the failure checks of the doctor reminder (History), the experiment answer (Today) and "Not useful" (Today). A failed save showed nothing |
| Same 36 after the fix (`7713098`) | **36 of 36 passed** |
| Single checks: photo with the local mock; "Yes, go through them" and Skip; a failed export (two ways) then a retry; founder tools (Set limit, kill switch off and on, a refused change) | **4 of 4 passed** |
| Founder tools double tap | Two requests go out (buttons not disabled while saving); same saved value. Noted, not changed |

**Fix published** (focused: the app's usual save message under the three buttons, `7713098`).

| Check | Where | Result |
|---|---|---|
| Rule tests / API tests | Local, `7713098` | 97 of 97 / 135 of 135 |
| Browser tests, all | Local, `7713098` | **250 of 250**, 0 flaky |
| Type check, lint | Local | 0 errors (5 old warnings) |
| GitHub run 10 (push of `7713098`) | CI | All checks passed (browser 250 of 250); controls read back; built `dpl_E8w2BwFqLPuj59xLtcptnRVWT1fB`; 6 of 6 live checks before publishing; published; served deployment confirmed; 6 of 6 again on the public address |
| Tested = deployed | Vercel | Both addresses on `dpl_E8w2BwFqLPuj59xLtcptnRVWT1fB`; 207 of 207 listed source files byte-identical to `7713098`, incl. both changed files |
| The three save messages on the live preview | Live | **Not run**: needs several days of back-dated records, which the preview cannot create without editing the database by hand. The gate ran them on the deployed commit |
| Real phones | - | **Pending** |
| Real AI provider (photo and dish check) | - | **Pending** (not connected; needs your approval of a key and a spending limit) |


## External report fixes (23 Nov 2026): published build `0d537d2`

An independent tester (cloud Chrome, the owner's test account, build `adfe49b`) reported four defects. Each was reproduced by a new test on the old code, fixed in its own commit, and published through the gate.

Published revision `0d537d27fcbaf4ea047fff6f3b01a1e0b6c0a420` (app code equals `d0d7383`), Vercel deployment `dpl_59A4HADi2dEAD26ivcfdoXVWPf9K`, served at `https://bloat-preview.vercel.app`.

| Check | Where | Result |
|---|---|---|
| B1/B2 time edits: 15 checks (phone behind, ahead, same zone; Keep; meal and bloating; midnight; both clock changes) | Local, old code | 14 of 15 failed (B1 and B2 reproduced) |
| Same 15 checks | Local, fixed code | 15 of 15 passed |
| B3/B4: 5 checks (Patterns and Journey on a new account; range with finished days; day with only a meal; empty day) | Local, old code / fixed | 3 failed (the defects), 2 controls passed / 5 of 5 passed |
| Rule tests, incl. the new date-range rule | Local | 97 of 97 |
| API tests | Local | 135 of 135 |
| Browser tests, all | Local | 210 of 210, 0 flaky |
| Type check, lint | Local | 0 errors (5 old warnings) |
| GitHub run 7 (`8d7ae58`) | CI | Failed on one outdated check; nothing published |
| GitHub run 8 (`d0d7383`) | CI | Failed: GitHub machine port clash before tests; nothing published |
| GitHub run 9 (`0d537d2`, started by hand) | CI | All checks passed; controls read back; built, checked live (6 of 6), published, served deployment confirmed, checked again (6 of 6) |
| B1 to B4 on the published build (account Asia/Kolkata, browser America/Los_Angeles) | Live | Passed |
| Test account deleted through "Delete my account" and verified | Live and `bloat-test` | 0 rows anywhere; one hash-only deletion record |
| Full signed-in hosted suite (15) on this build | Live | Not re-run at the time; re-run later the same day: 16 of 16 (above) |
| Real phones | - | **Pending** |

## Live verification (22 Nov 2026, evening): published build `adfe49b`

Tested and published revision `adfe49b803f88c8300a01afe27cca8bb7ff449d4`, Vercel deployment `dpl_GYCc4U8LgKQJWhKBizXioK2fw2FQ`, served at `https://bloat-preview.vercel.app`. App code identical to `2f22cc4`. Details and how tested and deployed are tied together: `docs/verification-report.md`, sections 7 to 9.

| Check | Where | Result |
|---|---|---|
| Typecheck, lint, rule, API and browser tests on a clean checkout | GitHub run 6 (started by hand on `adfe49b`) | Passed |
| Deployment controls read back before building | GitHub run 6 | Passed (`vercel.json` Git builds off; Ignored Build Step matches) |
| Account-free hosted checks on the new build, then on the public address | GitHub run 6 | 6 of 6, both times |
| Full hosted suite with the 7 approved accounts | Live, about 20:26 UTC | **15 of 15 passed** |
| Deleted account's earlier session: protected data | Live | Passed (data before; after: app 401 with no data, auth 403, refresh 400, database 0 rows, writes 403) |
| Same session: screen | Live | Redirects to Sign in (reported apart) |
| Coverage endpoint restored | Live | 401 signed out (was 404 on `af950f5`) |
| 19 old accounts deleted (owner ran the guarded SQL) | `bloat-test` | Verified: all counts 0; owner account intact |
| 7 run accounts deleted through "Delete my account" | Live and `bloat-test` | Verified: 7 of 7 deleted, all counts 0, 7 hash-only deletion records kept by design |
| Git builds off through `vercel.json` | Vercel | No Git-triggered deployment for 10 pushes |
| Ignored Build Step blocks a Git build | - | **Not proven** (configured and read back only) |
| Real phones | - | **Pending** |

## Verification round 2 (22 Nov 2026, afternoon): closing the gaps

Application commit **`2f22cc4`** (local results ran on files whose app code is exactly `2f22cc4`). The public preview serves **`af950f5`** (deployment `dpl_FDVnqFxAx4MHaGhq9g9HLiim7Tzj`), which lacks one API endpoint that `.gitignore` had hidden (defect below). Full detail: `docs/verification-report.md`. Local, hosted and manual-device evidence are kept apart.

### Local (local Supabase in Docker; synthetic accounts; test mode on)

| Check | Result |
|---|---|
| Rule tests `pnpm test` | 96 passed, 0 failed |
| API tests `pnpm test:api` (adds "a deleted account's earlier tokens") | 135 passed, 0 failed |
| Browser tests `tests/e2e`, phone screen | 190 passed, 0 failed, 0 flaky (7.3 minutes) |
| Save and edit outcomes (`mutations.spec.ts`): 51 actions x 3 (saves and persists; failure shown inside the open sheet, nothing changes, retry saves; double tap saves once) plus 6 single checks | 159 of 159 |
| Navigation by real clicks, destination and Back (`tests/ledger/navigate.spec.ts`) | 238 clicks: 238 right destination, 238 Back returned |
| Control crawl, reconciled | 1,292 rows: 834 passed (74 screen loads, 244 clicked and responded, 516 link targets loaded without clicking), 0 failed, 49 skipped on purpose (20 destructive, each covered by a named test; 29 outside links), 409 excluded (332 hidden at phone width, 32 disabled, 45 fields), 0 blocked |
| Five widths, sideways scrolling | 0 of 185 with sideways scrolling |
| Type check, lint | 0 errors (5 old warnings) |

Defects found and fixed (each reproduced first): no way to retry a failed ingredient check; an experiment's End error hidden behind its sheet; account deletion with a lost reply ending at Sign in instead of finishing; and, found by the first CI run on a clean checkout, the Pro coverage endpoint `/v1/insights/coverage` was never committed (an ignore rule for test-coverage output matched it), so every Vercel build lacked it. No screen calls it.

A deleted account's earlier tokens, measured locally: app API 401 at once; Supabase user lookup 403; refresh refused (400); direct database read 200 with 0 rows (the token stays signature-valid until it expires, but nothing is left); direct write 403.

### Hosted (`bloat-test`, the public preview)

| Check | Result |
|---|---|
| Account-free hosted checks (6) on `af950f5`, deployment `dpl_FDVnqFxAx4MHaGhq9g9HLiim7Tzj`, 22 Nov 14:36 UTC, through the branch address (this workspace's network blocks `bloat-preview.vercel.app`; Vercel reports both addresses on this deployment) | 6 of 6 passed |
| Signed-in hosted checks (9), on the served build | **Blocked**: the 7 approved accounts need the old `pro-tester@bloat.test` deleted first, with the 19 below |
| Deleted-account token check on the hosted project | **Blocked** (same reason) |
| 19 temporary accounts from 19 Nov | **Not deleted.** List checked again at 18:18 and about 19:30 UTC (same 19 email-and-ID pairs, marker, 34 sessions; data counted); the delete was sent both times and both approval prompts got no answer (7 tries since 19 Nov). Nothing deleted |

### Manual device

| Check | Result |
|---|---|
| Main journeys on a real phone with `af950f5` | **Not done.** Owner checklist in `PROGRESS.md` |

### Publishing gate (CI)

`vercel.json` switches off Vercel's automatic Git builds (checked: no deployment for `4640ac2`, `7d6fd03` or `2f22cc4`); `.github/workflows/preview.yml` publishes only after its checks pass. Runs: 1 (`4640ac2`) failed at setup (a mistake in the new workflow), fixed; 2 (`7d6fd03`) failed in the API tests, 130 of 135 (four needed the missing `pdftotext` tool, one found the hidden endpoint), both fixed; 3 (`2f22cc4`): every check passed on a clean checkout, browser tests included (11 minutes), then it stopped at the missing `VERCEL_TOKEN`, as designed: nothing published. Publishing needs the owner's `VERCEL_TOKEN` secret (DEPLOYMENT.md, "Publishing the preview"): still missing at 19:38 UTC, so `2f22cc4` is not on the preview. Second layer against other paths: the Vercel project's Ignored Build Step was set (about 19:40 UTC) to skip Git-triggered builds. **Configured, not verified**: not read back and not tested by a Git build; the workflow now reads it back before every publish.

## Verification round 1 (22 Nov 2026, morning)

Full detail, with every count reconciled: `docs/verification-report.md` as of commit `56cdc01` (the current report covers round 2). "Clicked" and "verified" are kept apart there.

### Local (local Supabase in Docker; synthetic accounts)

| Check | Result |
|---|---|
| Rule tests `pnpm test` | 96 passed, 0 failed |
| API tests `pnpm test:api` | 134 passed, 0 failed |
| Browser tests `tests/e2e` (adds `mutations.spec.ts`: 37 save and edit actions x 3 outcome checks, plus 1 rule check) | 143 passed, 0 failed |
| Save and edit outcomes (data change read back, refresh, failure shown with retry, double tap saves once) | 112 of 112 |
| Navigation by real clicks: destination and Back, phone and desktop, signed-out, Free and Pro (`tests/ledger/navigate.spec.ts`) | 238 clicks: 238 right destination, 238 Back returned (8 Back failures before the fixes) |
| Control crawl, reconciled | 1,292 rows: 834 passed (74 screen loads, 244 clicked and responded, 516 link targets loaded without clicking), 0 failed, 49 skipped on purpose (20 destructive, 29 outside links), 409 excluded (332 hidden at phone width, 32 disabled, 45 fields), 0 blocked |
| Five widths, sideways scrolling | 0 of 185 |
| Type check, lint | 0 errors (5 old warnings) |

Defects found and fixed: a failed delete on the day screen was hidden; experiments could be chosen when starting was
always refused; Back skipped the Sign in and offline screens; email-code sign-in left its steps in history.

### Hosted

| Check | Result |
|---|---|
| Sign-ups off at the provider; direct and email-code sign-up refused (422 `signup_disabled`); old test login 404; no account created | Passed (22 Nov, after the owner switched sign-ups off) |
| Owner's own journey with `bloat-tester@bloat.test` on `bloat-preview.vercel.app`: sign-in, setup, refresh, sign-out | Owner reported all steps worked; server records confirm one successful password sign-in (12:14:56 UTC), setup saved, sign-out (12:17:24 UTC), 0 sessions afterwards. The password never left the owner |
| Account-free hosted checks on build `fcbce97` (deployment `dpl_4LQ7BSEBSQ39QfkxEvR5smXULMm5`, served at `bloat-preview.vercel.app` and the branch address) | 6 of 6 passed |
| Signed-in hosted checks on `fcbce97` | **Not re-run**: they need new temporary accounts while the 19 earlier ones still await deletion. Last run on `10cd14e`: 14 of 15 (the failure was the sign-up switch, now fixed) |
| 19 temporary accounts from the 19 Nov runs | **Still present, 34 live sessions.** Deletion requested through the Supabase connector; the approval prompt timed out |

## Bloat / Silver design (19 Nov 2026, afternoon)

### Local (local Supabase in Docker; nothing hosted)

| Check | Result |
|---|---|
| Rule tests `pnpm test` (adds 2 tab-ownership tests) | 96 passed, 0 failed |
| API tests `pnpm test:api` (backend unchanged) | 134 passed, 0 failed |
| Browser tests `pnpm test:e2e` (tab labels, 3px focus ring, light theme and a new check that every filled button and link has readable text) | 31 passed, 0 failed |
| Control ledger crawler on the new design, signed-out, Free and Pro, 31 screens incl. the new About page | 1,292 rows: 840 pass, 0 fail, 49 checked by named tests, 403 listed (fields, disabled, inside sheets, and the sidebar that is hidden on a phone) |
| Five widths (320, 390, 768, 1024, 1440) on 24 screens: sideways scrolling | 0 of 185 |
| Live site before this round: text colour of the "Get started" button | rgb(30, 94, 84) on rgb(30, 94, 84): invisible. Fixed; covered by the readable-text check |
| Type check, lint | 0 errors (5 old warnings) |

Not tested then: real phones, 200% browser zoom (only the phone's text-size path via rem), screen readers. (200% zoom and keyboard-only use were tested later, in desktop Chromium, on 23 and 24 Nov; real phones and screen readers are still not tested.)

### Hosted preview

Environment: commit `10cd14e`, deployment `dpl_Gga7Z3gVatwKDMxTbtFrp1D65o3Y` (READY), served at both
`https://bloat-git-claude-bloat-software-build-uxzoru-typeshi2.vercel.app` and the new dedicated address
`https://bloat-preview.vercel.app` (both aliases confirmed on this deployment; the new address answered 200 with the
new About page). `BLOAT_SIGN_IN_METHOD=password`, `BLOAT_TEST_LOGIN=0`, Supabase `bloat-test`. Synthetic accounts made
for the run (one-off password, only its hash sent; destroyed after the run).

| Check | Result |
|---|---|
| Signed out: return path after sign-in, contextual Back on public pages, empty-form messages | Passed (3) |
| Public visit with no Vercel login; homepage offers Sign in (not Get started) while sign-ups are closed; password-only sign-in | Passed |
| Test switches off; signed-out API and database calls refused | Passed (2) |
| Priority 1, 2a, 2b, 2c (meal persists, diary flow, two-account isolation, Pro doctor report privacy) | Passed (4) |
| Exports; password sign-in, refresh and sign-out | Passed (2) |
| Signed in: Back from a day, phone Back closes a sheet, focus return, close-without-saving, leave-without-saving | Passed (2) |
| **Nobody can create an account** | **Failed: Supabase sign-ups still on (owner's dashboard switch).** |

Totals: 14 passed, 1 failed. A first attempt on reused accounts failed 4 more checks only because those accounts
already held the earlier run's entries (the suite expects fresh accounts), and one setup lookup matched the new
"Add to today" and "Today so far" headings; the lookup is now exact and the run above used fresh accounts.

## Navigation and action repairs (19 Nov 2026)

### Local (local Supabase in Docker; nothing hosted)

Fixed build = commit `b888008` plus the Contact link change, served on port 3100. Earlier build = commit
`dc88b37` (the last deployed one), served from a separate copy on port 3200 against the same local database.

| Check | Result |
|---|---|
| Rule tests `pnpm test` (adds 2 return-path tests) | 94 passed, 0 failed |
| API tests `pnpm test:api` | 134 passed, 0 failed |
| Browser tests `pnpm test:e2e` (adds 14 navigation tests; one older test updated for the corrected waitlist label) | 31 passed, 0 failed |
| The 14 navigation tests on the earlier build | **14 failed**, each at the defect it checks (see `docs/control-ledger.md`, "Defects reproduced and repaired") |
| Control ledger crawler, fixed build: 740 controls and pages for signed-out, Free and Pro | 620 pass, 0 fail, 49 checked by named tests, 71 listed |
| Control ledger crawler, earlier build | 598 pass, **19 fail** (empty "Send code" and "Join waitlist" did nothing visible) |
| Five widths (320, 390, 768, 1024, 1440) on 23 screens: sideways scrolling | 0 of 180 in both builds |
| Outside source links (NHS, NIDDK, BDA, CDC, PMC): 7 addresses | All HTTP 200 |
| Type check, lint | 0 errors (5 old warnings) |

Not tested: real phones (iOS Safari, Android Chrome); a slow or flaky real network (lost replies were simulated
by blocking requests in the browser); screen readers other than the accessibility tree.

### Hosted preview

Environment: `https://bloat-git-claude-bloat-software-build-uxzoru-typeshi2.vercel.app`, commit `e029f9d`
(deployment `dpl_D3QpxCgr3cZXJR7UesavJbGVhWF6`, READY, alias confirmed on this deployment), `BLOAT_SIGN_IN_METHOD=password`,
`BLOAT_TEST_LOGIN=0`, Supabase `bloat-test`. Run 19 Nov 2026, signed out only.

| Check | Result |
|---|---|
| `/me` signed out goes to `/sign-in?next=%2Fme`; an outside address in `next` is ignored | Passed |
| Contact, then its help link, then Back returns to Contact; Privacy, Terms and How Bloat works opened directly: Back goes to the start page; Help opened directly: its Back button goes to the start page | Passed |
| Empty waitlist and empty sign-in: an inline message in the app's own wording | Passed |
| Earlier public checks: fresh browser, no Vercel login, password-only sign-in, no sign-up, no code screen | Passed |
| Earlier public checks: signed-out API and direct database calls read and change nothing | Passed |
| Test switches off: old test login 404, no test password on the sign-in screen | Passed |

Then, the same day, with 7 synthetic accounts made for this run through the Supabase connector (one-off
password kept in a local file, only its hash sent; `pro-tester@bloat.test` is the designated Pro address),
the full hosted suite plus the new signed-in navigation checks, on the same deployment:

| Check | Result |
|---|---|
| Test switches off for a signed-in account: mock purchase and test clock refused, plan stays Free, checkout off | Passed |
| Priority 1: a meal saves and is still in History after a refresh | Passed |
| Priority 2a: diary flow with a warning sign, refresh, end, meal, sign out, sign back in | Passed |
| Priority 2b: two accounts cannot see or change each other's records (app and database) | Passed |
| Priority 2c: Pro doctor report with Medicines and Health off; preview, PDF and shared page leave them out; share link stops after revoke | Passed |
| Exports: complete JSON and CSV for the owner, refused to anyone else | Passed |
| Password sign-in: generic message for wrong details, refresh keeps the session, sign-out ends screens, APIs and the old token | Passed |
| Signed in: Back from a day returns to Today; the phone's Back closes a sheet and stays; focus returns to the opener; "Close without saving?" keeps typed text | Passed |
| Signed in: "Leave without saving?" from Health background by tab bar and Back | Passed |
| **Nobody can create an account** | **Failed.** Supabase still allows new sign-ups. The connector has no tool for this setting; the owner must switch it off in the dashboard. |

Totals on the hosted preview: 17 passed, 1 failed (the sign-up switch).

Clean-up: the one-off password file was destroyed after the run, so nobody can sign in to the 7 accounts.
Deleting the accounts themselves needs the owner's yes in the Supabase connector; the question timed out
unanswered, so they still exist (marked `synthetic_test_run = 2026-11-19`; deleting them removes all their rows).

## Email-and-password sign-in (18 Nov 2026)

### Local (local Supabase in Docker; nothing hosted)

| Check | Result |
|---|---|
| Rule tests `pnpm test` (adds 3 sign-in message and validation tests) | 92 passed, 0 failed |
| API tests `pnpm test:api` (default email-code mode) | 134 passed, 0 failed |
| Browser tests `pnpm test:e2e` (default email-code mode, incl. 5 email-code tests with real local emails) | 17 passed, 0 failed |
| Type check, lint | 0 errors (5 old warnings) |
| Rehearsal: the hosted suite against a local copy in password mode (`BLOAT_SIGN_IN_METHOD=password`, `BLOAT_TEST_LOGIN=0`) with 7 synthetic local accounts | **9 passed, 1 failed by design.** Passed: public visit and password-only sign-in screen; test switches off; signed-out API and database access refused; meal saved and still there after refresh; diary flow incl. sign out and sign back in through the form; two-account isolation; report privacy and share-link revoke; exports; and the sign-in check (empty-form field errors, wrong password and unknown address get the same message, password cleared, no input names, no password in any URL, correct sign-in, refresh keeps the session, sign-out ends screens and APIs, and a second session's token stops working). Failed by design: "nobody can create an account", because local sign-ups stay on for the API tests; the test stopped before sending any sign-up request. |

### Hosted preview

Environment: `https://bloat-git-claude-bloat-software-build-uxzoru-typeshi2.vercel.app`, commit `940a00d` (deployment `dpl_92qDryyhPyPmfHvD7zVQbQLT6sXR`), `BLOAT_SIGN_IN_METHOD=password`, `BLOAT_TEST_LOGIN=0`, Supabase `bloat-test`. Run 18 Nov 08:30–08:45 UTC.

| Check | Result |
|---|---|
| A fresh signed-out browser opens the preview (200, no Vercel login); `/today` goes to the app's sign-in; the sign-in shows email and password only, says new accounts can't be created; no "Send code", no sign-up links, no Google button; `/sign-in/code` sends you back to `/sign-in` | Passed (browser) |
| Signed out: history, state, a day, reports and an export link 401; a meal save 401; founder tools 404; direct database reads with the public key return nothing or "permission denied"; a direct insert refused | Passed (browser and API) |
| Empty form: field error shown and the field marked invalid; unknown email and wrong password: only "Email or password is incorrect."; password field cleared; 0 inputs with a `name`; the password appeared in no requested URL; the page stayed on `/sign-in` with no query | Passed (browser) |
| Old test-login route | 404, passed |
| Supabase logs since 08:00 UTC: the 2 wrong-password attempts show as `invalid_credentials`; 0 log lines contain password text (auth, edge and database logs) | Passed |
| **Direct requests cannot create accounts** | **Not passed.** Supabase still has sign-ups on (`disable_signup` false). The test checks this first and sends no sign-up request while it is on. Owner action: DEPLOYMENT.md, "Sign-in method", step 1. |
| Correct credentials sign in; refresh keeps the session; sign-out ends screens, APIs and the old token; two-account isolation, on hosted | **Not run on hosted.** The temporary verification accounts could not be created: the Supabase connector asked the owner to confirm the SQL and got no answer, so nothing was created (checked: a sign-in for one of them answered `invalid_credentials`). The same checks passed in the local rehearsal above. |
| Owner's own test account `bloat-tester@bloat.test` | Not created yet (owner action). |

## Local suites

Run on the local stack (built app on port 3100, local Supabase in Docker with all six migrations), 18 Nov 2026, on the code of commit `b70e7ed` plus the test-only fix below.

| Suite | Command | Result |
|---|---|---|
| Type check | `pnpm typecheck` | Passed, 0 errors |
| Lint | `pnpm lint` | Passed, 0 errors, 5 warnings |
| Build | `pnpm build` | Passed |
| Rule tests (Vitest) | `pnpm test` | 89 passed, 0 failed |
| API tests (Vitest, real HTTP and database) | `pnpm test:api` | 134 passed, 0 failed |
| Browser tests (Playwright, phone screen) | `pnpm test:e2e` | 17 tests. Full run: 16 passed, 1 failed (see below). After the fix: the failing file rerun, 5 of 5 passed, and the failing test passed 3 times in a row. |

The one failure was in the test, not the app: the email-code failure test forces a 504 by intercepting the request, and the app's offline service worker sometimes took over the page first, so the interception missed it. The email-code tests now block the service worker. Local email tests use real emails from the local mail catcher.

New regression tests this round: report privacy (4 API with PDF text and shared page, 3 unit, 1 browser; all 4 API tests fail on the old code); exports (3 API incl. 1,234 records in JSON and CSV, 2 unit incl. a failure on a later page and a retry, 1 browser); email codes (4 unit, 5 browser); kiwifruit pause (1 API, 1 unit); attribution guard (1 unit); Pro test accounts (1 API); server functions (all 14, in the privacy test).

## Hosted preview (public)

Environment: `https://bloat-git-claude-bloat-software-build-uxzoru-typeshi2.vercel.app`, Vercel project `bloat`, commit `b70e7ed` (deployment `dpl_6W3brAYiyqyDoeyYuCM8yNgyq3Ga`), Vercel protection off, `BLOAT_TEST_LOGIN=0`, Supabase `bloat-test` with migrations up to `20261117182606`. Real Chromium, phone screen, fresh contexts. Command: `pnpm test:hosted` (setup in DEPLOYMENT.md, "Hosted test run"). Result: **8 passed, 0 failed.** The same suite was first rehearsed against a local copy running in public mode (8 of 8).

| Check | Result |
|---|---|
| A fresh signed-out browser opens the preview: status 200, no redirect to vercel.com, landing page shown; `/today` sends it to the app's own sign-in | Passed |
| Test switches off: `POST /v1/auth/test-login` 404; no test password form; mock purchase 404; test clock header ignored; no "Mock purchase" on `/me` or `/upgrade`; plan Free; checkout off | Passed |
| Signed out: `/v1/history`, `/v1/me/state`, a day, reports, an export link all 401; a meal save 401; founder tools 404; direct database reads with the public key return nothing or "permission denied"; a direct insert is refused | Passed |
| A signed-in synthetic user saves a meal and still sees it in History and the day view after refreshes | Passed |
| Diary flow: bloating with a warning sign (shows "Adapted from NHS, Bloating"), refresh, end, meal, sign out, sign back in, records still there | Passed |
| Two accounts: B sees none of A's day, cannot edit or delete A's meal (404), B's export holds nothing of A's, B's own session cannot read or change A's meal directly in the database; A's meal unchanged | Passed |
| Report privacy on hosted: a designated Pro test account (no purchase) makes a doctor report with Medicines and Health off; the preview, the PDF text and the shared page hold no medicine name, pregnancy or condition; the question still appears; the share link opens in a stranger's browser, then shows "This link no longer works" after revoke | Passed |
| Exports on hosted: JSON and CSV complete with row counts; the download link gives a stranger 401 | Passed |
| Server functions on `bloat-test` (direct calls, 17 Nov 18:5x UTC): all 14 refuse a wrong secret (42501 SERVER_SECRET_INVALID); signed-in role can call 0 of 14 (checked in the database catalogue) | Passed |
| Email code delivery | **Failed on the hosted project, not an app test.** One real request for the test mailbox (18:50 UTC, 17 Nov) timed out in Supabase Auth after 10 s (504 "context deadline exceeded"), with no email sent. Same pattern since the custom SMTP settings were saved at 06:12 UTC. See DEPLOYMENT.md. |
| Google sign-in | Not exercised: switched off in Supabase. The sign-in page hides the button while it is off (local browser test). |
| Founder MFA on hosted | Not exercised: no staff address is set on the preview. |
| Real AI, real payments | Not exercised (mock, by design) |

Live spot check on the newest build, commit `3b25b5f` (deployment `dpl_BUXKcfPiby9DtyGNQp58WB5Uv2Cu`; only tests and docs changed after `b70e7ed`, no app code): home 200 with no Vercel redirect; `/today` 307 to `/sign-in`; test-login 404; `/v1/history` 401 signed out; founder tools 404; sign-in page shows "Send code", no test password form, no Google button; help page (rendered in a browser) says "Adapted from NHS, Bloating" with the nhs.uk link, "Call your local emergency number now" with no country and "Call 911 now" for the United States.

Earlier hosted runs (protected preview, 17 Nov, commits `c25610a`, `cdc2ebc`, `1540294`): 5 of 5 each time.

## The 200 acceptance tests

A test is marked Passed only when a test that names its ID ran and passed.

| Status | Count |
|---|---|
| Passed with executable evidence | 173 |
| Partial (the tested part passes; the note says what is missing) | 14 |
| Blocked by something outside the code | 4 |
| Not implemented | 9 |
| Failed | 0 |

Most evidence is at the API and rule level. Only a small part of it is also exercised through the screens in a browser.

## Not tested, stated plainly

- The real AI provider (no key). All ingredient checks used the labelled mock.
- The Meal AI accuracy test (300 dishes, 100 photos): harness built, **not run**. No accuracy figure exists.
- Email code delivery on the hosted project (blocked by its SMTP settings) and Google sign-in (switched off). Locally, email codes are tested end to end with real emails from the local mail catcher.
- On the hosted preview: only the eight checks listed above. The full API suite runs locally only.
- A real backup restore, real payments, a screen reader session, and most Pro screens in a browser (they are covered through the API).

## Table

| ID | Scenario | Status | Evidence (tests/) | Note |
|---|---|---|---|---|
| Q01 | Start episode, reply lost, retry same action | Passed | api/slice-a-episodes.test.ts |  |
| Q02 | Second tab starts while episode open | Passed | api/slice-a-episodes.test.ts |  |
| Q03 | End before start or future end | Passed | api/slice-a-episodes.test.ts |  |
| Q04 | 23:00-02:00 episode | Passed | api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q05 | DST transition and ambiguous clock time | Passed | api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q06 | Travel changes device time zone | Passed | api/slice-a-account.test.ts, unit/rules.test.ts |  |
| Q07 | Unknown end after forgotten close | Passed | api/slice-a-episodes.test.ts |  |
| Q08 | Episode still open for 25 hours but user forgot | Passed | api/slice-a-episodes.test.ts |  |
| Q09 | No bloating so far, later episode | Passed | api/slice-a-days.test.ts |  |
| Q10 | Final daily zero conflicts with a severity sample | Passed | api/slice-a-days.test.ts |  |
| Q11 | No meal records but valid daily symptom answer | Passed | api/slice-a-meals.test.ts |  |
| Q12 | Full meals with no category and confirmed symptom zero | Passed | unit/insights.test.ts |  |
| Q13 | Confirmed category present but partial food coverage | Passed | unit/insights.test.ts |  |
| Q14 | Accepted typical recipe guess | Passed | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q15 | Activity not tapped | Passed | api/slice-a-days.test.ts |  |
| Q16 | Late daily recall | Passed | api/slice-a-days.test.ts, unit/insights.test.ts |  |
| Q17 | 7 with / 7 without and a zero difference | Passed | unit/insights.test.ts |  |
| Q18 | 7 with / 7 without and negative difference | Passed | unit/insights.test.ts |  |
| Q19 | Only exposed days | Passed | unit/insights.test.ts |  |
| Q20 | Two foods always together | Passed | unit/insights.test.ts |  |
| Q21 | New medicine added with MD-04 group during a comparison window | Partial | – | Medicine changes are shaded on charts and the before/after view is tested (Q168, Q169). The separate 'sensitivity view' that records exclusions is not built. |
| Q22 | AI malformed JSON / prompt injection / timeout | Passed | api/slice-c-meal-ai.test.ts, unit/rules.test.ts |  |
| Q23 | User edits private recipe | Passed | api/slice-c-meal-ai.test.ts |  |
| Q24 | Shared catalogue taxonomy updated | Not implemented | – | There is no shared food catalogue. Each ingredient row stores the model and prompt version. |
| Q29 | Swap experiment requested with FX answers Not sure / Prefer not to say | Passed | api/slice-ef.test.ts |  |
| Q30 | FX-03 Yes (coeliac, allergy or IBD) or HC-01 coeliac | Passed | api/slice-ef.test.ts |  |
| Q31 | Direct API request to start a swap experiment by an ineligible Pro user | Passed | api/slice-ef.test.ts |  |
| Q32 | Cross-user row ID / report ID / recipe ID | Passed | api/privacy.test.ts |  |
| Q33 | Delete account then restore backup | Partial | api/slice-a-account.test.ts | Deletion, token refusal and re-applying tombstones are tested. A real backup restore on Supabase has not been rehearsed. |
| Q34 | Signed report link expires or sharing revoked | Passed | api/slice-bd-pro.test.ts |  |
| Q35 | Duplicate or out-of-order payment webhook | Passed | api/slice-ef.test.ts |  |
| Q37 | Country becomes unsupported | Passed | api/slice-ef.test.ts |  |
| Q38 | Country without a listed emergency number | Passed | api/slice-a-account.test.ts, unit/rules.test.ts |  |
| Q39 | User signs out on shared device | Passed | e2e/core.spec.ts, unit/rules.test.ts |  |
| Q40 | Rule/formula/model version changes | Partial | api/slice-bd-pro.test.ts | Reports store rule versions and are immutable snapshots (tested). A versioned rollout process for rule changes is not built. |
| Q41 | Recipe saved from AI guess | Passed | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q42 | All episodes closed; review untouched | Passed | api/slice-a-days.test.ts |  |
| Q43 | Partial or cannot-remember recall | Passed | api/slice-a-days.test.ts |  |
| Q44 | Today versus completed day | Passed | api/slice-a-days.test.ts |  |
| Q45 | Average with three usable dates | Passed | api/slice-bd-pro.test.ts |  |
| Q47 | Google redirect after the help page | Blocked | – | Google sign-in needs the Google provider switched on in Supabase (owner). The help acknowledgement is kept in the tab across the redirect by design; untested. |
| Q48 | Authenticated onboarding commit loses reply | Passed | api/slice-a-account.test.ts |  |
| Q51 | Personal Focus dismissal/edit/expiry | Passed | api/slice-bd-pro.test.ts |  |
| Q52 | Upgrade prompt for a free user | Passed | e2e/core.spec.ts |  |
| Q53 | Downgrade with old PDF and recipes | Passed | api/slice-bd-pro.test.ts |  |
| Q54 | Delete meal referenced by report | Passed | api/slice-bd-pro.test.ts |  |
| Q55 | Delete while job is running | Passed | api/slice-a-account.test.ts |  |
| Q56 | Source update races older recompute | Not implemented | – | Not built as written: results are worked out on read from current records, so there is no stored result for an older job to overwrite. |
| Q57 | Free account calls insights APIs | Passed | api/slice-bd-pro.test.ts |  |
| Q58 | Founding-member payment before gate | Passed | api/slice-ef.test.ts |  |
| Q59 | Screen-reader/keyboard/mobile flow | Partial | e2e/core.spec.ts | Keyboard use, names and focus ring are browser-tested on core recording. No screen-reader session was run. |
| Q60 | Client sends invented tag/other-user child ID | Passed | api/privacy.test.ts, api/slice-c-meal-ai.test.ts, unit/rules.test.ts |  |
| Q61 | USA, Canada and India synthetic accounts complete Slice A | Passed | api/slice-a-account.test.ts, e2e/core.spec.ts |  |
| Q62 | Country ready for tracking but not payments | Passed | api/slice-ef.test.ts |  |
| Q63 | Unknown country configuration | Passed | api/slice-a-account.test.ts |  |
| Q64 | Residence differs from current location | Passed | api/slice-a-account.test.ts |  |
| Q65 | Device locale MM/DD differs from DD/MM | Passed | unit/rules.test.ts |  |
| Q66 | DST, half-hour/quarter-hour zones and travel | Passed | api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q67 | Non-English food name in English interface | Passed | api/slice-a-meals.test.ts |  |
| Q68 | Same brand/product name in different markets | Not implemented | – | No brand or product catalogue exists. |
| Q69 | Cuisine preference differs from residence | Not implemented | – | Cuisine preferences are stored; nothing is ordered by them yet (there is no dish suggestion list). |
| Q70 | Help page not available in the user's language | Not implemented | – | The app is English only; the 'English only' note is not shown (wording needs the owner's yes). |
| Q71 | Foreign currency offer and renewal | Passed | unit/rules.test.ts |  |
| Q72 | Billing country changes | Passed | unit/rules.test.ts |  |
| Q73 | Payment provider unavailable in selected market | Passed | api/slice-ef.test.ts |  |
| Q74 | Regional consent withdrawn | Passed | api/slice-a-account.test.ts |  |
| Q75 | Deletion spans regional stores/processors | Blocked | – | Database rows and stored photos are deleted (tested under Q33). Notifying outside processors needs those accounts. |
| Q76 | Cross-region staff or tenant access attempt | Passed | api/slice-ef.test.ts, e2e/admin.spec.ts |  |
| Q77 | Notification at recipient local time | Not implemented | – | No notifications or reminders exist in this release (plan A18). |
| Q79 | Global beta aggregate masks one poor cohort | Not implemented | – | No beta cohort reporting. |
| Q80 | Policy suspension during job/checkout | Passed | api/slice-ef.test.ts |  |
| Q85 | Multi-select submits an exclusive option with another option (e.g. none + gas) | Passed | api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q86 | EP-01 severity 0 or 11, DY-01 value 11 or 3.5 | Passed | api/slice-a-days.test.ts, api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q87 | EP-08 Constipation on 3 completed dates in 14 | Passed | api/slice-bd-pro.test.ts |  |
| Q88 | PATCH episode with stale If-Match, or edit that creates an overlap | Passed | api/slice-a-episodes.test.ts |  |
| Q89 | DELETE a meal referenced by a stored report | Passed | api/slice-bd-pro.test.ts |  |
| Q90 | Profile with residence IN, locale en-CA, time zone America/Toronto | Passed | api/slice-a-account.test.ts |  |
| Q91 | Residence country outside the enabled launch wave | Passed | api/slice-a-account.test.ts, e2e/core.spec.ts |  |
| Q92 | New user reaches sign-up | Passed | api/slice-a-account.test.ts, e2e/core.spec.ts |  |
| Q93 | Search every screen | Passed | api/slice-a-account.test.ts, unit/rules.test.ts |  |
| Q94 | Episode with tummy pain and nausea at strength 10 | Passed | e2e/core.spec.ts |  |
| Q95 | 14 days of scores 8-10 | Passed | api/slice-a-days.test.ts |  |
| Q96 | Search all outputs, cards, summaries and PDFs | Passed | unit/rules.test.ts |  |
| Q97 | Free account calls each Pro endpoint | Passed | api/slice-a-episodes.test.ts, api/slice-a-meals.test.ts, api/slice-bd-pro.test.ts |  |
| Q98 | Pro typed dish 'chicken burrito with beans' | Passed | api/slice-c-meal-ai.test.ts, unit/rules.test.ts |  |
| Q99 | Save with 2 of 5 items marked Had, 3 marked Didn't have | Passed | api/slice-c-meal-ai.test.ts |  |
| Q100 | Save with 2 marked Had and 3 untouched | Passed | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q101 | AI times out twice | Passed | api/slice-c-meal-ai.test.ts |  |
| Q102 | Photo with GPS metadata | Passed | api/slice-c-meal-ai.test.ts, e2e/core.spec.ts, unit/rules.test.ts |  |
| Q103 | Inspect AI request | Passed | api/slice-c-meal-ai.test.ts |  |
| Q104 | Any meal screen | Passed | api/slice-a-meals.test.ts, unit/rules.test.ts |  |
| Q105 | Stool type 7 logged 3 times | Passed | api/slice-bd-pro.test.ts |  |
| Q106 | Start experiment with 3 confirmed days in prior 7 | Passed | api/slice-ef.test.ts |  |
| Q107 | Second experiment while one runs | Passed | api/slice-ef.test.ts |  |
| Q108 | 6 + 7 confirmed days, 5 Yes days | Passed | api/slice-ef.test.ts |  |
| Q109 | 3 Yes days | Passed | api/slice-ef.test.ts |  |
| Q110 | Ended early: I felt worse | Passed | api/slice-ef.test.ts |  |
| Q111 | Card opened twice same day, then day 5 | Passed | api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q112 | Card marked Worse | Passed | api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q113 | Publish card without source link | Partial | unit/cards.test.ts | Publishing rule is enforced in the content schema (tested). The founder publishing screen is not built. |
| Q114 | Free user logs Fever or chills (EP-08a) | Passed | api/slice-a-episodes.test.ts, e2e/core.spec.ts |  |
| Q115 | Free user opens Pro logging fields | Passed | api/slice-a-days.test.ts, api/slice-a-episodes.test.ts |  |
| Q116 | Free user logs bloating on 13 of the last 30 days | Passed | api/slice-a-days.test.ts |  |
| Q117 | FX-02 Yes | Passed | api/slice-ef.test.ts |  |
| Q118 | WB-01 Yes during a swap experiment | Passed | api/slice-ef.test.ts |  |
| Q119 | Swap step reaches 2 weeks | Passed | api/slice-ef.test.ts |  |
| Q120 | Scan UI strings | Passed | unit/rules.test.ts |  |
| Q121 | ML-10 I don't know | Passed | api/slice-c-meal-ai.test.ts |  |
| Q122 | ML-11 Assume usual recipe | Passed | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q123 | Saved dish reused | Passed | api/slice-c-meal-ai.test.ts |  |
| Q124 | Possible triggers with 6 days with | Passed | api/slice-bd-pro.test.ts, unit/insights.test.ts |  |
| Q125 | Next best log suggestion | Passed | api/slice-ef.test.ts |  |
| Q126 | Daily cards | Passed | api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q127 | Before/after scores | Passed | api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q128 | HC-01 coeliac | Passed | api/slice-ef.test.ts |  |
| Q129 | Network inspection on all screens | Partial | e2e/core.spec.ts, unit/rules.test.ts | Browser tests visit 22 screens as a Pro user plus the whole sign-up flow: zero third-party requests, no server errors, no page errors (e2e/core.spec.ts). Not visited by that check: experiment detail, morning review, the sign-in code screen and the public share page. |
| Q130 | Helpline and emergency numbers | Passed | api/slice-a-account.test.ts, unit/rules.test.ts |  |
| Q131 | Ingredient left untouched on the checklist | Passed | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q132 | ML-08 None of these, then one item changed to Had | Passed | api/slice-c-meal-ai.test.ts |  |
| Q133 | Restaurant meal: onion Not sure, dairy Didn't have; rest of day fully known | Passed | unit/insights.test.ts |  |
| Q134 | Onion eaten at 20:00 on day D-1, none on day D | Passed | unit/insights.test.ts |  |
| Q135 | DY-03 Mostly | Passed | unit/insights.test.ts |  |
| Q136 | Possible triggers with 5 groups compared | Passed | unit/insights.test.ts |  |
| Q137 | Difference 1.4 overall but opposite direction in the two halves | Passed | unit/insights.test.ts |  |
| Q138 | Group present on 85% of usable days after 21 days | Passed | unit/insights.test.ts |  |
| Q139 | Free user with 14 logged and 9 confirmed days | Passed | api/slice-a-days.test.ts |  |
| Q140 | User upgrades with 12 free meals in last 7 days | Passed | api/slice-bd-pro.test.ts |  |
| Q141 | Keep an eye on it mode with KM-02 No for dairy | Passed | api/slice-bd-pro.test.ts, unit/insights.test.ts |  |
| Q142 | Every allowed card shown within 14 days | Passed | unit/cards.test.ts |  |
| Q143 | Third swap experiment within 180 days | Passed | api/slice-ef.test.ts |  |
| Q144 | API request for wheat or multi-group experiment | Passed | api/slice-ef.test.ts |  |
| Q145 | User pauses Pro for 2 months | Passed | api/slice-ef.test.ts |  |
| Q146 | User logs an unfollowed habit on 10 days | Passed | unit/insights.test.ts |  |
| Q147 | AI accuracy harness run | Blocked | unit/ai-eval.test.ts | Harness built and unit-tested. The real run needs the 300 dishes, 100 photos and an AI key. No accuracy number is claimed. |
| Q148 | Scan UI, cards and help page | Partial | unit/cards.test.ts, unit/rules.test.ts | Help text matches the stored copy and is now labelled 'Adapted from NHS, Bloating' (rule test blocks any 'word for word' claim). Every published card links a source. Automated source check 17-18 Nov (docs/content/): kiwifruit card draft (broken source), seven cards have proposed corrections awaiting review, CDC page blocks automated checks. Not a human review. |
| Q149 | Restaurant paneer curry: AI lists dairy and chilli, misses garlic; user marks both Had | Passed | unit/insights.test.ts |  |
| Q150 | Home-made meal (ML-06 Home): AI lists dairy only; user marks it Had | Passed | unit/insights.test.ts |  |
| Q151 | Strongest episode starts 11:00; onion eaten at 20:00 the same day | Passed | unit/insights.test.ts |  |
| Q152 | DY-03 Mostly; dairy logged at lunch; no fizzy drinks logged | Passed | unit/insights.test.ts |  |
| Q153 | Kiwifruit experiment requested with FX-03 Yes or not answered | Passed | api/slice-ef.test.ts |  |
| Q154 | Registry consistency check | Passed | unit/rules.test.ts |  |
| Q155 | Bloating on exactly 12 of the last 30 days | Passed | api/slice-a-days.test.ts, unit/rules.test.ts |  |
| Q156 | Bloating on 13 of 30 days; user opens Today | Passed | api/slice-a-days.test.ts |  |
| Q157 | 13 of 30 days; ON-14 50-59 and ON-15 Yes | Passed | api/slice-a-days.test.ts, unit/rules.test.ts |  |
| Q158 | 13 of 30 days; ON-14 skipped, or 40-49, or ON-15 No / Prefer not to say | Passed | api/slice-a-days.test.ts, unit/rules.test.ts |  |
| Q159 | AI request, analytics events and cards for a user with ON-14 / ON-15 / FH-01 / ON-10 answers | Passed | api/slice-c-meal-ai.test.ts, api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q160 | Each EP-08a option selected in turn | Passed | api/slice-a-episodes.test.ts |  |
| Q161 | User selects 'Sudden, severe stomach ache with a swollen tummy' in a country without a listed number | Passed | unit/rules.test.ts |  |
| Q162 | Pro user ticks Abdominal pain in EP-08 twice in one day | Passed | api/slice-bd-pro.test.ts |  |
| Q163 | Blood in poo selected | Passed | api/slice-a-episodes.test.ts |  |
| Q164 | CY-01 visible without ON-10 Cycle context | Passed | api/slice-a-days.test.ts, unit/insights.test.ts |  |
| Q165 | Your cycle with 2 complete cycles logged | Passed | unit/insights.test.ts |  |
| Q166 | Your cycle with 3+ cycles and 7+ usable days per window | Passed | unit/insights.test.ts |  |
| Q167 | ON-10 Perimenopause or menopause selected | Passed | unit/insights.test.ts |  |
| Q168 | Medicine with MD-04 'Iron' started; 9 usable days before and 8 after within 14 days | Passed | unit/insights.test.ts |  |
| Q169 | Medicine change with only 4 usable days after | Passed | unit/insights.test.ts |  |
| Q170 | WK-01 answered on Monday | Passed | api/slice-a-days.test.ts |  |
| Q171 | EP-03 Clothes felt tighter | Passed | api/slice-bd-pro.test.ts |  |
| Q172 | Days with a large meal (ML-04 Large) vs without, 7+ each | Passed | unit/insights.test.ts |  |
| Q173 | Your usual with 14+ confirmed days | Passed | unit/insights.test.ts |  |
| Q174 | Possible-trigger result where 6 of 9 'with' days also had poor sleep | Passed | unit/insights.test.ts |  |
| Q175 | Any comparison result | Passed | api/slice-bd-pro.test.ts |  |
| Q176 | Pro user in week 2, after first possible trigger, and in Keep an eye on it mode | Passed | api/slice-bd-pro.test.ts |  |
| Q177 | 90 days since Pro start | Partial | api/slice-bd-pro.test.ts | A quarterly snapshot is created after 90 days (tested once). The quarterly summary screen is labelled 'later' in the plan and is not built. |
| Q178 | AI result for a photo and for a typed dish | Partial | api/slice-c-meal-ai.test.ts | Typed dishes are tested. Photo labels depend on a real AI provider, which is not connected. |
| Q179 | Doctor PDF generated | Passed | api/slice-bd-pro.test.ts |  |
| Q180 | FH-01 answered | Passed | api/slice-bd-pro.test.ts |  |
| Q181 | HC-04 'Anaemia found' recorded | Passed | api/slice-bd-pro.test.ts |  |
| Q182 | AI provider switched in configuration | Partial | unit/rules.test.ts | Both providers share one fixed schema and the mock passes it. Switching to the real provider is untested (no key). |
| Q183 | AI failure rate above threshold, or a background job stuck | Not implemented | – | AI failure counts show in the founder tools and a failed check is shown plainly to the user (tested under Q130). No automatic alert yet: the plan gives no threshold, so the owner must choose one (DECISIONS.md). |
| Q184 | Security suite: expired export link, revoked share link, deleted account, admin access, restored backup | Partial | api/slice-a-account.test.ts, api/slice-ef.test.ts | Expired export link, revoked share, deleted account and founder access are tested. Restored backup: see Q33. |
| Q185 | Product analytics events | Passed | api/slice-ef.test.ts |  |
| Q186 | Feature registry | Passed | unit/rules.test.ts |  |
| Q187 | Any research or secondary-use request | Not implemented | – | No research or secondary use exists anywhere; a refusal path is not built because there is nothing to request. |
| Q188 | AI accuracy harness | Blocked | unit/ai-eval.test.ts | Harness reports the regional Indian set separately (unit-tested). Real run blocked as Q147. |
| Q189 | Learn library | Partial | api/slice-ef.test.ts, unit/cards.test.ts | All 15 articles are listed with sources, as outlines. The full article texts are not written. |
| Q190 | Monthly AI spending limit reached | Passed | api/slice-c-meal-ai.test.ts |  |
| Q191 | AI spend reaches 50%, 80% and 100% of the monthly limit | Partial | api/slice-c-meal-ai.test.ts | Alerts are created once per level in the founder outbox with no user data (tested). Sending them by email needs Resend, which is not connected. |
| Q192 | 11th AI check by one user within an hour | Passed | api/slice-c-meal-ai.test.ts |  |
| Q193 | 41st AI check by one user in a day | Passed | api/slice-c-meal-ai.test.ts |  |
| Q194 | Dish text of 250 characters | Passed | api/slice-c-meal-ai.test.ts |  |
| Q195 | Photo still over 2 MB after shrinking to 1600px | Passed | unit/rules.test.ts |  |
| Q196 | AI provider returns errors | Passed | api/slice-c-meal-ai.test.ts |  |
| Q197 | Same meal submitted twice with the same save key | Passed | api/slice-c-meal-ai.test.ts |  |
| Q198 | Founder turns the AI kill switch on | Passed | api/slice-c-meal-ai.test.ts |  |
| Q199 | Configuration names a model not on the approved list | Passed | unit/rules.test.ts |  |
| Q200 | One request's cost is 3 times the expected cost or more | Passed | api/slice-c-meal-ai.test.ts |  |
| Q201 | Client bundle, logs and error reports scanned | Partial | unit/rules.test.ts | Source scan for keys and client env use passes. Separate test and live keys cannot be checked: no real key exists yet. |
| Q202 | Pro user opens Your journey | Passed | api/slice-bd-pro.test.ts |  |
| Q203 | Free user taps Your journey | Passed | api/slice-bd-pro.test.ts, e2e/core.spec.ts |  |
| Q204 | ON-16 'Getting ready for a doctor visit' chosen | Passed | api/slice-bd-pro.test.ts |  |
| Q205 | 'Make doctor report' tapped in Your journey | Passed | api/slice-bd-pro.test.ts |  |
| Q206 | ON-16 changed in Me | Passed | api/slice-bd-pro.test.ts |  |
| Q207 | Baseline markers with fewer than 14 confirmed days | Passed | api/slice-bd-pro.test.ts, unit/insights.test.ts |  |
| Q208 | User has never used 'Ate out' or 'Constipated' in 30 days (after 14 days of use) | Passed | api/slice-bd-pro.test.ts |  |
| Q209 | Add meal opened by a user with saved dishes and frequent meals | Passed | api/slice-bd-pro.test.ts |  |
| Q210 | New user signs up | Passed | api/slice-a-account.test.ts |  |
| Q211 | User buys the 3-month plan | Passed | api/slice-ef.test.ts |  |
| Q212 | User picked India at sign-up but pays with a US card | Passed | api/slice-ef.test.ts, unit/rules.test.ts |  |
| Q213 | Price shown on web, iPhone and Android in each country | Passed | unit/rules.test.ts |  |
