# Security delta since the last design

29 December 2026. For the **independent security agent**, who is not available at the moment. **Nothing is accepted in the meantime, and the final acceptance stays a condition for Phase 2.**

**What to review:** the six designs in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 1, and this page. The first audit need not be repeated: its 18 findings and their states are unchanged in
[SECURITY-HANDOFF.md](SECURITY-HANDOFF.md), section 15 (13 open, 5 partial, 0 closed).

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
| What do they not check? | Food logging, the service's switch, plan, country, paused recording, onboarding, clearance. None of them may keep a person from withdrawing |
| What can they start? | Nothing. No search, no sign-in at a service, no repeat. The database deletes the person's lists of that service |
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

- A name that comes back from any screen, neutral or real, is matched to the meal's own record. It never becomes a typed name. If two cannot be told apart: a conflict, no guess.
- A title that the person wrote is theirs. A title filled in from a FatSecret food has the food's limits. The server compares it with the food's name and does not rely on the screen's word alone.
- **Left over:** a person can always type a restaurant's dish by hand. Those are their own words, and stay so.

## 4. New points for your judgement

| # | Point | Our view |
|---:|---|---|
| N1 | **The hosted database may write searched words and the server secret into its log** if slow calls are logged ([LOCAL-REHEARSAL.md](LOCAL-REHEARSAL.md), section 4). This also concerns the app of today | Read the settings before real use. If they cannot be changed, the secret should not be a function's argument |
| N2 | A meal title that contains the food's name, but was typed by the person, counts as theirs unless it is the very same name | Right for the person. Is it right for the licence? |
| N3 | The exception for old screens answers with today's full save record, as today | Ends with FL-31. Until then sec H-07 cannot be closed |
| N4 | `meal_source_facts` can be read by its owner directly through row security, like every personal table | Same as today. The credit then depends on our screens |
| N5 | The one request that can leave between the yes and a withdrawal | Unchanged. In 20 withdrawals under load, no yes was given afterwards |

## 5. Evidence, all with made-up data

| Trial | Result |
|---|---|
| Database, on PostgreSQL 17 and in memory | 192 of 192 on each |
| 50 connections at once, and the counter-check | 16 of 16, 2 of 2 |
| Names, credits, withdrawing while off | 33 of 33 |
| Door to outside services | 41 of 41 |
| Applying, undoing, logs. Hourly clean-up | 11 of 11, 5 of 5 |
| Contract with 149 samples | 800 of 800 |

**No finding is closed by this. A trial of a plan is not a passed test.**
