# Security and privacy handoff: food logging V1

For the **independent security agent**, who owns the final audit. Written by Claude Code on 23 December 2026 (Prompt C.1), updated on
24 December 2026 after the technical review. **All earlier findings, R1 to R16, are kept with their numbers.** What changed is in section 13.
**Updated again on 25 December 2026 for FatSecret:** R23 to R31 are new. Section 14 is for you to read first if you know the earlier version.

**Status: a design to review. Nothing is built, no data flows, and this file claims no approval.** It does not touch or replace any
work the security agent has already started. Findings here come from reading the code, a throwaway database, and public pages.

**One rule stands above the rest: no real person's food search may be sent to USDA until FL-16 is settled, nor to FatSecret until FL-25 is settled.**

## 1. The privacy question at the centre

The hybrid sends **food words** to USDA. No name, account or symptom goes with them. The words can still say something:

| Example | What it can suggest |
|---|---|
| "lactose free milk", "gluten free bread" | A health condition |
| "halal chicken", "kosher salt" | Religion |
| "prenatal protein shake" | Pregnancy |
| "Anna's birthday cake" | A name |
| Many searches in a row | One person's eating, to someone who can group them |

USDA sees our server's address, our key, the words and the time. It does not see the person. With few users, a time
could still be matched to a person by someone who knows them.

**What USDA does with it is not known.** NAL's web page says it records addresses and times, and does not mention search words or API
requests. Data.gov's policy covers its website: search words and 180 days of access logs. USDA's own privacy policy page refused our request
(403), so it was **not read**.

### Proposed smallest transmission

| Step | Rule |
|---|---|
| 1 | Quick search never leaves our server |
| 2 | The wider search starts only when the person asks, on a button that says where the words go |
| 3 | The words are cleaned to letters, digits, "%" and "." |
| 4 | The text stays here if it holds an address, a link or a long number, is over 8 words or 80 letters, or contains a word from a list of symptoms, medicines, conditions and family words |
| 5 | Nothing else is sent: no identity, session, country, time zone or earlier search |
| 6 | Repeats within 7 days come from our cache, so fewer words leave |
| 7 | **Saving or changing a meal never contacts USDA.** The first version could ask for a missing food. That path is gone |

**Tested on made-up text:** all 10 examples meant to stay did stay, and none of the 190 test food searches was stopped by mistake. It
also stopped "50/50 bread", because of the slash. **It cannot catch everything.** "Anna's birthday cake" and "prenatal protein shake"
both pass. That is why step 2 matters.

## 2. Data flows

**Quick search: everything stays with us**

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Bloat Buddy server
  participant D as Supabase
  B->>S: POST /v1/foods/search (words in the body)
  S->>D: Own foods (row security), our list, cache
  D-->>S: Matches
  S-->>B: Quick answer
```

**Wider search: food words leave, identity does not**

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Bloat Buddy server
  participant D as Supabase
  participant U as USDA (outside)
  B->>S: POST /v1/foods/search/live
  S->>S: Settings, then the privacy filter
  S->>D: Saved list for this fingerprint?
  alt Held
    D-->>S: The list
  else Not held
    S->>D: Switch, pause, person's limit, shared limit (one step)
    S->>U: Cleaned words + our key (header)
    U-->>S: Public food records
    S->>S: Check shape, drop barcodes and nutrients
    S->>D: Save the list and foods (no words, no person)
  end
  S-->>B: Wider answer
```

Further rows take the same way, with the same checks. The detail of a food we do not hold does too, with the food's number instead of words.

**Saving a meal**

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Bloat Buddy server
  participant D as Supabase
  B->>S: POST /v1/meals (signed copy of the food, amount, answers)
  S->>S: Check the signature
  opt No valid copy
    S->>D: Our own list or cache
  end
  S->>D: srv_tx: meal, items and answers in one step
  S-->>B: Saved
