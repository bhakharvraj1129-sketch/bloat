# Security delta since the last design

29 December 2026. For the **independent reviewer**. **An independent review of `81153b6` gave a conditional pass for isolated Phase 2 development on 29 December** (section 7). It allows no hosted change, no real person's search, no deployment and no release.

**What to review:** the six designs in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 1, and this page. The first audit need not be repeated: its 18 findings and their states are unchanged in
[SECURITY-HANDOFF.md](SECURITY-HANDOFF.md), section 15 (13 open, 5 partial, 0 closed).

**Three layers of change:** D1 to D11 came first. Then the author of the design reviewed it and found 16 faults (RV-01 to RV-16, section 6). That review was not independent. Then an independent review found ten more points (IR-01 to IR-10) and asked for five corrections (C1 to C5, section 7). **All five were checked by that reviewer, and are met in the plan (section 8).**

## 1. What changed in the design

| # | Change | Finding | Why | Please look at |
|---:|---|---|---|---|
| D1 | **Withdrawing works while food logging is off.** Reading the permissions and `{ allow: false }` are the only two food calls that do | sec H-02 | Astra's B1. A person must always be able to take a permission back | Section 2 |
| D2 | **The server writes FatSecret's text into one table only,** `meal_source_facts`. It gives meals and items neutral names | sec H-06, H-07 | Astra's B2. Old screens, old versions, quick picks, the AI check and saved recipes read the meal tables, and now find nothing of FatSecret there. What the database itself can and cannot refuse: [DATABASE.md](DATABASE.md), section 10 | Section 3 |
| D3 | A screen gets the real names only if it names the contract, whether food logging is on or off | sec H-06 | The credit is owed for as long as the names are shown | Section 3 |
| D4 | An older version of the app cannot replace foods that have a source | sec H-06, M-07 | It would lose them without a word. A trigger stops it, and nothing is saved | The trigger can be passed by `srv_food_tx`, by deleting a meal, and by deleting the account |
| D5 | After the end of a licence, new facts are not written, and a lock orders the two | sec H-06 | Found with 50 connections | [DATABASE.md](DATABASE.md), sections 5 and 7 |
| D6 | A repeated save answers with the present revision and `replayed: true` | sec H-07 | Astra's B3. The shape allowed revision 1 only | [API-CONTRACT.md](API-CONTRACT.md), section 8 |
| D7 | "Did it save?" without the route: refused, except for a screen of today while exactly one save has the key | sec H-07 | The exception was not written down | Section 4 |
| D8 | Every name of a service needs its credit in the same answer, also in favorites, Today and the day | sec H-06, L-02 | Astra's B4 | The shapes refuse an answer without it |
| D9 | No new permission while a service is off in the database | sec H-02, M-08 | The first design checked this only in the app | |
| D10 | A list's start and end come from one reading of the clock | sec H-03 | Found on PostgreSQL 17 | |
| D11 | FL-30 is approved: 365 days, and again after a new notice or a move | sec H-02 | Founder, 29 December | |

## 2. The exception for withdrawing

| Question | Answer |
|---|---|
| Which calls? | `GET /v1/foods/permissions`, and `PUT /v1/foods/permissions/{provider}` with exactly `{ "allow": false }` |
| What do they check? | Sign-in, our own origin, JSON, 64 KB, one of the two services. The person can reach only their own record |
| What do they not check? | **The contract's version, the save key,** food logging, the service's switch, plan, country, paused recording, onboarding, clearance. None of them may keep a person from withdrawing |
| What can they start? | Nothing. No search, no sign-in at a service, no repeat. The database deletes the person's lists of that service |
| When does it answer? | When no request of this person to this service is under way on a running server any more, at most about four seconds later. If the person allowed it again in another tab meanwhile: at once, with the present state |
| What do they reveal? | The person's own two permissions |
| `{ "allow": true }` while off | 404. Nothing is written |
| Where does the person find it? | "Privacy & data" in the settings. The part appears if food logging is on, or if there is something to withdraw |

## 3. Names on old screens

