# Bloat Buddy Food Logging V1 — progress tracker

**Sprint:** 23–27 December 2026, America/Chicago. **Deadline:** Sunday night. **Repository:** `bhakharvraj1129-sketch/bloat`. **Branch target:** `feature/food-logging-v1` (created from the baseline, on GitHub). **Baseline:** `6a06657be5e1ae3be35084a671b4e89b11853f19`; last documented tested Silver app commit `2241b00`. **Phase:** planning only. No modifications to existing Bloat files, no hosted migrations, no publishing, no PR. This is the live tracker and the single source of truth. The version as supplied is [Bloat_Food_Logging_Progress_Tracker.md](Bloat_Food_Logging_Progress_Tracker.md). **Last updated:** 29 December 2026, Central time.

Status definitions: DONE = verified evidence; READY = plan prepared, action not verified; DOING = active; BLOCKED = requires external access/dependency; OWNER = decision needed; TODO = not started; REVIEW = written and self-checked, but not yet accepted by its reviewer, so **not counted as done** (added for C.1). Do not record projected results as actuals. One owner per task, no more than two active planning tasks simultaneously.

## Sprint checklist

| ID | Due (Central) | Owner | Deliverable / task | Status as of Dec 23 | Evidence / next step |
|---|---|---|---|---|---|
| P01 | Wed 23 | Review assistant | Verify repo/source baseline, current food code and publishing trigger | DONE | Publishing head 6a06657; reviewed meal API, food catalogue, exposure logic and preview workflow. No tests run. |
| P02 | Wed 23 | Review assistant | Prepare product scope and source plan | DONE | Phase 1 handoff; USDA primary and other sources conditional. |
| P03 | Wed 23 | Review assistant | Prepare Claude prompts and tracker | DONE | Handoff prompts A–D and daily continuation; this tracker. |
| P04 | Wed 23 | Claude Code / founder | Create remote feature branch at verified latest approved baseline | DONE | Read back from GitHub on 23 Dec: branch exists at `b7e8d5d`, one commit after the verified base `6a06657`. Existing branches not reused. |
| P05 | Wed 23 | Claude Code | Install docs-only directory and verify push cannot publish | DONE | Commit `bcf4a31` read back from GitHub on 23 Dec. No workflow run, deployment or pull request followed, and the preview still served `2241b00`. |
| P06 | Thu 24 | Founder | Confirm D56 scope addendum, gram units, data fields, US-first, no calorie targets, and no changes yet | DONE | FL-06, FL-07 and FL-08 approved on 23 Dec. US first (FL-02) approved on 26 Dec (Prompt D). |
| P07 | Thu 24 | Claude Code | Record USDA dataset release and source/field licence matrix | DONE | Releases, licence and field table in [PROVIDERS.md](PROVIDERS.md). No data imported. |
| P08 | Thu 24 | Founder | Apply for eligible FatSecret US API access or provide existing authorized local credentials | DONE | Upgraded to Premier Free on 24 Dec. Sign-in and Premier functions checked with the founder's credentials on 25 Dec, stored outside the repository. No cost. |
| P09 | Thu 24 | Claude Code | Confirm FatSecret persistence and historical diary rights (written permission if needed) | DOING | **Main part answered in writing on 24 Dec:** logged foods may be kept ([fatsecret-permission.md](fatsecret-permission.md)). **The founder has sent nine more questions. No answer yet.** They stop nothing in the plan, and stop FatSecret for real people. |
| P10 | Thu 24–Fri 25 | Claude Code | 100-query provider coverage benchmark, including real US branded/chain results | DONE | USDA and FatSecret on the same 562 made-up searches ([BENCHMARK.md](BENCHMARK.md), Parts 1 to 4). |
| P11 | Fri 25 | Founder / Claude Code | Resolve final core / restaurant source and fallback (barcodes deferred, FL-05) | DONE | Approved on 26 Dec: USDA main source (FL-03), FatSecret as a limited second one for the US (FL-26), Build a meal and typing (FL-04). Neither is cleared for real people. |
| P12 | Fri 25 | GPT Astra | Complete UX flows and restaurant customization rules | DONE | GPT Astra's UI-3 design and flow, approved by the founder on 26 Dec. Its data follows `food-2`. Not built. |
| P13 | Sat 26 | Claude Code | Final proposed data fields, APIs, storage boundaries, privacy/security, fallback | REVIEW | **Corrected three times on 29 Dec:** after Astra's review and the rehearsal, after the author's own security review, and after the independent review. [DATABASE.md](DATABASE.md) (235 checks, and 85 for the independent review and its check), [API-CONTRACT.md](API-CONTRACT.md) (888 checks), [SECURITY-DESIGN.md](SECURITY-DESIGN.md). Waits for acceptance. |
| P14 | Sat 26 | Claude Code | QA and regression/release checklist | REVIEW | [QA-GATE.md](QA-GATE.md) has 202 tests, with the 20 of the security review. None has been run on app code, because none exists. |
| P15 | Sun 27 | Claude Code | Verify branch diff is docs-only and no shared environment touched | DONE | Checked on 26 Dec after the push, and again after every push since: only files in this folder differ from the base. Numbers in [PHASE-1-REPORT.md](PHASE-1-REPORT.md), section 9. |
| P16 | Sun 27 | Founder | Approve scope, licenses/source decision and next implementation sprint | OWNER | Scope and sources approved on 26 Dec. **Open: the separate yes for Phase 2,** after the coordinator and Astra have accepted. The corrections C1 to C5 are checked. New questions: FL-35, FL-36. |
| P17 | Added, C.1 | Claude Code | Record the nine founder decisions with their conditions | DONE | [DECISIONS.md](DECISIONS.md), "Approved by the founder". |
| P18 | Added, C.1 | Claude Code | Hybrid food search: architecture and limits | REVIEW | [CATALOGUE.md](CATALOGUE.md), revised on 26 Dec: no shared cache, no silent second service. Waits for acceptance. |
| P19 | Added, C.1 | Claude Code | Compare USDA direct, our copy only, and the hybrid | REVIEW | [BENCHMARK.md](BENCHMARK.md), Part 2. The order of results was tested again in Part 3 (P26). Accuracy and USDA speed measured. User numbers and cache hits are estimates. |
| P20 | Added, C.1 | Claude Code, then GPT Astra | Frontend handoff | REVIEW | [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md), fifth version. Astra accepted `food-2` with four conditions, answered in [ACCEPTANCE.md](ACCEPTANCE.md). |
| P21 | Added, C.1 | Claude Code, then independent reviewer | Security and privacy handoff | REVIEW | 25 Dec: conditional pass, 18 findings. 29 Dec: a second independent review, **conditional pass for isolated Phase 2 development** (P44). The coordinator's acceptance is open. |
| P22 | Added, 24 Dec | Claude Code, then technical coordinator | Answer the ten findings of the technical review | REVIEW | Table "The ten findings" below. Waits for the coordinator to accept each one. |
| P23 | Added, 24 Dec | Claude Code, then technical coordinator | Modular backend architecture | REVIEW | [ARCHITECTURE.md](ARCHITECTURE.md) |
| P24 | Added, 24 Dec | Claude Code, then GPT Astra | Stable contract and samples for the frontend | REVIEW | Replaced by `food-2` (P34). |
| P25 | Added, 24 Dec | Claude Code, then technical coordinator | Migration and rollback plan | REVIEW | [MIGRATION-PLAN.md](MIGRATION-PLAN.md). Applied and undone on PostgreSQL 17 on 29 Dec. |
| P26 | Added, 24 Dec | Claude Code, then technical coordinator | Fresh test: everyday or packaged food first | REVIEW | [BENCHMARK.md](BENCHMARK.md), Part 3: 190 new searches, 270 requests, none failed. |
| P27 | Added, 24 Dec | Claude Code, then founder and coordinator | Order of the backend work | REVIEW | [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md), now ten milestones (P36). |
| P28 | Added, C.3 | Claude Code | Verify what the FatSecret account can do | DONE | [PROVIDERS.md](PROVIDERS.md), "What our account can really do". Checked live on 25 Dec. |
| P29 | Added, C.3 | Claude Code, then technical coordinator | When to ask which service | REVIEW | [CATALOGUE.md](CATALOGUE.md), section 8. Four rules simulated on 562 searches. |
| P30 | Added, C.3 | Claude Code, then security agent and legal advice | What may be kept from each service, credit and notice | REVIEW | [PROVIDERS.md](PROVIDERS.md), "What may be kept, field by field". |
| P31 | Added, C.3 | Claude Code, then GPT Astra and technical coordinator | Contract additions and 13 samples for FatSecret | REVIEW | Replaced by `food-2` (P34). It was called "additions only". That was wrong. |
| P32 | Added, D | Claude Code | Record the seventeen approvals and UI-3 with their conditions | DONE | [DECISIONS.md](DECISIONS.md), "Approved by the founder on 26 December 2026". |
| P33 | Added, D | Claude Code, then security agent and coordinator | Six mandatory security designs | REVIEW | [SECURITY-DESIGN.md](SECURITY-DESIGN.md). Tried with made-up data. |
| P34 | Added, D | Claude Code, then GPT Astra and coordinator | Contract `food-2`, versions, 123 samples | REVIEW | **Accepted by Astra with conditions B1 to B4,** answered on 29 Dec. **The later changes are new to Astra, and the required `title_foods` needs a yes by name** ([ACCEPTANCE.md](ACCEPTANCE.md), section 2). Now 162 samples. Final yes pending. |
| P35 | Added, D | Claude Code, then security agent | Register of the 18 findings, and the 20 tests | REVIEW | [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md), section 15. [QA-GATE.md](QA-GATE.md), section 19. No state was changed. |
| P36 | Added, D | Claude Code, then coordinator and founder | Branch proposal, ten milestones, exact files | REVIEW | [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md). Files checked again on 29 Dec, required apart from optional. The branch was not created. |
| P37 | Added, D | Claude Code, then all reviewers | Final report of Phase 1 | REVIEW | [PHASE-1-REPORT.md](PHASE-1-REPORT.md) |
| P38 | Added, 29 Dec | Claude Code | Record FL-30, and that the nine questions are sent | DONE | [DECISIONS.md](DECISIONS.md), "Approved by the founder on 29 December 2026". Nothing else was approved. |
| P39 | Added, 29 Dec | Claude Code, then GPT Astra | Solve Astra's four blocking issues, B1 to B4 | REVIEW | [ACCEPTANCE.md](ACCEPTANCE.md), section 1, with the evidence for each. |
| P40 | Added, 29 Dec | Claude Code | Rehearse the database plan on PostgreSQL 17, with many connections at once | DONE | [LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md). It found four mistakes in the plan, all corrected. It closes no finding. |
| P41 | Added, 29 Dec | Claude Code, then security agent | Security delta | REVIEW | [SECURITY-DELTA.md](SECURITY-DELTA.md), one page. |
| P42 | Added, 29 Dec | Claude Code | The author's own security review of `32a7c8b` | DONE | 16 faults found by new tests ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 6). Verdict: blocked until corrected. **Not independent, so it accepts nothing.** The full report is with the founder. |
| P43 | Added, 29 Dec | Claude Code, then independent reviewer and GPT Astra | Correct these faults in the plan | REVIEW | The independent review accepted most of them. RV-08 was reopened and corrected again (C3). 11 corrected and tried, 3 planned, 2 open (RV-09 hosted log, RV-15 scripts). |
| P44 | Added, 29 Dec | Independent reviewer (a fresh Claude session) | Independent review of `81153b6` | DONE | **Conditional pass for isolated Phase 2 development.** Ten points, five corrections ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 7). The full report is with the founder. It closed no finding. |
| P45 | Added, 29 Dec | Claude Code, then the independent reviewer | The five corrections C1 to C5 | DONE | **Checked by the reviewer, who did not write them, at `ca7feb4`: all five met in the plan** ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 8). C5 (c) still needs Astra's yes (P34). To be shown again on the built code. |
| P46 | Added, 29 Dec | Founder | Decide FL-35 (deleting an account) and FL-36 (further files) | OWNER | [DECISIONS.md](DECISIONS.md), "Decisions still open". |
| P47 | Added, 30 Dec | Claude Code, then an independent reviewer | The three small points of the check, N-1 to N-3 | REVIEW | N-1 and N-3 corrected, N-2 added to FL-35. An independent look at N-1 before the end of milestone 1. |

