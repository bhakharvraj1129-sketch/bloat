# Food logging V1: planning folder

This folder is the single source of truth for food logging V1. Phase 1 is research, planning and specification only.
No app code, database, workflow, dependency or setting changes in Phase 1. Phase 2 needs the owner's separate yes.

- **Branch:** `feature/food-logging-v1`, made from `6a06657be5e1ae3be35084a671b4e89b11853f19`
- **Phase 1 deadline:** Sunday 27 December 2026
- **Last updated:** 29 December 2026
- **Status:** see [TRACKER.md](TRACKER.md). It is the only place where status is kept

## Start here

Read `PLAN.md`, `TRACKER.md`, `DECISIONS.md` and the root `CLAUDE.md` at the start of every session.

| File | What it holds |
|---|---|
| [PLAN.md](PLAN.md) | The Phase 1 handoff: scope, sources, test targets and Prompts A to D |
| [TRACKER.md](TRACKER.md) | The live tracker: tasks, test progress, risks, Sunday checklist and session log |
| [ACCEPTANCE.md](ACCEPTANCE.md) | **What GPT Astra and the next independent check still have to accept.** Two short lists, and Astra's four issues with their solutions |
| [PHASE-1-REPORT.md](PHASE-1-REPORT.md) | **The final report of Phase 1,** with what was corrected on 29 December |
| [DECISIONS.md](DECISIONS.md) | All approvals with their conditions, the scope freeze, the D56 conflict and the questions only the owner can answer |
| [PROVIDERS.md](PROVIDERS.md) | USDA FoodData Central, FatSecret and Open Food Facts: what is known and what is not |
| [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md) | **For GPT Astra:** data, states and rules for the screens |
| [CONTRACT-DELTA.md](CONTRACT-DELTA.md) | **For GPT Astra:** what changes from `food-1` to `food-2`, on one page |
| [fixtures/](fixtures/README.md) | **For GPT Astra:** 162 made-up requests and answers, and the contract as JSON Schema |
| [SECURITY-DESIGN.md](SECURITY-DESIGN.md) | **For the security agent:** the six mandatory designs, how long data stays, where it may go, every outside path |
| [SECURITY-DELTA.md](SECURITY-DELTA.md) | **For the next check:** what changed since 26 December, the 16 faults the author found, and the independent review with its five corrections |
| [LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md) | The database plan tried on a real PostgreSQL 17, with 50 connections at once, and what that found |
| [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md) | **For the security agent:** data flows, tables, keys, switches, risks, and the register of the 18 findings |
| [UX.md](UX.md) | An earlier draft of screens. Replaced by Astra's UI-3 for the layout |
| [ARCHITECTURE.md](ARCHITECTURE.md) | The backend in modules, the one door to outside services, and what was tried |
| [API-CONTRACT.md](API-CONTRACT.md) | The contract `food-2`: endpoints, shapes, states, errors and switches. The same for every interface |
| [DATABASE.md](DATABASE.md) | Proposed tables, limits, size and undo. The SQL was tested outside the repository |
| [MIGRATION-PLAN.md](MIGRATION-PLAN.md) | How the database change would be applied, checked and undone |
| [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) | The proposed branch, the ten milestones, and the exact files of Phase 2 |
| [QA-GATE.md](QA-GATE.md) | Tests with pass marks, and the release steps |
| [CATALOGUE.md](CATALOGUE.md) | **The hybrid:** our small list, each person's own USDA lists, and when a service is offered. A design, not built |
| [BENCHMARK.md](BENCHMARK.md) | Part 1: USDA's own search. Part 2: three ways to search, compared. Part 3: the order of results, tested again. Part 4: FatSecret compared with USDA |
| [fatsecret-permission.md](fatsecret-permission.md) | What FatSecret allowed in writing on 24 December, how we read it, and what is open |
| [fatsecret-questions.md](fatsecret-questions.md) | The nine questions the founder has sent, what waits for each answer, and FatSecret's general terms |
| [current-state.md](current-state.md) | What food logging does today, what V1 lacks and which rules it runs into |
| [deploy-safety.md](deploy-safety.md) | Why a push to this branch cannot publish anything |
| [prompt-a-check.md](prompt-a-check.md) | The check of the earlier work against Prompt A |

**Originals, never edited:** [Bloat_Food_Logging_Phase_1.md](Bloat_Food_Logging_Phase_1.md) and
[Bloat_Food_Logging_Progress_Tracker.md](Bloat_Food_Logging_Progress_Tracker.md), exactly as the owner supplied them on
23 December 2026. `PLAN.md` and `TRACKER.md` are the working copies.

## Who owns what

| Who | Owns |
|---|---|
| GPT Astra | Screens, prototypes, frontend code, accessibility, visual tests |
| Claude Code | Backend, database, providers, search, ingredient recognition, backend tests and security controls |
| Independent reviewer | The security and privacy review of the design, and later the audit of the code |
| Technical coordinator | Acceptance of the architecture, the database and the contract |
| Founder | Decisions, spending, and the yes for Phase 2 |

## Working rules for this branch

- Only files inside `docs/food-logging-v1/` change. The root `PROGRESS.md` and `DECISIONS.md` are left alone. Decisions
  made here are copied there when the owner allows it.
- Push only to `feature/food-logging-v1`. No pull request, and no merge into any other branch.
- Commits carry `[skip ci]`.
- This repository is public. Never put a key, a password or a person's email address in these files.
- Never store raw provider responses here. The samples hold only a few cleaned public facts from USDA.
- **Never put FatSecret's food names, servings or values here.** Its licence allows only ID numbers. Our own searches and counts are fine.
- A coverage figure needs a source and a date. Anything not measured is written as not verified.