| Who reads | Finds |
|---|---|
| A screen that names the contract and shows the credit | The real name, source, limit and credit |
| An open old tab, an older version of the app, or a screen that shows no credit | "Meal with a hidden name", "Food with a hidden name". Time, size, amount, notes and answers are there |
| Quick picks, the check by AI, saved recipes | The neutral name at most. Quick picks leave it out |
| Data download | The neutral name, and why (question 3) |
| The person's own browser, asking the database directly | **Nothing.** Only the server reads the table |

- A name that comes back from any screen, neutral or real, is matched to the meal's own record. It never becomes a typed name. If two cannot be told apart: a conflict, no guess.
- **What counts is where a name came from.** A title filled in from a FatSecret food has the food's limits, also after words in it were changed. It is the person's when they empty the field and write anew. The server looks for the food's
  names itself as well, and the database refuses the exact name.
- **Left over:** a person can always type a restaurant's dish by hand. Those are their own words, and stay so.

## 4. New points for your judgement

| # | Point | Our view |
|---:|---|---|
| N1 | **The hosted database may write searched words and the server secret into its log** if slow calls are logged ([LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md), section 4), **and with normal settings if a text holds a hidden character** (IR-03, corrected). This also concerns the app of today | Read the settings before real use. A database role of its own for the server, as a separate security workstream |
| N2 | A screen that says "own words" for a changed name is not noticed, unless the food's name is still in it | It has to be tested on the screens (C-18). Is a changed name FatSecret's content at all? That is for the licence review |
| N3 | The exception for old screens answers with today's full save record, also after the meal was deleted, as today | Ends with FL-31, and in any case before real people use food logging. Until then sec H-07 cannot be closed |
| N4 | `meal_source_facts` | **Settled:** no browser reads it |
| N5 | A server that stands still | **Easier to hit than we thought.** The independent review froze a server while it was connecting: 10 of 10 sent late. Now the clock is looked at again after connecting: 0 of 30. The moment that is left is usually about a tenth of a thousandth of a second, and no waiting time can remove it. The promise is reworded |

## 5. Evidence, all with made-up data

| Trial | Result |
|---|---|
| Database, on PostgreSQL 17 and in memory | 235 of 235 on each |
| The database findings IR-01, IR-02, IR-05, IR-06, IR-09, N-1 and N-2 as tests. With the SQL of before they fail | 85 of 85 |
| Every way a name can come in, with thousands of random saves | 32 of 32 |
| Hidden characters, with the log of PostgreSQL 17 | 15 of 15 |
| A server process frozen 30 times | 0 sent late. The way of before: 12 |
| 50 connections at once, and the counter-check | 17 of 17, 2 of 2 |
| **320 withdrawals with a request under way** | 5 of 5 |
| Names, their origin, credits, withdrawing while off, and allowed again meanwhile | 46 of 46 |
| Door to outside services, and the line itself | 52 of 52, 8 of 8 |
| Applying, undoing, logs. Hourly clean-up | 11 of 11, 5 of 5 |
| Contract with 162 samples | 888 of 888 |
| The attacks of the author's review, repeated on the corrected plan | None succeeds, except the two of RV-09, which the hosted project's settings decide |

**No finding is closed by this. A trial of a plan is not a passed test.**

## 6. The 16 faults the author found, and what was done