**Verified completion on 30 Dec:** 20/47 tasks (43%): P01 to P08, P10 to P12, P15, P17, P28, P32, P38, P40, P42, P44 and P45. It was 15/37 on 26 Dec: ten tasks were added, and five were closed with evidence (P38, P40, P42, P44, P45). **Twenty-four are written and wait for a
reviewer:** P13, P14, P18 to P27, P29 to P31, P33 to P37, P39, P41, P43 and P47. P09 waits for FatSecret. P16 and P46 wait for the founder.

## Where things stand on 30 December

**Three words are used strictly here.** *Written*: a document exists. *Tried*: a small copy or the plan itself was run outside the repository, with made-up data.
*Built*: app code exists and its tests passed. **Nothing is built.**

| Part | State | Evidence | Still missing |
|---|---|---|---|
| Screens | **Approved by the founder** (UI-3) | Astra's review, 25 Dec | Code. Devices, assistive technology |
| Contract `food-2` | **Accepted by Astra with conditions.** They are answered | 888 of 888 checks, 162 samples in 11 files | The final yes of Astra and the coordinator, also to the later changes |
| Six mandatory security designs | **Conditional pass for isolated development** by an independent review. **Its five corrections are checked and met in the plan** | Database 235, the review's findings 85, names 32 and 46, 50 connections 17, 320 withdrawals, a frozen server 30 times, door 52, hidden characters 15, signed references 42, saving 40. All passed | The coordinator. C1 to C5 shown again on the built code |
| 18 security findings | **13 open, 5 partial, 0 closed** | [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md), section 15 | Code, tests, independent check |
| Database and migrations | Written, and rehearsed on PostgreSQL 17 | 235 of 235. Applied and undone, 11 of 11 | The local Supabase stack, `pg_cron` itself, hosted checks |
| Backend and frontend code | **Not started** | [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) | The founder's yes for Phase 2 |
| Search order | Measured on USDA | 34 of 40 plain foods, 95 of 95 packaged foods in the top five | A second reader. 500 more searches before launch |
| Restaurants | Measured, for the US | FatSecret: 138 of 149 by eye. USDA: 41 | FatSecret's clearance. No menu has a date |
| FatSecret account | Checked live on 25 Dec | Sign-in, permissions, versions, errors, paging, country | An allowed way to reach it from a server (FL-27) |
| Storage rights | Written permission for logged foods | [fatsecret-permission.md](fatsecret-permission.md) | Answers to nine questions, sent by the founder |
| Existing analysis | Tried again with the app's own code | 56,000 results compared, none different | The full test suite on real changes |

