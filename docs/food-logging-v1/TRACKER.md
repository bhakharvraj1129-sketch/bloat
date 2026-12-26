# Bloat Buddy Food Logging V1 — progress tracker

**Sprint:** 23–27 December 2026, America/Chicago. **Deadline:** Sunday night. **Repository:** `bhakharvraj1129-sketch/bloat`. **Branch target:** `feature/food-logging-v1` (created from the baseline, on GitHub). **Baseline:** `6a06657be5e1ae3be35084a671b4e89b11853f19`; last documented tested Silver app commit `2241b00`. **Phase:** planning only. No modifications to existing Bloat files, no hosted migrations, no publishing, no PR. This is the live tracker and the single source of truth. The version as supplied is [Bloat_Food_Logging_Progress_Tracker.md](Bloat_Food_Logging_Progress_Tracker.md). **Last updated:** 25 December 2026, Central time.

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
| P08 | Thu 24 | Founder | Apply for eligible FatSecret US API access or provide existing authorized local credentials | DONE | Upgraded to Premier Free on 24 Dec. Sign-in and Premier functions checked with the founder's credentials on 25 Dec, stored outside the repository. No cost. |
| P09 | Thu 24 | Claude Code | Confirm FatSecret persistence and historical diary rights (written permission if needed) | DOING | **Main part answered in writing on 24 Dec:** logged foods may be kept ([fatsecret-permission.md](fatsecret-permission.md)). Seven questions are open, two of them important: the end of access, and reports. The message is ready (FL-15). |
| P10 | Thu 24–Fri 25 | Claude Code | 100-query provider coverage benchmark, including real US branded/chain results | DONE | USDA and FatSecret on the same 562 made-up searches ([BENCHMARK.md](BENCHMARK.md), Parts 1 to 4). |
| P11 | Fri 25 | Founder / Claude Code | Resolve final core / restaurant source and fallback (barcodes deferred, FL-05) | OWNER | Core: USDA, through the hybrid (FL-19). Restaurants: FatSecret is recommended for the US, with Build a meal for everyone. **The founder decides** FL-04, FL-25 and FL-26. |
| P12 | Fri 25 | GPT Astra | Complete UX flows and restaurant customization rules | REVIEW | **Reopened by C.1.** Astra now owns screens. [UX.md](UX.md) is input, and [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md) has the binding rules. A new Bloat interface is being developed separately (24 Dec). |
| P13 | Sat 26 | Claude Code | Final proposed data fields, APIs, storage boundaries, privacy/security, fallback | REVIEW | **Revised on 24 Dec after the technical review.** [DATABASE.md](DATABASE.md) (135 checks passed in throwaway databases) and [API-CONTRACT.md](API-CONTRACT.md) (274 checks). Waits for acceptance. |
| P14 | Sat 26 | Claude Code | QA and regression/release checklist | REVIEW | **Revised on 24 Dec.** [QA-GATE.md](QA-GATE.md) has 149 tests and a table from each finding to its tests. None has been run on app code, because none exists. |
| P15 | Sun 27 | Claude Code | Verify branch diff is docs-only and no shared environment touched | TODO | Prompt D; evidence with exact base, HEAD, paths; no deployment/test claims. |
| P16 | Sun 27 | Founder | Approve scope, licenses/source decision and next implementation sprint | OWNER | Sunday sign-off. Do not start Phase 2 automatically. |
| P17 | Added, C.1 | Claude Code | Record the nine founder decisions with their conditions | DONE | [DECISIONS.md](DECISIONS.md), "Approved by the founder". |
| P18 | Added, C.1 | Claude Code | Hybrid food search: architecture and limits | REVIEW | [CATALOGUE.md](CATALOGUE.md), revised on 24 Dec. Waits for acceptance. |
| P19 | Added, C.1 | Claude Code | Compare USDA direct, our copy only, and the hybrid | REVIEW | [BENCHMARK.md](BENCHMARK.md), Part 2. The order of results was tested again in Part 3 (P26). Accuracy and USDA speed measured. User numbers and cache hits are estimates. |
| P20 | Added, C.1 | Claude Code, then GPT Astra | Frontend handoff | REVIEW | [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md), second version of 24 Dec. Waits for Astra, also for a yes to two small changes (its section 15). |
| P21 | Added, C.1 | Claude Code, then security agent | Security and privacy handoff | REVIEW | [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md), updated on 24 Dec. R1 to R16 kept, R17 to R22 added. Waits for the independent audit. |
| P22 | Added, 24 Dec | Claude Code, then technical coordinator | Answer the ten findings of the technical review | REVIEW | Table "The ten findings" below. Waits for the coordinator to accept each one. |
| P23 | Added, 24 Dec | Claude Code, then technical coordinator | Modular backend architecture | REVIEW | [ARCHITECTURE.md](ARCHITECTURE.md) |
| P24 | Added, 24 Dec | Claude Code, then GPT Astra | Stable contract and samples for the frontend | REVIEW | Contract `food-1` and [74 samples](fixtures/README.md), all checked against it. |
| P25 | Added, 24 Dec | Claude Code, then technical coordinator | Migration and rollback plan | REVIEW | [MIGRATION-PLAN.md](MIGRATION-PLAN.md). Undo tried in a throwaway database. |
| P26 | Added, 24 Dec | Claude Code, then technical coordinator | Fresh test: everyday or packaged food first | REVIEW | [BENCHMARK.md](BENCHMARK.md), Part 3: 190 new searches, 270 requests, none failed. |
| P27 | Added, 24 Dec | Claude Code, then founder and coordinator | Order of the backend work | REVIEW | [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) |
| P28 | Added, C.3 | Claude Code | Verify what the FatSecret account can do | DONE | [PROVIDERS.md](PROVIDERS.md), "What our account can really do". Checked live on 25 Dec. |
| P29 | Added, C.3 | Claude Code, then technical coordinator | When to ask which service | REVIEW | [CATALOGUE.md](CATALOGUE.md), section 8. Four rules simulated on 562 searches. |
| P30 | Added, C.3 | Claude Code, then security agent and legal advice | What may be kept from each service, credit and notice | REVIEW | [PROVIDERS.md](PROVIDERS.md), "What may be kept, field by field". |
| P31 | Added, C.3 | Claude Code, then GPT Astra and technical coordinator | Contract additions and 13 samples for FatSecret | REVIEW | [API-CONTRACT.md](API-CONTRACT.md), section 13. Additions only, still `food-1`. |

