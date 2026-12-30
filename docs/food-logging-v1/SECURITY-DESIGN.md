# Food logging V1: the security design

Written on 26 December 2026 (Prompt D), updated on 29 December. **What changed since:** [SECURITY-DELTA.md](SECURITY-DELTA.md). **An independent review of 29 December gave a conditional pass for isolated Phase 2 development.** Its corrections C1 to C5 are written here. **The same reviewer checked them and found all five met in the plan.**
 It answers the independent security review of 25 December 2026, which looked at commit `422a978` and gave a
**conditional pass**. **A design. Nothing is built, and no finding is closed by this file.** A finding closes only after the code exists, its test has
passed, and the security agent has checked both.

The 18 findings with their states are in [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md), section 15. The tests are in [QA-GATE.md](QA-GATE.md), section 19.
Names such as **sec H-01** are findings of that review. They have nothing to do with the hybrid tests, which are now called HY-01 to HY-20.

## 1. The six designs that had to be settled first

| Finding | The answer in one line |
|---|---|
| sec H-01 | Search lists belong to one account. The shared list never learns from a search |
| sec H-02 | One permission for each service, with a revision. The database checks it immediately before every request |
| sec H-03 | Every record has a fixed end that cannot move. Reading checks it. An hourly job in the database deletes |
| sec H-06 | A table says where each FatSecret field may go. The database refuses the forbidden places |
| sec H-07 | A save leaves a small receipt for 24 hours, never the meal. A repeat passes every check again |
| sec M-01 | Signed references name the account, service, purpose, serving and permission, and end after 24 hours |

## 2. Separate searches for each account (sec H-01)

**The problem.** The earlier design kept one cache for everybody. If person A searched for a rare food, person B could find it in quick search, see
another order, or get a faster answer. That tells B what somebody searched.

| Data | Who can be served from it | Can a search change it? |
|---|---|---|
| The small list: 5,212 everyday USDA names, 227 older chain items, 30 dish names of our own, and its spelling words | Everybody | **No.** Only our own loading job writes it |
| USDA result lists | **The one account that searched** | Yes, its own |
| USDA records found by a search | Only inside that account's lists. **There is no shared table for them any more** | Yes, its own |
| FatSecret answers | Nobody. They are shown once and forgotten | No |
| Logged meals, own foods, favorites, saved meals | The person | |
| Counters | Server only | |

- **Quick search** reads the small list and the person's own foods. Nothing else. So B's results, order and "Did you mean…" cannot depend on A.
- **The wider search** looks for a list of the same account. If there is none, it asks the service, as for any new search. So B's waiting time is that of any new search,
  whatever A did. No artificial delay is used.
- The fingerprint of the words is keyed with the account. The same words of two people look different, even to somebody who reads the table.
- Two equal requests at the same moment share one question **only within one account**.
- Lists are limited to 20 for each person. There is no limit for all accounts together that would push out another person's list.

**What stays shared, and is accepted:** the hourly limits of a service, its pause, and the sign-in token. They can show that the service is busy. They never show what
was searched, or by whom.

**The price.** The estimate for USDA's limit falls from about 4,600 to **about 2,700 people a day** who use the wider search (1,300 in a busy case), because one person's search no longer helps
another. That makes FL-23, the higher limit, more important. Lists need about 90 MB for 1,000 people with all 20 lists full (4.6 KB each, measured).

## 3. Permission for each service (sec H-02)

### The record

`public.food_permissions` has one row for each person and service. `public.food_permission_log` keeps every change.

| Field | Rule |
|---|---|
| Account, service | USDA and FatSecret are separate. One never covers the other |
| Purpose | `food_lookup` only. Another purpose would need a new permission |
| Notice version | The exact text the person saw |
| Country | Where the person lived then |
| Granted, ends | Set by the database. A permission ends after 365 days, and has to be given again after a new notice or a move (FL-30, approved) |
| Withdrawn | Set by the database |
| **A yes** | **Only a clear one counts:** a new row, or a change that sends a new `granted_at`. A row that is only touched, by a repair or a later migration, stays as it is. Any other change is refused |
| Ended | Set by the database after a move. **It never goes away by itself,** also not after moving back |
| Revision | One higher after every change. The browser sends it with every wider search |

