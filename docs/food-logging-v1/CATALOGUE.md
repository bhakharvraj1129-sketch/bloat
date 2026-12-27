# Food catalogue: the hybrid architecture

Revised on 26 December 2026 after the security review. **The founder approved the hybrid direction (FL-19). The design below
waits for acceptance. Nothing is built.** Barcodes are not in V1 (FL-05). Measurements are in [BENCHMARK.md](BENCHMARK.md), Parts 2 and 3. The
modules are in [ARCHITECTURE.md](ARCHITECTURE.md). **There is no shared cache any more,** and no service is asked without a tap on its name (section 8).

## 1. The idea

| Layer | Holds | Answers |
|---|---|---|
| 1. The person's own | Recents, favorites, own foods, saved meals | At once |
| 2. Our small list | About 5,400 everyday foods and older chain items, loaded by us, and our own 30 dish names | At once |
| 3. The person's own USDA lists | What USDA returned for **this person's** earlier searches | At once, for the same words again |
| 4. USDA, live | 434,125 packaged foods | In about 0.6 seconds, after a tap and with permission |
| 5. FatSecret, live | US restaurant menus, and packaged foods USDA lacks. **Switched off** | In about 0.2 seconds, after its own tap and with its own permission. Nothing is kept |

There is no fixed limit on which products can be found. What is limited is how many we keep a copy of.

```mermaid
flowchart LR
  P[Person types a food] --> S[Bloat Buddy server]
  S --> A[(Their own foods)]
  S --> B[(Small list, the same for all)]
  A & B --> R1[Quick answer, with offers]
  R1 -- "tap: USDA, allowed" --> F1[Permission, filter, limits]
  R1 -- "tap: FatSecret, allowed" --> F2[Permission, filter, limits]
  F1 --> U[USDA] --> C[(This person's list, 7 days)] --> R2[Answer]
  F2 --> X[FatSecret] --> R3[Answer, nothing kept]
  R2 -. "only an offer" .-> R1
```

## 2. What happens on a search

| Step | What | Rule |
|---|---|---|
| 1 | Typing pauses for 250 ms | Search the person's own foods and the small list. **Nothing leaves our server** |
| 2 | Quick answer | Always says it covers only our own list. Never "not found" |
| 3 | Offers | Which service could help, best first: FatSecret if a chain was typed, else USDA. With the reason if it cannot be asked |
| 4 | The person taps one service, or presses Enter for the first offer | Only now may words leave. If it is not allowed yet, the tap opens the choice, not a search |
| 5 | Privacy filter | Removes symbols. Stops text that looks personal ([SECURITY-HANDOFF.md](SECURITY-HANDOFF.md)) |
| 6 | USDA only: does this person hold the list? | The same words within 7 days are answered from it, with no request |
| 7 | Permission, switch, pause and limits | All read in one step in the database, immediately before sending |
| 8 | First request | Every important word required. Packaged foods only, 50 records |
| 9 | USDA's second try | Only if fewer than 5 came back: the same words, not required. The permission is checked again |
| 10 | Clean, group, rank | Section 4 |
| 11 | USDA: save the list for this person, then answer from it | So further rows always continue the same list. FatSecret: answer, keep nothing |
| 12 | No full match | The other service is **offered** |
| 13 | More rows, if asked | From the person's list. Then the next 50 records, at most four times, each checked again |

**Why incomplete results cannot hide a product.** During testing, "Oreo cookies" matched a McFlurry with Oreo in our small
list. An early rule treated that as enough and would have hidden real Oreos. The rule in step 3 is the fix. On 170 test searches
with a brand it offers the wider search first in 169. The one left is "Cup Noodles chicken", because both words of that brand are everyday
words. As a second guard, both offers are always there, even when they do not come first.

## 3. Keeping requests low