```

Nobody outside takes part.

**FatSecret, a proposal.** It is switched off. Tested only with made-up searches, from the founder's computer.

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Bloat Buddy server
  participant D as Supabase
  participant F as FatSecret (outside, private company)
  B->>S: POST /v1/foods/search/live (a chain was typed)
  S->>S: Settings, own approval, country is US, privacy filter
  S->>D: FatSecret's switch, pause and limits (one step)
  S->>F: Cleaned words in the body + token (header)
  F-->>S: Foods, servings, nutrition
  S->>S: Drop nutrition, links and pictures. Keep nothing
  S-->>B: Answer with the credit
```

The browser never talks to FatSecret. A food is written down only when the person logs it, in their own meal.

## 3. Tables and ownership

| Table | Area | Personal? | Read by | Written by |
|---|---|---|---|---|
| `meals`, `meal_items`, `meal_ingredients` (existing, new columns) | `public` | **Yes, health-related** | The person | `srv_tx` |
| `custom_foods`, `favorite_foods`, `saved_meals` | `public` | **Yes** | The person | `srv_tx` |
| `catalogue.foods`, `releases`, `name_words` | `catalogue` | No | Server | By hand, with the owner's yes |
| `catalogue.cached_foods` | `catalogue` | Not linked. Shows which foods somebody looked for | Server | `srv_food_cache_put` |
| `catalogue.cached_searches`, `cached_pages` | `catalogue` | Not linked. A keyed fingerprint only | Server | `srv_food_cache_put` |
| `private.food_live_counts` | `private` | **One row for each person:** the current hour and a number. No history | Server | `srv_food_live_take` |
| `private.food_provider_usage`, `food_provider_state` | `private` | No | Server | `srv_food_*` |

**The line between them:** personal tables have a `user_id` and live in `public` with row security. `catalogue` has no `user_id` anywhere, and
browsers cannot reach it. `srv_tx` refuses any table without a `user_id`, so it cannot write there. The full SQL is in
[DATABASE.md](DATABASE.md).

## 4. Proposed row security

| Rule | Detail |
|---|---|
| New personal tables | Row security on. One policy each: a signed-in person may read rows where `user_id` is theirs |
| Writing | No write policy and no write permission for any browser role. Everything goes through the server |
| Signed-out | No permission at all. **The first draft missed this:** Supabase gives read permission on new tables by default. Row security still hid the rows. The SQL now removes it |
| Attaching another person's own food to a meal | Impossible. The link uses the food's number and the owner together |
| `catalogue` and `private` | No use permission on the area for browser roles |

Tested in throwaway databases on 24 December 2026: 135 checks passed, including these. That is not a substitute for the audit.

## 5. Routes and sign-in

All new routes use the existing `route()` wrapper, so they need a signed-in person. None is public. Plan checks happen on the server and
fail to Free.

| Route | Sign-in | Plan | Saves? | Can cause an outside request? |
|---|---|---|---|---|
| `POST /v1/foods/search` | Yes | Free | No | No |
| `POST /v1/foods/search/live`, also further pages | Yes | Free | Cache only | **Yes** |
| `POST /v1/foods/detail` | Yes | Free. Label prompts Pro | Cache only | Yes, a food number |
| `GET /v1/foods/home`, `/builder` | Yes | Free | No | No |
| `/v1/foods/custom`, `/favorites`, `/saved-meals` | Yes | Free | Yes | No |
| `GET /v1/meals/{id}` (new) | Yes | Free | No | No |
| `POST`, `PATCH /v1/meals` (existing) | Yes | Food groups Pro | Yes | **No.** It could in the first version |

The 9 new database functions follow today's pattern: they can be called by the `anon` role, but each checks the server secret first.
All have a fixed search path.

## 6. Keys