**Its states:** `not_asked`, `granted`, `withdrawn`, `expired`, `notice_changed`, `country_changed`. Only `granted` allows
anything. **What has ended stays ended.** A move is stored. A notice's number is never used twice, so an old text can never become valid again. Only agreeing again helps (FL-30). Both choices start off. Granting never starts a search.

### Immediately before every request

`srv_food_send_take` answers yes or no in one database transaction. It checks, in this order: the service is on, its licence is active, the clean-up is working, the person
may use it, the country, the permission, **the same revision**, the pause, the person's limit, the service's limits. **Its yes is good for one second,** counted from before the question. An older yes is given back, and the database is asked again. It is looked at once more after connecting (below).

| Situation | What happens |
|---|---|
| Withdrawn before a further page, a repeat or a detail | Nothing is sent |
| Withdrawn between a failure and its repeat | The repeat is cancelled |
| Withdrawn while signing in to FatSecret | The words never leave. The token is fetched first, and the permission is asked after it |
| Withdrawn while the service is answering | The answer is thrown away unread, and nothing is kept |
| Withdrawn, then allowed again | A new revision. A tab with the old one is refused and takes the new state |
| Several requests open | The browser cancels them. The server checks each of them anyway |
| The permission record cannot be read | Counts as no |
| Withdrawing from an old tab, another country, **or while food logging or the service is off** | Always works. It is the only change that does ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 2) |
| Allowing while food logging or the service is off | Refused. Nothing is written |

### What "withdrawn" promises

**After "withdrawn" no new request starts, and no request of a running server is still under way.** That needs more than checking before each request, because a yes can be under way when the person withdraws. Two earlier texts were wrong: one
spoke of a short moment, and words arrived up to 1.4 seconds after a confirmed withdrawal. The next one promised that nothing at all leaves after "withdrawn", whatever happens. A server that was frozen while it was connecting broke that promise in 10 of 10 tries of the independent review.

| Step | What happens |
|---:|---|
| 1 | Each yes is written down with its last moment: one second to start, the time limit of the service (2.5 or 1.5 seconds), half a second for slow timers |
| 2 | **The door looks at the age of the yes twice:** before connecting, and again after connecting, directly before the words are written. It uses two clocks, the running time and the time of day. Too old on either one, or the time of day set back: the line is closed, not one byte of the request has left, and the database is asked again |
| 3 | The person withdraws. It is stored. From now on no server gets a yes |
| 4 | The withdrawing call waits until no request of this person to this service can be under way on a running server. Usually that is at once, at most four seconds |
| 5 | Only now it answers, and the screen says "withdrawn". Before that it says "Stopping…" |
| 6 | An answer that still arrives is thrown away unread |
| | If the person allows the service again in another tab while this call waits, it stops waiting and answers with the present state, never with "withdrawn" |

Switching a service off and ending a licence use the same waiting, for everybody.

**What is not promised:** that nothing can ever leave, whatever happens to a server. Between the second look and the first byte lies a moment of usually about a tenth of a thousandth of a second. The longest of 300 that the reviewer measured was 1.6 thousandths. A server that is frozen exactly there, and wakes up later, sends that one
request late. **No waiting time can rule that out.** A hosting service can really freeze a server. How Vercel does it has not been tried. The late answer is thrown away.

| Tried with real connections | Result |
|---|---|
| 320 withdrawals, with delays before the question, on the way back, before connecting, and before a repeat | 41 to 47 times words arrived after the withdrawal was stored. Never after "withdrawn" was shown |
| 30 times a whole server process frozen, at 10 moments from 0 to 300 thousandths of a second after its yes, woken after "withdrawn" | **0 sent late** |
| The same 30, with one look at the clock before connecting, as the plan was | 12 sent late |

**Technical note for the build.** `fetch()` gives no moment between connecting and writing, so the door uses Node's own `https.request`, with one new connection for each request, and writes only after the second look. Redirects are never followed.
**Not covered:** deleting an account while a request is under way, or while a permission changes (FL-35).

