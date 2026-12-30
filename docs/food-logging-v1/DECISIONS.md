# Decision register for food logging V1

Updated 29 December 2026, with the founder's message of that day.

| State | Decisions |
|---|---|
| **Approved** | FL-01 to FL-30, and GPT Astra's UI-3. Many have conditions: see below |
| **Still open** | FL-31, FL-32, FL-33, FL-34, FL-35, FL-36 |
| **Clearances, not given** | USDA for real people. FatSecret for real people |

**All approvals here are approvals of the plan. They do not authorize implementation, hosted operations, real-user provider processing, spending or release.** Each of those needs its own yes.

- FL-01 to FL-12 come from the supplied tracker and keep its numbers. FL-13 to FL-36 were added here.
- "FL" numbers belong to this folder. "D" numbers are in the root `DECISIONS.md`, which Phase 1 does not edit.

## Approved by the founder on 29 December 2026

| # | What was approved | Conditions and limits | What it does not approve |
|---|---|---|---|
| FL-30 | A person's permission for a service ends after 365 days | It has to be given again after a new notice that matters, and after a move to another country | Any clearance. Any use with real people |

**Also confirmed that day:** the founder has sent all nine questions to FatSecret, and no answer has arrived yet. UI-3 stays approved. FL-31 to FL-34 stay open, each with its own conditions. FL-35 and FL-36 came later that day, after the independent review. **They are questions, not approvals.**
**No other approval was given.**

## Approved by the founder on 26 December 2026 (Prompt D)

| # | What was approved | Conditions and limits | What it does not approve |
|---|---|---|---|
| UI-3 | GPT Astra's visual design and user flow for food logging | `Bloat-UI3.html`, SHA-256 `0169fea2…692d`. The data behind it follows `food-2` | Code in the app. The credit on the start page, which needs its own public approval |
| FL-02 | US first, then the UK, then European countries one by one | Each market is opened by itself | Any market outside the US today. Sign-up of today also accepts Canada and India: there, only our own list is searched until their market is decided |
| FL-03 | USDA is the main source | | Real people's words to USDA |
| FL-04 | Restaurants: FatSecret's menus, Build a meal, and typing by hand | FatSecret's part waits for its clearance. The other two do not | A promise that menus are current or complete |
| FL-09 | A customized meal is one meal whose parts share a group | No double counting. A part not picked is unknown. "Left out" is only a note | |
| FL-11 | No spending without a separate yes | Each time | Any cost |
| FL-12 | Switches off by default, and a release step by step | | Any release |
| FL-15 | FatSecret gets the follow-up questions | Now nine. **The founder has sent them** ([fatsecret-questions.md](fatsecret-questions.md)). Answers are pending | Sending by anybody else |
| FL-16 | **Each person's own permission for USDA, and a privacy clearance, are required** | Permission is separate, versioned, and can be withdrawn. The clearance comes from the security agent and a qualified review | **The clearance itself. It is not given** |
| FL-17 | Breakfast, lunch, dinner and snack, optional | Nothing is chosen in advance | |
| FL-18 | USDA's older restaurant items as a stand-in | The year is always shown | Presenting them as today's menu |
| FL-23 | A higher USDA limit is asked for before the public launch | More urgent now: about 2,700 people a day (estimate) instead of 4,600, because lists are no longer shared | |
| FL-24 | USDA's data file may be downloaded once | Outside GitHub, during authorized implementation | Doing it now |
| FL-25 | **Each person's own permission for FatSecret, and a privacy clearance, are required.** Independent of USDA | As FL-16. US only | **The clearance itself. It is not given** |
| FL-26 | FatSecret is a limited second source for the US | Only permitted facts of logged meals are kept. Not in shared lists, favorites, saved meals, recipes or own foods | More fields, more places, another country |
| FL-27 | FatSecret's advice comes before any choice of network | The address list stays restricted | A relay, fixed addresses, any cost. An open address list is rejected |
| FL-28 | No FatSecret outside licensed markets | Logging by hand and Build a meal work everywhere | Paying for a country |
| FL-29 | FatSecret's credit and a non-medical notice | The final words need a qualified review | The final words. Proposed: [PROVIDERS.md](PROVIDERS.md) |

**Kept from before:** the hybrid search, no barcodes, no calories or macros, and no change to Free and Pro as they work today.

### What the approvals change in the plan

| Before | Now |
|---|---|
| The server asked FatSecret by itself when USDA had no match | It only offers it. The person decides (FL-16, FL-25) |
| A notice was perhaps enough | A permission for each service |
| Questions 1 and 3 could be replaced by accepting the risk | They cannot. **Accepting a risk does not replace a missing permission or a person's rights** |

## In force now: the Phase 1 scope freeze (FL-01)

Set by the owner's request of 23 Dec 2026 and by the handoff ([PLAN.md](PLAN.md), "Hard scope").

