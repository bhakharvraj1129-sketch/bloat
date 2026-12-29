# Local rehearsal on PostgreSQL 17

29 December 2026. **A rehearsal of the plan with made-up data. It is not Phase 2, no app code, and no security clearance.** The scripts and the server are outside this repository.

## 1. The result in short

| Question | Answer |
|---|---|
| Does the database plan work on PostgreSQL 17? | Yes. All 235 database checks pass there too |
| Do limits and locks hold with many connections at once? | Yes, with 50 real connections: 17 of 17 checks, no deadlock |
| Does anything leave after "withdrawn"? | No, in 320 tries with real connections and delays |
| Can it be applied and undone? | Yes. After the undo script the schema is the same as before, line by line. Only the free extension `pg_trgm` stays installed |
| Did the rehearsal find mistakes in the plan? | **Yes, four.** All are corrected (section 4). The author's own security review the same day found 16 more ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 6) |
| What is still open? | The hosted project, its logs, `pg_cron` itself, real speed over the internet, and the app's own code |

## 2. The server

| Topic | How |
|---|---|
| Program | PostgreSQL 17.12, the official ZIP for Windows, downloaded with the founder's yes. SHA-256 `a2cd8a77…e4a04c` |
| Where | One folder beside the trial scripts. No installer, no Windows service, no admin rights, no system setting. Deleting the folder removes it |
| Reach | `127.0.0.1` only. Started for a test, stopped after it |
| Data | A new, empty database for each run. The app's 12 real migrations, then the plan, then made-up accounts |
| Stand-ins | Supabase's own parts (`auth`, `storage`, roles) are small copies, as in the earlier trials |
| Differences to the hosted project | Windows instead of Linux, no Supabase extensions, no connection pooler, no `pg_cron` |

**For Phase 2** the same scripts run against `pnpm db:start`, which is Supabase's own PostgreSQL 17 in Docker. That test counts. This one only prepares it.

## 3. What was tried

| Set | Result | What it shows |
|---|---:|---|
| Meals, licence, access, undo | 149 of 149 | The same on the in-memory database and on PostgreSQL 17 |
| Permission, limits, lists, clean-up | 86 of 86 | The same |
| The door to outside services, with pretend services | 42 of 42 | The same |
| Names, their origin, credits, withdrawing while switched off | 44 of 44 | B1 and B2, with the app's own function for quick picks |
| **50 connections at once** | 17 of 17 | Below |
| **Withdrawing while a request is on its way** | 5 of 5 | Below |
| Counter-check | 2 of 2 | With the person's lock taken out on purpose, the limit was passed in 20 of 20 tries. So the test does notice |
| Applying, giving up, undoing, logs | 11 of 11 | Below |
| The hourly clean-up | 5 of 5 | Below |

### Many connections at once

| Test of the review | What happened | Result |
|---|---|---|
| SEC-07 | One person, 50 requests at once, both services | Exactly 30 pass, exactly 30 are counted |
| SEC-07 | The same at the edge of the 60 minutes | None before, exactly 30 after |
| SEC-07 | 20 people, 50 requests, room for 40 at one service | Exactly 40 |
| SEC-08 | 25 connections push for each service, for 12 seconds | Never more than 5 inside any one second |
| SEC-02 | 20 withdrawals against 40 busy connections | No yes for a request that began after the withdrawal |
| SEC-05, part | Two accounts save and read lists at once | Never a list of the other |
| | 20 withdrawals while 20 connections save lists and the clean-up runs | No list is left |
| SEC-11 | 200 times: three edits of one meal at once | Exactly one wins. The answers are complete, and the winner's |
| sec M-07 | 50 saves at once with room for 10 | Exactly 10 |
| sec M-07 | One save sent 50 times at once | One meal, one receipt |
| SEC-17, part | The licence ends while 30 connections save such foods | No fact is left behind |
| FL-30 | 40 people move away and back while they agree | No permission from before the move is good afterwards |

### Withdrawing while a request is on its way

The earlier tests showed only that no new permission to send is given. They did not show what a request does that already has one. This test does: 40 people, 320 withdrawals, two services, real connections, and a pretend service in its own thread that notes when the
words arrive. Delays were put in before the question, on the way back, before connecting, and before a repeat.

| | Count |
|---|---:|
| Withdrawals | 320 |
| Runs in which words left at all | 134 and 146, in two runs of the test |
| Words arrived after the withdrawal was stored, before "withdrawn" was shown | 47, both times |
| **Words arrived after "withdrawn" was shown** | **0** |
| Waiting | In the middle case 1 ms, at most 2 seconds with the short time limit of this test. With the real limits at most four |

### Applying and undoing

| Step | Result |
|---|---|
| Applied while somebody holds the meal table | Gives up after 5 seconds. Nothing at all has changed |
| Applied to 50,000 meals with 150,000 foods | 0.6 to 0.7 seconds. A reader waited half a second at most |
| Old records | Identical, by checksum |
| Undone, then applied again | Works |

### The hourly clean-up

- It removed 20,000 ended lists and 50,000 ended receipts in 0.2 seconds. A person who saved at the same time waited 19 thousandths of a second at most.
- **`pg_cron` could not be tried.** It is not part of the Windows version. A stand-in with the same two calls accepted the schedule file: one job, once an hour.
- Supabase offers it as "Supabase Cron", and asks for at most 8 jobs at once and 10 minutes for each. This is one job of a fraction of a second.
- It writes each run into its own table, `cron.job_run_details`. That table needs a clean-up too. It holds the command and the result, no personal data.
- **A paused project runs no job.** The Free plan pauses after a week without use. Then nothing can be read either. After waking up, ended records are still refused by every read, and the services stay closed until one good run.

## 4. What the rehearsal found

| # | Found | Why the earlier trial missed it | Corrected |
|---:|---|---|---|
| 1 | **Saving a search list could fail at random.** Start and end were two readings of the clock, so the end could lie a millionth of a second beyond 7 days | The in-memory clock is coarser | One reading for both |
| 2 | **When the licence ended while people were saving, facts of FatSecret could stay behind:** 294 in the test | It has one connection only | A lock between saving and ending. After the end, a new meal is saved with the neutral name |
| 3 | Moving a food to another place meant deleting and writing it again | Not a fault, but it would have touched its facts | Foods can change places in one step |
| 4 | **If the hosted database logs slow calls, its normal setting writes the searched words, and also the app's server secret, into the log** | The in-memory database has no such log | Not a change in the plan's SQL: a setting to check before real use, `log_parameter_max_length = 0`. **It concerns the app of today too** |

Also seen in the log: when a row is refused, the app's present `srv_tx` writes the food's name there, and the planned `srv_food_tx` does not.

## 5. What this does not show

- Nothing about the hosted project. It was not opened.
- The author wrote both the plan and its tests.
- Nothing about the app's code, the browser, or real speed over a network.
- Nothing that closes a finding. SEC-07, SEC-08 and SEC-11 have to be run again on the built code.