### No silent second service

USDA's answer may say that FatSecret is worth asking. **That is only an offer.** The screen names FatSecret, checks its own permission, and waits for a tap. The request that follows
names one service. The server refuses a request that names none or two. Quick search, own foods and saving work without any permission.

## 4. How long things stay (sec H-03)

| Data | Longest life | Renewed by use? | How it ends |
|---|---|---|---|
| USDA result list with its foods | **7 days** from the search | **No.** The end is fixed when it is saved, and the database refuses to move it | Never read after its end. Deleted by the hourly job. At once on withdrawal |
| Other USDA records from searches | None are kept outside those lists. The 90 days that were allowed are **not used** | | |
| FatSecret answer | The time it takes to turn it into rows. Never written down | | The memory is released |
| Nutrition values of any service | **Zero.** Dropped in the adapter | | |
| Signed food copy, both services | **24 hours** | No | Refused after its end |
| Page marker | 1 hour | A new one comes with each page | Refused after its end |
| FatSecret's list of restaurant brands | 24 hours, in memory. **V1 does not load it:** our own list of 75 chain names is enough | No | |
| FatSecret's sign-in token | Its own end, at most 24 hours. Earlier if refused | Fetched again, not extended | In memory only |
| Save receipt (section 6) | 24 hours. **The database sets the end** | No | Never read after its end. Hourly job |
| Note of an open request: person, service, last moment | Until its answer, at most four seconds | No | At once. Hourly job for the rest |
| `save_key` of a meal | As long as the meal | | Goes with the meal. A random key, nothing else. It stops the same meal from being saved twice |
| Times of a person's wider searches | 60 minutes. Only the times: no words, no service | No | Hourly job |
| Requests per minute for each service | 2 hours. No person in it | No | Hourly job |
| Refusals, counted by reason | 30 days. No person in it | No | Hourly job |
| Changes to a service (who, when, which) | 400 days (proposal, FL-31) | No | Hourly job |
| Permission and its history | As long as the account, as proof of the choice | | Account deletion |
| Logged meals, own foods, favorites, saved meals | Until the person deletes them | | The person, or account deletion |

**The end is checked in every read.** If the clean-up fails, an ended record still cannot be read. It only takes space.

**The clean-up does not wait for visitors.** PostgreSQL itself starts `private.food_retention_run()` once an hour (`pg_cron`, FL-34). Each step stands alone, so one failure does not stop
the others. Every run is written down with its result and the number of rows.

| Who and what | How |
|---|---|
| Owner | Claude Code builds it. The founder is told when it fails |
| Proof | `srv_food_retention` gives the last good run and the number of ended rows that are still there. It must be 0 after a run |
| If it fails for 3 hours | It is reported as overdue |
| If there was no good run for 48 hours | **All outside requests stop by themselves.** Local logging goes on |

## 5. FatSecret's licence (sec H-06)

FatSecret allowed in writing: for foods that a person really logged, some facts may be kept. **Everything that is not named there counts as forbidden until FatSecret answers.**

### Which field may be kept

| Field | In a logged meal | Anywhere else |
|---|---|---|
| Food number, serving number | Yes | No |
| Name, brand, restaurant | Yes | No |
| Chosen serving, its text and its published weight | Yes | No |
| The person's amount, notes, meal type and ingredient answers | They are the person's own, not FatSecret's | |
| Ingredients | None are published. **Unknown stays unknown** | No |
| Date of the menu | None is published. Never shown or invented | No |
| Nutrition, pictures, links, categories, allergens | **Never** | Never |

### Whose name is it?

A name keeps its origin while it is changed. It becomes the person's own when they empty the field and write anew. The rules and fields are in [API-CONTRACT.md](API-CONTRACT.md), section 8. Three layers:

