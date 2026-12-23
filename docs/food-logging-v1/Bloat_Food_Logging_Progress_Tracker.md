# Bloat Buddy Food Logging V1 — progress tracker

**Sprint:** 23–27 December 2026, America/Chicago. **Deadline:** Sunday night. **Repository:** `bhakharvraj1129-sketch/bloat`. **Branch target:** `feature/food-logging-v1` (not created yet; GitHub integration 403). **Baseline:** `6a06657be5e1ae3be35084a671b4e89b11853f19`; last documented tested Silver app commit `2241b00`. **Phase:** planning only. No modifications to existing Bloat files, no hosted migrations, no publishing, no PR. Once branch is created, copy this tracker to `docs/food-logging-v1/TRACKER.md` and use the repository version as single source of truth.

Status definitions: DONE = verified evidence; READY = plan prepared, action not verified; DOING = active; BLOCKED = requires external access/dependency; OWNER = decision needed; TODO = not started. Do not record projected results as actuals. One owner per task, no more than two active planning tasks simultaneously.

## Sprint checklist

| ID | Due (Central) | Owner | Deliverable / task | Status as of Dec 23 | Evidence / next step |
|---|---|---|---|---|---|
| P01 | Wed 23 | Review assistant | Verify repo/source baseline, current food code and publishing trigger | DONE | Publishing head 6a06657; reviewed meal API, food catalogue, exposure logic and preview workflow. No tests run. |
| P02 | Wed 23 | Review assistant | Prepare product scope and source plan | DONE | Phase 1 handoff; USDA primary and other sources conditional. |
| P03 | Wed 23 | Review assistant | Prepare Claude prompts and tracker | DONE | Handoff prompts A–D and daily continuation; this tracker. |
| P04 | Wed 23 | Claude Code / founder | Create remote feature branch at verified latest approved baseline | BLOCKED | Connector attempted, HTTP 403. Use owner-authorized Claude Git; do not reuse existing branches. |
| P05 | Wed 23 | Claude Code | Install docs-only directory and verify push cannot publish | READY | Prompt A; commit and verify remote head only on feature branch. |
| P06 | Thu 24 | Founder | Confirm D56 scope addendum, gram units, data fields, US-first, no calorie targets, and no changes yet | OWNER | Review decision table below; explicit approval before implementation. |
| P07 | Thu 24 | Claude Code | Record USDA dataset release and source/field licence matrix | READY | Official FDC documentation reviewed, actual data import prohibited in Phase 1. |
| P08 | Thu 24 | Founder | Apply for eligible FatSecret US API access or provide existing authorized local credentials | OWNER | No account created; no new costs approved. Verify startup eligibility. |
| P09 | Thu 24 | Claude Code | Confirm FatSecret persistence and historical diary rights (written permission if needed) | BLOCKED | Official storable-data documentation limits indefinite fields; confirm terms and seek clarification if necessary. |
| P10 | Thu 24–Fri 25 | Claude Code | 100-query provider coverage benchmark, including real US branded/chain results | TODO | Prompt B; use authorized access, label failed/unavailable queries and no invented results; public marketing is not API evidence. |
| P11 | Fri 25 | Founder / Claude Code | Resolve final core / restaurant / barcode source and fallback | OWNER | USDA selected proposed core; restaurant & OFF conditional. If external dependency unresolved, choose manual fallback, not false completeness. |
| P12 | Fri 25 | Claude Code | Complete UX flows and restaurant customization rules | READY | Prompt C; documented initial UX, add screen specs and edge-state map. |
| P13 | Sat 26 | Claude Code | Final proposed data fields, APIs, storage boundaries, privacy/security, fallback | READY | Prompt C; read-only impact audit; no SQL migration or code change. |
| P14 | Sat 26 | Claude Code | QA and regression/release checklist | READY | Prompt C; include legacy quick logging, auth, report/deletion, owner isolation, idempotency and phone camera. |
| P15 | Sun 27 | Claude Code | Verify branch diff is docs-only and no shared environment touched | TODO | Prompt D; evidence with exact base, HEAD, paths; no deployment/test claims. |
| P16 | Sun 27 | Founder | Approve scope, licenses/source decision and next implementation sprint | OWNER | Sunday sign-off. Do not start Phase 2 automatically. |

**Verified completion at creation:** 3/16 tasks (19% rounded). Tracker is not live-synced until installed in the new branch. Branch creation is the first real blocker; do not mark it complete until remote branch read-back. External provider approvals cannot be guaranteed by Sunday.

## Daily session log

| Date | Completed with evidence | In progress / blocker | Next action |
|---|---|---|---|
| Wed Dec 23 | Repo inspected; plan, prompts and tracker prepared | Branch creation 403; provider selection conditional | Run Prompt A in authenticated Claude Code; record remote SHA |
| Thu Dec 24 | — | — | Prompt B: provider license/access, benchmark and storage determination |
| Fri Dec 25 | — | — | Finish benchmark/gaps, confirm database choice, begin Prompt C |
| Sat Dec 26 | — | — | Finish UX, API/data and QA docs; list exact future integration points |
| Sun Dec 27 | — | — | Prompt D: independent readiness audit and founder go/no-go |

## Decisions — owner sign-off checklist

