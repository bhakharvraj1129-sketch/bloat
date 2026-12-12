# Handoff: Bloat Buddy, 12 Dec 2026

For whoever continues this work: ChatGPT Codex, a person, or another AI tool. Written by Claude Code at the end
of the 12 Dec 2026 session, when the owner moved the project to Codex. Everything here was checked on 12 Dec 2026;
run `git log` for anything newer. The previous handoff (1 Dec 2026) is in git history: `git show c0c7820:HANDOFF.md`.
Do not follow it: its starting branch is out of date.

Read `AGENTS.md` (the rules for agents) and `CLAUDE.md` (the full standing rules) together with this file.

---

## 1. The project in one minute

- **Bloat Buddy** (repository `bhakharvraj1129-sketch/bloat`): an installable mobile-web app for tracking bloating
  and what might go with it (meals, bowel movements, sleep, water, activity, medicines, periods). A **general
  wellness tracker, never a medical product**: no diagnosis, no urgency classification, no advice from AI.
- **Owner:** Krunal, a first-time builder. Plain words, short sentences, explain technical terms in one line. They
  make every product, legal, money and publishing decision; you prepare, build, test and ask.
- **Stack:** Next.js (App Router) and TypeScript; Supabase (PostgreSQL 17, Auth, row-level security) for data; Vercel
  for hosting; GitHub Actions for the publishing gate; Vitest and Playwright for tests; pnpm 10 and Node 22.
- **Stage:** a working test build on a public test preview, used by the owner's test account and five invited
  participants. **Not launched.** Public launch is blocked on legal, regulatory and business items (section 10).
- **The very next step:** signed-in acceptance testing of the published preview by the owner (section 10). Not new
  features.

## 2. Where everything is