| Layer | Catches |
|---|---|
| The screen says where a name came from (`title_foods`, `own_name`) | Changed names. **It has to be right, so it is tested** (C-18) |
| The server looks for the names of the meal's FatSecret foods in every text | The very name, and names of several words inside a longer text, whatever the screen says |
| The database refuses the exact name in the other texts of the same meal: its name, the first typed text, and the names, groups and notes of its foods | A fault of the server. **It does not compare** foods with a number of USDA or of our own list, brands, restaurants, ingredients, own foods, favorites, saved meals and recipes ([DATABASE.md](DATABASE.md), section 10) |

**Not caught:** a screen that says "own words" for a changed name. And a person who picks nothing and types a dish's name by hand: those are their own words.

### Where a logged FatSecret food may go

| Destination | Today | How it is held |
|---|---|---|
| The person's own diary: day, Today, history, the meal | Yes, with the credit, on screens that name the contract. Neutral names elsewhere | **One table of its own,** `meal_source_facts` |
| Logging it again from the history | Yes. The server copies the person's own record with its mark | `from: "logged"` |
| Several devices of the person | Yes, written | |
| Shared list for everybody | **No** | The database refuses the key |
| Search lists | **No** | The database refuses the key and the service |
| Favorites | **No** (question 2) | The database refuses it. `NOT_KEEPABLE` |
| Saved meals | **No** (question 2) | The database refuses it. The refusal names the items |
| Pro's saved recipes (`saved_dishes`) | **No** (question 2) | The meal's own name is neutral. The route refuses it |
| Quick picks in "Add meal" | **No** | They read the neutral names, and leave them out |
| Own foods | **No** | No call turns a food into an own food |
| Data download, JSON and CSV | The meal is there. **FatSecret's fields are left out and say so** (question 3) | `src/server/export.ts` |
| Doctor's report, PDF, shared link | They hold counts and food groups, no food names. That stays so (question 3) | |
| Our AI service | **No** | It reads the meal's own name, which is neutral. The route refuses a name that was filled in from a food, or that is the name of a logged FatSecret food (`NOT_FOR_CHECK`) |
| Logs, events, analytics, page addresses, notifications | **No** | Section 6 |

A food keeps its mark for life: when a meal is changed, copied from the history, saved after the copy has ended, or edited in an old tab. If the server cannot prove the facts any more,
it keeps the name and the mark, and drops the rest. **It never becomes an ordinary typed food,** also not when food logging is switched off, on an old screen, or through an older version of the app. A service that this version does not know is treated even more strictly: not shown, not logged.

**Four ways in which a mark could be lost were found by the independent review, and are closed (C5):** another key beside a FatSecret copy, `food: null`, a save that does not say where the meal's name is from, and a pointer to a logged food with an empty key. The rules are in
[API-CONTRACT.md](API-CONTRACT.md), sections 8 and 9. In all four the food is FatSecret's, or the save is refused.

### When something ends

Four different things, four different answers:

| Event | New searches | Meals of the past |
|---|---|---|
| The person withdraws | Stop at once | Unchanged |
| FatSecret is down | Paused | Unchanged. Reading asks nobody |
| The person moves out of the US | Stop at once | Unchanged. Confirm with question 7 |
| **The licence ends** | Closed for good | One of two rules, chosen before real people use it (FL-32) |

| Rule | What it does |
|---|---|
| `retain` | Everything logged stays, with its credit. Only if FatSecret agrees in writing |
| `remove` | FatSecret's facts are taken out of their table. The item says "Food from a closed source". **Time, amount, notes, own names and ingredient answers stay,** because they are the person's. Reports are not touched: they hold no food names |

- The rule must be set before FatSecret can be opened to people. The database refuses otherwise.
- **Accepting a risk is not a way around a missing permission.** The earlier plan let the founder accept the risk of questions 1 and 3. That choice is gone. Without an answer, FatSecret stays
  off for real people, and everything else works.
- The person's right to their health record and the licence can pull in different directions. A qualified person has to look at that before the rule is chosen.

## 6. Saving, repeating and logs (sec H-07)

**The problem.** Today `command_log` keeps the complete answer of every save without an end, so a deleted meal is still in it. A repeat gets this old answer before the plan and the switch are
checked. And "Did it save?" looks for a key without its route, although one key may be used on two routes.

### What is kept