### What changed on 29 December

| Before | Now | Why |
|---|---|---|
| Withdrawing a permission stopped with food logging | It always works | Astra's B1 |
| FatSecret's names stood in the meals | In one table of their own. Old screens find neutral names | Astra's B2 |
| A repeated save did not fit its own shape | Any revision, and `replayed` | Astra's B3 |
| Favorites, Today and the day could come without a credit | Every shape refuses that | Astra's B4 |
| Saving a list could fail at random. The end of a licence could leave names behind | Corrected | Found on PostgreSQL 17 |
| A permission came back after moving away and back | What has ended stays ended | RV-01 |
| Words could leave after "withdrawn" | The app says it only when no request of a running server is under way. The clock is looked at again after connecting | RV-02, IR-04 |
| One added word made FatSecret's name the person's own | Origin counts, not looks | RV-03 |
| The person's browser could read FatSecret's facts without the credit | Server only | RV-05 |
| FatSecret's exact name could stand in other texts of a meal | Refused there too | IR-01 |
| Any plain update of a permission counted as a yes | Only a clear yes counts | IR-02 |
| A hidden character wrote text into the database's log | Refused before any call | IR-03 |
| Four ways to lose a name's origin | Closed. `title_foods` is required with a food | IR-05 |

### What changed on 26 December

