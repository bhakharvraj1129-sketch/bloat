# Bloat Buddy Food Logging V1 — progress tracker

**Sprint:** 23–27 December 2026, America/Chicago. **Deadline:** Sunday night. **Repository:** `bhakharvraj1129-sketch/bloat`. **Branch target:** `feature/food-logging-v1` (created from the baseline, on GitHub). **Baseline:** `6a06657be5e1ae3be35084a671b4e89b11853f19`; last documented tested Silver app commit `2241b00`. **Phase:** planning only. No modifications to existing Bloat files, no hosted migrations, no publishing, no PR. This is the live tracker and the single source of truth. The version as supplied is [Bloat_Food_Logging_Progress_Tracker.md](Bloat_Food_Logging_Progress_Tracker.md). **Last updated:** 23 December 2026, Central time.

Status definitions: DONE = verified evidence; READY = plan prepared, action not verified; DOING = active; BLOCKED = requires external access/dependency; OWNER = decision needed; TODO = not started; REVIEW = written and self-checked, but not yet accepted by its reviewer, so **not counted as done** (added for C.1). Do not record projected results as actuals. One owner per task, no more than two active planning tasks simultaneously.

## Sprint checklist

| ID | Due (Central) | Owner | Deliverable / task | Status as of Dec 23 | Evidence / next step |
|---|---|---|---|---|---|
| P01 | Wed 23 | Review assistant | Verify repo/source baseline, current food code and publishing trigger | DONE | Publishing head 6a06657; reviewed meal API, food catalogue, exposure logic and preview workflow. No tests run. |
| P02 | Wed 23 | Review assistant | Prepare product scope and source plan | DONE | Phase 1 handoff; USDA primary and other sources conditional. |
| P03 | Wed 23 | Review assistant | Prepare Claude prompts and tracker | DONE | Handoff prompts A–D and daily continuation; this tracker. |
| P04 | Wed 23 | Claude Code / founder | Create remote feature branch at verified latest approved baseline | DONE | Read back from GitHub on 23 Dec: branch exists at `b7e8d5d`, one commit after the verified base `6a06657`. Existing branches not reused. |
| P05 | Wed 23 | Claude Code | Install docs-only directory and verify push cannot publish | DONE | Commit `bcf4a31` read back from GitHub on 23 Dec. No workflow run, deployment or pull request followed, and the preview still served `2241b00`. |
| P06 | Thu 24 | Founder | Confirm D56 scope addendum, gram units, data fields, US-first, no calorie targets, and no changes yet | OWNER | FL-06, FL-07 and FL-08 approved on 23 Dec (Prompt C.1). Still open here: US first (FL-02). |
| P07 | Thu 24 | Claude Code | Record USDA dataset release and source/field licence matrix | DONE | Releases, licence and field table in [PROVIDERS.md](PROVIDERS.md). No data imported. |
| P08 | Thu 24 | Founder | Apply for eligible FatSecret US API access or provide existing authorized local credentials | BLOCKED | Founder applied for Premier Free on 23 Dec. Approval pending. No cost. |
| P09 | Thu 24 | Claude Code | Confirm FatSecret persistence and historical diary rights (written permission if needed) | BLOCKED | Only ID numbers may be kept for good by default. FatSecret staff say custom permission exists. Draft questions are ready to send: [fatsecret-questions.md](fatsecret-questions.md) (FL-15). |
| P10 | Thu 24–Fri 25 | Claude Code | 100-query provider coverage benchmark, including real US branded/chain results | DOING | USDA: 100 searches, then 100 new ones comparing three ways to search ([BENCHMARK.md](BENCHMARK.md)). FatSecret part pending approval. |
| P11 | Fri 25 | Founder / Claude Code | Resolve final core / restaurant source and fallback (barcodes deferred, FL-05) | OWNER | Main source settled: the hybrid (FL-19). Restaurants still open (FL-04). FatSecret needs its five checks ([CATALOGUE.md](CATALOGUE.md), section 8). |
| P12 | Fri 25 | GPT Astra | Complete UX flows and restaurant customization rules | REVIEW | **Reopened by C.1.** Astra now owns screens. [UX.md](UX.md) is input, and [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md) has the binding rules. |
| P13 | Sat 26 | Claude Code | Final proposed data fields, APIs, storage boundaries, privacy/security, fallback | REVIEW | **Reopened by C.1** and rewritten for the hybrid: [DATABASE.md](DATABASE.md) (88 checks passed on a throwaway database) and [API-CONTRACT.md](API-CONTRACT.md) (26 shape checks passed). Waits for technical review. |
| P14 | Sat 26 | Claude Code | QA and regression/release checklist | REVIEW | **Reopened by C.1.** [QA-GATE.md](QA-GATE.md) has new hybrid, privacy and failure tests, and an owner for each part. Waits for review. |
| P15 | Sun 27 | Claude Code | Verify branch diff is docs-only and no shared environment touched | TODO | Prompt D; evidence with exact base, HEAD, paths; no deployment/test claims. |
| P16 | Sun 27 | Founder | Approve scope, licenses/source decision and next implementation sprint | OWNER | Sunday sign-off. Do not start Phase 2 automatically. |
| P17 | Added, C.1 | Claude Code | Record the nine founder decisions with their conditions | DONE | [DECISIONS.md](DECISIONS.md), "Approved by the founder". |
| P18 | Added, C.1 | Claude Code | Hybrid food search: architecture and limits | REVIEW | [CATALOGUE.md](CATALOGUE.md). Waits for technical review. |
| P19 | Added, C.1 | Claude Code | Compare USDA direct, our copy only, and the hybrid | REVIEW | [BENCHMARK.md](BENCHMARK.md), Part 2. Accuracy and USDA speed measured. User numbers and cache hits are estimates. |
| P20 | Added, C.1 | Claude Code, then GPT Astra | Frontend handoff | REVIEW | [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md). Waits for Astra to accept it. |
| P21 | Added, C.1 | Claude Code, then security agent | Security and privacy handoff | REVIEW | [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md). Waits for the independent audit. |