| Topic | Rule |
|---|---|
| Waiting for a pause | 250 ms, for our own copy only |
| Cancelling | A new search cancels the browser's wait for the old one. Late answers are ignored |
| Same search twice | Two equal requests of **one account** at the same moment share one USDA request. Two accounts never do (sec H-01) |
| Shared budget | 900 requests in any 60 minutes, counted in the database for all servers together |
| Each person | 30 searches, further pages or look-ups in any 60 minutes, both services together |
| Each service | At most 5 requests in any one second |
| Time-outs | 2.5 seconds for one USDA request, 4 seconds for the whole wider search |
| Errors 502, 503 and 504 | One more try, if time allows and the permission still stands. It counts as a request |
| Three failures in a row | Pause USDA for 2 minutes |
| "Too many requests" (429) | Pause for an hour, because USDA blocks the key that long |

## 4. Cleaning, grouping and ranking

**Cleaning.** Names are shortened to 120 letters. A repeated ending such as "Classic potato chips, classic" is removed. The
published name is kept beside it. `GRM`, `GM` and `MLT` become g and ml. mg and IU give no serving. "None" and "N/A" as a brand or
serving count as missing. "Quantity not specified" is not offered as a weight. Barcodes and nutrients in USDA's answer are dropped at
once and never stored.

**Grouping.** One row stands for records with the same brand and the same name once pack sizes are ignored. Flavor, fat
level, "zero sugar", "organic" and every other word stay, so different products never share a row. A container word counts as a size
only next to a number or at the very end: "peanut butter cup" stays a product. **When in doubt, two rows.**

**Behind a row,** every record stays its own choice, with its package, serving and label. In our sample 61% of the products with
several records had different ingredient labels among them. Only exact repeats are dropped.

**Ranking, version 3,** in this order:

1. If no brand or chain is typed: up to three plain everyday foods that answer the whole search, the ordinary form first. "Rice, white,
   cooked" comes before puffed rice, and "Sour cream, regular" before the light one.
2. Then every typed word, the typed brand or chain, few extra words, and the newer record.
3. Words written together or apart agree: "meatloaf" and "meat loaf", "soy milk" and "soymilk".
4. A chain counts only as a whole name. "Cheeseburger" is not Burger King.

Tested on 60 fresh searches after it was fixed: the ordinary plain food came first in 34 of 40, read by eye, against 29 with the first method.
Brands did not suffer. Details and weak points: [BENCHMARK.md](BENCHMARK.md), Part 3.

**Spelling.** Each unknown word is compared with a list of food and brand words, for "Did you mean…". The app never changes
the words by itself. The brand words come from USDA's file (FL-24), never from searches.

## 5. One person's own lists

| Topic | Rule | Why |
|---|---|---|
| Whose | The person who searched. Nobody else can be served from it | One person must not learn what another searched (sec H-01) |
| What is kept | Whole pages of 50 USDA records, up to four for a search. No label text | Further rows need them |
| How many | 20 lists for each person | Room for a few days. No common limit, so nobody pushes out another person's list |
| How long | 7 days from the search. **Using it does not extend it** | sec H-03 |
| Deleting | Never read after its end. An hourly job removes it. At once after a withdrawal | |
| Typed words | **Never stored.** Only a fingerprint keyed with the account | Nobody can read what was searched |
| FatSecret | Refused by the database | sec H-06 |

**May we keep it?** Yes. USDA's data is public domain (CC0). USDA asks for credit, and to be told about the product if
possible.

**Meals do not depend on it.** The food's facts travel with the row as a signed copy, and the meal keeps them. Favorites and saved meals keep their own copies too.

### What this costs

| | Shared cache (24 December) | Own lists (now) |
|---|---:|---:|
| Daily users until USDA's limit is reached, middle case | 4,600 | **2,700** |
| The same, busy case | 1,700 | **1,300** |

Both are estimates with the same assumptions: 2.4 or 5 wider searches a day for each person, a quarter answered by our own list, 1.21 requests for a search, 15% of the day in the busiest hour, 900
requests an hour. The new numbers assume that nobody repeats a search. With 15% repeats they are 3,200 and 1,550. Only people who allow USDA count. **So a higher limit (FL-23) is needed earlier.**

## 6. When something fails