| Before | Now | Why |
|---|---|---|
| One cache of searches for everybody | Each person's own lists, 7 days, never extended | sec H-01, H-03 |
| A notice, and one switch for all | **Each person's own permission for each service,** checked before every request | sec H-02 |
| FatSecret was asked by itself after USDA | It is only offered | sec H-02 |
| Accepting a risk could replace FatSecret's answers | It cannot | sec H-06 |
| `food-1`, "additions only" | `food-2`, a new version | Astra's review, sec L-03 |
| About 4,600 daily users within USDA's limit | About 2,700 (estimate) | The price of private lists |

### The FatSecret test in five lines (25 December)

| Kind | Finding |
|---|---|
| Measured | Restaurants 138 of 149 by eye, against 41 for USDA. Store brands 41 of 42, against 28. About three times as fast |
| Measured | No ingredient lists, no dates, US data only. Often no weight for menu items |
| Measured | Asking both services every time shows the same product twice in 216 of 562 searches. Asking only when needed: 4 |
| Estimate | About 0.7 requests to FatSecret and 1.7 to USDA for a meal of two foods |
| Proposed | USDA stays the main source. FatSecret for restaurants, and when USDA has no match. Nothing of it is kept, except what a person logs |

### The ten findings of the technical review

> The table shows the state of 24 December. Since 26 December, finding 6 is answered by each person's own lists, and finding 9 by the check before every request.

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
| Before Phase 2 | The yes for Phase 2 itself (P16). FL-33: `food-2`, once accepted by Astra and the coordinator |
| During the build | FL-31: saved answers in the app's other routes. **FL-35:** withdraw first when an account is deleted. **FL-36:** the further files of the independent review |
| Before the migrations on the hosted project | FL-34: an hourly job in the database |
| Before real people use USDA | The clearance `usda-clearance-1` |
| Before real people use FatSecret | The clearance `fatsecret-clearance-1`. FL-32: what happens to logged foods if the licence ends |