| Before | With this design |
|---|---|
| The whole meal in the answer | A receipt: kind of record, its number, its revision. **The database accepts nothing else** |
| No end | 24 hours |
| A plain SHA-256 of the body | A keyed one, so a short meal name cannot be guessed from it |

### A repeat goes through every door again

1. Sign-in. 2. Origin, kind and size of the request. 3. The feature is on, the plan allows it, the country is open. 4. **Only now** the receipt: the same account, the same method and
address, the same key. 5. The record is read again as the person, and answered as it is now.

| Case | Answer |
|---|---|
| The meal was changed since | The meal as it is now |
| The meal was deleted since | 410 `SAVED_THEN_DELETED`. Nothing comes back |
| Pro has ended since | 403, as for a new request |
| Same key, other content | 409, as today |

**One identity for one save:** account + method and address + key. `GET /v1/commands/{key}` needs the address too (`?route=POST%20/v1/meals`) and answers only with "saved" and
the number. If the plan ended between a save and its lost answer, this still says that it was saved.

**Two steps, on purpose.** Food logging uses this for its own calls, and for meal calls that name the contract. Everything else keeps today's behavior until the founder and the
coordinator say yes to changing it (FL-31). **Until then sec H-07 cannot be closed,** because old answers stay in the table.

### What may be written to a log

| May be recorded | Never recorded |
|---|---|
| Service switched on or off: who, when, configuration number | Search words, food names, amounts |
| Permission given or withdrawn: account, service, purpose, notice, revision, time | Diet, symptoms, any health record |
| Refused requests: reason and count for each hour, no person | Answers of a service, nutrition values |
| Trouble with a service: a word from a fixed list, and the time | Keys, tokens, signed copies |
| Clean-up: time, result, number of rows | Meals, in whole or in part |
| A changed credential: its label, who, when | What the database was given in a call |
| | A list of one person's requests to a service |

- **PostgreSQL's own log is a risk.** When it refuses a row, it writes the whole row into its log. This was tried: the food's name was in the message. New saves therefore go through
  `srv_food_tx`, which catches the refusal and gives only the name of the broken rule. Lists do the same, and search words are cleaned inside the function, so that a malformed search cannot exist. Tried: no name came out.
- **A hidden character reopens this door.** PostgreSQL refuses a whole call because of one NUL or half a character, before our function starts, and writes the text around it into its log, **with normal settings**. Part of the server secret stood in the same line (IR-03). So such a
  character may never reach the database: the contract refuses it in every text, the server looks at the address too, the text of a service is cleaned, and one last check stands before every call of food code to the database. Tried on PostgreSQL 17: without the checks the text was in the log,
  with them the database was not even called.
- Slow calls can also be logged with their values. That is a setting of the hosted project. It must be read before real use: `log_min_duration_statement`, `log_parameter_max_length`,
  `log_statement`, `auto_explain`. **Not checked, because the hosted project was not opened.**
  Seen on PostgreSQL 17 on 29 December: with slow calls logged and the normal setting, the searched words **and the app's server secret** were in the log. With `log_parameter_max_length = 0` neither was.
- **What has to be done before any hosted use,** in this order:
  1. A time limit for each call that is lower than the project's limit for "slow". A stopped call was logged without its values.
  2. `log_parameter_max_length = 0`, if the project allows it.
  3. The server secret leaves the arguments. The clean way is a database role of its own for the server. It worked in the trial, and needs no secret in the call. It changes how today's app reaches the database, so it is **a security workstream of its own**, not part of food logging. The independent review strongly recommends it before real people use food logging. It hides the secret, not the food names: those need step 2.
  4. Until then, a written way to change the secret. The table can hold two at once.
- **Backups.** The Free plan has none. If there are any later, a restored one brings back withdrawn permissions, ended lists and removed facts. The steps after a restore are in [MIGRATION-PLAN.md](MIGRATION-PLAN.md), section 4.
- Test: a made-up marker word is put into every field. Then all logs, tables, events and error reports are searched for it (SEC-18).

## 7. Signed references (sec M-01)