**Verified completion on 25 Dec:** 10/31 tasks (32%): P01 to P05, P07, P08, P10, P17 and P28. It was 7/27 before: four tasks were added, and three were closed with evidence (P08, P10, P28). **Sixteen are written and wait for a reviewer:** P12 to P14, P18 to P27 and P29 to P31. P09 is partly answered. P06, P11 and P16 wait for the founder. P15 is Sunday's check.

## Where things stand on 25 December

**Three words are used strictly here.** *Written*: a document exists. *Tried*: a small copy or the plan itself was run outside the repository, with made-up data.
*Built*: app code exists and its tests passed. **Nothing is built.**

| Part | State | Evidence | Still missing |
|---|---|---|---|
| API contract `food-1` | Written and tried | 324 of 324 checks on shapes and samples | Acceptance by the coordinator and Astra. A real server |
| Samples for the frontend | **Ready to use** | 87 samples in 9 files, each checked | Astra's view on missing states |
| Backend architecture | Written. Risky parts tried | Outside door 318 of 318, FatSecret adapter 29 of 29, signed copy 17 of 17, older tabs 200,000 edits | Acceptance |
| Database and migrations | Written and tried in memory | 135 of 135, and 10 of 10 for FatSecret. No change was needed for it | PostgreSQL 17, many connections at once, real speed, hosted checks |
| Backend implementation | **Not started** | [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) | The founder's yes for Phase 2 |
| Search order | Measured on USDA | 34 of 40 plain foods, 95 of 95 packaged foods in the top five | A second reader. 500 more searches before launch |
| Restaurants | **Solved in the test, for the US** | FatSecret: 138 of 149 by eye. USDA: 41 | FL-04, FL-25, FL-26. No menu has a date |
| FatSecret account | **Checked live** | Sign-in, permissions, versions, errors, paging, country | A way to work from Vercel's changing addresses (FL-27) |
| Storage rights | Written permission for logged foods | [fatsecret-permission.md](fatsecret-permission.md) | Seven questions (FL-15) |
| Existing analysis | Tried with the app's own code | 56,000 results compared, none different | The full test suite on real changes |