### Who we are waiting for

| Who | For what | Stops |
|---|---|---|
| Technical coordinator | Accepting architecture, database, contract, milestones and files | Phase 2 |
| GPT Astra | The final yes to `food-2`, after B1 to B4 | Freezing it, milestone 2 |
| An independent reviewer | A look at N-1. C1 to C5 again on the built code. Later the audit of the code, by a reviewer who is not a Claude model. **Claude Code cannot accept its own work** | N-1: the end of milestone 1. The audit: real people |
| Founder | The separate yes for Phase 2. FL-35 and FL-36 | Phase 2. Milestones 4, 6 and 8 |
| FatSecret | Nine answers. The founder has sent the questions | FatSecret for real people |
| USDA | A higher limit. How it treats request logs | Growth beyond about 2,700 daily users. USDA's clearance |
| Hosted project, read only | Are `pg_trgm` and `pg_cron` there? What is written to its logs? | Applying the migrations |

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
| `25cb17c`, `422a978` | FatSecret checked, tested and planned (Prompt C.3), and the tracker for it |
| `9863642`, `6856b20` | Final reconciliation after the security review (Prompt D), and the report for it |
| `592859d`, `32a7c8b` | Astra's four issues, the rehearsal on PostgreSQL 17, and the report for it |
| `11477d8` | This update: the faults of the author's own security review corrected |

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
| Sat Dec 26 | Prompt D: seventeen decisions and UI-3 recorded. Six security designs written and tried. Contract `food-2` with 123 samples. Register of 18 findings. 20 security tests. Ten milestones with exact files. Final report | Acceptance by the coordinator, Astra and the security agent. No finding closed | Reviewers respond to [PHASE-1-REPORT.md](PHASE-1-REPORT.md). Then the founder's separate yes or no for Phase 2 |
| Sun Dec 27 | — | — | Sunday gate below, by the founder |
| Wed Dec 30 | The independent reviewer checked C1 to C5: all met in the plan, the conditional pass stands. Its three small points: N-1 and N-3 corrected, N-2 added to FL-35 | The coordinator. Astra's yes, above all to `title_foods`. FL-35, FL-36 | The founder's separate yes or no for Phase 2 |
| Tue Dec 29, third session | An independent review of `81153b6` by a fresh session: conditional pass for isolated Phase 2 development, ten points. Its five corrections are written and tried. 162 samples, 202 tests | The check of the corrections by somebody else. Astra's yes, above all to `title_foods`. FL-35, FL-36 | That check. Then the founder's separate yes or no for Phase 2 |
| Tue Dec 29, second session | The author's own security review of `32a7c8b`: 16 faults. All that can be corrected in the plan is corrected and tried. 320 withdrawals with real connections. 157 samples | Astra's yes to three changes. An independent reviewer. The hosted log settings | Astra and the reviewer read [ACCEPTANCE.md](ACCEPTANCE.md) |
| Tue Dec 29 | FL-30 and the sent questions recorded. B1 to B4 solved, 149 samples. PostgreSQL 17 rehearsal with 50 connections, four mistakes found and corrected. Files for Phase 2 checked again. Security delta and acceptance handoff | Final yes of Astra and the coordinator. The security agent is not available. FatSecret's answers | Astra reads [ACCEPTANCE.md](ACCEPTANCE.md). The security agent reads two files when available. Then the founder's separate yes or no for Phase 2 |

