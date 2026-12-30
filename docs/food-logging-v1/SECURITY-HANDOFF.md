# Security and privacy handoff: food logging V1

For the **independent security agent**, who owns the final audit. Written by Claude Code on 23 December 2026, revised on 24, 25, 26 and **29 December 2026**.

**The author of the design has reviewed it as well, on 29 December, and found 16 faults** ([SECURITY-DELTA.md](SECURITY-DELTA.md), section 6). They are corrected in the plan. That review is no acceptance.

**An independent review followed the same day, at `81153b6`: conditional pass for isolated Phase 2 development.** Its five corrections were checked by the same reviewer at `ca7feb4`, and **are met in the plan** ([SECURITY-DELTA.md](SECURITY-DELTA.md), sections 7 and 8). It closed no finding.

**If you know the version of 26 December, read only [SECURITY-DELTA.md](SECURITY-DELTA.md).** What is asked of you is in [ACCEPTANCE.md](ACCEPTANCE.md), section 3.

**The security review of 25 December 2026 is answered here.** Its 18 findings are in section 15, each with its state. The designs are in [SECURITY-DESIGN.md](SECURITY-DESIGN.md). Its 20 tests are in
[QA-GATE.md](QA-GATE.md), section 19. Earlier risks, R1 to R31, keep their numbers. R32 to R35 are new.

**Status: a design with a conditional pass for isolated development. Nothing is built, no data flows, and this file claims no approval of its own.** Findings here come from reading the code, a throwaway database, and public pages.
**No finding was closed by Claude Code.** Only the security agent can do that.

**One rule stands above the rest: no real person's food search may be sent to USDA or to FatSecret until that service is cleared (FL-16, FL-25), and that person has allowed it.**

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
| 1b | **The person has allowed this one service,** after reading its notice. Both choices start off |
| 2 | The wider search starts only when the person taps a button that names the service |
| 3 | The words are cleaned to letters, digits, "%" and "." |
| 4 | The text stays here if it holds an address, a link or a long number, is over 8 words or 80 letters, or contains a word from a list of symptoms, medicines, conditions and family words |
| 5 | Nothing else is sent: no identity, session, country, time zone or earlier search |
| 6 | The same person's repeats within 7 days come from that person's own list. **Never from somebody else's** |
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
  S->>D: Own foods (row security), our small list
  D-->>S: Matches
  S-->>B: Quick answer, with offers
```

**Wider search at one service: food words leave, identity does not**

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Bloat Buddy server
  participant D as Supabase
  participant U as One service (outside)
  B->>S: POST /v1/foods/search/live (service, permission revision, words)
  S->>S: Settings, then the privacy filter
  S->>D: USDA only: does this person hold this list?
  alt Held
    D-->>S: The person's own list
  else Not held
    opt FatSecret, no valid token
      S->>U: Sign-in, without any words
    end
    S->>D: May I send now? Switch, licence, country, permission, revision, pause, limits
    D-->>S: Yes
    S->>U: Cleaned words, immediately
    U-->>S: Food records
    S->>D: Is the permission still the same?
    S->>S: Check shape, drop barcodes, nutrition, links
    S->>D: USDA only: save the list for this person
  end
  S-->>B: Answer with credits, and perhaps an offer
```

A further page, a second try, a repeat and a look-up of one food ask the database again. **The second service is never asked without a second tap.**

**Saving a meal**

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Bloat Buddy server
  participant D as Supabase
  B->>S: POST /v1/meals (signed copy of the food, amount, answers)
  S->>S: Check the signature
  opt No valid copy
    S->>D: The person's earlier item, or our small list
  end
  S->>D: In one step: meal, items, answers and a small receipt
  S-->>B: Saved