| Secret | Use | Rule |
|---|---|---|
| `FATSECRET_CLIENT_ID`, `FATSECRET_CLIENT_SECRET` | Getting a FatSecret token | Server only. The token lasts 24 hours, stays in memory, is asked for the `premier` permission only, and is treated like a secret |
| `USDA_API_KEY` | USDA requests | Server only. In a header, never in an address. A separate key for each environment |
| `BLOAT_FOOD_CACHE_SECRET` | Search fingerprints, signed copies and page markers. A separate key is derived for each use | Server only. Changing it empties the search cache and makes old copies and markers invalid. Meals still save |
| Existing server secret | Database functions | Unchanged |

- The key used for these tests sits in a private folder on the owner's computer, outside the repository. It was never printed or
  committed. Production should use a new one.
- USDA says it switches off keys it finds published. This repository is public.
- FatSecret's values were typed by the founder into a hidden prompt on 25 December 2026 and are stored in the same private folder. They were never shown,
  logged or committed. **If the secret was ever pasted anywhere before, it should be replaced.** Production should use its own.

## 7. Cache

| Topic | Rule |
|---|---|
| Holds | Public food facts, and which foods answered a fingerprint |
| Never holds | Typed words, people, sessions, or exact times of use beyond `fetched_at` |
| Lifetime | Searches 7 days. Foods 90 days after last use, as a date only. Older ones are never used again, and deleted at the next save (R20) |
| Size | 50,000 foods, 3,000 searches. Checked in every save, one saver at a time |
| Separate from meals | Meals keep their own copy. Emptying the cache changes no meal |
| On account deletion | Nothing to delete, because nothing is linked |
| FatSecret | **Never in this cache.** The database refuses its keys (tried). Nothing else of it is stored, except what a person logs |

## 8. Logs and data minimization

| Place | Rule |
|---|---|
| App logs | Request number and error code only, as today. Never words, food numbers or USDA's answer |
| Addresses | No words or food numbers |
| Product events | `meal_saved` may gain one yes-or-no value. No food names |
| Errors from USDA | Log the status only. USDA's error text can repeat the words |
| Database logs | **To check, R5** |
| Export | Includes own foods, favorites, saved meals and the new meal columns |

## 9. Switches and stops

| Switch | Off by default | Stops |
|---|---|---|
| `BLOAT_FOOD_LOGGING` | Yes | Everything here |
| `BLOAT_USDA_LIVE` | Yes. `test` allows the accounts named in `BLOAT_FOOD_TEST_ACCOUNTS` only | Every request to USDA |
| `BLOAT_FOOD_WORDS_APPROVED` | Yes. Must be `FL-16` before `BLOAT_USDA_LIVE=1` does anything | Real people's words |
| `feature_flags.usda_live` | Yes | USDA at once, without a release. The database checks it too |
| `BLOAT_LABEL_SUGGESTIONS` | Yes | Suggestions from labels |
| `BLOAT_FATSECRET` | Yes. `test` works in the same way | Every request to FatSecret |
| `BLOAT_FATSECRET_APPROVED` | Yes. Must be `FL-25` before `BLOAT_FATSECRET=1` does anything | Real people's words to FatSecret |
| `feature_flags.fatsecret_live` | Yes | FatSecret at once, without a release |
| The person's country | | FatSecret for everyone who does not live in the US |
| Automatic pause | | USDA for 2 minutes after three failures, or an hour after "too many requests" |

### Every outside path, and what stops it

One file, `gateway.ts`, is the only door ([ARCHITECTURE.md](ARCHITECTURE.md), section 4). Six kinds of request go through it: a first search, a second
try, a repeat after an error, a further page, one food, and a daily check with one fixed search.

**Tried on 25 December 2026** with a small copy of that door and made-up services. For both services, each of the six kinds and each of these eleven reasons
gave **zero** outside requests, and no token was fetched:

| Reason to stop | | Reason to stop |
|---|---|---|
| The feature is off | | The switch in the database is off |
| The service's setting is off | | The service is paused |
| Its setting has an unknown value | | The shared limit is reached |
| Set for real people, without the approval | | The person's limit is reached |
| **Only the other service is approved** | | The database cannot be read |
| No key | | |