## Decisions — owner sign-off checklist

| Decision | Recommendation | Status |
|---|---|---|
| FL-01: sprint scope | Docs-only planning, no changes to current app, no deployment | In force; checked against the baseline on 23 Dec |
| FL-02: market | US first, UK next, continental Europe country-by-country; preserve current India/Canada | **Approved** 26 Dec |
| FL-03: generic/branded | USDA FoodData Central, now used through the hybrid; credited | **Approved** 26 Dec |
| FL-04: restaurants | FatSecret US if access, benchmark and permitted persistent diary model; private manual restaurant fallback | **Approved** 26 Dec. FatSecret's part waits for its clearance |
| FL-05: barcodes | Not in V1. Scanning and manual lookup deferred to a future version; Open Food Facts not needed for V1 | **Decided** by the owner, 23 Dec |
| FL-06: D56 addendum | Permit explicitly selected fields: names/brands/market/source IDs, serving/weight, optional licensed ingredient label suggestions | **Approved** 23 Dec, USDA only. No upstream doc edits in Phase 1 |
| FL-07: quantities | Optional grams, ounces, servings, cups, pieces, ml plus current qualitative portions; never guessed conversion | **Approved** 23 Dec |
| FL-08: nutrition | No calorie budgets, macros goals, diet recommendations or calories/macros display in V1; if later desired separate reviewed decision | **Approved** 23 Dec; existing safety boundaries unchanged |
| FL-09: restaurant customization | Record exact chain item/variant/size. Customizable bowls as user-confirmed components, no automatic absence/double-count | **Approved** 26 Dec |
| FL-10: plan tiers | Free food search, diary, custom foods, favorites; preserve existing Pro ingredient/insight gates | **Approved** 23 Dec |
| FL-11: cost | No paid provider, new hosting plan, or API spending without explicit founder approval | **Approved** 26 Dec: no spending without a separate yes |
| FL-12: rollout | Separate default-off feature flag in future phase; local synthetic tests then approved test preview only; no Phase 1 implementation | **Approved** 26 Dec |
| FL-13: feature freeze (added) | Lift the 10 Dec freeze for food logging only | **Approved** 23 Dec. Takes effect only with Phase 2 authorization |
| FL-14: USDA test access (added) | Free data.gov key | Closed: key obtained 23 Dec |
| FL-15: questions to FatSecret (added) | Follow-up questions. The main ones were answered on 24 Dec | **Approved** 26 Dec. **Sent by the founder,** confirmed on 29 Dec. No answer yet |
| FL-16: text sent outside (added) | Send only cleaned food words, on request, after the privacy work | **Approved as a requirement** 26 Dec: each person's permission and a clearance. **The clearance is not given** |
| FL-17: meal labels (added) | Optional Breakfast, Lunch, Dinner, Snack | **Approved** 26 Dec |
| FL-18: older USDA chain items (added) | Offer as names only, with the year shown | **Approved** 26 Dec |
| FL-19: food data (added) | **Hybrid:** USDA live, a small list and a cache. Replaces the 100,000-food proposal | **Approved** 23 Dec. Since 26 Dec without a shared cache |
| FL-20: saved meals (added) | Free, with foods and amounts only. Pro recipes unchanged | **Approved** 23 Dec |
| FL-21: new questions (added) | Meal type, amount, left-out parts | **Approved in principle** 23 Dec. Wording in Astra's phase |
| FL-22: label word list (added) | A separate list | **Approved to build** 23 Dec. On only after people check at least 200 labels |
| FL-23: USDA limit (added) | Ask USDA for more before launch | **Approved** 26 Dec: ask before the public launch |
| FL-24: USDA brand file (added) | One download, outside the repository, in Phase 2 | **Approved** 26 Dec, during authorized implementation |
| FL-25: words to FatSecret (added) | Only when needed, cleaned, US only, after the privacy work | **Approved as a requirement** 26 Dec, independent of USDA. **The clearance is not given** |
| FL-26: FatSecret as a source (added) | Yes, for logged foods: ID, name, brand, restaurant, serving | **Approved** 26 Dec, as a limited second source for the US |
| FL-27: internet addresses (added) | Ask FatSecret first. Tests from known addresses only | **Approved** 26 Dec: ask first. An open address list is rejected |
| FL-28: outside the US (added) | No FatSecret foods. Everything else works | **Approved** 26 Dec |
| FL-29: notice and credit (added) | The wording in PROVIDERS.md | **Approved in principle** 26 Dec. Final words need a qualified review |
| UI-3: Astra's design and flow (added) | `Bloat-UI3.html`, 25 Dec | **Approved** 26 Dec |
| FL-30: length of a permission (added) | 365 days | **Approved** 29 Dec: 365 days, and again after a new notice or a move |
| FL-31: saved answers in other routes (added) | A receipt for 24 hours, as for food logging | Open |
| FL-32: end of FatSecret's licence (added) | Remove its facts, unless it allows keeping them | Open. Needs question 1 and a qualified review |
| FL-33: contract `food-2` (added) | Accept, after Astra and the coordinator | Open. Astra accepts with conditions, answered on 29 Dec |
| FL-34: hourly job in the database (added) | Yes, with the migrations | Open |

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
| Food words sent to USDA (added, C.1) | They can hint at health, religion or names | Each person's own permission, checked before every request; only after a tap; cleaned; no identity. Clearance not given | READY |
| USDA's request limit (added, C.1) | Reached near 2,700 daily users (estimate, 26 Dec). It may count shared Vercel addresses | Shared budget, ask USDA before launch (FL-23) | READY |
| USDA changes how search works (added, C.1) | Required words are not in its API guide | A daily check (test HY-14, its own switch) and the looser second try | READY |
| No FatSecret test access (added) | Its restaurant coverage is unknown | Solved on 25 Dec: access works and coverage is measured | DONE |
| FatSecret's access could end (added, C.3) | People could lose names in their diary | Every such food is marked. Rules "retain" and "remove" are ready (FL-32). Question 1 | OWNER |
| FatSecret and Vercel's addresses (added, C.3) | It would refuse our server | FL-27 approved: ask first. Then a fixed address or a reviewed relay. No open list | READY |
| Menus without a date (added, C.3) | An item may be old | Never promise a current menu; own foods and Build a meal | READY |
| USDA search ranks store brands badly (added) | People cannot find foods USDA has | A better question and our own ranking: 11 of 15 in the trial, against 4 | READY |
| Catalogue too big for the Free plan (added) | Updates could fail or requests be refused | Solved by the hybrid: about 90 MB for 1,000 people with full lists | DONE for planning |
| Older open tabs could erase or mix up new meal details (added) | People lose amounts, brands or an answer, or get another product's | New rule in [API-CONTRACT.md](API-CONTRACT.md) section 9; tests D-05, D-06, D-12 and D-13 | READY |
| Many people at once were never tried (added, 24 Dec) | Limits could behave differently under real load | One lock order for all. Rehearsed with 50 connections on 29 Dec. Tests SEC-07, SEC-08, SEC-11 and HY-10 again in milestone 1 | READY |
| The hosted database's log could hold searched words and the server secret (added, 29 Dec) | Private words, and the key to all saves. Also in the app of today | Read its log settings before real use, [LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md), section 4 | OWNER |
| The security agent of 25 Dec is not available (added, 29 Dec) | Phase 2 waits | **A fresh session reviewed the design instead,** with a conditional pass for isolated development. It was a Claude model too, so the audit of the code needs somebody else | READY for isolated work |
| The new Bloat interface is still changing (added, 24 Dec) | Screens may need other data | The contract does not depend on a design. Changes are discussed first | READY |
| Two teams change the contract differently (added, 24 Dec) | Screens and server stop fitting | `food-2`, named in every call. Any change makes a new version, and needs Astra and the coordinator | READY |
| The security register is public (added, D) | It names faults in today's code | No public launch yet. Fixed in milestone 4 and 8, before any launch | READY |
| A person's health record against a licence (added, D) | Deleting names could harm a record, keeping them could break a contract | Amounts and answers always stay. Qualified review before FL-32 | OWNER |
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