**Verified completion on 23 Dec, after C.1:** 7/21 tasks (33%): P01 to P05, P07 and P17. It was 9/16 before: C.1 added five tasks and reopened three (P12, P13 and P14). **Seven are written and wait for a reviewer:** P12 to P14 and P18 to P21. P10 is half done. P06, P11 and P16 wait for the founder. P08 and P09 wait for FatSecret. P15 is Sunday's check. External provider approvals cannot be guaranteed by Sunday.

## Daily session log

| Date | Completed with evidence | In progress / blocker | Next action |
|---|---|---|---|
| Wed Dec 23 | Repo inspected; plan, prompts and tracker prepared | Branch creation 403; provider selection conditional | Run Prompt A in authenticated Claude Code; record remote SHA |
| Wed Dec 23, second session | Branch created and pushed at `b7e8d5d`; first research pass (P04; part of P07 and P09) | The two source documents had not arrived | Get the documents, then follow Prompt A |
| Wed Dec 23, third session | Both documents added unchanged; Prompt A followed; earlier work checked ([prompt-a-check.md](prompt-a-check.md)); decision numbers aligned | Push refused with 403 (P05); no USDA key (FL-14) and no FatSecret access (P08) | Push this commit; founder answers FL-06, FL-13, FL-07, FL-08 and FL-14; then Prompt B |
| Wed Dec 23, fourth session | Push confirmed (P05). USDA key stored outside the repository. 100 USDA searches run and scored ([BENCHMARK.md](BENCHMARK.md)). USDA field and licence table (P07). FatSecret storage research and draft message. Catalogue proposal ([CATALOGUE.md](CATALOGUE.md)) | FatSecret approval and written storage permission | Founder sends the FatSecret questions and answers FL-06, FL-13, FL-07 and FL-08; then Prompt C |
| Wed Dec 23, fifth session | Owner deferred barcodes to a future version (FL-05). Plan, decisions, catalogue, provider notes and test targets updated; test results kept | Prompt C waits for the owner's go-ahead | Founder authorizes Prompt C and answers the open questions |
| Wed Dec 23, sixth session | Prompt C authorized and done: [UX.md](UX.md), [DATABASE.md](DATABASE.md), [API-CONTRACT.md](API-CONTRACT.md), [QA-GATE.md](QA-GATE.md). One table of open decisions. Barcode removal checked in every planning file | Founder decisions; FatSecret approval and storage permission | Founder answers the decisions table; then Prompt D on Sunday |
| Wed Dec 23, seventh session | Prompt C.1: nine decisions recorded; hybrid designed and tested on a throwaway database; 100 new searches compared three ways; official limits checked again; [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md) and [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md) written; planning files reconciled | Technical review; security audit; Astra's design; FL-16; FatSecret | Reviewers respond; founder decides FL-16 and the other open ones; Prompt D on Sunday |
| Thu Dec 24 | — | — | Prompt B: provider license/access, benchmark and storage determination |
| Fri Dec 25 | — | — | Finish benchmark/gaps, confirm database choice, begin Prompt C |
| Sat Dec 26 | — | — | Finish UX, API/data and QA docs; list exact future integration points |
| Sun Dec 27 | — | — | Prompt D: independent readiness audit and founder go/no-go |