- Planning only, until Sunday 27 December 2026 (Central time). **It ends for the build only with the founder's separate yes.**
- Changes only inside `docs/food-logging-v1/`, on `feature/food-logging-v1`.
- No app code, tests, migrations, dependencies, settings, workflows, Supabase or Vercel changes.
- No pull request, merge, publishing or workflow run. No real user data. No spending.
- Phase 2 waits for the owner's separate yes, even if every check passes.

## Decided: no barcodes in V1 (FL-05)

**Owner, 23 December 2026:** barcode scanning and manual barcode lookup are deferred to a future version of food logging.

| Not in V1 | Still in V1 |
|---|---|
| Scanner screens and buttons | Finding packaged foods by name and brand |
| Any new camera permission | Pack size, serving size and flavor choices |
| A box to type a barcode number | Private entry for anything not found |
| Barcode APIs and stored barcode numbers | USDA as the packaged-food source, approved in FL-06 |
| Barcode acceptance tests and targets | All other tests |

What follows from this:

- **Open Food Facts has no part in V1.** Barcodes were its only proposed V1 use. Its licence review can wait.
- **The app's existing camera setting is not touched.** It was there before this project (`next.config.ts`). V1 neither uses
  nor changes it.
- The barcode results in [BENCHMARK.md](BENCHMARK.md) stay as a record. What we learned is kept in
  [CATALOGUE.md](CATALOGUE.md), "For a future version".

Bringing barcodes back needs a new owner decision.

## Approved by the founder on 23 December 2026 (Prompt C.1)

| # | What was approved | Conditions and limits | What it does not approve |
|---|---|---|---|
| FL-06 | D56 is widened: USDA food names, brands, variants, record numbers, market, published serving sizes, package sizes and ingredient labels | USDA only | Any other provider. Each needs its own approval |
| FL-07 | Optional grams, ounces and everyday units | Never guess a weight. Never change the meal-size answer by itself | Conversions the record does not support |
| FL-08 | Calories, macros and nutrition targets stay out of V1 | | |
| FL-10 | Free: food search, brands, restaurant logging, amounts, favorites, own foods. Pro: ingredient answers, ingredient suggestions and advanced insights | | Any change to what Pro has today |
| FL-13 | The feature freeze is lifted for Food Logging V1 only | **Takes effect only when Phase 2 is authorized separately** | Phase 2 itself |
| FL-19 | The hybrid: USDA live, plus a small list and a cache in Supabase. It replaces the 100,000-food proposal | The design still needs technical review. No spending | Sending real people's searches to USDA (FL-16). A paid plan (FL-11) |
| FL-20 | Saved meals with foods and amounts are Free | Pro's saved recipes stay exactly as they are | Ingredient answers in saved meals |
| FL-21 | Optional questions on meal type, amount and left-out parts, **in principle** | Final wording is reviewed in Astra's design phase | Any wording |
| FL-22 | Building a separate word list for reading labels | **May be switched on only after a documented check by people on at least 200 real labels.** It never confirms a food group by itself | Switching it on now |

**In force now:** these approvals, and those of Prompt D, guide the planning. The app and its rules are unchanged, because Phase 2 has not been authorized.

### How D56 stands

D56 (10 Dec 2026) allowed USDA food **names** only. FL-06 widens it for USDA, as listed above. Everything else D56 rules out stays
ruled out: Open Food Facts, MyFitnessPal, Monash, recipe collections, nutrients, and guessing ingredients from a name.
The root `DECISIONS.md` still shows the old text, because Phase 1 may not change it. **Copying FL-06, FL-07 and FL-13 there is the first
step of Phase 2.** FL-07 also changes the Master Plan's rule on everyday units (C33).

## Closed

- **FL-05, barcodes** (owner, 23 Dec 2026): deferred to a future version. Details above.
- **FL-14, USDA key** (owner, 23 Dec 2026): obtained. It is stored outside the repository, and the USDA test is done.
- **The nine approvals of Prompt C.1** are in the table above.

## Decisions still open

**These are recommendations, not approvals.** None of them blocks the acceptance of the plan. To answer, name the number and say yes, no, or what you want instead.

