# A. Current project audit (9 Dec 2026)

This is the starting point for the "complete functional upgrade" brief of 9 Dec 2026. Everything below was checked directly (git, the code, the hosted database's migration list, the live `/v1/version`) on 9 Dec 2026, unless a line says otherwise. Plain words first; file names are given so a developer can check each claim.

## 1. Baseline

| Item | Value | How checked |
|---|---|---|
| Publishing branch | `claude/bloat-software-build-uxzoru` at `0c1e378` | `git rev-parse origin/...` |
| Working branch | `claude/bloat-continuation-9mjd46` at `5b9df03` (notes on top of `0c1e378`) | `git log` |
| `main` | `244c80b` (older; not the publishing branch) | `git rev-parse origin/main` |
| Last publishing run | Preview run 73, success, published `0c1e378` | GitHub Actions REST API |
| Preview address | `bloat-preview.vercel.app` serves `0c1e378` | `GET /v1/version` |
| Main Vercel addresses | still on `83fe4da` (owner's decision, 24 Nov 2026) | DEPLOYMENT.md, alias check during run 73 |
| Hosted database | `bloat-test` (`qntazirusbuwfmnmihzu`) | Supabase MCP, read only |

### Hosted migrations (read only, 9 Dec 2026)

`bloat-test` has: `foundation`, `server_functions`, `synthetic_test_users`, `country_capability_set`, `doctor_report_privacy`, `server_functions_not_for_signed_in_users`, `food_cycle_v5` (`20261202164610`) and `episode_action_outcomes`.

Two facts to know:
- The preferred-name migration (`20261130120000_preferred_name`) is **not** applied there (decision D44 is still open). The app already copes with that (`name_available: false`).
- The hosted database recorded `episode_action_outcomes` as version `20261203060401`, while the repository file is `20261203043000_episode_action_outcomes.sql`. The content is the same feature; the version number differs because it was applied through the MCP tool, which stamps its own time. This does not break anything today, but a future `supabase db push` against `bloat-test` would see the repository file as "not applied". Recorded here so nobody re-applies it by accident.
- The publishing workflow does **not** check that the hosted database has every migration the code needs. Any release that depends on a new migration must have that migration applied (with the owner's separate approval) **before** it is published, or the preview breaks. This applies to this upgrade (see F, release readiness).

## 2. Branch review (no blind merges)

| Branch | Head | In the baseline? | Verdict |
|---|---|---|---|
| `claude/bloat-software-build-uxzoru` | `0c1e378` | yes (it is the baseline) | — |
| `claude/bloat-continuation-9mjd46` | `5b9df03` | yes | working branch |
| `claude/bloat-today-pass` | `437622d` | yes | fully merged earlier |
| `codex/food-cycle-engine-v5` | `58e725e` | yes | merged: periods, recipe versions, meal-timing comparison (flag off) |
| `codex/action-outcomes-typed-meals` | `314f252` | yes | merged: "What did you try?" actions and check-ins, typed-meal review (flag off) |
| `codex/ai-evidence` | `99e86ad` | **no** (12 commits) | subset of `codex/founder-review` |
| `codex/billing-readiness` | `4a49f91` | **no** (11 commits) | subset of `codex/founder-review` |
| `codex/founder-review` (= `codex/public-launch-next`, `c9d8af2`) | `c9d8af2` | **no** (29 commits) | review commit by commit; see below |
| `docs/food-cycle-engine-v5`, `chart-previews`, `patterns-charts`, `codex/d43-mobile-review`, `codex/public-launch`, `codex/ribbon-corrections` | — | content already in the baseline or preview-only | nothing to bring in |

What `codex/founder-review` holds that the baseline lacks:
- `f705aa2`: on account deletion, photos stored in **nested** storage folders are removed too. This is a privacy fix and is small. **Brought in** if it applies cleanly and its test passes (see E).
- `0062848`: sign-out clears the session on the phone even when the server-side "sign out everywhere" fails. This is a privacy fix and is small. **Brought in** on the same terms.
- `4a9cd1d` plus migration `20261201115700_founder_review_transaction.sql`: makes a founder's change and its audit record one database step (open decision D10). This needs a new hosted migration and founder tools are off on the preview. **Not brought in**: it waits for D10.
- `20261201163400_beta_country_metrics.sql`, `c694cc9`: country counts for founder metrics. Founder tools are off. **Not brought in.**
- `51a6c4c`: billing month-end. Payments are off (D19). **Not brought in.**
- `10a0850`: checks on the AI reference set. Real AI is off (D46). **Not brought in**; noted for the AI accuracy gate.
- `b686308`, `6f42ace`: History without the chart chunk, and Today date navigation and You settings. These were written before the approved redesign and would undo parts of it. **Not brought in.**
- Staging workflow commits: retired by the owner. **Not brought in.**

## 3. Sources read

- Master Plan v4.5 (172 pages), including 0.4 (wins on conflict), A11 to A18, B02 to B05 and the D sections on safety. Build Guide.
- `CLAUDE.md`, `DECISIONS.md` (48 choices, open decisions table), `PROGRESS.md`, `TEST_RESULTS.md`, `DEPLOYMENT.md`, `HANDOFF.md`.
- `docs/data/` (91 questions, 200 acceptance tests, configuration).
- `docs/food-cycle-engine-v5-spec.md` and `-review.md`, `docs/launch-action-outcomes-typed-meals.md`, `docs/public-launch-readiness.md`, `docs/eval/README.md`.
- All 9 migrations, every route under `src/app/v1/`, the domain rules in `src/lib/domain/`, the server code in `src/server/`, and the three test suites.

## 4. Conflicts between the plan and this brief

These are recorded so the owner can see them; none is silently resolved.

1. **Family history.** Plan A13 says "Family history, genetic data and ethnicity are never collected". Version 4.4 then added FH-01 (doctor report only). This brief tells us to stop collecting it. Following the brief also brings the app back in line with A13.
2. **Food experiments.** The plan describes the app as having "swap-only food experiments" (five like-for-like swaps with a one-week add-back). This brief replaces Bloat-directed swap and add-back programmes with observations the person chooses. That is an owner-directed change to an approved plan, recorded as a proposed amendment in C.
3. **Bowel description (BW-02).** The plan's BW-02 uses seven shape descriptions ("own wording; no licensed chart"). This brief replaces it with Hard / Usual for me / Soft / Loose / Watery for new entries. Old answers are kept as they were.
4. **Medical tests (HC-04) and the lactose breath test (HC-03).** The plan shows both in the doctor report. This brief stops collecting them. Old records stay exportable and deletable.
5. **Period visibility.** The brief says to hide periods "for male users". The app never collected sex. Since the V5 work it has had one optional profile question ("Gender (optional)": Woman, Man, Another identity, Prefer not to say). Only "Woman" sees period tracking today. That leaves out people of another identity who have periods. See C and the decision list.
6. **Lifestyle fields.** Most of the requested fields already exist as daily habit answers (ACT-01 to ACT-24). The brief says not to duplicate them. Only the missing ones are proposed (C, section 5).

## 5. Feature flags and what is on where

| Switch | Where set | Preview today |
|---|---|---|
| `BLOAT_OFF_FEATURES` | Vercel environment | the beta switches off `learn_library`, `daily_cards`, `experiments_habit`, `experiments_swap` |
| `BLOAT_AI_PROVIDER` | Vercel environment | `off` (no AI) |
| `BLOAT_EXPLORATORY_PATTERNS` | build and start | off (meal-timing comparison hidden) |
| `BLOAT_TYPED_MEAL_REVIEW` | build and start | off |
| `BLOAT_TEST_LOGIN` | Vercel environment | `0` |
| Payments | — | off (D19); mock billing only |

Correction (10 Dec 2026, night): this table followed the code's defaults, not Vercel. Read from Vercel, the Preview
settings on 9 Dec were: `BLOAT_OFF_FEATURES` also listing `meal_photos`; `BLOAT_EXPLORATORY_PATTERNS=1`; and
`BLOAT_TYPED_MEAL_REVIEW=1` (inactive with AI off, apart from a "Coming soon" label for meal photos). All three
were set on 3 Dec 2026. The exploratory comparisons were switched off on 10 Dec (`0`; first build with it off: Preview run 76, 11 Dec;
`DEPLOYMENT.md`).

## 6. Baseline test evidence

The release `0c1e378` passed in Preview run 73: typecheck, lint, unit tests, API tests, the full phone browser suite and the beta-settings checks on a second server. The exact counts are in `TEST_RESULTS.md` (section "Remaining design work"). The same suites were run locally on the same revision with the same results. Not checked: real phones, screen readers, and the signed-in suite on the hosted preview.

## 7. Feature inventory

The full feature-by-feature classification is the reconciliation matrix (B). In short:
- **Implemented and verified locally and in CI:** episodes and strength, warning signs, meals (typed, by hand, recent and saved dishes, food groups), habit taps, morning review, Bloat Score, History, edit and delete, export, account deletion, medicines, Possible triggers (day level), Your usual, Your journey, weekly report, doctor report and share links, periods (optional), "What did you try?" actions and check-ins, charts with tables.
- **Implemented but switched off:** experiments (habit and swap), Learn library, daily cards, AI photo and typed checks (mock only), the meal-timing comparison (flag), typed-meal review (flag).
- **Not verified independently:** real AI accuracy, real phone cameras, hosted signed-in flows beyond the six smoke checks, screen readers.
- **Missing or partial against this brief:** several meal items in one meal, Hinglish and misspelt dish names beyond a 10-dish list, lifestyle fields that are not yet habits (sleep hours and quality, mood, energy, fizzy drinks), reminders, pattern comparisons for bowel, lifestyle and relief outcomes, legal texts (stubs only, D12), and the warning-sign routing review.

## 8. Continuation baseline (10 Dec 2026)

Checked at the start of the continuation brief and again at its end.

| Item | Value | How checked |
|---|---|---|
| Working branch at the start | `2e05ab6` (notes), last app change `48f4545` | `git log` |
| Publishing branch | `claude/bloat-software-build-uxzoru` at `0c1e378`, unchanged | `git fetch` |
| Preview | serves `0c1e378` (`{"build":"0c1e378…"}`), unchanged | `/v1/version` on `bloat-preview.vercel.app` |
| Main addresses | expected `83fe4da`; not re-checked from this session (its network settings do not allow those hosts); nothing here moves them | — |
| `bloat-test` | 8 migrations, up to `20261203060401`; `20261130120000_preferred_name` and `20261209120000_functional_upgrade` not applied | read-only Supabase queries (`migration-20261209120000.md`) |
| Brief | condensed in `brief-2026-12-10-continuation.md` | — |

## Final decisions baseline (10 Dec 2026, third brief)

The owner's brief "Final founder decisions, legal boundary corrections and release preparation" (condensed in `brief-2026-12-10-final-decisions.md`) started from these values, all checked directly.

| Item | Value | How checked |
|---|---|---|
| Working branch | `claude/bloat-continuation-9mjd46` at `c827710`, last app change `a88b12a` | `git log` |
| Publishing branch and preview | `claude/bloat-software-build-uxzoru` at `0c1e378`; the preview serves `0c1e378`, unchanged | `git fetch`, `/v1/version` |
| `bloat-test` before | 8 migrations, as in the table above | Supabase connector, read only |
| `bloat-test` after the owner's yes to D44 and D48 | 10 migrations: `20261210125500` (preferred name) and `20261210125624` (functional upgrade) added; every existing record unchanged; schema identical to the tested local database | `migration-20261209120000.md`, section 7 |
| Found | Broad client grants on seven tables; corrective migration `20261210140000` prepared, applied locally only, waiting for the owner's yes | same, section 7.4 |