## Decisions — owner sign-off checklist

| Decision | Recommendation | Status |
|---|---|---|
| FL-01: sprint scope | Docs-only planning, no changes to current app, no deployment | In force; checked against the baseline on 23 Dec |
| FL-02: market | US first, UK next, continental Europe country-by-country; preserve current India/Canada | User favors US/Europe; exact sequence proposed |
| FL-03: generic/branded | USDA FoodData Central, now used through the hybrid; credited | Follows from FL-19, but not named in the approvals. Open. Trial of the hybrid: 96% everyday, 91% packaged in the top five |
| FL-04: restaurants | FatSecret US if access, benchmark and permitted persistent diary model; private manual restaurant fallback | Pending credentials, legal/storage confirmation, benchmark |
| FL-05: barcodes | Not in V1. Scanning and manual lookup deferred to a future version; Open Food Facts not needed for V1 | **Decided** by the owner, 23 Dec |
| FL-06: D56 addendum | Permit explicitly selected fields: names/brands/market/source IDs, serving/weight, optional licensed ingredient label suggestions | **Approved** 23 Dec, USDA only. No upstream doc edits in Phase 1 |
| FL-07: quantities | Optional grams, ounces, servings, cups, pieces, ml plus current qualitative portions; never guessed conversion | **Approved** 23 Dec |
| FL-08: nutrition | No calorie budgets, macros goals, diet recommendations or calories/macros display in V1; if later desired separate reviewed decision | **Approved** 23 Dec; existing safety boundaries unchanged |
| FL-09: restaurant customization | Record exact chain item/variant/size. Customizable bowls as user-confirmed components, no automatic absence/double-count | Proposed |
| FL-10: plan tiers | Free food search, diary, custom foods, favorites; preserve existing Pro ingredient/insight gates | **Approved** 23 Dec |
| FL-11: cost | No paid provider, new hosting plan, or API spending without explicit founder approval | Pending if needed |
| FL-12: rollout | Separate default-off feature flag in future phase; local synthetic tests then approved test preview only; no Phase 1 implementation | Proposed |
| FL-13: feature freeze (added) | Lift the 10 Dec freeze for food logging only | **Approved** 23 Dec. Takes effect only with Phase 2 authorization |
| FL-14: USDA test access (added) | Free data.gov key | Closed: key obtained 23 Dec |
| FL-15: questions to FatSecret (added) | Ask in writing about keeping food names and about use in a symptom diary | Owner approval required |
| FL-16: text sent outside (added) | Send only cleaned food words, on request, after the privacy work | **Open. Not authorized for real people** |
| FL-17: meal labels (added) | Optional Breakfast, Lunch, Dinner, Snack | Proposed |
| FL-18: older USDA chain items (added) | Offer as names only, with the year shown | Proposed |
| FL-19: food data (added) | **Hybrid:** USDA live, a small list and a cache. Replaces the 100,000-food proposal | **Approved** 23 Dec. The design waits for review |
| FL-20: saved meals (added) | Free, with foods and amounts only. Pro recipes unchanged | **Approved** 23 Dec |
| FL-21: new questions (added) | Meal type, amount, left-out parts | **Approved in principle** 23 Dec. Wording in Astra's phase |
| FL-22: label word list (added) | A separate list | **Approved to build** 23 Dec. On only after people check at least 200 labels |
| FL-23: USDA limit (added) | Ask USDA for more before launch | Open |
| FL-24: USDA brand file (added) | One download, outside the repository, in Phase 2 | Open |