### The FatSecret test in five lines (25 December)

| Kind | Finding |
|---|---|
| Measured | Restaurants 138 of 149 by eye, against 41 for USDA. Store brands 41 of 42, against 28. About three times as fast |
| Measured | No ingredient lists, no dates, US data only. Often no weight for menu items |
| Measured | Asking both services every time shows the same product twice in 216 of 562 searches. Asking only when needed: 4 |
| Estimate | About 0.7 requests to FatSecret and 1.7 to USDA for a meal of two foods |
| Proposed | USDA stays the main source. FatSecret for restaurants, and when USDA has no match. Nothing of it is kept, except what a person logs |

### The ten findings of the technical review

"Answered" means answered in the design and tried where possible. The coordinator decides whether that is enough.

| # | Finding | Answer | Where | Tried on 24 Dec |
|---:|---|---|---|---|
| 1 | Pages beyond the first cached 20 results | Whole pages of 50 records, up to four, kept in one fixed list | API section 4, DATABASE section 6 | Four pages in order, none twice. USDA's own pages: 10 of 10 fit together |
| 2 | Variants, flavors and package sizes | Every record stays its own choice, also when only the label differs. Meals keep the package | API section 5 | Grouping: 16 of 16. 61% of products with several records have different labels |
| 3 | Complete saved-meal contents | A call for one saved meal, with every item ready to log | API section 6 | Sample `saved-read`: its items are valid as a new meal |
| 4 | Meals after cached foods go or change | A signed copy travels with the food. Saving never asks USDA | API section 8 | Refreshed, removed and emptied cache: meals identical |
| 5 | Older tabs and same-named items | Match only without doubt. Otherwise reload, and change nothing | API section 9 | 200,000 random edits: 0 mix-ups. The first plan had 12,275 |
| 6 | Cache size and lifetime with many people | Every save keeps the limits itself, one saver at a time. Requests count over any 60 minutes | DATABASE sections 5 and 6 | Full cache: never above 50,000. **Real simultaneous use: not tried** |
| 7 | Everyday or packaged food first | New order, tested twice on new searches | BENCHMARK Part 3 | Everyday on top 38 of 40. Ordinary form first 34 of 40 |
| 8 | Not looked everywhere, finished, not listed | Three separate signs: `searched`, `result`, `not_listed` | API section 4 | Wrong combinations are refused. Ten foods USDA lacks: none shown as a hit |
| 9 | Switches and privacy on every outside path | One door for all six kinds of request. The database checks its switch too | ARCHITECTURE section 4, SECURITY section 9 | 60 of 60 combinations sent nothing |
| 10 | Existing logging and analysis | Only optional additions. The analysis code stays untouched | ARCHITECTURE section 3, DATABASE section 8 | 56,000 results identical |

### What the founder still has to decide

Recommendations and reasons are in [DECISIONS.md](DECISIONS.md).

| When | Decisions |
|---|---|
| Before Phase 2 | The yes for Phase 2 itself (P16). Where the code is written: a new branch from the latest approved app |
| During the build | FL-04 restaurants, **FL-26** FatSecret as a source, FL-09 how a bowl is recorded, FL-17 meal types, FL-18 older chain items, FL-24 one USDA file |
| Before a preview with FatSecret | FL-27 internet addresses |
| Before real people use the wider search | **FL-16** food words to USDA. **FL-25** food words to FatSecret. FL-28 people outside the US. FL-29 notice and credit |
| Before launch | FL-02 countries, FL-03 main source, FL-12 release, FL-23 a higher USDA limit |
| Any time | FL-11 money, **FL-15** the follow-up questions to FatSecret |