Also checked: a real person in `test` mode, five made-up personal texts, people from Canada, India, Britain and without a country (FatSecret is not asked), and that
no person, country, account, key or food word is in the address, and no person, country, account or key in the body. 318 of 318 passed. This was a trial of the design, not of app code, because none exists.

If a switch cannot be read, it counts as off.

## 10. Known risks

| # | Risk | What the design does | Left for you |
|---|---|---|---|
| R1 | Food words reveal health, religion or names | Only on request, cleaned, filtered, no identity | Is this enough? Is a notice enough, or is consent needed? |
| R2 | USDA's handling of API requests is not known | Sends as little as possible | Read the USDA policy we could not open. Decide if it is acceptable |
| R3 | With few users, times could point to a person | Cache cuts requests | Is a delay or mixing worth it? |
| R4 | `cached_foods` shows foods that somebody searched for | No link, date only | Staff access. Risk while there are very few testers |
| R5 | PostgreSQL may write function inputs, such as search words, to its log on a slow or failed call | Short time-outs | Check the hosted log settings. Not opened by us |
| R6 | A fast answer may show that somebody searched the same words before | The answer never says "cached" | Accept, or add a small random delay? |
| R7 | One person, or many accounts, use up the shared USDA budget | 30 searches an hour each, one shared limit, automatic pause | Sign-up limits against many accounts |
| R8 | A leaked key | Header only, server only, one per environment | Rotation plan |
| R9 | Outside text shown in the app, reports and export | Length limits, strict shape, plain text | **Spreadsheet formulas:** the export's `cell()` in `src/server/export.ts` adds quotes but does not defuse text starting with `=`, `+`, `-` or `@`. This already applies to typed names |
| R10 | Search symbols change USDA's query | Only letters, digits, "%" and "." pass | Review the cleaning code when it exists |
| R11 | All database functions trust one server secret | Same as today | Existing risk, a little wider: 8 more functions |
| R12 | Redirects or a changed address | One fixed address, redirects refused | Confirm in code |
| R13 | An older tab erases answers or details, or gives an item another product's brand | New rule in the API contract, section 9: when two items cannot be told apart, nothing is changed and the tab reloads. 200,000 random edits: no mix-up | Health data accuracy |
| R14 | The feature is switched on by accident on the preview | Off unless set, and added to the settings check. Real people need two settings, not one | Confirm in Phase 2 |
| R15 | `food_live_counts` links a person to activity | One row for each person, for the current hour only. It was one row for each hour | Is it right to leave it out of the export? |
| R16 | The word filter is a list of health words in the code | No personal data in it | Review the list, and other languages |
| R17 | **New.** The signed copy of a food travels through the browser | Signed with a server key. It holds public facts only, and is tied to one food. A changed letter never gives other facts (tried) | Is a signature without an end date acceptable? Someone could reuse an old copy of the same food |
| R18 | **New.** The limit counted clock hours, so almost twice the limit could go out around a full hour | It now counts the last 60 minutes, in one locked step | Confirm with many real callers |
| R19 | **New.** `feature_flags` can be read by anyone, as today | The new rows say only that a service is on or off | Accept? |
| R20 | **New.** Nothing is deleted on a timer. Without new searches, old cache rows and the last search counts stay | Old rows are never used. They hold no words | Do you want a daily job? It would need a settings change, approved by the founder |
| R21 | **New.** `BLOAT_FOOD_TEST_ACCOUNTS` could name a real person by mistake | Named accounts only | Who checks the list? |
| R22 | **New.** An older build, published again, would drop new meal details when a person edits items | Use the switch, not an old build ([MIGRATION-PLAN.md](MIGRATION-PLAN.md), section 4) | Accuracy of health records |
| R23 | **FatSecret is a private company.** What it does with search words is not known. Its terms are governed by the law of Victoria, Australia | The same filter as for USDA, no identity, only when needed (36% of the test searches), US only, off | Read its privacy policy. Is a contract about data needed? Consent or notice? This is a bigger step than USDA |
| R24 | Only registered internet addresses may use the account, but Vercel's change. Opening the list to every address would let a stolen secret work anywhere | Not decided (FL-27). Tests from a known address only | Which way is acceptable: a fixed address, a small relay of our own, or an open list with a strictly kept secret? |
| R25 | Its terms let FatSecret crawl and monitor the app, and forbid blocking it | It must never reach a signed-in person's pages. It gets no account and no special access | Is this clause acceptable for a health app? |
| R26 | If access ends, the general terms ask for everything to be removed. Logged food names are part of a person's health diary | Every such food is marked. Question Q1 is ready to send | Accuracy and duty to keep, against the licence |
| R27 | **Errors look like success** (status 200), and a wrong country gives US data without a word | The adapter reads the error number. Our server checks the country itself | Confirm in code |
| R28 | A credit badge loaded from FatSecret's server would tell it who opens the page | Text link only. No picture, no script | Confirm in Astra's code. Which page address does the link pass on? |
| R29 | Nutrition values come with every answer, although nobody asked | Dropped in the adapter. No column for them. Never logged | Confirm that errors and logs never hold an answer |
| R30 | FatSecret offers its own diaries, favorites and profiles | Never used. They would tell it what a person eats | Confirm that no such function is in the code |
| R31 | The account also has the barcode permission | Tokens are asked for without it | Confirm in code |

