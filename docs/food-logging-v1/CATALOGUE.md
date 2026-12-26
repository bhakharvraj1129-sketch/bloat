# Food catalogue: the hybrid architecture

Revised on 24 December 2026 after the technical review. **The founder approved the hybrid direction (FL-19). The design below
waits for acceptance. Nothing is built.** Barcodes are not in V1 (FL-05). Measurements are in [BENCHMARK.md](BENCHMARK.md), Parts 2 and 3. The
modules are in [ARCHITECTURE.md](ARCHITECTURE.md). **Since 25 December 2026 it also says when FatSecret would be asked** (section 8).

## 1. The idea

| Layer | Holds | Answers |
|---|---|---|
| 1. The person's own | Recents, favorites, own foods, saved meals | At once |
| 2. Our small list | About 5,400 everyday foods and older chain items, loaded by us, and our own 30 dish names | At once |
| 3. Our cache | Packaged foods USDA returned for earlier searches | At once |
| 4. USDA, live | 434,125 packaged foods | In about 0.6 seconds, when asked |
| 5. FatSecret, live | US restaurant menus, and packaged foods USDA lacks. **Switched off** | In about 0.2 seconds, when needed (section 8). Nothing is kept |

There is no fixed limit on which products can be found. What is limited is how many we keep a copy of.

```mermaid
flowchart LR
  P[Person types a food] --> S[Bloat Buddy server]
  S --> A[(Their own foods)]
  S --> B[(Small everyday list)]
  S --> C[(Cache of packaged foods)]
  A & B & C --> R1[Quick answer]
  R1 --> Q{Asks for a wider search?}
  Q -- yes --> F[Privacy filter and limits]
  F --> U[USDA FoodData Central]
  U --> M[Clean, group and rank]
  M --> C
  M --> R2[Wider answer]
  F -. "chain typed, or no USDA match, and lives in the US" .-> X[FatSecret]
  X --> R2
```

## 2. What happens on a search

| Step | What | Rule |
|---|---|---|
| 1 | Typing pauses for 250 ms | Search layers 1 to 3 only. **Nothing leaves our server** |
| 2 | Quick answer | Always says it covers only our own copy. Never "not found" |
| 3 | Should the wider search be offered first? | `suggested` is true unless an everyday food matches word for word, with at most two extra words, or an item of the typed chain does |
| 4 | The person taps the button or presses Enter | The wider search starts. It never starts by itself in V1 (FL-16) |
| 5 | Privacy filter | Removes symbols. Stops text that looks personal ([SECURITY-HANDOFF.md](SECURITY-HANDOFF.md)) |
| 6 | Cache check | The same words within 7 days are answered from the saved list, with no request |
| 7 | Switch, pause and limits | All read in one step in the database |
| 8 | First request | Every important word required. Packaged foods only, 50 records |
| 9 | Second try | Only if fewer than 5 came back: the same words, not required |
| 9b | FatSecret, if needed | Section 8. For a chain it comes first, and USDA is not asked |
| 10 | Clean, group, rank | Section 4 |
| 11 | Save the list, then answer from it | So further rows always continue the same list |
| 12 | More rows, if asked | From the saved list. Then the next 50 records from USDA, at most four times |

**Why incomplete results cannot hide a product.** During testing, "Oreo cookies" matched a McFlurry with Oreo in our small
list. An early rule treated that as enough and would have hidden real Oreos. The rule in step 3 is the fix. On 170 test searches
with a brand it offers the wider search first in 169. The one left is "Cup Noodles chicken", because both words of that brand are everyday
words. As a second guard, the button is always available, even when `suggested` is false.

## 3. Keeping requests low

| Topic | Rule |
|---|---|
| Waiting for a pause | 250 ms, for our own copy only |
| Cancelling | A new search cancels the browser's wait for the old one. Late answers are ignored |
| Same search twice | Two people asking at the same moment on one server share one USDA request. Across servers a second request is possible. The first saved list is kept, and both read it |
| Shared budget | 900 requests in any 60 minutes, counted in the database for all servers together |
| Each person | 30 wider searches or further pages an hour |
| Time-outs | 2.5 seconds for one USDA request, 4 seconds for the whole wider search |
| Errors 502, 503 and 504 | One more try, if time allows. It counts as a request |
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
the words by itself. The brand words come from USDA's file (FL-24).

## 5. The cache

| Topic | Rule | Why |
|---|---|---|
| What is kept | Whole pages of 50 records, up to four for a search | Further rows need them. About 44 were new per search |
| Most foods kept | 50,000, about 43 MB | Small, and enough to about 4,600 daily users (estimate). 150,000 would fit the Free plan too, and last to about 5,900 |
| Most searches kept | 3,000 | In practice about 1,150 fill 50,000 foods |
| A search answer lasts | 7 days | USDA updates monthly. Longer made no difference in the estimate |
| A food lasts | 90 days after it was last found or chosen | Frees space |
| Staying within limits | **In every save, one saver at a time.** Least recently used goes first | The limits hold at every moment. No scheduled job is needed |
| Typed words | **Never stored.** Only a keyed fingerprint | Nobody can read what was searched |
| Who | No person is linked to anything in the cache | |