### Who we are waiting for

| Who | For what | Stops |
|---|---|---|
| Technical coordinator | Accepting the ten answers, the database and the contract | Phase 2 |
| GPT Astra | Accepting the contract, with two small changes | Freezing `food-1` |
| Security agent | Review of the design, then of the code. R1, R2 and R23 to R26 above all | Phase 2, then real people |
| FatSecret | Seven follow-up answers, once the founder sends them. Q1 (end of access) and Q3 (reports) above all | FatSecret for real people |
| USDA | A higher limit. How it treats request logs | Growth beyond about 4,600 daily users. FL-16 |
| Hosted project, read only | Is `pg_trgm` there? What is written to its logs? | Applying the migration |

### Commits and evidence

| Commit | What |
|---|---|
| `b7e8d5d` | Planning folder, first research |
| `bcf4a31` | Prompt A |
| `23d6dde` | USDA test, Part 1 |
| `a2034d5` | Barcodes deferred |
| `5da003b` | Phase 1C |
| `5635d08` | Prompt C.1 |
| `c9174c9` | Answers to the technical review, contract `food-1`, samples |
| `93b1a4f` | Tracker for it |
| `25cb17c` | This update: FatSecret checked, tested and planned (Prompt C.3) |

The trial scripts are outside this repository, on the founder's computer. Their figures are repeated in the files named above. File fingerprints of the frozen search
methods are in [BENCHMARK.md](BENCHMARK.md).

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
| Thu Dec 24, first session | Ten findings of the technical review answered in the design. Contract `food-1` with 74 samples. Database redesigned and tried again. 190 new searches. [ARCHITECTURE.md](ARCHITECTURE.md), [MIGRATION-PLAN.md](MIGRATION-PLAN.md), [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) | Acceptance by the coordinator and Astra; security audit; FL-16; FatSecret | Reviewers respond. Founder decides on Phase 2. Prompt D on Sunday |
| Fri Dec 25, first session | FatSecret Premier Free checked live. 562 made-up searches compared with USDA. Written permission recorded. Routing, storage matrix, credit and 13 samples planned | Coordinator, Astra, security audit; FL-15, FL-25 to FL-29; FatSecret's seven answers | Founder sends the questions and decides. Reviewers respond. Prompt D on Sunday |
| Sat Dec 26 | — | — | Finish UX, API/data and QA docs; list exact future integration points |
| Sun Dec 27 | — | — | Prompt D: independent readiness audit and founder go/no-go |

## Decisions — owner sign-off checklist

| Decision | Recommendation | Status |
|---|---|---|
| FL-01: sprint scope | Docs-only planning, no changes to current app, no deployment | In force; checked against the baseline on 23 Dec |
| FL-02: market | US first, UK next, continental Europe country-by-country; preserve current India/Canada | User favors US/Europe; exact sequence proposed |
| FL-03: generic/branded | USDA FoodData Central, now used through the hybrid; credited | Follows from FL-19, but not named in the approvals. Open. Trials of the hybrid: 96% everyday, 91% packaged in the top five. On 24 Dec, with a better order: 95 of 95 packaged |
| FL-04: restaurants | FatSecret US if access, benchmark and permitted persistent diary model; private manual restaurant fallback | **Open, ready to decide.** Access, benchmark and storage of logged foods are settled |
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
| FL-15: questions to FatSecret (added) | Seven follow-up questions. The main ones were answered on 24 Dec | Owner approval required to send |
| FL-16: text sent outside (added) | Send only cleaned food words, on request, after the privacy work | **Open. Not authorized for real people** |
| FL-17: meal labels (added) | Optional Breakfast, Lunch, Dinner, Snack | Proposed |
| FL-18: older USDA chain items (added) | Offer as names only, with the year shown | Proposed |
| FL-19: food data (added) | **Hybrid:** USDA live, a small list and a cache. Replaces the 100,000-food proposal | **Approved** 23 Dec. The design waits for review |
| FL-20: saved meals (added) | Free, with foods and amounts only. Pro recipes unchanged | **Approved** 23 Dec |
| FL-21: new questions (added) | Meal type, amount, left-out parts | **Approved in principle** 23 Dec. Wording in Astra's phase |
| FL-22: label word list (added) | A separate list | **Approved to build** 23 Dec. On only after people check at least 200 labels |
| FL-23: USDA limit (added) | Ask USDA for more before launch | Open |
| FL-24: USDA brand file (added) | One download, outside the repository, in Phase 2 | Open |
| FL-25: words to FatSecret (added) | Only when needed, cleaned, US only, after the privacy work | **Open. Not authorized for real people** |
| FL-26: FatSecret as a source (added) | Yes, for logged foods: ID, name, brand, restaurant, serving | Open |
| FL-27: internet addresses (added) | Ask FatSecret first. Tests from known addresses only | Open |
| FL-28: outside the US (added) | No FatSecret foods. Everything else works | Open |
| FL-29: notice and credit (added) | The wording in PROVIDERS.md | Open |

