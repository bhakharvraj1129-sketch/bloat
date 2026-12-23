# Food logging V1: planning folder

This folder is the single source of truth for food logging V1. Phase 1 is research, planning and specification only.
No app code, database, workflow, dependency or setting changes in Phase 1. Phase 2 needs the owner's separate yes.

- **Branch:** `feature/food-logging-v1`, made from `6a06657be5e1ae3be35084a671b4e89b11853f19`
- **Phase 1 deadline:** Sunday 27 December 2026
- **Last updated:** 23 December 2026

## Two source documents are missing

The request names two attached documents. Neither arrived, and neither is on any branch of this repository or in its
history (all 19 branches searched on 23 Dec 2026):

- `Bloat_Food_Logging_Phase_1.md` (the handoff that contains Prompt A)
- `Bloat_Food_Logging_Progress_Tracker.md`

So **Prompt A has not been followed**, because nobody working here has read it. What is in this folder comes from the
written request, the repository and official provider pages. When the two files arrive they go in this folder
unchanged, this work is checked against Prompt A, and the tracker takes over from the interim status below.

## What V1 must support (from the request)

1. Comprehensive US food search
2. Branded supermarket products, such as Chobani yogurt and Lay's chips
3. Restaurant chain foods, such as Chipotle and McDonald's
4. Customizable restaurant meals
5. Detailed portions
6. Barcode scanning
7. Private custom food entries

## Documents

| File | What it holds |
|---|---|
| [current-state.md](current-state.md) | What food logging does today, what each V1 need lacks, and which existing rules it runs into |
| [data-sources.md](data-sources.md) | USDA FoodData Central, FatSecret and Open Food Facts: coverage, access, licence, storage, limits, and what is not verified |
| [owner-decisions.md](owner-decisions.md) | Questions only the owner can answer, each with a recommendation |
| [deploy-safety.md](deploy-safety.md) | Why a push to this branch cannot publish anything |

## Interim status (until the real tracker arrives)

| Item | Status |
|---|---|
| Baseline commit checked | Done |
| Branch made | Done |
| Push cannot deploy: checked | Done, with two things that could not be read (deploy-safety.md) |
| Existing food logging reviewed | Done |
| Provider research, first pass | Done; open checks are listed in data-sources.md |
| Prompt A followed | **Blocked:** document missing |
| Supplied progress tracker updated | **Blocked:** document missing |
| USDA coverage measured with a real key | **Blocked:** needs a free data.gov key (FL-6) |
| FatSecret coverage measured | **Blocked:** needs a FatSecret account (FL-6) |
| V1 specification | Not started: waits for Prompt A and decisions FL-2 to FL-5 |
| Phase 2 | Not approved, not started |

## Working rules for this branch

- Only files inside `docs/food-logging-v1/` change. `PROGRESS.md` and `DECISIONS.md` are left alone because the
  request limits commits to new documentation files. Decisions made here are copied there when the owner allows it.
- Push only to `feature/food-logging-v1`. No merge into `main` or `claude/bloat-software-build-uxzoru`.
- Commits carry `[skip ci]`.
- This repository is public. Never put a key, a password or a person's email address in these files.
- A coverage figure needs a source and a date. Anything not measured is written as not verified.
