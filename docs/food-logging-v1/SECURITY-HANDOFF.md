# Security and privacy handoff: food logging V1

For the **independent security agent**, who owns the final audit. Written by Claude Code on 23 December 2026 (Prompt C.1).

**Status: a design to review. Nothing is built, no data flows, and this file claims no approval.** It does not touch or replace any
work the security agent has already started. Findings here come from reading the code, a throwaway database, and public pages.

**One rule stands above the rest: no real person's food search may be sent to any outside service until FL-16 is settled.**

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
  S->>S: Switches, then the privacy filter
  S->>D: Cached answer for this fingerprint?
  alt In the cache
    D-->>S: Foods
  else Not in the cache
    S->>D: Within limits? (person, everyone, paused)
    S->>U: Cleaned words + our key (header)
    U-->>S: Public food records
    S->>S: Check shape, drop barcodes and nutrients
    S->>D: Save foods and fingerprint (no words, no person)
  end
  S-->>B: Wider answer
```

**Saving a meal**

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Bloat Buddy server
  participant D as Supabase
  participant U as USDA (outside)
  B->>S: POST /v1/meals (food number, amount, answers)
  S->>D: Record in our list or cache?
  opt Not held, and the wider search is allowed
    S->>U: The food number only
    U-->>S: That record
  end
  S->>D: srv_tx: meal, items and answers in one step
  S-->>B: Saved
```

**FatSecret:** no flow exists. It is switched off, with no code, table or key.

## 3. Tables and ownership

| Table | Area | Personal? | Read by | Written by |
|---|---|---|---|---|
| `meals`, `meal_items`, `meal_ingredients` (existing, new columns) | `public` | **Yes, health-related** | The person | `srv_tx` |
| `custom_foods`, `favorite_foods`, `saved_meals` | `public` | **Yes** | The person | `srv_tx` |
| `catalogue.foods`, `releases`, `name_words` | `catalogue` | No | Server | By hand, with the owner's yes |
| `catalogue.cached_foods` | `catalogue` | Not linked. Shows which foods somebody looked for | Server | `srv_food_cache_put` |
| `catalogue.cached_searches` | `catalogue` | Not linked. A keyed fingerprint only | Server | `srv_food_cache_put` |
| `private.food_live_counts` | `private` | Person, hour and a number. One day | Server | `srv_food_live_take` |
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

Tested in the throwaway database: 88 checks passed, including these. That is not a substitute for the audit.

## 5. Routes and sign-in

All new routes use the existing `route()` wrapper, so they need a signed-in person. None is public. Plan checks happen on the server and
fail to Free.

| Route | Sign-in | Plan | Saves? | Can cause an outside request? |
|---|---|---|---|---|
| `POST /v1/foods/search` | Yes | Free | No | No |
| `POST /v1/foods/search/live` | Yes | Free | Cache only | **Yes** |
| `POST /v1/foods/detail` | Yes | Free. Label prompts Pro | Cache only | Yes, a food number |
| `GET /v1/foods/home`, `/builder` | Yes | Free | No | No |
| `/v1/foods/custom`, `/favorites`, `/saved-meals` | Yes | Free | Yes | No |
| `POST`, `PATCH /v1/meals` (existing) | Yes | Food groups Pro | Yes | Yes, a food number |

The 8 new database functions follow today's pattern: they can be called by the `anon` role, but each checks the server secret first.
All have a fixed search path.

## 6. Keys

| Secret | Use | Rule |
|---|---|---|
| `USDA_API_KEY` | USDA requests | Server only. In a header, never in an address. A separate key for each environment |
| `BLOAT_FOOD_CACHE_SECRET` | Search fingerprints | Server only. Changing it empties the search cache |
| Existing server secret | Database functions | Unchanged |

- The key used for these tests sits in a private folder on the owner's computer, outside the repository. It was never printed or
  committed. Production should use a new one.
- USDA says it switches off keys it finds published. This repository is public.

## 7. Cache

| Topic | Rule |
|---|---|
| Holds | Public food facts, and which foods answered a fingerprint |
| Never holds | Typed words, people, sessions, or exact times of use beyond `fetched_at` |
| Lifetime | Searches 7 days. Foods 90 days after last use, as a date only |
| Size | 50,000 foods, 3,000 searches |
| Separate from meals | Meals keep their own copy. Emptying the cache changes no meal |
| On account deletion | Nothing to delete, because nothing is linked |
| FatSecret, if ever | Never in this cache. Its rules allow at most 24 hours |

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
| `BLOAT_USDA_LIVE` | Yes. `test` allows named synthetic accounts only | Every request to USDA |
| `feature_flags.usda_live` | | USDA at once, without a release |
| `BLOAT_LABEL_SUGGESTIONS` | Yes | Suggestions from labels |
| `BLOAT_FATSECRET` and `feature_flags.fatsecret` | Yes | FatSecret |
| Automatic pause | | USDA for 2 minutes after three failures, or an hour after "too many requests" |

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
| R13 | An older tab erases answers or details | Keep-details rule in the API contract | Health data accuracy |
| R14 | The feature is switched on by accident on the preview | Off unless set, and added to the settings check | Confirm in Phase 2 |
| R15 | `food_live_counts` links a person to activity | A number per hour, one day | Is it right to leave it out of the export? |
| R16 | The word filter is a list of health words in the code | No personal data in it | Review the list, and other languages |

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

## Sources

[USDA API guide](https://fdc.nal.usda.gov/api-guide/) ·
[NAL web policies](https://www.nal.usda.gov/web-policies-and-important-links) ·
[Data.gov privacy policy](https://data.gov/privacy-policy/) ·
[api.data.gov manual](https://api.data.gov/docs/developer-manual/) ·
[FatSecret storage questions](fatsecret-questions.md)