| Situation | What still works |
|---|---|
| USDA is slow, down, paused, over budget or not allowed | Own foods, the small list, Build a meal, typed names, saving. FatSecret is offered if it can be asked |
| Our database is down | Nothing saves, as today. The app says so |
| The signed copy has ended when the meal is saved | The meal saves with the name only. A FatSecret food keeps its mark. Nobody is asked while saving |
| Further rows cannot be fetched | The rows already shown stay. The same request can be tried later |

Food search never blocks quick typed meals, bloating or anything else.

## 7. One shape for every service

Each outside service is a small adapter. The rest of the app sees only Bloat Buddy's own food shape, so adding a service
needs a new contract version, but no new screen. Only `gateway.ts` may call an adapter, after every switch and check ([ARCHITECTURE.md](ARCHITECTURE.md),
section 4). 
```ts
/** What Bloat Buddy keeps about a food, whichever service it came from. */
export type NormalFood = {
  key: string;                       // "fdc-2676443". Another service gets its own prefix
  kind: "everyday" | "branded" | "chain";   // our own dish names are added by the server, not by a service
  name: string;                      // cleaned for display, at most 120 letters
  sourceName: string;                // exactly as published
  brand: string | null;
  place: string | null;              // restaurant chain
  market: string;                    // "US"
  packageText: string | null;
  serving: { id: string | null; text: string | null; amount: number | null; unit: "g" | "ml" | null } | null;
  portions: { label: string; grams: number }[];
  servings: { id: string; text: string; amount: number | null; unit: "g" | "ml" | null }[];
  labelAsks: string[] | null;        // groups to ask about, worked out at once. The label's text is not kept
  publishedOn: string | null;        // the service's date for this record, if it gives one
  supplierDate: string | null;
};

/** What the service's licence lets us do. The code obeys this, not a comment. */
export type StorageRules = {
  searchList: "own_7_days" | "never";          // for the one person who searched
  loggedMeal: "all" | "permitted_fields";
  reuse: boolean;                              // favorites, saved meals, recipes
  credit: { text: string; url: string | null };
};

export type ProviderResult<T> =
  | { state: "ok"; value: T }
  | { state: "too_many" | "unavailable" | "refused" };

export interface FoodProvider {
  readonly id: "usda" | "fatsecret";
  readonly storage: StorageRules;
  /** `words` has already passed the privacy filter. The provider never sees who is asking. */
  search(words: string, page: number, signal: AbortSignal): Promise<ProviderResult<{ total: number; foods: NormalFood[] }>>;
  get(key: string, signal: AbortSignal): Promise<ProviderResult<NormalFood | null>>;
}
```

The rules are checked by the code, and again by the database. A service that may not be stored cannot be stored by
mistake.

## 8. When FatSecret is offered

**Approved as a plan (FL-04, FL-26). It is never asked automatically.** Evidence for the order: [BENCHMARK.md](BENCHMARK.md), Part 4.

```mermaid
flowchart TB
  S[Quick answer] --> US{Lives in the US, and FatSecret is on?}
  US -- no --> U1[Offer USDA only, where its market is open]
  US -- yes --> C{Chain typed, or restaurant chosen?}
  C -- yes --> F[Offer FatSecret first, USDA second]
  C -- no --> U2[Offer USDA first, FatSecret second]
  U2 -- "tap on USDA" --> M{A food with every important word?}
  M -- yes --> R[USDA's answer. FatSecret stays a small offer]
  M -- no --> F2[USDA's near matches. FatSecret is offered first]
  F2 -- "tap on FatSecret, allowed" --> X[A new search, at FatSecret]
```

| Rule | Why |
|---|---|
| **One service for one tap** | The person decides who gets the words (sec H-02). Asking both each time also gave the same product twice in 216 of 562 searches |
| USDA is the main source for packaged foods | It has ingredient labels and dates, may be kept, and may become a favorite |
| FatSecret first for restaurants | 138 of 149 by eye, against 41 |
| FatSecret offered when USDA has no full match | It would bring the packaged foods from 238 to 252 of 253, mostly store brands. **Only for people who tap** |
| In FatSecret's answer, its order stays as it is | Our own order ignores sizes, and sizes matter on a menu |
| Rows of the two services are **never merged** | In half of the pairs the servings differ. Nobody can say which is right |
| Each row says where it comes from | `source` and its credit |
| Older USDA chain items | In the quick answer, with their year. They also stand in when FatSecret is silent |

