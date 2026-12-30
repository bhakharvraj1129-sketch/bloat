# Food logging V1: final report of Phase 1

26 December 2026, Prompt D, **updated on 29 and 30 December** after GPT Astra's conditional acceptance, a rehearsal on PostgreSQL 17, the author's own security review, and an independent review. For the technical coordinator, GPT Astra, the next reviewer and the founder.

**In a hurry?** What each reviewer still has to accept is in [ACCEPTANCE.md](ACCEPTANCE.md).

## 1. The result

**The plan is complete and ready for acceptance. Phase 2 has not started, and nothing here starts it.**

| Question | Answer |
|---|---|
| Is anything built? | No. No app code, database, setting or service was changed |
| Are the six mandatory security designs accepted? | **With conditions, for isolated development only.** An independent review of 29 December gave a conditional pass. **Its five corrections were checked, and are met in the plan.** They have to be shown again on the built code |
| Are findings of the security review closed? | **None.** 13 open, 5 partial, as the review set them |
| Is the contract settled? | Almost. Astra accepted `food-2` with four conditions. They are answered. The final yes of Astra and the coordinator is open |
| Was the database plan tried on the right version? | Yes, on PostgreSQL 17 with 50 connections at once. **It found four mistakes, and all are corrected** ([LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md)) |
| Has anybody attacked the design? | Yes, twice on 29 December. Its author found **16 faults**. Then a fresh session that had written none of it found **ten more points** ([SECURITY-DELTA.md](SECURITY-DELTA.md), sections 6 and 7). That session was a Claude model too |
| May real people's food words go to USDA or FatSecret? | **No.** Neither clearance is given |
| What is needed to start building? | The acceptance of the technical coordinator and of Astra (section 10), then the founder's separate yes |

## 2. What the founder approved

Seventeen decisions and GPT Astra's UI-3, on 26 December. **These are approvals of the plan. They do not authorize implementation, hosted operations, real-user provider processing,
spending or release.** The full table with conditions is in [DECISIONS.md](DECISIONS.md).

| Decisions | In short |
|---|---|
| UI-3 | Astra's design and flow |
| FL-02, FL-28 | US first, then the UK, then Europe country by country. No FatSecret outside licensed markets. Typing by hand works everywhere |
| FL-03, FL-26 | USDA is the main source. FatSecret is a limited second one for the US |
| FL-04, FL-09, FL-17, FL-18 | Restaurants through menus, Build a meal and typing. One grouped meal, no double counting. Optional meal types. Older items always with their year |
| FL-16, FL-25 | **Each person's own permission and a privacy clearance, separately for each service.** The requirement is approved. The clearances are not given |
| FL-11, FL-12 | No spending without a separate yes. Off by default, released step by step |
| FL-15, FL-27, FL-29 | The founder has sent the questions. FatSecret's advice before any network choice. Credit and notice, with a qualified review of the final words |
| FL-23, FL-24 | A higher USDA limit before launch. USDA's file outside GitHub, during implementation |

Kept from before: hybrid search, no barcodes, no calories or macros, Free and Pro unchanged. **FL-30 was approved on 29 December:** a permission lasts 365 days. **Open:** FL-31 to FL-36. None of them blocks the acceptance. FL-35 and FL-36 are new questions from the independent review.

## 3. The six mandatory designs

Exact solutions: [SECURITY-DESIGN.md](SECURITY-DESIGN.md).

| Finding | Solution | Tried |
|---|---|---|
| sec H-01 Shared cache | No shared cache. USDA lists belong to one account. The list that everybody shares is written only by us. No artificial delay | After six searches of one person, the other's answer was the same, byte for byte |
| sec H-02 Permission | A record for each person and service with purpose, notice, country, times and revision. The database says yes or no immediately before every request. A second service is only offered | 320 withdrawals with a request on its way: no word left after "withdrawn" was shown. A frozen server: 0 of 30 sent late. Old tabs, a year later, a move there and back: nothing left |
| sec H-03 How long | A fixed end that cannot be moved, checked in every read. An hourly job in the database. Without it, outside requests stop | Clock moved past the ends |
| sec H-06 Licence | A table of fields and destinations. The server writes FatSecret's text into one table only, and neutral names into the meals. The database refuses the exact name in the other texts of the same meal, not in own foods, saved meals or recipes. The mark stays for life. "Retain" or "remove" when the licence ends | All tables searched: found in one only. Old screens and an older version of the app cannot show or lose it |
| sec H-07 Logs, repeats | A receipt instead of the meal, for 24 hours. A repeat passes every check. One identity: account, address, key. No food names in the database's error log | A deleted meal did not come back |
| sec M-01 Signed references | Bound to person, service, food, serving, purpose and permission. 24 hours. Keys can be changed | 20,000 changed copies: none accepted |