Full wording and reasons: [DECISIONS.md](DECISIONS.md).

## Provider benchmark (fill from real synthetic queries, not assumptions)

| Category | Planned queries | Completed | Top-5 exact | Target | Evidence and gaps |
|---|---:|---:|---:|---:|---|
| Generic USDA | 25 | 25 | 24 (96%) | 90% | Target met |
| **Hybrid trial, 100 new searches** (by eye) | 100 | 100 | Everyday 24 of 25; packaged 50 of 55; restaurants 7 of 20 | As below | Method frozen first. See Part 2 |
| US branded supermarket | 35 | 35 | 27 (77%) | 80% | Just under. National brands 25 of 27; store brands 2 of 8. Five misses are in the data but badly ranked |
| US restaurant chains | 30 | 30 | 16 (53%) | 80% | Not met. 9 of 15 chains had a match. Chipotle 0 of 5. Mostly 2018 records |
| Barcode/edge cases (barcode part is history only) | 10 | 10 | 3 of 6 as printed; 6 of 6 as 14 digits | None for V1 (FL-05). Was 80% of known valid barcodes | Three of four edge cases behaved as expected; spelling mistakes failed |
| FatSecret, without barcodes | 93 | 0 | — | As above | **Pending** approval |

The figures above are for USDA. Details of every search: [BENCHMARK.md](BENCHMARK.md).

For each query record date, expected product/variant, market, provider, permitted evidence ID/URL, result match classification, portion availability, ingredient completeness, latency and error. Report results by provider and category; mark blocked if no access. No raw API payloads in repo; respect provider storage terms. Benchmark target is a proposal, not current coverage or promise. A launch gap must have a manual path or a narrower product claim.

## Risk and blocker register

| Risk | Impact | Resolution / fallback | Status |
|---|---|---|---|
| GitHub 403 write access | New planning commits stay on one computer | The branch exists. Resolved on 23 Dec: the next commit, `bcf4a31`, was pushed and read back. If a push is refused again, push from the owner's account | DONE |
| D56 names-only restriction | New fields conflict with project rules | FL-06 approved. The root file is updated as the first step of Phase 2 | DONE for planning |
| Feature freeze of 10 Dec (added) | V1 is a new feature; the handoff does not mention the freeze | FL-13 approved, from Phase 2 | DONE for planning |
| Food words sent to USDA (added, C.1) | They can hint at health, religion or names | Only on request, cleaned, no identity; security audit; FL-16 | OWNER |
| USDA's request limit (added, C.1) | Reached near 5,800 daily users (estimate). It may count shared Vercel addresses | Cache, shared budget, ask USDA (FL-23) | OWNER |
| USDA changes how search works (added, C.1) | Required words are not in its API guide | A daily check (test H-14) and the looser second try | READY |
| No FatSecret test access (added) | Its restaurant coverage is unknown | Applied for (P08); until then, private manual entry | BLOCKED |
| USDA search ranks store brands badly (added) | People cannot find foods USDA has | A better question and our own ranking: 11 of 15 in the trial, against 4 | READY |
| Catalogue too big for the Free plan (added) | Updates could fail or requests be refused | Solved by the hybrid: about 40 MB with a full cache | DONE for planning |
| Older open tabs could erase new meal details (added) | People lose amounts, brands or an answer | Keep-details rule in [API-CONTRACT.md](API-CONTRACT.md) section 8; tests D-05 and D-06 | READY |
| Label words read wrongly (added) | Wrong food group suggested | A separate list, off until people check 200 labels (FL-22); nothing answered in advance; test R-10 | READY |
| No barcode lookup in V1 (added) | Packaged foods must be found by typing | Good name and brand search, pack sizes shown, private entry | READY |
| FatSecret storage limits | Historical record persistence could violate terms | Written permissions or IDs-only approved approach plus independently user-authored records; otherwise no persistent provider logging | BLOCKED |
| Open Food Facts share-alike | Combined catalogue redistribution rights | Source separate, qualified license review; defer OFF until clear. Not in V1 (FL-05) | Deferred with barcodes |
| Chain/menu gaps | Users cannot find exact brand/item | Honest coverage, private custom restaurant foods and component entry; test variants | TODO |
| Stale / different regional food labels | Wrong identity or ingredient suggestions | Market, source revision, user confirmation; no assumed absence | READY |
| Rate limits / outage | Search unavailable | Local USDA index, bounded provider requests, manual fallback | READY |
| Existing ingestion and medical rules | Regression/duplicate diary | Reuse existing meal model and rule tests; default off; no scope change now | READY |
| Real health data / release | Privacy and user risk | Synthetic local only and separate review/approval for production, especially Europe | READY |