| Part of a food copy (`fc2`) | Why |
|---|---|
| Purpose: "save with a meal" | A page marker cannot be used as a food, or the other way round |
| Service, and the food's number | A copy of one food never proves another |
| **The serving's number,** text and size | It says which serving was chosen |
| A keyed mark of the account | Useless for anybody else. It does not reveal the account |
| The revision of the permission | After a withdrawal it no longer counts. Foods of our own list need none |
| Issued, ends (24 hours at most) | Tested with a clock that was moved |
| The key's number, and a 128-bit signature | Keys can be changed |

A **page marker** (`cu2`) holds the service, the account's mark, a mark of the words and the kind, the revision, the place in the list, and an end after one hour. It is refused if any of them differs.

| Topic | Rule |
|---|---|
| Changing the key | The new one signs. The old one is accepted for 24 more hours, then never |
| After a leak | The old key is removed at once. Open drafts lose brand and serving, and still save |
| Using a copy twice | Allowed within its 24 hours, by the same person, for the same food. It only repeats facts that this person has already seen. Saving twice is stopped by the save key |
| An ended or refused copy | The meal saves. See section 5 for what stays |
| Meals of the past | They hold their own facts. They never need a copy |

## 8. Every request that can leave

All of them go through `gateway.ts`. No other file may contact a food service.

| # | Path | Person's permission | What leaves | Counted for the person? |
|---:|---|---|---|---|
| 1 | Quick search | | **Nothing** | |
| 2 | First USDA search, after a tap | USDA | Cleaned words | Yes |
| 3 | First FatSecret search, after a tap | FatSecret, US | Cleaned words | Yes |
| 4 | USDA's second, looser try | Checked again | The same words | No |
| 5 | Repeat after a failure or a refused token, once | Checked again | The same words | No |
| 6 | Further page | Checked again, and the marker | The same words, page number | Yes |
| 7 | Details of a food, after a tap | Checked | The food's number | Yes |
| 8 | The other service after an answer | **A new tap, its own permission** | Cleaned words | Yes |
| 9 | Service down | | Nothing. Own results stay | |
| 10 | FatSecret sign-in | Only inside an allowed search | Our own credentials | No |
| 11 | Sign-in renewed | The same | The same | No |
| 12 | List of restaurant brands | **Not used in V1.** No person, no words | A fixed question | No |
| 13 | Health check | Its own switch, off | A fixed made-up search | No |
| 14 | Withdrawn in the middle | | Nothing more. The answer is dropped | |
| 15 | Saving, changing, reading, deleting a meal | | **Nothing** | |
| 16 | Favorites, saved meals, own foods | | **Nothing** | |
| 17 | Data download, account deletion | | **Nothing** | |

### Limits (sec M-02)

| Limit | Value | How it is counted |
|---|---|---|
| One person, **both services together** | 30 in any 60 minutes | One row for each search, under a lock of the person |
| USDA | 900 in any 60 minutes | One row for each minute, under a lock of the service |
| FatSecret | 3,000 in any 60 minutes (our own choice) | The same |
| Each service for itself | 5 in any one second | Requests are spaced. FatSecret's real number is question 6 |

**The order of the locks is always the person first, then the service.** The earlier design had one counter for the person under the lock of a service. Two services at once could then
read the same old number and lose a count. Now they cannot. **Tried on 29 December with 50 real connections** on PostgreSQL 17: exactly 30 of 50 passed, and never more than 5 in a second. Without the lock the same test failed
20 times out of 20. It has to pass again on the built code (SEC-07, SEC-08).

## 9. The other findings, as designed