## 11. Open questions

1. Is sending filtered food words to USDA acceptable, and on what legal basis, for users in the US, Canada and India?
2. Is a clear button and a privacy notice enough, or must people agree first?
3. Does USDA count as a processor, a separate recipient, or neither? It is a public service without a contract with us.
4. Should the wider search be off for anyone under a certain age, or in some countries?
5. Are the limits, lifetimes and counters above right?
6. May the hosted database's log settings be read, and by whom?

## 12. What we ask of you

- Review this design **before** Phase 2 code, then the code before any preview.
- Tell us which risks block Phase 2, which block a preview, and which block real users.
- Backend fixes come to Claude Code. Screen fixes go to Astra.

## 13. What changed on 24 December 2026

| Change | Effect for you |
|---|---|
| Saving and changing meals no longer contact USDA | Two outside paths fewer |
| All other paths go through one door | One file to audit |
| Real people need a second setting that names the approval | FL-16 cannot be skipped by accident |
| Search counts are one row for each person | Less data about activity |
| Signed copies | One new thing to audit (R17) |
| Limits over any 60 minutes, and a cache that never passes its size | R7 and R18 |
| R17 to R22 are new. R1 to R16 are kept. R13, R14 and R15 have new text | |

## 14. FatSecret in short, for your review

| Question | Answer today |
|---|---|
| Is it in use? | No. No code exists. Only made-up searches were sent, on 25 December 2026 |
| What would leave? | Food words, or a food number, in the body of a request |
| Who gets them? | FatSecret, a private company. It sees our server's address, our account and the time |
| What would never leave? | Name, account, country, symptoms, diary, other meals |
| What do we keep? | Only foods a person logs. Written permission of 24 December 2026: [fatsecret-permission.md](fatsecret-permission.md) |
| What do we need from you? | R23, R24, R25 and R26 above all. **Which of them block real people, and which block tests?** |

**Sending the same words to two services is avoided on purpose.** A search goes to one of them. The second is asked only when the first has no match.

## Sources

[USDA API guide](https://fdc.nal.usda.gov/api-guide/) ·
[NAL web policies](https://www.nal.usda.gov/web-policies-and-important-links) ·
[Data.gov privacy policy](https://data.gov/privacy-policy/) ·
[api.data.gov manual](https://api.data.gov/docs/developer-manual/) ·
[FatSecret's written permission](fatsecret-permission.md) ·
[Open questions for FatSecret](fatsecret-questions.md) ·
[FatSecret terms](https://platform.fatsecret.com/terms) ·
[FatSecret sign-in guide](https://platform.fatsecret.com/docs/guides/authentication/oauth2)