```

Nobody outside takes part.

The browser never talks to USDA or FatSecret. A FatSecret food is written down only when the person logs it, in their own meal, with its mark.

## 3. Tables and ownership

| Table | Area | Personal? | Read by | Written by |
|---|---|---|---|---|
| `meals`, `meal_items`, `meal_ingredients` (existing, new columns) | `public` | **Yes, health-related** | The person | `srv_tx` |
| `custom_foods`, `favorite_foods`, `saved_meals` | `public` | **Yes** | The person | `srv_food_tx` |
| `meal_source_facts` | `public` | **Yes.** The one place for FatSecret's facts of logged meals | **Server only.** No browser, not even the person's own | `srv_food_tx` |
| `food_permissions`, `food_permission_log` | `public` | **Yes:** what the person allowed, and when | The person | `srv_food_tx`. The database sets times and revision |
| `catalogue.foods`, `releases`, `name_words` | `catalogue` | No | Server | By hand, with the owner's yes |
| `private.food_search_lists`, `food_search_pages` | `private` | **Yes.** Foods that this person searched, under a keyed fingerprint. At most 7 days | Server, for that person only | `srv_food_list_put` |
| `private.food_open_sends` | `private` | **Yes.** That a request may be on its way to a service, for four seconds at most. No words | Server | `srv_food_send_take` |
| `private.food_person_calls` | `private` | **Yes.** Times of the last 60 minutes. No words, no service | Server | `srv_food_send_take` |
| `public.command_log` (existing) | `public` | **Yes.** New rows hold a receipt for 24 hours. Old rows hold whole answers (sec H-07) | The person | `srv_food_tx`, `srv_tx` |
| `private.food_providers`, `food_notices`, `food_provider_minutes`, `food_denials`, `food_audit`, `food_retention_runs` | `private` | No. `food_audit` names the staff member | Server | `srv_food_…` |

**The line between them:** `catalogue` has no `user_id` anywhere, and no search writes to it. Everything that a person's search causes has a `user_id`, belongs to that person, and goes with the account.
The full SQL is in [DATABASE.md](DATABASE.md).

## 4. Proposed row security

| Rule | Detail |
|---|---|
| New personal tables | Row security on. One policy each: a signed-in person may read rows where `user_id` is theirs |
| Writing | No write policy and no write permission for any browser role. Everything goes through the server |
| Signed-out | No permission at all. **The first draft missed this:** Supabase gives read permission on new tables by default. Row security still hid the rows. The SQL now removes it |
| Attaching another person's own food to a meal | Impossible. The link uses the food's number and the owner together |
| `catalogue` and `private` | No use permission on the area for browser roles |

Tested on a throwaway PostgreSQL 17 on 29 December 2026: 235 checks passed, including these, and 85 more for the findings of the independent review and its check. The plan was also applied by an owner without superuser rights, and called as `anon`. That is not a substitute for the audit.

## 5. Routes and sign-in

All new routes use the existing `route()` wrapper, so they need a signed-in person. None is public. Plan checks happen on the server and
fail to Free.

| Route | Sign-in | Plan | Saves? | Can cause an outside request? |
|---|---|---|---|---|
| `POST /v1/foods/search` | Yes | Free | No | No |
| `POST /v1/foods/search/live`, also further pages | Yes | Free | The person's own list | **Yes, to the one service it names** |
| `POST /v1/foods/detail` | Yes | Free. Label prompts Pro | No | Only with `look_up`: a food number |
| `GET /v1/foods/permissions`, `PUT …/{provider}` | Yes | Free | Yes. **Reading and withdrawing also while food logging is off** | No |
| `GET /v1/foods/home`, `/builder` | Yes | Free | No | No |
| `/v1/foods/custom`, `/favorites`, `/saved-meals` | Yes | Free | Yes | No |
| `GET /v1/meals/{id}` (new) | Yes | Free | No | No |
| `POST`, `PATCH /v1/meals` (existing) | Yes | Food groups Pro | Yes | **No** |
| `GET /v1/commands/{key}?route=…` (existing) | Yes | Free | No | No |

The 13 new database functions follow today's pattern: they can be called by the `anon` role, but each checks the server secret first.
All have a fixed search path. A test compares the real grants with this list of 13.

## 6. Keys

| Secret | Use | Rule |
|---|---|---|
| `FATSECRET_CLIENT_ID`, `FATSECRET_CLIENT_SECRET` | Getting a FatSecret token | Server only. The token lasts 24 hours, stays in memory, is asked for the `premier` permission only, and is treated like a secret |
| `USDA_API_KEY` | USDA requests | Server only. In a header, never in an address. A separate key for each environment |
| `BLOAT_FOOD_SIGN_KEYS` | Fingerprints, account marks, signed copies, page markers and receipts. A separate key is derived for each use | Server only. Holds the present key, and for 24 hours the one before. After a leak the old one is removed at once. Meals still save |
| Existing server secret | Database functions | Unchanged |

- The key used for these tests sits in a private folder on the owner's computer, outside the repository. It was never printed or
  committed. Production should use a new one.
- USDA says it switches off keys it finds published. This repository is public.
- FatSecret's values were typed by the founder into a hidden prompt on 25 December 2026 and are stored in the same private folder. They were never shown,
  logged or committed. **If the secret was ever pasted anywhere before, it should be replaced.** Production should use its own.

## 7. What is kept of searches

The complete table, with every length of time, is in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 4.

| Topic | Rule |
|---|---|
| Shared between people | Only our own small list. No search changes it |
| USDA lists | One person's own. 7 days from the search. Use does not extend it. 20 at most |
| Never held | Typed words, FatSecret answers, nutrition |
| Clean-up | Every hour, started by the database. If it stops, outside requests stop after 48 hours |
| Separate from meals | Meals keep their own copy. Deleting lists changes no meal |
| On withdrawal and account deletion | The person's lists go at once |

## 8. Logs and data minimization

| Place | Rule |
|---|---|
| App logs | Request number and error code only, as today. Never words, food numbers, copies or a service's answer |
| Addresses | No words or food numbers |
| Product events | `meal_saved` may gain one yes-or-no value. No food names |
| Errors from USDA | Log the status only. USDA's error text can repeat the words |
| Database logs | A refused row no longer writes its content (`srv_food_tx`, tried on PostgreSQL 17). **A hidden character in a text would, with normal settings,** so it is refused before any call (IR-03). Slow calls: **to check on the hosted project, R5.** With PostgreSQL's normal setting they write searched words and the server secret |
| Saved answers | A receipt instead of the meal (sec H-07) |
| Export | Includes own foods, favorites, saved meals, permissions and the new meal columns. FatSecret's fields are withheld until question 3 is answered |

## 9. Switches and stops

| Switch | Off by default | Stops |
|---|---|---|
| `BLOAT_FOOD_LOGGING` | Yes | Everything here |
| `BLOAT_USDA_LIVE` | Yes. `test` allows the accounts named in `BLOAT_FOOD_TEST_ACCOUNTS` only | Every request to USDA |
| `BLOAT_FOOD_WORDS_APPROVED` | Yes. Must name USDA's clearance before `BLOAT_USDA_LIVE=1` does anything | Real people's words |
| `private.food_providers`: enabled, audience, countries, licence | Yes | One service at once, without a release. Not public |
| **The person's own permission** | Yes, for each service | That service for that person |
| `BLOAT_LABEL_SUGGESTIONS` | Yes | Suggestions from labels |
| `BLOAT_FATSECRET` | Yes. `test` works in the same way | Every request to FatSecret |
| `BLOAT_FATSECRET_APPROVED` | Yes. Must name FatSecret's clearance before `BLOAT_FATSECRET=1` does anything | Real people's words to FatSecret |
| The person's country | | FatSecret for everyone who does not live in the US. USDA where its market is not open |
| The clean-up | | Both services, if it has not worked for 48 hours |
| Automatic pause | | One service for 2 minutes after three failures, or an hour after "too many requests" |

### Every outside path, and what stops it

One file, `gateway.ts`, is the only door. The 17 paths are listed in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 8.

**Tried on 29 December 2026** with a small copy of that door, the trial database and pretend services: 52 of 52 checks passed, 320 withdrawals with a request under way, and a server frozen 30 times. Neither service allowed, only USDA, only FatSecret, both; seven wrong or missing
settings; personal words; withdrawal at five different moments; an old tab; a refused and an ending token; two accounts with the same words. This was a trial of the design, not of app code, because none exists.

If a switch cannot be read, it counts as off.

## 10. Known risks

| # | Risk | What the design does | Left for you |
|---|---|---|---|
| R1 | Food words reveal health, religion or names | Only on request, cleaned, filtered, no identity | Is this enough? Is a notice enough, or is consent needed? |
| R2 | USDA's handling of API requests is not known | Sends as little as possible | Read the USDA policy we could not open. Decide if it is acceptable |
| R3 | With few users, times could point to a person | Only taps lead to requests | Accept? No artificial delay is planned |
| R4 | The shared cache showed foods that somebody searched for | **Gone.** Lists belong to one person. That makes them personal data, kept for 7 days at most | sec H-01, H-03. Staff access |
| R5 | PostgreSQL may write function inputs, such as search words, to its log on a slow or failed call | Short time-outs. A refused row no longer writes its content. **Seen on 29 December: the app's server secret stands in the same log line** | Check the hosted log settings, `log_parameter_max_length` above all. Not opened by us (sec H-07). Also for the app of today |
| R6 | A fast answer may show that somebody searched the same words before | **Gone** for other people's searches (sec H-01). No random delay | Test SEC-05 |
| R7 | One person, or many accounts, use up the shared USDA budget | 30 in any 60 minutes each, both services together. One shared limit, automatic pause | Sign-up limits against many accounts |
| R8 | A leaked key | Header only, server only, one per environment | Rotation plan |
| R9 | Outside text shown in the app, reports and export | Length limits, strict shape, plain text | **Spreadsheet formulas:** now sec M-05, with a design |
| R10 | Search symbols change USDA's query | Only letters, digits, "%" and "." pass | Review the cleaning code when it exists |
| R11 | All database functions trust one server secret | Same as today | Existing risk, a little wider: 11 more functions (sec M-04) |
| R12 | Redirects or a changed address | One fixed address, redirects refused | Confirm in code |
| R13 | An older tab erases answers or details, or gives an item another product's brand | New rule in the API contract, section 9: when two items cannot be told apart, nothing is changed and the tab reloads. 200,000 random edits: no mix-up | Health data accuracy |
| R14 | The feature is switched on by accident on the preview | Off unless set, and added to the settings check. Real people need two settings, not one | Confirm in Phase 2 |
| R15 | A counter links a person to activity | Now the times of the last 60 minutes, without words or service. Needed for a rolling limit | Is it right to leave it out of the export? |
| R16 | The word filter is a list of health words in the code | No personal data in it | Review the list, and other languages |
| R17 | The signed copy of a food travels through the browser | **Answered by sec M-01:** it ends after 24 hours, and is tied to person, service, food, serving and permission | Test M-01 |
| R18 | The limit counted clock hours, so almost twice the limit could go out around a full hour | It now counts the last 60 minutes, in one locked step | Confirm with many real callers |
| R19 | `feature_flags` can be read by anyone, as today | **No new rows there.** Everything about the services is private (sec L-01) | Read the notes of the existing rows before launch |
| R20 | Nothing was deleted on a timer | **Answered by sec H-03:** an hourly job in the database | FL-34 |
| R21 | `BLOAT_FOOD_TEST_ACCOUNTS` could name a real person by mistake | Named accounts only | Who checks the list? |
| R22 | An older build, published again, would drop new meal details when a person edits items | The database now stops that for foods with a source. Use the switch, not an old build ([MIGRATION-PLAN.md](MIGRATION-PLAN.md), section 4) | Accuracy of health records |
| R23 | **FatSecret is a private company.** What it does with search words is not known. Its terms are governed by the law of Victoria, Australia | The same filter as for USDA, no identity, only after a tap on its name and with its own permission, US only, off | Read its privacy policy. Is a contract about data needed? Consent or notice? This is a bigger step than USDA |
| R24 | Only registered internet addresses may use the account, but Vercel's change. Opening the list to every address would let a stolen secret work anywhere | **The address list stays restricted. An open list is rejected.** Tests from a known address only (FL-27) | A fixed address, or a small reviewed relay, after FatSecret's answer |
| R25 | Its terms let FatSecret crawl and monitor the app, and forbid blocking it | It must never reach a signed-in person's pages. It gets no account and no special access. Question 9 asks for a check without private data | Is this clause acceptable for a health app? |
| R26 | If access ends, the general terms ask for everything to be removed. Logged food names are part of a person's health diary | Every such food is marked. Two rules are ready, "retain" and "remove" (FL-32). Accepting the risk is no longer a way out | Accuracy and duty to keep, against the licence |
| R27 | **Errors look like success** (status 200), and a wrong country gives US data without a word | The adapter reads the error number. Our server checks the country itself | Confirm in code |
| R28 | A credit badge loaded from FatSecret's server would tell it who opens the page | Text link only. No picture, no script | Confirm in Astra's code. Which page address does the link pass on? |
| R29 | Nutrition values come with every answer, although nobody asked | Dropped in the adapter. No column for them. Never logged | Confirm that errors and logs never hold an answer |
| R30 | FatSecret offers its own diaries, favorites and profiles | Never used. They would tell it what a person eats | Confirm that no such function is in the code |
| R31 | The account also has the barcode permission | Tokens are asked for without it | Confirm in code |
| R32 | A hidden character, such as NUL, makes PostgreSQL refuse a call before our function starts, and write its text and a part of the server secret into its log. **The app of today has this too** | Refused in every text and in the address, cleaned in answers of a service, checked once more before every call of food code (C3) | **Today's app: correct it separately, together with RV-09, before a launch** |
| R33 | A server that is frozen exactly between its last look at the clock and the first byte can send one request after "withdrawn" | A second look after connecting leaves usually about a tenth of a thousandth of a second (C4). The promise names the limit | How the hosting service freezes servers has not been tried |
| R34 | After deleting an account, a request can still be under way for up to about four seconds. And a deletion can fail if a permission changes in the same instant | FL-35: withdraw first, then delete, and repeat a deletion that was ended | The founder decides |
| R35 | The database compares FatSecret's exact name only within one meal | Own foods, favorites, saved meals and recipes are kept clean by the server alone (C1) | Test C-19 to C-21 in the code |

## 11. Open questions

1. On what legal basis may filtered food words go to USDA and to FatSecret, for each country?
2. Is the notice for each service clear enough? The words are Astra's and the founder's, after a qualified review.
3. Does USDA count as a processor, a separate recipient, or neither? And FatSecret?
4. Should the wider search be off for anyone under a certain age?
5. Are the lengths of time and the limits in [SECURITY-DESIGN.md](SECURITY-DESIGN.md) right? A permission ends after 365 days (approved by the founder), changes to a service are kept for 400 days.
6. May the hosted database's log settings be read, and by whom?

## 12. What we ask of you

- **Done on 29 December, with conditions:** the six designs in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), section 1, for isolated development.
- **Done too:** the check of the corrections C1 to C5. **Left:** a look at N-1 before the end of milestone 1 ([ACCEPTANCE.md](ACCEPTANCE.md), section 3).
- Then review the code before any preview, and close findings with evidence.
- Backend fixes come to Claude Code. Screen fixes go to Astra.

## 13. What changed on 24 December 2026

| Change | Effect for you |
|---|---|
| Saving and changing meals no longer contact USDA | Two outside paths fewer |
| All other paths go through one door | One file to audit |
| Real people need a second setting that names the approval | The clearance cannot be skipped by accident |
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
| What do we need from you? | Your view on R23, R24, R25 and R26 |

**The same words never go to two services by themselves.** A second service needs a second tap and its own permission.

## 15. The register of the 18 findings

Source: the independent security review of 25 December 2026, at commit `422a978`, verdict **conditional pass**. The numbers belong to that review. They are written "sec H-01" here, because the
hybrid tests in [QA-GATE.md](QA-GATE.md) were called H-01 to H-20 until 25 December. They are HY-01 to HY-20 now.

**Totals: 7 high, 8 medium, 3 low. 13 open, 5 partial, 0 closed. These states are the review's own. Neither the revisions of 26 and 29 December nor the independent review of 29 December has changed them.**

| Column | Who fills it in |
|---|---|
| State | The security agent only |
| Design | "Ready": written and tried with made-up data by Claude Code. **"Accepted" can be written only by the security agent and the coordinator** |
| Design accepted | For six findings: **the words of the independent review of 29 December,** which was made by a fresh Claude session. C1 to C5 are its conditions, and are met in the plan. They have to be shown again on the built code. The coordinator's acceptance is still open for all |
| Built, test passed, checked | Phase 2. "No" everywhere today |

| ID | Finding | State | Needed before | Design | Design accepted | Built | Test passed | Checked independently |
|---|---|---|---|---|---|---|---|---|
| sec H-01 | Shared cache privacy and timing inference | Open | Design | Ready, section 2 | With implementation conditions | No | No | No |
| sec H-02 | Individual authorization and withdrawal | Partial | Design | Ready, section 3 | With C2 and C4 | No | No | No |
| sec H-03 | Retention and expiration enforcement | Partial | Design | Ready, section 4 | With implementation conditions | No | No | No |
| sec H-04 | Concurrent ingredient editing | Open | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec H-05 | Incorrect persisted ingredient status | Open | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec H-06 | FatSecret licensing and storage enforcement | Partial | Design | Ready, section 5 | With C1 and C5 | No | No | No |
| sec H-07 | Sensitive logs and replay retention | Open | Design | Ready, section 6. Old rows need FL-31 | For isolated work with C3. **Blocked for hosted use** | No | No | No |
| sec M-01 | Signed food copies and cursors | Partial | Design | Ready, section 7 | With implementation conditions | No | No | No |
| sec M-02 | Provider and personal counters | Open | Phase 2 | Ready, section 8. Rehearsed with 50 connections | Pending | No | No | No |
| sec M-03 | Request limits and resource exhaustion | Open | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec M-04 | Privileged database functions | Open | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec M-05 | CSV and spreadsheet export | Open | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec M-06 | Cookie-authenticated API requests | Open | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec M-07 | Stable item IDs, revisions and idempotency | Open | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec M-08 | Feature flags, country and provider eligibility | Partial | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec L-01 | Public feature flags | Open | Phase 2 | Ready, section 9 | Pending | No | No | No |
| sec L-02 | API response schemas | Open | Phase 2 | Ready, contract | Pending | No | No | No |
| sec L-03 | Planning and permission documentation | Open | Phase 2 | This revision | Pending | No | No | No |

The sections are those of [SECURITY-DESIGN.md](SECURITY-DESIGN.md).

### Owner, what has to be done, the test, and what it blocks

| ID | Where | Owner | What has to be done | Accepted when | Blocks |
|---|---|---|---|---|---|
| sec H-01 | Catalogue, search API, database cache | Claude Code | Keep catalogue data that everyone can search apart from entries that a search causes. Isolate lists, paging and personal results. No visible effect between accounts | Account A searches for an uncommon made-up product. Account B's results, order, availability and visible cache behavior stay independent. Repeated in fresh and warm environments | Real-user external search, release |
| sec H-02 | Permission system, gateway, frontend | Claude Code, GPT Astra | Separate, versioned permissions for USDA and FatSecret. Checked immediately before every transmission. Withdrawal, and invalid pending actions | Neither, USDA only, FatSecret only, both, withdrawal while paging, while retrying, stale tabs. **Unauthorized transmissions: zero** | All real-user external searches |
| sec H-03 | Catalogue database, provider memory, clean-up jobs | Claude Code | Expiration in every read. Scheduled deletion that does not depend on use. Ended records never renew themselves | A made-up clock is moved past every end, also with a long time without searches. Ended data is not returned, and the scheduled clean-up removes it | Real-user caching, release |
| sec H-04 | Meal editing, food-group updates, reports | Claude Code | Revision inside the write. Answers for a whole meal apart from answers for an item. Clearing one keeps the other. Shared reports invalid in the same step | Two edits at once: one accepted, one conflict. Clearing whole-meal answers keeps item answers | Ingredient integration, preview, release |
| sec H-05 | Meal creation, exposure calculation | Claude Code | The final ingredient status is worked out before the database steps are made. Answer and record are equal | Saved meals with manual, unknown, left out, recalled and mixed answers are read back. Answer, record and exposure agree | Preview, release |
| sec H-06 | FatSecret adapter, storage, contract, exports, frontend | Claude Code, GPT Astra, founder | Lasting provenance, permissions for each field, only logged meals, limited reuse, credit, US only, an approved rule for the end | Made-up FatSecret content cannot reach the shared catalogue, favorites, saved meals, saved recipes or forbidden exports. Every permitted old record keeps its source | FatSecret activation |
| sec H-07 | HTTP wrapper, command log, infrastructure diagnostics | Claude Code | Small replay records with an end and a deletion rule. Little in logs. Database and hosting diagnostics checked | Made-up markers are searched for in app logs, database logs, analytics, command records, exceptions and exported diagnostics. The source meal is deleted, and no improper second copy is left | Real-user processing, release |
| sec M-01 | Signed food copies and cursors | Claude Code | Limited validity, source, purpose, serving, version, integrity, change of keys. Old records independent | Ended, changed, mismatched and unauthorized copies are refused. Old meals survive | Design, provider integration |
| sec M-02 | Provider and personal counters | Claude Code | One count over both services, rolling personal limits, separate limits per second | Searches at once over services, servers and hour borders never pass a limit | Live provider access |
| sec M-03 | Request limits, resource use | Claude Code | Limits for body size before parsing, answers, database work, paging and shared capacity | Too many and too large made-up requests are refused as planned, while meals can still be saved | Preview, release |
| sec M-04 | Privileged database functions | Claude Code | As few rights as possible, limited exposure, fixed search paths, a review of every new function | The real grants equal the approved list. Calls without right read and change nothing | Hosted migrations |
| sec M-05 | CSV and spreadsheet export | Claude Code | Formulas, separators and control characters made harmless. JSON stays exact | Made-up names open as plain text in the supported spreadsheet programs | Preview, release |
| sec M-06 | Requests with a cookie sign-in | Claude Code | Checks of origin, content type and other sites | Requests from other sites cannot save, change a permission or start a transmission | Preview, release |
| sec M-07 | Item IDs, revisions, idempotency | Claude Code | Order, ownership, duplicates, limits and ingredient links in one transaction | Saves at once, reordering, lost replies and repeats leave one right result | Preview, release |
| sec M-08 | Flags, country, eligibility | Claude Code | Closed for missing profiles, unknown countries, missing permission records, wrong settings and unknown test accounts | Every disabled or unclear combination gives zero provider calls, **also no token request** | Live provider access, preview |
| sec L-01 | Public feature flags | Claude Code | Only general information in public. Notes, account lists and details private | Signed-out answers show no secret, identity or sensitive detail | Final configuration approval |
| sec L-02 | API response shapes | Claude Code, GPT Astra | Limited, exact fields. Safe handling of unknown services, missing credits and unsupported values | Broken answers of a service cannot be shown, stored or exported | Frontend integration acceptance |
| sec L-03 | Planning and permission documents | Claude Code | Conflicting statements on retention, approval, fallback and compatibility brought together | Architecture, contract, samples, decisions and tests describe one behavior | Final documentation acceptance |

**This repository is public,** so everybody can read this register. It names faults in today's code (sec H-04, H-05, H-07, M-03, M-05, M-06). The app has no public launch yet. They should be fixed before one.

## Sources

[USDA API guide](https://fdc.nal.usda.gov/api-guide/) ·
[NAL web policies](https://www.nal.usda.gov/web-policies-and-important-links) ·
[Data.gov privacy policy](https://data.gov/privacy-policy/) ·
[api.data.gov manual](https://api.data.gov/docs/developer-manual/) ·
[FatSecret's written permission](fatsecret-permission.md) ·
[Open questions for FatSecret](fatsecret-questions.md) ·
[FatSecret terms](https://platform.fatsecret.com/terms) ·
[FatSecret sign-in guide](https://platform.fatsecret.com/docs/guides/authentication/oauth2)