Full wording and reasons: [DECISIONS.md](DECISIONS.md).

## Provider benchmark (fill from real synthetic queries, not assumptions)

| Category | Planned queries | Completed | Top-5 exact | Target | Evidence and gaps |
|---|---:|---:|---:|---:|---|
| Generic USDA | 25 | 25 | 24 (96%) | 90% | Target met |
| **Hybrid trial, 100 new searches** (by eye) | 100 | 100 | Everyday 24 of 25; packaged 50 of 55; restaurants 7 of 20 | As below | Method frozen first. See Part 2 |
| **Order of results, 190 new searches** | 190 | 190 | Packaged 95 of 95; plain foods 36 of 40 in test B; chains 4 of 5 | As below | Method frozen before each run. See Part 3 |
| US branded supermarket | 35 | 35 | 27 (77%) | 80% | Just under. National brands 25 of 27; store brands 2 of 8. Five misses are in the data but badly ranked |
| US restaurant chains | 30 | 30 | 16 (53%) | 80% | Not met. 9 of 15 chains had a match. Chipotle 0 of 5. Mostly 2018 records |
| Barcode/edge cases (barcode part is history only) | 10 | 10 | 3 of 6 as printed; 6 of 6 as 14 digits | None for V1 (FL-05). Was 80% of known valid barcodes | Three of four edge cases behaved as expected; spelling mistakes failed |
| FatSecret, without barcodes | 562 | 562 | Restaurants 138 of 149 by eye; packaged 249 of 253; plain foods 114 of 130 | As above | Targets met for restaurants (80%) and packaged foods (80%). See Part 4 |

The figures above are for USDA. Details of every search: [BENCHMARK.md](BENCHMARK.md).

For each query record date, expected product/variant, market, provider, permitted evidence ID/URL, result match classification, portion availability, ingredient completeness, latency and error. Report results by provider and category; mark blocked if no access. No raw API payloads in repo; respect provider storage terms. Benchmark target is a proposal, not current coverage or promise. A launch gap must have a manual path or a narrower product claim.

## Risk and blocker register