## Sunday gate (all items must be checked or explicitly deferred with owner acknowledgement)

The boxes are ticked on Sunday, by Prompt D, not before. On 23 Dec the branch, docs-only and no-shared-changes checks passed.

- [ ] Remote branch exists; correct repo, known base SHA and verified head.
- [ ] All diffs are docs-only additions under `docs/food-logging-v1/`; shared branches untouched by this work.
- [ ] Official provider/field/retention/attribution decisions recorded; external blockers explicit.
- [ ] US coverage benchmark completed or legitimate access blocker recorded with fallback.
- [ ] Chain menu and packaged brand UX/variant/portion edge cases agreed. Barcodes deferred (FL-05).
- [ ] Additive API/storage integration plan, privacy and deterministic exposure rules complete.
- [ ] D56 scope change and owner choices approved or plainly awaiting approval.
- [ ] QA matrix, release gate and regression protections complete.
- [ ] No shared DB, deployment, Vercel settings, workflows or existing code changed.
- [ ] Phase 2 explicitly held until founder go-ahead.

### Session close, 23 Dec, third session

`2026-12-23 03:50 CT | feature/food-logging-v1, on top of b7e8d5d | none newly closed (P04 confirmed) | prompt-a-check.md | P05 push refused with 403: owner; FL-14 and P08: owner | Push, then Prompt B | Only added Markdown in docs/food-logging-v1 | Costs: none | Nothing deployed`

### Session close, 23 Dec, fourth session

`2026-12-23 04:10 CT | feature/food-logging-v1, on top of bcf4a31 | P05, P07; USDA half of P10 | BENCHMARK.md, PROVIDERS.md, fatsecret-questions.md | FatSecret approval and storage permission: FatSecret; FL-06, FL-13, FL-07, FL-08, FL-15: owner | Prompt C | Only Markdown in docs/food-logging-v1 | Costs: none | Nothing deployed`

### Session close, 23 Dec, fifth session

`2026-12-23 15:37 CT | feature/food-logging-v1, on top of 23d6dde | no task closed; FL-05 decided | DECISIONS.md | Prompt C go-ahead and FL-06, FL-13, FL-07, FL-08, FL-15: owner; FatSecret approval: FatSecret | Prompt C, only when authorized | Only Markdown in docs/food-logging-v1 | Costs: none | Nothing deployed`

### Session close, 23 Dec, sixth session

`2026-12-23 15:55 CT | feature/food-logging-v1, on top of a2034d5 | P12, P13, P14 | UX.md, DATABASE.md, API-CONTRACT.md, QA-GATE.md | Open decisions: owner; FatSecret approval and storage permission: FatSecret | Prompt D, Sunday | Only Markdown in docs/food-logging-v1 | Costs: none | Nothing deployed`

### Session close, 23 Dec, seventh session (Prompt C.1)

`2026-12-23 17:05 CT | feature/food-logging-v1, on top of 5da003b | P17 done; P12, P13, P14 reopened; P18 to P21 in review | DECISIONS.md, CATALOGUE.md, BENCHMARK.md Part 2, FRONTEND-HANDOFF.md, SECURITY-HANDOFF.md | Reviews: technical coordinator, Astra, security agent; FL-16 and others: founder; approval and storage: FatSecret | Wait for review | Only Markdown in docs/food-logging-v1 | Costs: none | Nothing deployed`

### Session close format

`Date/time CT | Branch/head | Task IDs completed | Evidence | Blockers and owner | Next task | Diff check result | Costs incurred (if any) | No deploy confirmation`.

At each session start: read PLAN, TRACKER, DECISIONS and CLAUDE.md; confirm branch/clean tree; pick one highest-priority unblocked task. At end update this file and commit only new planning docs. Keep a second human-facing tracker only if it syncs from this one; do not create inconsistent progress records.