**For the founder to tick.** The evidence for each line, as of 29 December, is in [PHASE-1-REPORT.md](PHASE-1-REPORT.md), section 9.

- [ ] Remote branch exists; correct repo, known base SHA and verified head.
- [ ] All diffs are docs-only additions under `docs/food-logging-v1/`; shared branches untouched by this work.
- [ ] Official provider/field/retention/attribution decisions recorded; external blockers explicit.
- [ ] US coverage benchmark completed or legitimate access blocker recorded with fallback.
- [ ] Chain menu and packaged brand UX/variant/portion edge cases agreed. Barcodes deferred (FL-05).
- [ ] API/storage integration plan (`food-2`), privacy and deterministic exposure rules complete.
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

### Session close, 26 Dec (Prompt D)

`2026-12-26 19:33 CT (corrected on 29 Dec: the first entry was in GMT) | feature/food-logging-v1, content 9863642 on top of 422a978 | P06, P11, P12, P15, P32 | PHASE-1-REPORT.md, SECURITY-DESIGN.md, CONTRACT-DELTA.md | Acceptance: coordinator, Astra, security agent; clearances; FatSecret's nine answers | Reviewers, then the founder's separate yes for Phase 2 | Only files in docs/food-logging-v1 | Costs: none | No provider requests | Nothing deployed`