| # | Decision required | Recommended answer | Reason | Alternatives | Needed before |
|---|---|---|---|---|---|
| FL-31 | May the app's other routes also stop keeping whole answers, and may old ones be deleted after 24 hours? | Yes, as its own step after milestone 4 | Today's `command_log` keeps complete answers of every save without an end, also of deleted meals. Changing only food logging leaves the rest | Only food logging and meals. **Then sec H-07 stays open** | Real people. Also the length for records of service changes: 400 days |
| FL-32 | What happens to logged FatSecret foods if the licence ends? | "Remove" FatSecret's facts, unless FatSecret agrees in writing that they may stay. Time, amounts and answers always stay | The general terms ask for removal | "Retain", with written permission | FatSecret for real people. Needs question 1 and a qualified review |
| FL-33 | Is `food-2` the contract? | Yes, once Astra and the coordinator accept it. Astra has accepted it **with conditions**, and these were answered on 29 December ([ACCEPTANCE.md](ACCEPTANCE.md)). Later changes need its yes too, above all the required `title_foods` | `food-1` cannot carry permissions, sources and limits | Changes that Astra asks for | Milestone 2 |
| FL-34 | May the hosted database run a job every hour (`pg_cron`)? | Yes, together with the migrations | Without a clock nothing is deleted while nobody searches | A scheduled call from outside | Gate A in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) |
| FL-35 | When a person deletes the account while a search is under way: withdraw first, wait up to four seconds, then delete? **And try the deletion again, up to three times, if the database ends it because of a mutual wait?** | Yes to both | Deleting also deletes the note of the open request, so words could still leave for up to about four seconds after "deleted" (IR-08). Usually the waiting is over at once. **And a deletion can fail if a permission changes in the same instant** (N-2): 25 of 96 in a hard trial, none with the repeat. The person would see an error and could try again. Today's app has the same kind of fault with a changed meal | Delete at once, and accept these seconds and this error. Then the text for deleting must not promise more | Milestone 6. It changes `src/app/v1/account/delete/route.ts` |
| FL-36 | May Phase 2 also touch the files that the independent review named? | **Yes** for the second way to the AI service, for one value in each of the three export tests, and for the route that saves recipes. **No** for `package.json`, `preview.yml`, `supabase.ts` and `db.ts` | None of them is on the required list. Each file with its reason is in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md), section 4 | Leave out one or all. What happens then stands beside each file | Milestones 4, 6 and 8 |

### The two clearances

A clearance is a dated record in this file, with who gave it and for which notice version. Only then may the setting for real people name it.

| Clearance | Needs | State |
|---|---|---|
| `usda-clearance-1` | The findings that block real-user external searches are closed by the security agent. A qualified privacy review for each country. The notice's words | **Not given** |
| `fatsecret-clearance-1` | The same for FatSecret, and written answers to questions 1, 3, 7, 8 and 9, FL-27, FL-29 and FL-32 | **Not given** |

### What only others can settle

| Who | What |
|---|---|
| FatSecret | **Answered 24 December:** account, storage of logged foods, symptom diary. **Sent:** nine questions. **No answer yet** (29 December) |
| USDA | A higher request limit. How it treats API request logs |
| An independent reviewer | **Given on 29 December, with conditions, for isolated development only** ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 7). **The five corrections C1 to C5 were checked and are met in the plan** (section 8 there). Later the audit of the code, by a reviewer who is not a Claude model, as the reviewer recommends |
| Technical coordinator | Acceptance of the architecture, the database and the contract |
| GPT Astra | The final yes to `food-2`. The wording for FL-21, the notices and the two neutral names |
| Legal advice | Sending food words outside. Brand names as plain text. Any European launch |

## How decisions changed

| When | Change |
|---|---|
| 23 Dec, Prompt B | FL-16 recommended **not** sending any text to USDA, because all data would be stored by us |
| 23 Dec, Prompt C | FL-19 proposed up to 100,000 stored foods on the Free plan |
| 23 Dec, Prompt C.1 | The founder chose the hybrid. FL-16 is now a real question again. FL-23 and FL-24 were added |
| 25 Dec, FatSecret test | FL-04 and FL-15 have new recommendations, because access, coverage and the main permission are settled. FL-25 to FL-29 are new |
| 30 Dec | **No decision changed.** FL-35 now also asks about repeating a deletion (N-2) |
| 29 Dec, independent review | **No decision changed.** FL-35 and FL-36 are new questions |
| 29 Dec, later | **No decision changed.** The author's own security review found that the plan did not carry out FL-30 in full: a permission came back after moving away and back. Corrected |
| 29 Dec | FL-30 approved. The nine questions are sent |
| 26 Dec, Prompt D | Seventeen decisions and UI-3 approved. FL-16 and FL-25 became stricter: each person's own permission. FL-30 to FL-34 are new |
| 24 Dec, technical review | No decision changed. FL-16 became smaller: saving a meal no longer contacts USDA at all. Only the wider search and an unknown food's details do |

## Where the first draft's numbers went

The first version of this register (commit `b7e8d5d`, file `owner-decisions.md`) was written before the tracker arrived
and used clashing numbers. Use only the numbers above.

| Old | Now |
|---|---|
| FL-1 (send the two documents) | Closed: both arrived on 23 Dec 2026 |
| FL-2 (D56 and the freeze) | FL-06 and FL-13 |
| FL-3 (calories) | FL-08 |
| FL-4 (portions) | FL-07. The old advice was no weights at all. The handoff proposes optional grams and ounces, so the advice changed |
| FL-5 (Free and Pro) | FL-10 |
| FL-6 (two accounts) | FL-14 for data.gov, tracker task P08 for FatSecret |
| FL-7 (ask FatSecret) | FL-15 |
| FL-8 (Open Food Facts) | FL-05, now closed: not in V1 |
| FL-9 (text sent outside) | FL-16 |
| FL-10 (US only?) | FL-02 |
| FL-11 (restaurants without a source) | FL-04 |