| Finding | Design |
|---|---|
| sec H-04 Two edits of ingredients at once | The change of the revision and the answers go in one `srv_tx`, with `match: { id, revision }` and `require: true`, as `PATCH /v1/meals/{id}` does today. Whole-meal answers are deleted by their own numbers, so answers of single foods stay. `staleReportOps` joins the same step. Tried 200 times with three edits at once: one wins, and its answers are complete |
| sec H-05 Wrong ingredient state | `checkStatus()` decides the state once, **before** any write is prepared. The row and the answer use the same value. Today the row keeps `not_requested` while the answer says `manual` |
| sec M-03 Size and load | At most 64 KB for a request, checked while reading. At most 1 MB from a service. 12 foods, 4 pages, 1 second for a quick search. Quick search: 60 a minute for each person. Allowing a service: 10 times a day. Withdrawing: never limited. Saving is never counted by these limits |
| sec M-04 Database functions | Exactly 13 can be called from outside, each checks the server secret first, each has a fixed search path. A test compares the real grants with this list. Closed to signed-in browsers |
| sec M-05 Spreadsheet formulas | `cell()` puts an apostrophe before text that starts with `=`, `+`, `-`, `@`, a tab and similar, also behind spaces or invisible characters. Control characters go. JSON stays exact |
| sec M-06 Requests from other sites | With a cookie sign-in, a change needs our own `Origin` and `application/json`. Otherwise 403 or 415, before anything is read |
| sec M-07 Item numbers and limits | Items keep their number. Limits of own foods, favorites and saved meals are counted inside the save, under a lock. An own food of another person cannot be linked |
| sec M-08 When in doubt, no | No profile, no country, an unknown setting, an unreadable record, a missing permission: no request, not even a sign-in |
| sec L-01 Public switches | Nothing about the services is in `feature_flags` any more. It is in `private.food_providers`. Existing notes in `feature_flags` should be read before launch, because anybody can read them |
| sec L-02 Answer shapes | Every text has a longest length. A row without its credit, limit or known source is refused by the server's own check, and not shown by the screen |
| sec L-03 Documents that disagree | This revision. [PHASE-1-REPORT.md](PHASE-1-REPORT.md) lists what changed |

**About existing code.** sec H-04, H-05, M-03, M-05, M-06, L-01 and part of sec H-07 are about the app of today, not only about food logging. Fixing them changes today's behavior a little.
Each one is a named step in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md).

## 10. FatSecret's addresses (FL-27)

FatSecret accepts registered internet addresses only. **That restriction stays on.** First ask FatSecret what it supports (question 4). Nothing is chosen or paid for before the answer.

| Way | State |
|---|---|
| Vercel's fixed outgoing addresses | Preferred if FatSecret agrees. Costs money, so it needs FL-11 |
| A small relay of our own with one fixed address | Possible after a security review |
| A list that is open to all addresses | **Rejected** |
| Sign-in data in the browser | **Rejected** |
| A relay of somebody unknown | **Rejected** |

If a relay is ever chosen, it must: accept only signed requests from our server; allow only the listed FatSecret addresses and functions; refuse redirects and free forwarding;
keep the credentials on the server; write no bodies, numbers, tokens or answers to a log; have limits and time-outs; have a switch that stops it at once; and use separate credentials for test and
real use.

## 11. What was tried

Made-up data, on one computer, outside this repository, on 29 December 2026 ([LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md)). **A trial of a plan is not a passed test.**

| Trial | Result |
|---|---|
| Database: meals, licence, access, permission, limits, lists, undo. On PostgreSQL 17 and in memory | 235 of 235 on each |
| The database findings of the independent review and its check, as tests | 85 of 85 |
| Every way a name can come in, with thousands of random saves | 32 of 32 |
| Hidden characters: what stands in the log, and what the checks stop | 15 of 15 |
| A frozen server, and the line to a service | 0 of 30 late, 8 of 8 |
| 50 real connections at once, and a counter-check | 17 of 17, 2 of 2 |
| 320 withdrawals with a request under way, real connections | 5 of 5. No word after "withdrawn" |
| Applying, giving up, undoing, logs. Hourly clean-up | 11 of 11, 5 of 5 |
| Names, their origin, credits, and withdrawing while food logging is off | 46 of 46 |
| The door to outside services against that database, with pretend services | 52 of 52 |
| Signed references, with 20,000 changed copies | 42 of 42 |
| Saving, repeating, "Did it save?", request checks, spreadsheet text | 40 of 40 |
| The contract with 162 samples | 888 of 888 |

**Not tried:** the hosted project and its logs, `pg_cron` itself, a browser, and any app code, because none exists. No request was sent to USDA or FatSecret for
this work.
