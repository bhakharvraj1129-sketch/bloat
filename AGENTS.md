# Instructions for Codex (and any other coding agent)

Bloat Buddy ("bloat") is an installable mobile-web bloating tracker. It is a general wellness tracker, never a
medical product. The owner (Krunal) is a first-time builder: write to them in plain words and short sentences, and
explain any technical term in one line.

## Read these first, in this order

1. `HANDOFF.md`: where the project stands (12 Dec 2026), what is live, what is open, how to work. Start here.
2. `CLAUDE.md`: the standing rules. They were written for Claude Code but **apply to you in full**; only the parts
   about Claude's own tools (`.mcp.json`, `/mcp`) do not. Where `CLAUDE.md` and this file differ, the stricter one wins.
3. `DECISIONS.md` (choices 1 to 53, then "Open decisions"), `PROGRESS.md`, `TEST_RESULTS.md`, `DEPLOYMENT.md`.
4. Sources of truth: the two PDFs in `docs/source-pdfs/` (Master Plan v4.5 wins on any conflict; its section 0.4
   overrides older sections) and `docs/data/` (91 questions, 200 acceptance tests, configuration). Never retype them.

## Branches

- Work from **`claude/bloat-continuation-9mjd46`** (latest work, everything below is on it). Make your own branch
  from it (for example `codex/<topic>`) and open pull requests into it.
- **`claude/bloat-software-build-uxzoru` is the publishing branch.** Any push to it builds and publishes the public
  test preview. Never push or merge into it without the owner's explicit yes for that publication.
- `main` is old (24 Nov 2026) and is not where work happens. Do not push to it without the owner's yes.
- The older `codex/*` branches are history. `codex/founder-review` and its subsets hold commits that were reviewed and
  deliberately not brought in (`docs/upgrade-2026-12/A-audit.md`); do not merge them.

## Rules that must always hold (short form; full form in `CLAUDE.md`)

- Clients can only read their own rows (row-level security) and cannot write to any table. Every write goes through
  `srv_tx` with the server secret. `tests/api/privacy.test.ts` must always pass.
- Every mutation uses `route({ mutation: true })` and `ctx.commit()`. Pro checks happen on the server. Fail closed.
- Unknown stays unknown: never turn "not sure", "skipped" or "not tapped" into "No". Meals always save.
- Insights are deterministic code. AI never writes a result, advice or a health judgement.
- No health data in logs, analytics or error reports. Secrets only in environment variables, never in git or chat.
- Never change a rule, threshold, safety wording, medical-help text or price on your own. If unclear, write the
  question in `DECISIONS.md` and ask the owner. Do not reopen settled decisions.
- Migrations are forward-only. Never edit a migration that is applied; add a new one.
- Synthetic data only. Never create, change or delete real accounts; never send emails, texts or invitations.

## Never without the owner's explicit yes (ask first, every time)

- Publishing (any push to the publishing branch), production promotion, moving any Vercel address.
- Any change to the hosted Supabase project `bloat-test` (`qntazirusbuwfmnmihzu`): migrations, data, settings.
  Never touch any other Supabase or Vercel project of the owner.
- Changing Vercel variables. `BLOAT_TEST_LOGIN` stays `0`; exploratory comparisons, AI, real email, payments and
  public sign-up stay off (the Preview workflow refuses to publish otherwise: `scripts/check-preview-settings.mjs`).
- Paid AI, real payments, real email, inviting testers, new hosted test accounts.
- Changing `.github/workflows/preview.yml` or `vercel.json` (they are the publishing safety controls).

## How to check your work

- `pnpm install --frozen-lockfile`, then `pnpm typecheck`, `pnpm lint`, `pnpm test` (rule tests, no database needed).
- API and browser tests need Docker and a local Supabase (`pnpm db:start`, `./scripts/serve.sh`, `pnpm test:api`,
  `pnpm test:e2e`). If your environment has no Docker, open a pull request: the Preview workflow runs every check on
  GitHub for pull requests and never builds or publishes from one.
- Report only results you actually ran. Record real results in `TEST_RESULTS.md`. Never skip, disable or loosen a
  test to make it pass.

## Writing style for the owner and the app

User-facing text: sentence case, plain "and", no emoji, none of the banned words (`BANNED_PHRASES` in
`src/lib/wording.ts`). Notes and reports: plain words, short sentences, no claim of legal compliance, AI accuracy or
launch readiness without evidence.
