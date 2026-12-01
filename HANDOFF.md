# Handoff: Bloat Buddy, 1 Dec 2026

**Codex continuation.** Start from `codex/ribbon-corrections` at `f332331` or later.
It contains the approved design, the Today ribbon fixes in `3b4cca2`, and the
quarterly snapshot test fix in `1115e0f`. The test counts below
describe the earlier `58eee4b` build. See `TEST_RESULTS.md` for newer evidence.
The owner approved S1 preview publishing. [Run 34](https://github.com/bhakharvraj1129-sketch/bloat/actions/runs/46630070981) published `f332331`
as `dpl_DPTXKL4xgwnwvP7aJ9ZZ7pSwG1xr`. All six post-publish smoke checks passed.
The hosted preferred-name migration still requires separate approval.
The Activity, Exercise and Bowel sheets now have sticky Save controls and keep
their close prompts active for edits to time or period details. The morning review,
save confirmations and shared empty states use the prototype's styling. The
remaining visual review and owner decisions are listed in sections 7 and 8.

For whoever continues this work (a person or another AI tool). Read this first, then `CLAUDE.md`.
Written by Claude Code at the end of the 30 Nov to 1 Dec session, because the owner's Claude Code weekly
limit is nearly used up. Everything below was true when it was written; check `git log` for anything newer.

---

## 1. Where the work paused (one paragraph)

The owner approved the complete connected prototype on 30 Nov 2026 (**D43**) and asked for it to be built into the
real app. That integration is **done and fully tested locally** on the working branch at candidate commit
**`58eee4b`** (every suite passed; see section 5). **Nothing has been published.** The next step is the owner's:
**approve publishing** through the existing gated Preview workflow (section 6). After that come the owner setup
items (section 8) and the remaining design gaps (section 7).

The very last uncommitted bits (now committed with this file): a small fix to the screenshot script (the page
clock now matches the server's fixed test time) and the comparison images in `docs/review/2026-11-30-integration/`.
Those images were captured just **before** that clock fix, so on the Today shots the greeting says "Good morning"
and the ribbon's "Now" sits at the left edge. That is a capture artefact, not an app bug; re-run the script (section 9)
to get clean shots.

---

## 2. The project in one minute

- **Bloat Buddy** (repo name "bloat"): an installable mobile-web bloating tracker. A general wellness tracker, never a
  medical product. Owner: Krunal, a first-time builder: use plain words and short sentences.
- Stack: Next.js 16 (App Router), TypeScript, Tailwind 4, Supabase (Postgres + Auth), Vercel hosting, Playwright and
  Vitest tests. Package manager pnpm 10, Node 22+.
- Release being built: the plan's **S1 private beta**: invitation-only, free, every tester gets Pro switched on, no
  payments.
- Source of truth, in order: `docs/source-pdfs/` (Master Plan v4.5 wins; its section 0.4 overrides older sections),
  `docs/data/` (91 questions, 200 acceptance tests, config: never retype these), `DECISIONS.md`, `PROGRESS.md`,
  `TEST_RESULTS.md`, `DEPLOYMENT.md`, and the approved prototype (section 4).

---

## 3. Rules that must never be broken

From `CLAUDE.md` and the owner's standing instructions. If anything below seems to conflict with a request, stop and
ask the owner.

1. **Never publish without the owner's explicit yes.** Only the Preview workflow moves `bloat-preview.vercel.app` and
   the branch address. The main addresses (`bloat-olive`, `bloat-typeshi2`, `bloat-git-main-typeshi2`) stay on
   `83fe4da` (owner's decision, 24 Nov). Never touch Vercel production settings or the `bloat-zlrr` project.
2. **Supabase: only the `bloat-test` project** (`qntazirusbuwfmnmihzu`), read-only unless a migration is approved.
   The preferred-name migration (D44) is **not** approved yet.
3. **Never change, reset or delete the five participant accounts or `bloat-tester@bloat.test`.** Use disposable
   synthetic accounts (`@example.com`) on the **local** stack for tests and screenshots.
4. **Never print passwords** anywhere (chat, reports, logs, SQL output, the roster, the repository). Never put a
   secret in the repository; secrets only in environment variables.
5. **Do not send emails, texts, WhatsApp messages or invitations.** No email provider is chosen (D45).
6. **No paid AI use**; no AI key or spending limit is chosen (D46). Locally the AI is a labelled mock.
7. **Never bypass git hooks** (no `core.hooksPath=/dev/null`, no `--no-verify`).
8. Privacy and data rules: clients only read their own rows (RLS) and never write tables; every write goes through
   `srv_tx` with the server secret; `tests/api/privacy.test.ts` must pass. No health data in logs or analytics.
9. Product rules: unknown stays unknown (never turn "not sure" or "skipped" into "No"); meals always save, whatever
   the AI does; insights are deterministic code, AI never writes a result or advice; medical-help text is fixed NHS
   copy ("Adapted from NHS, Bloating"), never rewritten; no emoji; none of `BANNED_PHRASES` in `src/lib/wording.ts`.
10. Never change a rule, threshold, safety wording or price on your own: record it in `DECISIONS.md` and ask.
11. `BLOAT_TEST_LOGIN=0` on the preview, always.
12. Notes-only commits carry `[skip ci]`. Commit messages end with the attribution lines the session asks for; never
    put an AI model name in commits or code.

---

## 4. The approved design (D43) and how it was built in

- Prototype (the visual and interaction specification): https://claude.ai/artifact/7irPi2Z796VmTpFPWmqqSP, source in
  `docs/review/2026-11-30-complete/` (prototype code in `proto/`, reference screenshots in `review/shots/`,
  completion matrix `SCOPE.md`, references `REFERENCES.md`).
- Recorded as `DECISIONS.md` choice 44 (design tokens) and **choice 45** (how each screen was connected, and the six
  departures kept on purpose).
- What is now in the app (working branch):
  - **Shell:** floating tab bar with a centre button that opens "What do you want to log?" (`/today?log=choose`;
    `?log=1` still opens Log bloating). Sidebar on computers. Sheets are Vaul drawers (right-hand side on computers)
    with a sticky footer for the main action.
  - **Today** (`src/app/(app)/today/today.tsx`, `src/components/today/bloat-card.tsx`, `ribbon.tsx`, `cat.tsx`):
    "Hey, name" greeting with a time-of-day sky, week strip, bloating card (states: nothing logged, no bloating so far,
    ongoing, strength changed, ended, review due), day ribbon (strength steps on the fixed 0 to 10 scale, meal and
    activity marks, a "no bloating so far" mark, all described in words for screen readers), log tiles, "Today so far"
    timeline.
  - **Bloating sheets** (`src/components/today/bloating.tsx`): Log bloating with a sticky Save; "Bloating ongoing" with
    Change strength / It's gone and Save strength in the footer.
  - **Add meal** (`src/components/today/meal.tsx`): tabs Type it / Photo / By hand.
    - Typed, Pro: **saves first**, then the ingredient check; answers saved with `PUT /v1/meals/{id}/ingredients`
      (which now also keeps the dish when "Save as one of my dishes" is ticked, in the same save).
    - If the check fails, is paused or limited, or consent is declined: the meal is already saved; food groups can
      be marked by hand (`PUT /v1/meals/{id}/food-groups`, body `{ groups: [...] }`, with `If-Match`) or skipped.
    - Photo: **saves last**, on purpose (the dish name comes from the photo): dish check ML-07 (Keep / Edit /
      Remove / Add a dish), then "Seen in the photo" and "Usually in this recipe", then one `POST /v1/meals`.
    - By hand: food groups (D30) saved with the meal.
  - **History** (`src/app/(app)/history/history.tsx`, `src/components/history-overview.tsx`, `history-pro.tsx`,
    `history-day-panel.tsx`): stat tiles (7-day average, confirmed days, Your usual behind the 14-day gate), the NHS
    note, one card switching Chart / Calendar / List, a chosen-day panel beside the chart on computers. Counts run
    from the account's first day (`started` in `/v1/history`).
  - **Patterns** (`src/components/patterns-nav.tsx`, `src/components/balloons.tsx`): one switch across Possible
    triggers, Your journey and Weekly report (still three pages); restyled balloon cards.
  - **Sign-in frame** (`AuthPage` in `src/components/public.tsx`), **setup** segmented progress bar
    (`src/app/setup/setup.tsx`), **You** profile card (`src/app/(app)/me/me.tsx`).
  - **Preferred name:** works locally. On a database without the column (hosted `bloat-test` until D44), the state
    says `name_available: false`, Today says "Hey there", You hides the name field, and the API refuses a name with
    `NAME_NOT_AVAILABLE`; every other setting still saves.
- Departures from the prototype, kept for technical or accessibility reasons (choice 45): Week / Month / All written
  in full; switches wrap at 200% zoom; days before the account began show an empty ring, not "?"; You keeps settings
  on one page; the filled warning button uses the surface colour for its text (dark-mode contrast); Vaul's over-drag
  strip is switched off (it covered the lower controls of sheets that scroll).

---

## 5. Test status of the candidate `58eee4b` (all local; details in `TEST_RESULTS.md`)

| Suite | Result |
|---|---|
| Typecheck | passed |
| Lint | 0 errors, 5 warnings |
| Rule tests | 126 passed |
| API tests | 184 passed, 10 skipped (those 10 run on the beta-settings server) |
| Browser tests, phone | 343 passed, 0 failed, 8 skipped (7 beta-only, 1 password-reset-only) |
| Beta-settings API | 10 passed |
| Beta-settings browser (seven gate files) | 65 passed |
| Password reset (own server) | 1 passed |

**Not performed:** anything in CI or on the hosted preview, real phones, screen readers, the signed-in hosted suite.

---

## 6. Next step: publishing (only after the owner says yes)

1. The owner approves publishing `58eee4b` (or a later commit you have fully re-tested).
2. Bring the publishing branch `claude/bloat-software-build-uxzoru` up to the candidate. It is an ancestor of the
   working branch, so this is a fast-forward:
   `git push origin <commit>:claude/bloat-software-build-uxzoru`.
3. **Important:** every recent commit message contains `[skip ci]`, and a pushed head commit with `[skip ci]` skips
   the workflow. So after the push, start the workflow by hand: GitHub, Actions, **Preview**, **Run workflow** on
   `claude/bloat-software-build-uxzoru` (documented in `DEPLOYMENT.md`, "Publishing the preview"). Do not push empty
   commits to trigger it.
4. The workflow runs the full gate (checks, local stack, API and browser tests, the beta-settings checks on a second
   server), builds on Vercel, runs hosted smoke checks, then moves `bloat-preview.vercel.app` (about 15 to 20 minutes).
5. After it publishes: verify live with disposable synthetic accounts only (`DEPLOYMENT.md`, "Hosted test run"),
   delete them afterwards, record results in `PROGRESS.md`, `TEST_RESULTS.md` and `DEPLOYMENT.md`, then freeze again.
6. Roll back (emergency only) by assigning `bloat-preview.vercel.app` to the previous deployment in Vercel; the
   current one is run 26, `96c31de`, `dpl_DnksGeN4cRVvviFHtwyeAW1vQwdL`.

---

## 7. Remaining design work (not blocking the publish, honest list)

- **You:** the prototype splits settings into sub-pages (Appearance, Logging, Health background, Doctor report,
  Export, Privacy, Account). The app keeps them on one page (departure 4). Build sub-pages only if the owner wants.
- Screens restyled only through shared components, not compared one by one with the prototype: day detail
  (`/day/[date]`), doctor report, export, experiments (switched off in the beta), Learn and daily cards (off in the
  beta), upgrade, the setup steps' contents. See the scope matrix for the remaining layout differences.
- Add meal: the prototype's "When" uses small Today / time pills; the app keeps its own time picker (it handles
  earlier times and time zones). The prototype's camera "permission denied" state is not built: the app uses the
  phone's own file picker, which handles permission itself.
- Computer layouts beyond Today and History (for example a detail panel beside Patterns) follow the shared grid only.
- `SCOPE.md` (in `docs/review/2026-11-30-complete/`) has an integration status table at the top; update its
  "Tested" and "Live" columns after publishing.
- Task list in the session (for reference): I1 shared toast and empty-state styles and I4 Activity /
  Bowel / Exercise footers are implemented. I5 remaining screen comparisons and I6 publish request are open.

---

## 8. Owner decisions and setup still open (one list: `docs/beta/owner-setup-2026-11-30.md`)

- **Approve publishing** the candidate.
- **D44:** add the `preferred_name` column to `bloat-test` (migration `supabase/migrations/20261130120000_*`).
  Until then the app works without names (section 4).
- **D45:** choose an email sender (invitations, verification, password reset); until then reset and invitation
  pages stay switched off (`BLOAT_PASSWORD_RESET` unset) and accounts are made by hand.
- **D46:** AI key and monthly spending limit (typed and photo check); until then "By hand" food groups.
- D29 leaked-password protection, D27 where testers' data lives (free plan: no backups, pauses when idle).
- Content: D4 card wording, D6/D7 card sources, D16 Learn articles, D3 AI failure alert threshold.
- Business, later: D11/D12 company name, support address, Terms and Privacy template; D19 payments.

---

## 9. Local environment and commands

```bash
pnpm install
pnpm db:start                 # local Supabase in Docker
./scripts/ci-env.sh           # writes .env.local for the local stack (only if it does not exist)
./scripts/serve.sh            # builds and serves on port 3100 for tests
pnpm typecheck && pnpm lint
pnpm test                     # rule tests
pnpm test:api                 # API tests (needs the two lines above)
pnpm test:e2e                 # browser tests on a phone screen
```

Beta-settings gate (same build, second server):

```bash
BLOAT_AI_PROVIDER=off BLOAT_OFF_FEATURES=learn_library,daily_cards,experiments_habit,experiments_swap BLOAT_SIGN_IN_METHOD=password pnpm exec next start -p 3200 &
BLOAT_OFF_BASE_URL=http://127.0.0.1:3200 pnpm exec vitest run --project api tests/api/acceptance-round.test.ts
E2E_PORT=3200 E2E_SIGN_IN=password pnpm exec playwright test --trace off tests/e2e/acceptance-round.spec.ts tests/e2e/chart-preference.spec.ts tests/e2e/motion.spec.ts tests/e2e/charts.spec.ts tests/e2e/interface-review.spec.ts tests/e2e/balloons.spec.ts tests/e2e/experience.spec.ts
```

Password-reset test (local mail capture only):

```bash
BLOAT_SIGN_IN_METHOD=password BLOAT_PASSWORD_RESET=1 pnpm exec next start -p 3300 &
E2E_PORT=3300 E2E_SIGN_IN=password E2E_PASSWORD_RESET=1 pnpm exec playwright test --trace off tests/e2e/password-reset.spec.ts
```

Screenshots of the real app with the made-up "Alex" diary (local synthetic account, never a real one):

```bash
node docs/review/2026-11-30-complete/proto/scripts/current-app.cjs http://127.0.0.1:3100 <output folder>
```

After changing a migration that is not yet applied anywhere hosted: `pnpm db:reset`. Never edit an applied migration;
add a new one.

**In Claude's cloud containers only:** Docker is installed but not running. Start `dockerd` in the background; if it
fails with "process with PID … is still running", delete `/var/run/docker/containerd/containerd.pid` and
`/var/run/docker.pid` and start it again. Image pulls need the personal cloud environment named "bloat" (it allows
`pkg-containers.githubusercontent.com`). A worker restart stops Docker; the images survive.

---

## 10. Traps learned this round (save yourself the time)

- **Vaul sheets scroll themselves**, so Vaul's `::after` strip sat inside the content and painted over lower controls;
  it is switched off in `globals.css`. If a sheet's bottom looks blank, check that first.
- **Larger text vs 200% zoom:** the tests double the root font size with CSS, which media queries ignore. Use Tailwind
  **container queries** (`@container` with `@max-[20rem]:…`) for anything that must reflow for larger text.
- **Floating tab bar:** content can sit under it; tests that touch or swipe must scroll the target into the middle.
- **Validation errors are 422**, not 400. Revision checks use `If-Match` and answer 409 on a mismatch.
- `PUT /v1/meals/{id}/food-groups` takes `{ groups: [...] }` (not `food_groups`); `POST /v1/meals` takes `food_groups`.
- Local test sign-in: `POST /v1/auth/test-login` (only when `BLOAT_TEST_LOGIN=1`, local only). API calls can fix the
  server clock with the `x-bloat-test-now` header; the browser's own clock is separate (use `page.clock.setFixedTime`).
- A new local account only shows days from its creation; screenshot scripts backdate `profiles.created_at` on the
  local database for the made-up diary.
- The dish name and "Seen in photo" fixtures for photo tests are inserted into `food_suggestions` under the photo's
  save key (see `tests/e2e/mutations.spec.ts`, "Photo ingredient check").

---

## 11. Branches, commits and addresses

| What | Value |
|---|---|
| Working branch (pushing publishes nothing) | `claude/bloat-continuation-9mjd46` |
| Candidate tested | `58eee4b` (code); later commits are notes, screenshots and this file |
| Publishing branch (push or manual run publishes) | `claude/bloat-software-build-uxzoru`, at `b6f38b2`, an ancestor of the working branch |
| Testing preview | `https://bloat-preview.vercel.app`, serving run 26, `96c31de` (frozen since 28 Nov) |
| Main addresses | `bloat-olive`, `bloat-typeshi2`, `bloat-git-main-typeshi2`: older build `83fe4da`, left as they are |
| Supabase | `bloat-test` only (`qntazirusbuwfmnmihzu`) |
| Session commits this round | `ffb9760` … `58eee4b` (see `git log`) |

---

## 12. Where everything is written down

- `CLAUDE.md`: standing rules for any AI working here.
- `PROGRESS.md`: current status first, then history. `DECISIONS.md`: open decisions (D-numbers) and engineering
  choices (numbered; 44 and 45 are this design round). `TEST_RESULTS.md`: real results only. `DEPLOYMENT.md`: how
  publishing, roll back, variables and hosted checks work.
- `docs/beta/`: tester guide, owner checklists (`owner-setup-2026-11-30.md` is the latest bundled list), roster
  template, feedback template, phone checklist.
- `docs/review/2026-11-30-complete/`: the approved prototype, scope matrix, references.
- `docs/review/2026-11-30-integration/`: prototype-versus-app comparisons and app screenshots (phone, computer, dark).

---

## 13. A prompt you can give the next AI tool

> You are continuing work on the Bloat Buddy repository. First read `HANDOFF.md`, then `CLAUDE.md`, and follow every
> rule in section 3 of the handoff. The approved design is integrated and tested at commit `58eee4b` on branch
> `claude/bloat-continuation-9mjd46`. Do not publish, migrate the hosted database, send emails, or touch participant
> accounts without the owner's explicit approval in this conversation. Use plain words with the owner. Start by
> confirming the branch state with `git log`, then ask the owner whether to publish (section 6) or to continue the
> remaining design work (section 7).