| Decision | Recommendation | Status |
|---|---|---|
| FL-01: sprint scope | Docs-only planning, no changes to current app, no deployment | User instructed; technical gate pending |
| FL-02: market | US first, UK next, continental Europe country-by-country; preserve current India/Canada | User favors US/Europe; exact sequence proposed |
| FL-03: generic/branded | USDA FoodData Central downloadable FNDDS/Foundation and Branded Foods; CC0 source attribution | Proposed selection; coverage evidence pending |
| FL-04: restaurants | FatSecret US if access, benchmark and permitted persistent diary model; private manual restaurant fallback | Pending credentials, legal/storage confirmation, benchmark |
| FL-05: barcodes | USDA GTIN where available, conditional OFF for barcode coverage after ODbL review | Proposed; no remote search-as-you-type |
| FL-06: D56 addendum | Permit explicitly selected fields: names/brands/market/source IDs, serving/weight, barcode, optional licensed ingredient label suggestions | Owner approval required; no upstream doc edits in Phase 1 |
| FL-07: quantities | Optional grams, ounces, servings, cups, pieces, ml plus current qualitative portions; never guessed conversion | Proposed |
| FL-08: nutrition | No calorie budgets, macros goals, diet recommendations or calories/macros display in V1; if later desired separate reviewed decision | Proposed; existing safety boundaries unchanged |
| FL-09: restaurant customization | Record exact chain item/variant/size. Customizable bowls as user-confirmed components, no automatic absence/double-count | Proposed |
| FL-10: plan tiers | Free food search, diary, barcode, custom foods, favorites; preserve existing Pro ingredient/insight gates pending approval | Proposed |
| FL-11: cost | No paid provider, new hosting plan, or API spending without explicit founder approval | Pending if needed |
| FL-12: rollout | Separate default-off feature flag in future phase; local synthetic tests then approved test preview only; no Phase 1 implementation | Proposed |

## Provider benchmark (fill from real synthetic queries, not assumptions)

| Category | Planned queries | Completed | Top-5 exact | Target | Evidence and gaps |
|---|---:|---:|---:|---:|---|
| Generic USDA | 25 | 0 | — | 90% | Pending |
| US branded supermarket | 35 | 0 | — | 80% | Chobani, Lay's, Doritos, retailer variants, size and flavor |
| US restaurant chains | 30 | 0 | — | 80% | Chipotle, McDonald's, and at least 15 chain targets |
| Barcode/edge cases | 10 | 0 | — | 80% of known valid barcodes (separate from expected no-match) | Do not invent barcodes; verify known examples; report failures separately |

For each query record date, expected product/variant, market, provider, permitted evidence ID/URL, result match classification, portion availability, ingredient completeness, latency and error. Report results by provider and category; mark blocked if no access. No raw API payloads in repo; respect provider storage terms. Benchmark target is a proposal, not current coverage or promise. A launch gap must have a manual path or a narrower product claim.

## Risk and blocker register

| Risk | Impact | Resolution / fallback | Status |
|---|---|---|---|
| GitHub 403 write access | Branch and repo docs unavailable | Owner's authorized Git in Claude Code; verify remote head | BLOCKED |
| D56 names-only restriction | New fields conflict with project rules | Explicit founder addendum before Phase 2 | OWNER |
| FatSecret storage limits | Historical record persistence could violate terms | Written permissions or IDs-only approved approach plus independently user-authored records; otherwise no persistent provider logging | BLOCKED |
| Open Food Facts share-alike | Combined catalogue redistribution rights | Source separate, qualified license review; defer OFF until clear | OWNER |
| Chain/menu gaps | Users cannot find exact brand/item | Honest coverage, private custom restaurant foods and component entry; test variants | TODO |
| Stale / different regional food labels | Wrong identity or ingredient suggestions | Market, source revision, user confirmation; no assumed absence | READY |
| Rate limits / outage | Search unavailable | Local USDA index, bounded provider requests, manual fallback | READY |
| Existing ingestion and medical rules | Regression/duplicate diary | Reuse existing meal model and rule tests; default off; no scope change now | READY |
| Real health data / release | Privacy and user risk | Synthetic local only and separate review/approval for production, especially Europe | READY |

## Sunday gate (all items must be checked or explicitly deferred with owner acknowledgement)

- [ ] Remote branch exists; correct repo, known base SHA and verified head.
- [ ] All diffs are docs-only additions under `docs/food-logging-v1/`; shared branches untouched by this work.
- [ ] Official provider/field/retention/attribution decisions recorded; external blockers explicit.
- [ ] US coverage benchmark completed or legitimate access blocker recorded with fallback.
- [ ] Chain menu and packaged brand UX/variant/portion/barcode edge cases agreed.
- [ ] Additive API/storage integration plan, privacy and deterministic exposure rules complete.
- [ ] D56 scope change and owner choices approved or plainly awaiting approval.
- [ ] QA matrix, release gate and regression protections complete.
- [ ] No shared DB, deployment, Vercel settings, workflows or existing code changed.
- [ ] Phase 2 explicitly held until founder go-ahead.

### Session close format

`Date/time CT | Branch/head | Task IDs completed | Evidence | Blockers and owner | Next task | Diff check result | Costs incurred (if any) | No deploy confirmation`.

At each session start: read PLAN, TRACKER, DECISIONS and CLAUDE.md; confirm branch/clean tree; pick one highest-priority unblocked task. At end update this file and commit only new planning docs. Keep a second human-facing tracker only if it syncs from this one; do not create inconsistent progress records.