| ID | Fault | Finding | State in the plan |
|---|---|---|---|
| RV-01 | A permission came back after moving away and back, or when a notice was set back | sec H-02 | **Corrected.** What has ended is stored. A notice's number is never used twice. Also tried with 40 people who move while they agree |
| RV-02 | Words left up to 1.4 seconds after a confirmed withdrawal | sec H-02 | **Corrected.** A yes is good for one second, and withdrawing waits for the last open request. Since C4 it is looked at again after connecting |
| RV-03 | One added word made FatSecret's name the person's own | sec H-06 | **Corrected.** Origin instead of looks: `title_foods`, `own_name`, `original_name` |
| RV-04 | Facts could hang on a food of another meal | sec H-06 | **Corrected.** One key over food, meal and person. Two more rules at the end of every save |
| RV-05 | The facts could be read around the server | sec H-06 | **Corrected.** Server only |
| RV-06 | An older version could delete amounts, groups and notes | sec M-07 | **Corrected** |
| RV-07 | A receipt could end in 2099, or hold a name | sec H-03, H-07 | **Corrected.** The database sets the end and allows three fields |
| RV-08 | Refused lists and malformed searches wrote words into the log | sec H-07 | **Reopened by the independent review** (a hidden character got past it), and corrected again with C3 |
| RV-09 | The server secret can stand in the hosted log, also today | sec H-07, M-04 | **Open.** Hosted gate, and a security workstream of its own. Steps in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 6 |
| RV-10 | The contract could refuse a withdrawal | sec H-02 | **Corrected.** Free of version and save key, with an answer that never changes |
| RV-11 | No limit for changing a permission | sec M-03 | **Corrected.** Allowing 10 times a day, withdrawing without limit |
| RV-12 | A service could be switched without a name | sec H-07 | **Corrected** |
| RV-13 | Only the screen kept FatSecret's names from the AI check | sec H-06 | **Planned.** The route refuses them. **There is a second route** (IR-10), which needs the founder's yes (FL-36) |
| RV-14 | A restored backup undoes withdrawals | sec H-03 | **Planned.** The exact SQL is in [MIGRATION-PLAN.md](MIGRATION-PLAN.md), section 4, and tried (C2). Not tried on a hosted project |
| RV-15 | The trial scripts are not in the repository | | **Open.** The founder can give them to a reviewer. The independent reviewer had them |
| RV-16 | The shapes cannot notice a wrong mark | sec L-02 | **Planned.** Marks come from the database only. The diary falls back to neutral names |

**"Corrected" means corrected in the plan and tried with made-up data.** Nothing is built.

## 7. The independent review of 29 December

**Reviewed:** commit `81153b6`. **Verdict: conditional pass for isolated Phase 2 development,** with made-up data and pretend services only. It holds if C1 to C5 are met at the milestones named below.

**Who reviewed.** A fresh session that wrote neither the design nor its tests. **It was a Claude model too.** So this is no review by another organisation, another model or a person. The reviewer says so, and recommends somebody else for the audit of the code (milestone 10).
It made 242 checks of its own: 194 held, 48 did not, 3 of these were false alarms. The full report is with the founder.

### The six designs, in the reviewer's words

| Finding | Verdict |
|---|---|
| sec H-01, H-03, M-01 | Accepted, with implementation conditions |
| sec H-02 | Accepted with corrections C2 and C4 |
| sec H-06 | Accepted with corrections C1 and C5 |
| sec H-07 | Accepted for isolated work with correction C3. **Blocked for hosted use** |

D1 to D11 were accepted too: D2 with C1, D11 with C2, **D3 once screen tests show it, and D7 for a limited time only.** **All 18 findings keep their states: 13 open, 5 partial, 0 closed.**

### The five corrections

**"Written" is the author's word. It is not an acceptance.** The check followed the same day: section 8.

| # | What was asked | What is written now | Where | Check before |
|---|---|---|---|---|
| **C1** | The exact name is also refused in `dish_entry_text`, `group_name` and `left_out`. The first text is emptied. The text says what is not compared | All of it. Also for a typed second food, on every change, and in capitals. A food with a number of USDA or of our own list may have the same name | [DATABASE.md](DATABASE.md), 1 and 10. [API-CONTRACT.md](API-CONTRACT.md), 8 | Milestone 1 |
| **C2** | Only a clear yes gives a permission. The exact SQL for "End every permission", tried with services on and off | A new `granted_at` is the yes. A touched row stays as it is, any other change is refused. The SQL is written and tried, also with 40,000 rows | [DATABASE.md](DATABASE.md), 4. [MIGRATION-PLAN.md](MIGRATION-PLAN.md), 4 | Milestone 1 |
| **C3** | Control characters are refused in every text and search word, before any database call | In the contract, the address, the names of fields, and as a last check before every call. **Also half characters,** which break a call in the same way: we found that while correcting. Line breaks become spaces, because today's field for a meal allows them | [API-CONTRACT.md](API-CONTRACT.md), 1 and 3. [QA-GATE.md](QA-GATE.md), P-22 and SEC-18 | `food-2` is frozen |
| **C4** | A second look at two clocks after connecting. The promise reworded | Both. `fetch()` cannot do it, so the door uses `https.request` | [SECURITY-DESIGN.md](SECURITY-DESIGN.md), 3. [ARCHITECTURE.md](ARCHITECTURE.md), 4. [API-CONTRACT.md](API-CONTRACT.md), 4. [QA-GATE.md](QA-GATE.md), P-19 | Milestone 6 |
| **C5** | (a) Another key beside a FatSecret copy. (b) `food: null`. (c) `title_foods`. (d) The source of a logged food. Sections 8 and 9 agree | (a) It is FatSecret's. (b) The mark stays, and the database refuses to take it off in place. (c) **Required as soon as an item has a food.** (d) The server looks it up, and a saved meal never stores such a pointer | [API-CONTRACT.md](API-CONTRACT.md), 3, 8 and 9 | `food-2` is frozen. **Astra has to agree with (c)** |