**What this costs:** a person who does not tap the second offer, or does not allow FatSecret, does not see those foods. The test results of Part 4 assumed that both services may be asked.

### Recognizing a chain

- **Our own list of 75 chain names,** written by the project, not copied from a provider. It found the chain in 149 of 149 restaurant searches, and in no other
  search that was spelled correctly.
- A name that is almost right ("mcdonlds") becomes "Did you mean…". It is never applied by itself.
- FatSecret's own list of restaurant brands is **not loaded in V1.** Our list of names, and the choice "restaurant", decide whether a row is a menu item.

### The five checks

| # | Check | State on 25 December 2026 |
|---|---|---|
| 1 | Account access | **Passed.** Premier Free works |
| 2 | Measured coverage, on the same searches | **Passed** for the 30 chains and 33 brands tested |
| 3 | Written permission to store | **Passed for logged meals.** Not given for favorites, saved meals, downloads and the end of access |
| 4 | Privacy clearance | **Not given.** Food words would go to a private company (FL-25) |
| 5 | Licence and its health-use rule | **Passed with conditions:** credit, medical notice, US only, no diagnosis. A qualified person should confirm |

**Until 3 and 4 are settled, no real person's words go to FatSecret.** Accepting the risk does not replace them. The build may go on with made-up accounts, if Phase 2 is authorized.

### What the adapter must handle

All of this was seen on 25 December, and tried with made-up answers: 29 of 29 checks passed.

| What FatSecret does | What the adapter does |
|---|---|
| Sends errors with status 200 | Reads the error number |
| Sends one result as a list or as an object | Accepts both |
| Goes on with other foods after the last page | Stops at the total of the first page |
| Sends nutrition values with every food | Drops them at once |
| Adds "100 g" and "1 oz" by calculation | Leaves them out |
| Uses ounces for weight and for volume | Keeps them as text |
| Ignores a foreign country without a word | Our server checks the country first |
| Accepts words in the body of a request | We use that, so no food word stands in an address |

## 9. Restaurants

- **Without FatSecret:** 227 older items from 17 chains, 213 of them from 2018. Each shows its year (FL-18). Only 41 of 149 searches found the right
  item.
- **With FatSecret, in the US:** 138 of 149. All 30 chains tested are there.
- **Always:** Build a meal, or an own food. Chains with built meals, such as Chipotle, list the parts, not every finished bowl. No menu is invented or copied.
- No menu item has a date. The app must not promise that a menu is current.

## 10. What this replaced

The first proposal (commit `23d6dde`, revised in `5da003b`) was to load USDA's data ourselves, up to 100,000 foods on the Free plan.
**The founder replaced it on 23 December 2026.** Its measurements still hold: all 434,125 foods need about 360 MB, and a safe
update needs two copies, against 500 MB on Free. Loading everything stays possible later on a paid plan. It would end
the dependence on USDA's limits.

## 11. What not to claim

Do not say "every food", "all brands", "all restaurants" or "up-to-date menus". The evidence supports: "Search everyday foods and many US supermarket
products. Add anything else yourself." With FatSecret switched on, for people in the US: "… and items from many large US restaurant chains."

## 12. For a future version: barcodes

Not in V1 (FL-05). Kept here so the work is not lost. The results are in [BENCHMARK.md](BENCHMARK.md), Part 1.

- USDA mixes 12-digit and 14-digit codes: 3 of 6 test codes were found as printed, and 6 of 6 as 14 digits.
- Codes are dropped from USDA's answers now. They can be asked for again later by USDA record number.
- Still to settle then: phone browser support, camera permission, a "not found" path, a larger test with products bought in
  shops, and a licence review if Open Food Facts is wanted.