**Three honest limits.** A server that is frozen exactly between its last look at the clock and the first byte could still send one request after "withdrawn". No waiting time can rule that out, so the app does not promise it. The counters held with 50 real connections, but on a trial computer and without app code. sec H-07 can be closed
only if the app's other routes change too (FL-31), and if the hosted database's log settings are right.

## 4. The 18 findings

The register with owner, remedy, test and blocked step is in [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md), section 15. The 20 tests with their exact pass conditions are in
[QA-GATE.md](QA-GATE.md), section 19.

| Severity | IDs | State |
|---|---|---|
| High, 7 | H-01, H-04, H-05, H-07 | Open |
| | H-02, H-03, H-06 | Partial |
| Medium, 8 | M-02 to M-07 | Open |
| | M-01, M-08 | Partial |
| Low, 3 | L-01, L-02, L-03 | Open |

Two high findings are faults in today's app, confirmed by reading the code: `src/app/v1/meals/[id]/food-groups/route.ts` changes answers without checking the revision inside the save, and
`src/app/v1/meals/route.ts` stores another ingredient state than it answers. They are planned for milestone 4. **Nothing was fixed now, because Phase 1 may not change code.**

## 5. The contract, for GPT Astra

- **`food-2` replaces `food-1`.** The changes are not "only additions": a `food-1` reader accepts 18 of the 85 new sample answers.
- The browser names the version in every call. A version that is not spoken is refused, and nothing is lost. Any later change makes a new version.
- All five gaps that Astra found in the samples are fixed, and the twelve scenarios of the security review are there. 162 samples, 888 checks, all passed.
- **Astra's four blocking issues of the review of `food-2`** are solved: withdrawing while food logging is off, names and credits on old screens, repeated saves, and credits everywhere. Table with evidence: [ACCEPTANCE.md](ACCEPTANCE.md).
- **The UI-3 design and its flow stay as they are.**
- One page with everything to change: [CONTRACT-DELTA.md](CONTRACT-DELTA.md). **We need Astra's final yes,** also to the changes that came after the conditional one. One of them needs a yes by name: `title_foods` is required as soon as a meal has a food.

## 6. The message to FatSecret

Nine questions: [fatsecret-questions.md](fatsecret-questions.md). **The founder has sent them. No answer has arrived yet.**
Questions 1, 3, 7, 8 and 9 block FatSecret for real people. Accepting a risk no longer replaces an answer.

## 7. Phase 2, if it is authorized

Exact files and milestones: [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md).

| Topic | Proposal |
|---|---|
| Branch | `feature/food-logging-v1-implementation`, from `6a06657`. **Not created** |
| How the plans come along | This folder is copied by its commit number, as the first commit |
| Milestones | 1 database, 2 contract and rules, 3 small list and own foods, 4 meals, 5 builder, 6 permission with pretend services, 7 Astra's screens, 8 privacy checks, 9 whole test, 10 independent audit |
| Existing backend files that change | 14 required and 1 optional, each with its reason. **The independent review confirmed all 14, and named others that need the founder's yes** (FL-36). Three files behave a little differently with the switch off: two corrections of today's faults, and the export |
| Existing frontend files that change | 8 required, 7 optional, and one with its own public approval. Mostly one line or one load each |
| Behind separate gates | Hosted database, preview, real requests to a service, real people, release |

## 8. What still blocks what