**May we keep it?** Yes. USDA's data is public domain (CC0). USDA asks for credit, and to be told about the product if
possible. A record's number changes when its data changes, so a cached record stays true to its number.

**Meals do not depend on the cache.** The food's facts travel with the row as a signed copy, and the meal keeps them. The cache can
be emptied or refreshed at any time, even between choosing a food and saving the meal. Favorites and saved meals keep their own copies too.

## 6. When something fails

| Situation | What still works |
|---|---|
| USDA is slow, down, paused or over budget | Layers 1 to 3, own foods, Build a meal, typed names, saving |
| Our cache is empty | The same, with fewer packaged foods until people search |
| Our database is down | Nothing saves, as today. The app says so |
| The chosen food has left the cache when the meal is saved | The signed copy is enough. Without one, the meal saves with the name only. USDA is never asked while saving |
| Further rows cannot be fetched | The rows already shown stay. The same request can be tried later |

Food search never blocks quick typed meals, bloating or anything else.

## 7. One shape for every service

Each outside service is a small adapter. The rest of the app sees only Bloat Buddy's own food shape, so adding a service
changes no screen. Only `gateway.ts` may call an adapter, after every switch and check ([ARCHITECTURE.md](ARCHITECTURE.md),
section 4). This code was type-checked outside the repository.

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
  serving: { text: string | null; amount: number | null; unit: "g" | "ml" | null } | null;
  portions: { label: string; grams: number }[];
  ingredients: string | null;
  publishedOn: string;               // the service's date for this record
  supplierDate: string | null;
};

/** What the service's licence lets us do. The code obeys this, not a comment. */
export type StorageRules = {
  record: "keep" | "24_hours" | "never";
  searchAnswer: "keep" | "24_hours" | "never";
  nameInDiary: boolean;
  credit: string;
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

`storage` is checked by the code that writes the cache and the meal. A service that may not be stored cannot be stored by
mistake.

## 8. When FatSecret is asked

**Proposed. It waits for the coordinator and the founder.** Evidence: [BENCHMARK.md](BENCHMARK.md), Part 4.

```mermaid
flowchart TB
  S[Person asks for the wider search] --> US{Lives in the US, and FatSecret is on?}
  US -- no --> U1[USDA, as before]
  US -- yes --> C{Chain typed, restaurant chosen, or an old chain item fits best?}
  C -- yes --> F[FatSecret only]
  F -- no answer --> O[Older USDA chain items, with their year]
  C -- no --> U2[USDA]
  U2 --> M{A food with every important word?}
  M -- yes --> R[USDA answer]
  M -- no --> F2[FatSecret as well]
```

| Rule | Why |
|---|---|
| **One service for one question,** not both together | Asking both each time gave the same product twice in 216 of 562 searches, and hardly any more right answers |
| USDA stays the main source for packaged foods | It has ingredient labels and dates, may be kept, may become a favorite, and works in every country |
| FatSecret for restaurants | 138 of 149 by eye, against 41 |
| FatSecret when USDA has no full match | It brings the packaged foods from 238 to 252 of 253, mostly store brands |
| In a chain search, FatSecret's order stays as it is | Our own order ignores sizes, and sizes matter on a menu |
| Rows of the two services are **never merged** | In half of the pairs the servings differ. Nobody can say which is right |
| Each row says where it comes from | `source` and its credit |
| Older USDA chain items | Hidden when FatSecret has answered. They stand in when it is silent, with their year |

### Recognizing a chain

- **Our own list of 75 chain names,** written by the project, not copied from a provider. It found the chain in 149 of 149 restaurant searches, and in no other
  search that was spelled correctly.
- A name that is almost right ("mcdonlds") becomes "Did you mean…". It is never applied by itself.
- FatSecret also lists which of its brands are restaurants. The server reads that list when needed and forgets it after 24 hours. It decides
  whether a row is a menu item. Capital letters are ignored.

### The five checks

| # | Check | State on 25 December 2026 |
|---|---|---|
| 1 | Account access | **Passed.** Premier Free works |
| 2 | Measured coverage, on the same searches | **Passed** for the 30 chains and 33 brands tested |
| 3 | Written permission to store | **Passed for logged meals.** Open for favorites, saved meals and the end of access |
| 4 | Privacy check | **Open.** Food words would go to a private company (FL-25) |
| 5 | Licence and its health-use rule | **Passed with conditions:** credit, medical notice, US only, no diagnosis. A qualified person should confirm |

**Until 4 is passed and FL-25 is decided, no real person's words go to FatSecret.** The build may go on with made-up accounts, if Phase 2 is authorized.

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
