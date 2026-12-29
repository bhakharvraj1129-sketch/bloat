# Security delta since the last design

29 December 2026. For the **independent security agent**, who is not available at the moment. **Nothing is accepted in the meantime, and the final acceptance stays a condition for Phase 2.**

**What to review:** the six designs in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 1, and this page. The first audit need not be repeated: its 18 findings and their states are unchanged in
[SECURITY-HANDOFF.md](SECURITY-HANDOFF.md), section 15 (13 open, 5 partial, 0 closed).

**Two layers of change:** D1 to D11 came first. Then the author of the design reviewed it, tried to break it, and found 16 faults (RV-01 to RV-16, section 6). They are corrected. **That review was not independent and accepts nothing.**

## 1. What changed in the design

| # | Change | Finding | Why | Please look at |
|---:|---|---|---|---|
| D1 | **Withdrawing works while food logging is off.** Reading the permissions and `{ allow: false }` are the only two food calls that do | sec H-02 | Astra's B1. A person must always be able to take a permission back | Section 2 |
| D2 | **FatSecret's text is in one table only,** `meal_source_facts`. Meals and items hold neutral names | sec H-06, H-07 | Astra's B2. Old screens, old versions, quick picks, the AI check and saved recipes read the meal tables, and now find nothing of FatSecret there | Section 3 |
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
| When does it answer? | When nothing of this person can be on its way to this service any more, at most about four seconds later |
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
| N1 | **The hosted database may write searched words and the server secret into its log** if slow calls are logged ([LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md), section 4). This also concerns the app of today | Read the settings before real use. If they cannot be changed, the secret should not be a function's argument |
| N2 | A screen that says "own words" for a changed name is not noticed, unless the food's name is still in it | It has to be tested on the screens (C-18). Is a changed name FatSecret's content at all? That is for the licence review |
| N3 | The exception for old screens answers with today's full save record, also after the meal was deleted, as today | Ends with FL-31, and in any case before real people use food logging. Until then sec H-07 cannot be closed |
| N4 | `meal_source_facts` | **Settled:** no browser reads it |
| N5 | A server that stands still for more than half a second between its last look at the clock and the first byte | The only case left. In 320 tries with delays no word left after "withdrawn" was shown |

## 5. Evidence, all with made-up data

| Trial | Result |
|---|---|
| Database, on PostgreSQL 17 and in memory | 235 of 235 on each |
| 50 connections at once, and the counter-check | 17 of 17, 2 of 2 |
| **320 withdrawals with a request on its way** | 5 of 5 |
| Names, their origin, credits, withdrawing while off | 44 of 44 |
| Door to outside services | 42 of 42 |
| Applying, undoing, logs. Hourly clean-up | 11 of 11, 5 of 5 |
| Contract with 157 samples | 849 of 849 |
| The attacks of the author's review, repeated on the corrected plan | None succeeds, except the two of RV-09, which the hosted project's settings decide |

**No finding is closed by this. A trial of a plan is not a passed test.**

## 6. The 16 faults the author found, and what was done

| ID | Fault | Finding | State in the plan |
|---|---|---|---|
| RV-01 | A permission came back after moving away and back, or when a notice was set back | sec H-02 | **Corrected.** What has ended is stored. A notice's number is never used twice. Also tried with 40 people who move while they agree |
| RV-02 | Words left up to 1.4 seconds after a confirmed withdrawal | sec H-02 | **Corrected.** A yes is good for one second, and withdrawing waits for the last open request |
| RV-03 | One added word made FatSecret's name the person's own | sec H-06 | **Corrected.** Origin instead of looks: `title_foods`, `own_name`, `original_name` |
| RV-04 | Facts could hang on a food of another meal | sec H-06 | **Corrected.** One key over food, meal and person. Two more rules at the end of every save |
| RV-05 | The facts could be read around the server | sec H-06 | **Corrected.** Server only |
| RV-06 | An older version could delete amounts, groups and notes | sec M-07 | **Corrected** |
| RV-07 | A receipt could end in 2099, or hold a name | sec H-03, H-07 | **Corrected.** The database sets the end and allows three fields |
| RV-08 | Refused lists and malformed searches wrote words into the log | sec H-07 | **Corrected** |
| RV-09 | The server secret can stand in the hosted log, also today | sec H-07, M-04 | **Open.** Hosted gate. Steps in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 6 |
| RV-10 | The contract could refuse a withdrawal | sec H-02 | **Corrected.** Free of version and save key, with an answer that never changes |
| RV-11 | No limit for changing a permission | sec M-03 | **Corrected.** Allowing 10 times a day, withdrawing without limit |
| RV-12 | A service could be switched without a name | sec H-07 | **Corrected** |
| RV-13 | Only the screen kept FatSecret's names from the AI check | sec H-06 | **Planned.** The route refuses them. One more file in the list |
| RV-14 | A restored backup undoes withdrawals | sec H-03 | **Planned.** Steps in [MIGRATION-PLAN.md](MIGRATION-PLAN.md), section 4. Not tried on a hosted project |
| RV-15 | The trial scripts are not in the repository | | **Open.** The founder can give them to the reviewer |
| RV-16 | The shapes cannot notice a wrong mark | sec L-02 | **Planned.** Marks come from the database only. The diary falls back to neutral names |

**"Corrected" means corrected in the plan and tried with made-up data.** Nothing is built.