| Risk | Impact | Resolution / fallback | Status |
|---|---|---|---|
| GitHub 403 write access | New planning commits stay on one computer | The branch exists. Resolved on 23 Dec: the next commit, `bcf4a31`, was pushed and read back. If a push is refused again, push from the owner's account | DONE |
| D56 names-only restriction | New fields conflict with project rules | FL-06 approved. The root file is updated as the first step of Phase 2 | DONE for planning |
| Feature freeze of 10 Dec (added) | V1 is a new feature; the handoff does not mention the freeze | FL-13 approved, from Phase 2 | DONE for planning |
| Food words sent to USDA (added, C.1) | They can hint at health, religion or names | Only on request, cleaned, no identity; security audit; FL-16 | OWNER |
| USDA's request limit (added, C.1) | Reached near 4,600 daily users (estimate, updated 24 Dec). It may count shared Vercel addresses | Cache, shared budget, ask USDA (FL-23) | OWNER |
| USDA changes how search works (added, C.1) | Required words are not in its API guide | A daily check (test H-14) and the looser second try | READY |
| No FatSecret test access (added) | Its restaurant coverage is unknown | Solved on 25 Dec: access works and coverage is measured | DONE |
| FatSecret's access could end (added, C.3) | People could lose names in their diary | Every such food is marked. Question Q1; decide before real people | OWNER |
| FatSecret and Vercel's addresses (added, C.3) | It would refuse our server | FL-27: ask FatSecret, a fixed address, or a relay | OWNER |
| Menus without a date (added, C.3) | An item may be old | Never promise a current menu; own foods and Build a meal | READY |
| USDA search ranks store brands badly (added) | People cannot find foods USDA has | A better question and our own ranking: 11 of 15 in the trial, against 4 | READY |
| Catalogue too big for the Free plan (added) | Updates could fail or requests be refused | Solved by the hybrid: about 40 MB with a full cache | DONE for planning |
| Older open tabs could erase or mix up new meal details (added) | People lose amounts, brands or an answer, or get another product's | New rule in [API-CONTRACT.md](API-CONTRACT.md) section 9; tests D-05, D-06, D-12 and D-13 | READY |
| Many people at once were never tried (added, 24 Dec) | Limits could behave differently under real load | Designed with locks; tests H-07, H-10 and H-11 on real PostgreSQL in Phase 2 | READY |
| The new Bloat interface is still changing (added, 24 Dec) | Screens may need other data | The contract does not depend on a design. Changes are discussed first | READY |
| Two teams change the contract differently (added, 24 Dec) | Screens and server stop fitting | One version, `food-1`. Breaking changes need Astra and the coordinator | READY |
| Label words read wrongly (added) | Wrong food group suggested | A separate list, off until people check 200 labels (FL-22); nothing answered in advance; test R-10 | READY |
| No barcode lookup in V1 (added) | Packaged foods must be found by typing | Good name and brand search, pack sizes shown, private entry | READY |
| FatSecret storage limits | Historical record persistence could violate terms | Written permission for logged foods, 24 Dec. Nothing else is kept; the database refuses it. Favorites and saved meals wait (Q2) | READY |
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

### Session close, 24 Dec, first session (technical review)

`2026-12-24 01:45 CT | feature/food-logging-v1, on top of 5635d08, content commit c9174c9 | no task closed; P13, P14, P18 to P21 revised; P22 to P27 in review | ARCHITECTURE.md, API-CONTRACT.md, fixtures/, DATABASE.md, MIGRATION-PLAN.md, BENCHMARK.md Part 3, BUILD-SEQUENCE.md, handoffs, QA-GATE.md | Acceptance: coordinator and Astra; audit: security agent; Phase 2, FL-16 and others: founder; access: FatSecret | Wait for Phase 2 authorization | Only planning files in docs/food-logging-v1 (Markdown and sample JSON) | Costs: none | Nothing deployed`

### Session close, 25 Dec, first session (Prompt C.3)

`2026-12-25 18:01 CT | feature/food-logging-v1, on top of 93b1a4f, content commit 25cb17c | P08, P10, P28 done; P09 partly; P29 to P31 in review | BENCHMARK.md Part 4, PROVIDERS.md, CATALOGUE.md section 8, fatsecret-permission.md, API-CONTRACT.md, fixtures/, handoffs, QA-GATE.md section 18 | FL-15, FL-25 to FL-29 and Phase 2: founder; seven answers: FatSecret; acceptance: coordinator and Astra; audit: security agent | Wait for review and Phase 2 authorization | Only planning files in docs/food-logging-v1 (Markdown and sample JSON) | Costs: none | Nothing deployed`

### Session close format

`Date/time CT | Branch/head | Task IDs completed | Evidence | Blockers and owner | Next task | Diff check result | Costs incurred (if any) | No deploy confirmation`.

At each session start: read PLAN, TRACKER, DECISIONS and CLAUDE.md; confirm branch/clean tree; pick one highest-priority unblocked task. At end update this file and commit only new planning docs. Keep a second human-facing tracker only if it syncs from this one; do not create inconsistent progress records.