### The ten findings

| ID | Weight | Finding | State in the plan |
|---|---|---|---|
| IR-01 | Medium | The name could stand in other columns of a meal | Written, C1 |
| IR-02 | Medium | Any plain update of a permission counted as a new yes | Written, C2 |
| IR-03 | Medium | A hidden character wrote text and a part of the server secret into the log | Written, C3 |
| IR-04 | Medium | A server frozen while connecting sent after "withdrawn" | Written, C4 |
| IR-05 | Medium | Four gaps in the contract could lose a name's origin | Written, C5 |
| IR-06 | Low | A move and a withdrawal could block each other | Written: one order of locks, and a repeat. 240 times without a block. To be built in milestone 1 |
| IR-07 | Low | A waiting withdrawal did not end if the service was allowed again | Written: it answers with the present state. Milestone 6 |
| IR-08 | Low | After deleting an account, a request can still be under way for about four seconds | **The founder decides:** FL-35, together with N-2 |
| IR-09 | Low | A saved receipt could be changed, and moved facts could leave a food without any | Written: receipts are fixed, both meals are checked. Milestone 1 |
| IR-10 | Low | Contradictions in the plan, and files missing in the lists | Written. The extra files wait for the founder: FL-36 |

### Outside this task

**The app of today has the fault of IR-03 too:** a hidden character in typed text writes the text, and a small part of the server secret, into the database's log. Visitors cannot see that log. Correct it separately, together with RV-09, before a launch.

## 8. The check of the corrections

**Checked:** commit `ca7feb4`, by the reviewer of section 7, who wrote neither the design nor the corrections, and is a Claude model too. **Result: all five corrections are met in the plan. The conditional pass for isolated Phase 2 development stands.** The full report is with the founder.

| # | Result | Remark |
|---|---|---|
| C1 | **Met, with remarks** | N-1 and N-3 below |
| C2 | **Met** | |
| C3 | **Met** | Everything rests on the checks before the database call. The build must have all three |
| C4 | **Met, with a remark** | 33 times frozen: 0 sent late. The old way: 8 of 8 |
| C5 | **Met** | Astra's yes to the required `title_foods` is open |

The reviewer made 382 checks of its own: 354 held, 28 did not, each explained in the report. It did not run the author's tests this time, and does not confirm their numbers.

### Three new points, all of low weight

| # | Point | What was done on 30 December | Before |
|---|---|---|---|
| N-1 | The exception for foods of USDA looked at the mark `source`, not at the number. A mark alone could hide FatSecret's name. And a food picked as today's app does it could stop a save | **Corrected:** the number (`catalogue_key`) decides, as the reviewer had tried it. Also when it is taken off later. The contract says what the server does. The reviewer's own test for this, repeated by the author in a copy: 49 of 49 | The end of milestone 1 |
| N-2 | Deleting an account can fail if a permission changes in the same instant. Tried again: 25 of 96 failed, and 0 of 96 with up to three repeats | **Not decided.** The repeat belongs to FL-35, because it is the same file. Test P-24 asks for it | Milestone 6 |
| N-3 | Six sentences promised too much or left something out | **Corrected,** also in the sample for withdrawing | Freezing `food-2` |

**These corrections of 30 December were written by the author again.** They are small. The next independent check, at the latest the one of milestone 1, should look at N-1.

### What is still open before the first line of code

The technical coordinator's acceptance, and the founder's separate yes for Phase 2. Before `food-2` is frozen: Astra's final yes. **All 18 findings keep their states: 13 open, 5 partial, 0 closed.**