| What | Where |
|---|---|
| Working branch (start here) | `claude/bloat-continuation-9mjd46`, head `82bc9c8` plus this handoff commit |
| Publishing branch (push = publish) | `claude/bloat-software-build-uxzoru`, head `14e30d0`; an ancestor of the working branch (4 commits behind it: D61 code and notes) |
| `main` | `244c80b` (24 Nov 2026), old; an ancestor of the working branch. Not used for work |
| Old `codex/*` branches | `codex/ribbon-corrections`, `codex/public-launch`, `codex/d43-mobile-review`, `codex/food-cycle-engine-v5`, `codex/action-outcomes-typed-meals`: already merged. `codex/founder-review` (= `codex/public-launch-next`), `codex/ai-evidence`, `codex/billing-readiness`: **not merged on purpose**; commit-by-commit review in `docs/upgrade-2026-12/A-audit.md` (two small privacy fixes were brought in; the rest waits for decisions D10, D19, D46 or would undo the approved design) |
| Public test preview | https://bloat-preview.vercel.app (also `bloat-git-claude-bloat-software-build-uxzoru-typeshi2.vercel.app`) |
| Old "production" addresses | `bloat-olive.vercel.app`, `bloat-typeshi2.vercel.app`, `bloat-git-main-typeshi2.vercel.app`: an older test build `83fe4da` (`dpl_DoAEN2q7gxKTrfvL9pZw1nGGEekn`), set by hand on 24 Nov by the owner's decision. Not a launch. Leave them alone |
| Vercel | Team `typeshi2` (`team_Wj95GJFGqhuogHHSfPsLO3vg`), project `bloat` (`prj_VU5KCPfstYnPIRIiKnlXC01WHich`). Automatic Git builds are off (`vercel.json`) |
| Supabase | Project `bloat-test` (`qntazirusbuwfmnmihzu`), PostgreSQL 17, us-east-1, Free plan (no platform backups). **The only project you may ever touch, and only with the owner's yes.** A retired `bloat-staging` project and Vercel project exist (`docs/ops/staging-retirement.md`); do not use them |
| Publishing gate | `.github/workflows/preview.yml` ("Preview") |
| Specifications | `docs/source-pdfs/` (Master Plan v4.5 and Build Guide), `docs/data/` (questions, acceptance tests, configuration as JSON) |
| Approved design | `docs/design/` (tokens, rules, Slice A screens) and the complete connected prototype of 30 Nov 2026 (`docs/review/2026-11-30-complete/`; also https://claude.ai/artifact/7irPi2Z796VmTpFPWmqqSP), decision D43 |

## 3. What is live now (12 Dec 2026)

**Test preview.** `bloat-preview.vercel.app` serves commit `14e30d04aa99222e3ffed891d9fe4e71341a21d7` (app code
`5c08344`), deployment `dpl_GcRGyoASZeW3tGUVWhh3uDaAYhBn`, published by Preview run 76 on 11 Dec 2026, 00:59 UTC.
`/v1/version` answers that commit. It is public by the owner's decision (18 Nov 2026).

**Its Vercel Preview settings** (non-secret switches; read them with the Vercel API, not from code defaults):

| Variable | Value | Meaning |
|---|---|---|
| `BLOAT_AI_PROVIDER` | `off` | No AI anywhere, no AI spending. (If missing, the app falls back to its practice AI, so it must stay set) |
| `BLOAT_EXPLORATORY_PATTERNS` | `0` | Exploratory comparisons off. It was wrongly `1` from 3 to 10 Dec; see `DECISIONS.md` choice 52 (c) |
| `BLOAT_TEST_LOGIN` | `0` | No test login, shared password, mock purchase or test clock. Must stay `0` |
| `BLOAT_BILLING_PROVIDER` | `mock` | No real payments |
| `BLOAT_OFF_FEATURES` | `learn_library,daily_cards,experiments_habit,experiments_swap,meal_photos` | Learn library, daily cards, experiments and meal photos off |
| `BLOAT_TYPED_MEAL_REVIEW` | `1` | With AI off, only shows a "Coming soon" label for meal photos |
| `BLOAT_SIGN_IN_METHOD` | `password` | Temporary email-and-password sign-in while email delivery is off (`DEPLOYMENT.md`, "Sign-in method") |
| `BLOAT_PASSWORD_RESET` | not set | No recovery or invitation emails |
| `BLOAT_PRO_TEST_EMAILS` | (addresses) | Accounts that get Pro without paying: the owner's test account, a hosted-test address and the five participants. **Never copy these addresses anywhere** |
| `BLOAT_SERVER_SECRET` | sensitive | The server secret for `srv_tx`; never readable, never print it |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `bloat-test` | Public by design (every browser receives them) |

Supabase sign-ups are switched off in Supabase itself; nobody can create an account.

**Database `bloat-test`:** 12 migrations, the same 12 files as `supabase/migrations/` by name. The five applied
through the Supabase connector have their own hosted version numbers:

| File | Hosted version |
|---|---|
| `20261117051631_foundation` to `20261117182606_server_functions_not_for_signed_in_users` (6 files) | same numbers |
| `20261202164610_food_cycle_v5` | same number |
| `20261203043000_episode_action_outcomes.sql` | `20261203060401` |
| `20261130120000_preferred_name.sql` | `20261210125500` |
| `20261209120000_functional_upgrade.sql` | `20261210125624` |
| `20261210140000_client_grants_select_only.sql` (D59) | `20261210183626` |
| `20261212153000_revoke_client_maintain.sql` (D61) | `20261212153520` |

Every migration, its checks before and after, and how to undo it in an emergency: `docs/upgrade-2026-12/migration-20261209120000.md`
(sections 7 to 9). On 12 Dec: 63 tables (57 public with row-level security, 6 private), 269 rows, 9 accounts
(the owner's test account `bloat-tester@bloat.test`, five invited participants and synthetic accounts). **Never
change or delete any account.** Treat every row as personal data: when checking, read counts and checksums only.

**Browser roles can only read** (D59, D61): no write, truncate or maintenance right, counting inherited rights and
default privileges; each account reads only its own rows; signed-out visitors read only `feature_flags` and
`country_capabilities`. Supabase's security advisor shows two known warnings, both intended (`DECISIONS.md` choice 18):
the 14 secret-gated `srv_*` functions are callable signed out, and leaked-password protection is off (D29).

## 4. What the app does (short)

- **Recording:** bloating episodes (strength, times, multi-day, suspicions, "what did you try" and follow-ups),
  meals (several items each, names from a local FoodData Central catalogue, portion, ingredients, preparation),
  bowel movements (BW-05 scale), sleep (hours, minutes, quality), water (amounts), activity and exercise,
  medicines, periods (shown by default for women, can be turned off, hidden for men), reminders (in-app), a health
  note, and warning signs with one fixed safety note and the general medical-help page.
- **Seeing patterns:** Today (greeting, week strip, day ribbon, timeline), History (daily chart, month calendar),
  Possible triggers (deterministic comparisons with "Balloons" charts; every chart has a table twin), Your journey
  and the weekly report (Pro), a doctor report (PDF), sharing a stored report copy, data download, account deletion.
- **Free and Pro:** charts are free for everyone (owner, 9 Dec). Pro is server-checked; on the preview only the
  designated accounts have it, and no purchase is possible.
- **Off on the preview:** AI ingredient check and meal photos, experiments, Learn library, daily cards, exploratory
  comparisons (meal timing, bowel, sleep), real email, payments, founder tools.
- **Medical-help page:** fixed adapted public sector text with the Open Government Licence attribution
  (`helpPage` in `src/lib/wording.ts`, `docs/upgrade-2026-12/help-page-provenance.md`). Never attribute it to the NHS,
  never rewrite it.

Feature by feature status, with test evidence: `docs/upgrade-2026-12/B-reconciliation-matrix.md`,
`E-implementation-record.md` and `F-release-readiness.md`. Analytical rules: `D-analytical-spec.md`. Evidence for
every field, pattern, score and claim: `G-evidence-register.md`.

## 5. How the code is laid out

- `src/lib/`: rules with no side effects. `registry.ts` (reads the JSON in `docs/data/`), `time.ts`, `wording.ts`
  (fixed sentences, banned words, help page), `domain/` (day status, exposure, insights, experiments, cards, focus,
  factor patterns).
- `src/server/`: server only. `http.ts` (`route()`: sign-in check, Zod, Pro check, idempotency, error envelope),
  `db.ts` (`tx()` writes through `srv_tx`), `env.ts`, `availability.ts` (feature switches), `auth-settings.ts`,
  `ai/`, `reports.ts`, `billing.ts`.
- `src/app/v1/`: the API (33 route groups). `src/app/(app)/`: signed-in screens. `src/components/`: UI
  (`ui.tsx`, `chart-kit.tsx`; shadcn components in `src/components/shadcn`).
- `content/`: daily cards and Learn outlines. `supabase/migrations/`: forward-only SQL. `supabase/seed.sql`:
  local synthetic data.
- `tests/unit` (rules, 22 files), `tests/api` (real HTTP against the local stack, 30 files), `tests/e2e` (Playwright
  on a phone screen, 25 files), `tests/hosted` (checks against a hosted address; the signed-in ones need an
  owner-approved account), `tests/ledger` (older long runs).
- `scripts/`: `serve.sh` (build and serve on port 3100), `ci-env.sh` (writes local-only test settings),
  `check-preview-settings.mjs` (the publishing safeguard), `test-counts.mjs`, `migration-compat.sh`, report builders.

## 6. Running and testing

```bash
corepack enable && pnpm install --frozen-lockfile
pnpm typecheck && pnpm lint
pnpm test                  # rule tests, no database: 218 passed on 12 Dec
pnpm db:start              # local Supabase in Docker (needs Docker)
./scripts/ci-env.sh        # once: writes .env.local with local-only test values (refuses to overwrite outside CI)
./scripts/serve.sh         # build and serve on port 3100
pnpm test:api              # 247 passed, 13 skipped on 12 Dec
pnpm exec playwright install chromium && pnpm test:e2e   # 387 passed, 12 skipped
```

The publishing gate also runs four extra servers with other settings (beta settings on 3200, typed meal review
on 3300, exploratory analyses on 3400, password recovery on 3500); the exact commands are in `CLAUDE.md` and
`.github/workflows/preview.yml`. Latest full results: `TEST_RESULTS.md`, first section (Preview run 77, 12 Dec: every
suite passed, no retries).

**No Docker where you run?** Run typecheck, lint and rule tests locally, then open a pull request: the Preview
workflow runs every check on GitHub for pull requests (about 30 minutes) and never builds on Vercel or publishes
from a pull request. A manual run ("Run workflow") on any branch other than the publishing branch also runs only the
checks.

**Known quirks (from earlier sessions):**
- In cloud containers Docker may be installed with its daemon stopped: start `dockerd` first. After a restart it can
  refuse to start because of stale pid files (`/var/run/docker/containerd/containerd.pid`, `/var/run/docker.pid`):
  remove them and start it again. Image pulls from public registries can be rate-limited; ghcr.io needs the host
  `pkg-containers.githubusercontent.com` to be reachable.
- After many local runs, `tests/api/photo-cleanup.test.ts` and the founder-alert test in
  `tests/api/slice-c-meal-ai.test.ts` fail because the admin view shows only the newest 50 founder alerts. Run
  `pnpm db:reset` (local only) and retry before treating it as a bug.
- Browser tests can race the app when it moves focus or navigates after a save (two such races were fixed test-only
  in `14e30d0`). If one test fails alone in the gate, look for an app step the test does not wait for; never loosen
  the check.
- Failure screenshots are uploaded by the workflow as the `e2e-failures` artifact.
- Before saying what is on or off on the preview, read the Vercel Preview variables (Vercel API
  `GET /v10/projects/{project}/env`, without decrypting); code defaults and older notes were wrong once.

## 7. Publishing (only with the owner's yes for that publication)

The only way the preview address moves is the Preview workflow, on a push to `claude/bloat-software-build-uxzoru`:

0. **Settings check** (since 12 Dec, D61 brief): `scripts/check-preview-settings.mjs` reads the Vercel Preview
   variables and stops unless exploratory comparisons, the test login and recovery emails are off, AI is `off`,
   billing is `mock`, and the Learn library, daily cards and both experiments are in `BLOAT_OFF_FEATURES`. It also
   stops on a switch it cannot read, a committed `.env` file or settings in `vercel.json`. It runs first and again
   right before the Vercel build.
1. **Checks** (block publishing): typecheck, lint, rule tests, local Supabase, API and browser tests, then the extra
   servers; no beta check may be skipped.
2. **Vercel build** (blocks): reads back the deployment controls, then builds with the Preview variables.
3. **Hosted checks on the new build** (block): six account-free checks.
4. **Publish:** moves `bloat-preview.vercel.app` to the tested build and confirms it.
5. **Hosted checks after publishing** (report only) and `/v1/version` must answer the commit.

How a publication is done: get the owner's explicit yes for that specific commit; fast-forward the publishing branch
to the working branch (`git push origin <commit>:claude/bloat-software-build-uxzoru`); watch the run; record the run,
deployment and results in `DEPLOYMENT.md`, `TEST_RESULTS.md` and `PROGRESS.md`. A commit message with `[skip ci]`
skips the whole workflow: use it only for notes-only commits, never on a release head. A changed Vercel variable
reaches the preview only through a new workflow build. Emergency rollback: in Vercel, assign
`bloat-preview.vercel.app` to the previous good deployment (`DEPLOYMENT.md`, "Publishing the preview"); there is no
database rollback.

The next publication will carry the D61 privacy test and the settings check (already on the working branch). It
needs the owner's yes like any other.

## 8. Secrets and access (where they are; never their values)

| Secret or access | Where it lives | Who can change it |
|---|---|---|
| `VERCEL_TOKEN` (publishing) | GitHub repository secret | Owner |
| `BLOAT_SERVER_SECRET` | Vercel Preview variable (sensitive); only its SHA-256 is stored in `private.server_secrets` | Owner |
| Supabase publishable key and URL | Vercel variables and lines 52 and 53 of `preview.yml` (public by design) | Owner |
| Supabase and Vercel dashboards, GitHub | The owner's accounts | Owner |
| The test account's password (`bloat-tester@bloat.test`) | Only in the owner's password manager | Owner |
| Local test values | `scripts/ci-env.sh` writes them to `.env.local` (git-ignored); local Docker only | Anyone |
| Razorpay MCP key (unused) | Environment variable `RAZORPAY_MCP_TOKEN`, test mode only | Owner |

`.mcp.json` configures Claude Code's tools (Figma, Supabase scoped to `bloat-test`, Vercel, Razorpay). Codex has its
own configuration; if it is given database or Vercel access, scope it to `bloat-test` and project `bloat` only.

## 9. Decisions

`DECISIONS.md` holds 53 numbered choices (settled, with reasons and dates) and an "Open decisions" table grouped by
who can see the affected feature today. Do not reopen settled ones. Recent and important:
- **D43:** the complete connected prototype of 30 Nov is the visual and interaction specification.
- **D47:** no individualised urgency classification; one fixed safety note and the general help page.
- **D54, D55:** exploratory comparisons stay off on the preview; project-defined thresholds need a statistician's
  review before any public use.
- **D56:** FoodData Central food names only (CC0, attributed), no nutrients, no guessing ingredients from a name.
- **D59 and D61:** browser roles read only (applied to `bloat-test` 10 and 12 Dec).
- **Choice 53 (12 Dec):** D61 applied; the privacy test reads effective permissions; the settings check guards
  publishing.

Still open (owner's call; details and recommended defaults in the table): D1, D2, D18, D23, D24, D27 (Supabase plan
and backups), D28 (error alerts), D29 (leaked-password protection), D8, D11 (company name and support address),
D12 (legal text), D4, D7, D9, D13, D14, D15, D16, D42, D45 (real email through Resend), D46 (AI budget), D3, D5, D6,
D10, D17, D19 (business entity and payments), D50 (legal review), D60.

## 10. What is next, and what blocks a launch

**Next (the owner's own step):** signed-in acceptance testing on the preview with the approved test account: sign
in, record a meal, a bowel movement, sleep and water, refresh, check Today, History and Possible triggers, try on a
real phone. Guides: `docs/beta/` (tester guide, first-session checklist, owner checklist, real-phone checklist,
feedback template). Nothing signed in has been checked on the hosted preview by an agent: the password is only in the
owner's password manager, and new hosted test accounts need the owner's approval of the exact list.

**Public launch stays blocked** until these are resolved (none is development work; `F-release-readiness.md` section 6):
regulatory review of the intended use (CDSCO software guidance, FDA general wellness, Health Canada; D47); legal
review of the terms and privacy notice drafts (`docs/upgrade-2026-12/legal/`; D50, D12), including India's DPDP Rules
2025 and how long data and logs must be kept against deletion; business entity, support contact and payment provider
(D11, D19); real email (D45); real AI budget and a sourced accuracy benchmark (D46, D3); a statistician's review of
the exploratory analyses (D55); review of the medical content and emergency information; backups (D27).

## 11. Known gaps and gotchas

- Supabase's own `supabase_admin` default privileges still give the browser roles everything on objects that role
  creates. The app's database login cannot change them; every app table is created by `postgres`, and the privacy
  test checks the real tables. Recorded in the migration ledger, section 9.
- `meal_photos` is off and the AI provider is off, so the typed meal review only shows a label.
- The old test-login route answers 404 on the preview; keep it that way.
- Founder tools are off (no staff address); founder change plus audit record are two steps (D10).
- `docs/session-reports/` and `docs/review/` hold earlier reports, screenshots and prototypes: history, not tasks.

## 12. Working with the owner

- Write for a first-time builder: plain words, short sentences, one-line explanations of technical terms.
- Ask before anything outward-facing or hard to undo (section "Never without the owner's explicit yes" in
  `AGENTS.md`). Put the approval question last, on its own, naming the action and the target.
- Report results honestly: say what ran, what passed, what failed and what was not checked. No "100% complete", no
  claims of legal compliance, AI accuracy or launch readiness without evidence.
- Visual work (owner's feedback, 29 and 30 Nov): start from inspected real app references with sources, show them,
  recommend one direction and wait for approval at each step; never freehand redesigns. The owner does not want to
  pick libraries or be reminded to include agreed features. The approved prototype (D43) is the target now.
- Prefer the owner's chosen tools (`CLAUDE.md`, "Toolkit"): Motion, GSAP (start page only), AutoAnimate, Sonner,
  Vaul, Recharts, React Hook Form with Zod, shadcn and Lucide, india-pincode (server only). Follow the motion and
  chart rules there.
- Keep `PROGRESS.md`, `DECISIONS.md`, `TEST_RESULTS.md` and `DEPLOYMENT.md` current with every piece of work.