### Session close, 29 Dec

`2026-12-29 00:29 CT (corrected: the first entry was in GMT) | feature/food-logging-v1, content 592859d on top of 6856b20 | P38, P40 | ACCEPTANCE.md, SECURITY-DELTA.md, LOCAL-REHEARSAL.md | Final yes: Astra, coordinator. Acceptance: security agent (not available). FatSecret's nine answers | The reviewers, then the founder's separate yes for Phase 2 | Only files in docs/food-logging-v1 | Costs: none | No provider requests | Nothing deployed`

### Session close, 29 Dec, second session

`2026-12-29 00:55 CT | feature/food-logging-v1, content 11477d8 on top of 32a7c8b | P42 | SECURITY-DELTA.md section 6, ACCEPTANCE.md | Independent acceptance; Astra's final yes with three new changes; coordinator; FatSecret's nine answers; hosted log settings | An independent reviewer, then the founder's separate yes for Phase 2 | Only files in docs/food-logging-v1 | Costs: none | No provider requests | Nothing deployed`

### Session close, 29 Dec, third session

`2026-12-29 21:41 CT | feature/food-logging-v1, content 23f2947 on top of 81153b6 | P44 | SECURITY-DELTA.md section 7, LOCAL-REHEARSAL.md section 6, ACCEPTANCE.md section 3 | The check of C1 to C5 by somebody else; Astra's yes, above all to title_foods; coordinator; FL-35, FL-36; FatSecret's nine answers | That check, then the founder's separate yes for Phase 2 | Only files in docs/food-logging-v1 | Costs: none | No provider requests | Nothing deployed`

### Session close, 30 Dec

`2026-12-30 00:46 CT | feature/food-logging-v1, content fc0e3ab on top of ca7feb4 | P45 | SECURITY-DELTA.md section 8, DATABASE.md section 10, DECISIONS.md FL-35 | Coordinator; Astra's yes, above all to title_foods; FL-35, FL-36; FatSecret's nine answers | The founder's separate yes for Phase 2 | Only files in docs/food-logging-v1 | Costs: none | No provider requests | Nothing deployed`