| Step | Blocked by |
|---|---|
| **Starting Phase 2** | Acceptance by the coordinator and Astra. The end of the planning freeze. The founder's separate yes |
| **During the build** | Astra's yes to `title_foods` before `food-2` is frozen. C1 to C5 shown again on the built code. An independent look at N-1 before the end of milestone 1. The same parallel tests on the local Supabase stack (milestone 1). FL-31, FL-35, FL-36. An existing test that would have to change |
| **Real requests to a service, made-up accounts** | Milestones 1 to 8. For FatSecret: an allowed address (FL-27, question 4), its real limit (question 6) |
| **Hosted database** | FL-34. `pg_trgm` and `pg_cron` there. Its log settings, not read yet: **with the normal setting, slow calls write searched words and the server secret into the log.** RV-09: a database role of its own for the server, as a separate security workstream. The Free plan has no backups |
| **USDA for real people** | Its clearance, the findings that block it, a legal basis for each country, the notice's words, FL-23 |
| **FatSecret for real people** | The same for FatSecret, questions 1, 3, 7, 8 and 9 in writing, FL-29, FL-32, a qualified review |
| **Release** | Every "Must" test, the independent audit, legal and privacy review, devices and assistive technology, FL-12 |

## 9. Evidence

| Check | Result |
|---|---|
| Commit with the content of this revision | `fc0e3aba4197255ea0b464294db3bb24ce83a73d` |
| This report and the tracker | The commit after it, as in the git history |
| Base | `6a06657be5e1ae3be35084a671b4e89b11853f19` |
| Difference to the base | **42 files, all in `docs/food-logging-v1/`. Nothing else was changed, added or removed** |
| The two supplied originals | Unchanged |
| `main`, `claude/bloat-software-build-uxzoru`, `claude/bloat-redesign-silver` | Unmoved: `244c80b`, `6a06657`, `6a06657` |
| Workflow runs, deployments, pull requests from this branch | 0, 0 and 0. Read from GitHub after the push, on 30 December 2026 |
| Requests to USDA or FatSecret for this revision | None |
| Downloaded for the rehearsal, with the founder's yes | PostgreSQL 17.12 as a ZIP, free, into a scratch folder outside the repository. Nothing was installed |
| Supabase and Vercel | Not opened |
| Real people's data, keys, tokens in this folder | None found by a search of all files |
| Costs | None |

### Trials, all with made-up data, outside this repository

| Trial | Passed |
|---|---:|
| Database, after the app's 12 real migrations, on PostgreSQL 17 and in memory | 235 of 235 on each |
| The findings of the independent review and its check, as tests | 85 of 85 |
| Every way a name can come in, with thousands of random saves | 32 of 32 |
| Hidden characters, with the log of PostgreSQL 17 | 15 of 15 |
| A server process frozen 30 times | 0 sent late |
| 50 connections at once, and a counter-check | 17 of 17, 2 of 2 |
| 320 withdrawals with a request under way | 5 of 5 |
| Applying, undoing, logs. Hourly clean-up | 11 of 11, 5 of 5 |
| Names, their origin, credits, withdrawing while food logging is off | 46 of 46 |
| The door to outside services, against that database, with pretend services | 52 of 52 |
| Signed references | 42 of 42 |
| Saving, repeating, request checks, spreadsheet text | 40 of 40 |
| Contract and samples | 888 of 888 |
| FatSecret adapter | 29 of 29 |
| Older tabs, random edits | 200,000, no mix-up |
| Today's analysis on old and new meals | 56,000 compared, 0 different |

**What this does not show:** the local Supabase stack, the hosted project and its logs, `pg_cron` itself, speed over a network, any browser or phone, and any app code. **A trial of a plan is not a passed test.** The app's own
tests were not run, because no app code changed.

## 10. Who has to accept what

| Who | Accepts | Answer |
|---|---|---|
| Technical coordinator | Architecture, database, contract, migrations, milestones and files | Pending |
| GPT Astra | `food-2` and the samples | **Accepted with conditions.** They are answered. Final yes pending |
| Independent reviewer | The six mandatory designs, and the [delta](SECURITY-DELTA.md) | **Conditional pass for isolated Phase 2 development,** 29 December, by a fresh Claude session. No hosted change, no real people, no release |
| The same reviewer, who did not write them | The five corrections C1 to C5 | **Met in the plan,** 29 December ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 8) |
| Founder | FL-35 and FL-36. After all of these: Phase 2, with its own yes | Pending |

**Phase 1 ends here.** Claude Code stops and waits.
