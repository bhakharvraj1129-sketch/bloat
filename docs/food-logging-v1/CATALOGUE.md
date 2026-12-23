# Food catalogue: the hybrid architecture

Revised on 23 December 2026 for Prompt C.1. **The founder approved the hybrid direction (FL-19). The design below waits for
technical review. Nothing is built.** Barcodes are not in V1 (FL-05). Measurements are in [BENCHMARK.md](BENCHMARK.md), Part 2.

## 1. The idea

| Layer | Holds | Answers |
|---|---|---|
| 1. The person's own | Recents, favorites, own foods, saved meals | At once |
| 2. Our small list | About 5,400 everyday foods and older chain items, loaded by us | At once |
| 3. Our cache | Packaged foods USDA returned for earlier searches | At once |
| 4. USDA, live | 434,125 packaged foods | In about 0.6 seconds, when asked |
| 5. FatSecret | Nothing yet. Switched off | Only after five checks (section 8) |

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
```

## 2. What happens on a search

| Step | What | Rule |
|---|---|---|
| 1 | Typing pauses for 250 ms | Search layers 1 to 3 only. **Nothing leaves our server** |
| 2 | Quick answer | Always says whether it is `complete`. It is not complete until USDA has been asked |
| 3 | Should the wider search be offered first? | `suggested` is true unless an everyday food matches word for word, with at most two extra words, or an item of the typed chain does |
| 4 | The person taps the button or presses Enter | The wider search starts. It never starts by itself in V1 (FL-16) |
| 5 | Cache check | The same words within 7 days are answered from the cache, with no request |
| 6 | Privacy filter | Removes symbols. Stops text that looks personal ([SECURITY-HANDOFF.md](SECURITY-HANDOFF.md)) |
| 7 | Limits | Shared budget, each person's limit, and whether USDA is paused |
| 8 | First request | Every important word required. Packaged foods only, 50 records |
| 9 | Second try | Only if fewer than 5 came back: the same words, not required |
| 10 | Clean, group, rank | Section 4 |
| 11 | Answer, then save | The person does not wait for the cache to be written |

**Why incomplete results cannot hide a product.** During testing, "Oreo cookies" matched a McFlurry with Oreo in our small
list. An early rule treated that as enough and would have hidden real Oreos. The rule in step 3 is the fix: on all 90 packaged-food
test searches, it now offers the wider search every time. As a second guard, the button is always available, even when
`suggested` is false.

## 3. Keeping requests low

| Topic | Rule |
|---|---|
| Waiting for a pause | 250 ms, for our own copy only |
| Cancelling | A new search cancels the browser's wait for the old one. Late answers are ignored |
| Same search twice | Two people asking at the same moment on one server share one USDA request. Across servers a duplicate is possible and harmless |
| Shared budget | 900 requests an hour, counted in the database for all servers together |
| Each person | 30 wider searches an hour |
| Time-outs | 2.5 seconds for one USDA request, 4 seconds for the whole wider search |
| Errors 502, 503 and 504 | One more try, if time allows. It counts as a request |
| Three failures in a row | Pause USDA for 2 minutes |
| "Too many requests" (429) | Pause for an hour, because USDA blocks the key that long |

## 4. Cleaning, grouping and ranking

**Cleaning.** Names are shortened to 120 letters. A repeated ending such as "Classic potato chips, classic" is removed. The
published name is kept beside it. `GRM`, `GM` and `MLT` become g and ml. mg and IU give no serving. Barcodes and nutrients in
USDA's answer are dropped at once and never stored.

**Grouping.** One row stands for records with the same brand and the same name once pack sizes are ignored. Flavor, fat
level, "zero sugar", "organic" and every other word stay, so different products are never merged. The person picks the size.

**Ranking**, in order of weight: every typed word is there; the typed brand or chain; few extra words; the newer record.
When no brand is typed, everyday foods come before packaged ones. That last rule was added after the test and still
needs measuring.

**Spelling.** Each unknown word is compared with a list of food and brand words, for "Did you mean…". The app never changes
the words by itself. The brand words come from USDA's file (FL-24).

## 5. The cache

| Topic | Rule | Why |
|---|---|---|
| What is kept | The first 20 foods of each wider search | That is what people see. About 16 were new per search |
| Most foods kept | 50,000, about 32 MB | Small, and enough to about 5,800 daily users (estimate). Can rise to 200,000 on the Free plan |
| Most searches kept | 3,000 | Matches 50,000 foods |
| A search answer lasts | 7 days | USDA updates monthly. Longer made no difference in the estimate |
| A food lasts | 90 days after it was last used | Frees space |
| Tidying | At most once an hour, after a wider search. Oldest use goes first | No scheduled job is needed |
| Typed words | **Never stored.** Only a keyed fingerprint | Nobody can read what was searched |
| Who | No person is linked to anything in the cache | |

**May we keep it?** Yes. USDA's data is public domain (CC0). USDA asks for credit, and to be told about the product if
possible. A record's number changes when its data changes, so a cached record stays true to its number.

**Meals do not depend on the cache.** A meal keeps its own copy. The cache can be emptied at any time.

## 6. When something fails

| Situation | What still works |
|---|---|
| USDA is slow, down, paused or over budget | Layers 1 to 3, own foods, Build a meal, typed names, saving |
| Our cache is empty | The same, with fewer packaged foods until people search |
| Our database is down | Nothing saves, as today. The app says so |
| The chosen food has left the cache when the meal is saved | The server asks USDA for that one record if it may. Otherwise the meal saves with the name only |

Food search never blocks quick typed meals, bloating or anything else.

## 7. One shape for every service

Each outside service is a small adapter. The rest of the app sees only Bloat Buddy's own food shape, so adding a service
changes no screen. This code was type-checked outside the repository.

```ts
/** What Bloat Buddy keeps about a food, whichever service it came from. */
export type NormalFood = {
  key: string;                       // "fdc-2676443". Another service gets its own prefix
  kind: "everyday" | "branded" | "chain";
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

## 8. FatSecret: five checks before it can be used

| # | Check | State on 23 December 2026 |
|---|---|---|
| 1 | Account access | Applied. Pending |
| 2 | Measured coverage, on the same searches | Not started. Needs 1 |
| 3 | Written permission to store | Not asked yet ([questions](fatsecret-questions.md), FL-15) |
| 4 | Privacy check | Open |
| 5 | Licence and its health-use rule | Open |

Until all five pass, no FatSecret code runs, and no table or screen mentions it.

## 9. Restaurants

- We hold 227 older items from 17 chains, 213 of them from 2018. Each shows its year (FL-18).
- By eye, only 7 of 20 new restaurant searches found the right item. The app must not suggest it covers restaurants.
- For Chipotle and any other gap: **Build a meal**, or an own food. No menu is invented or copied.

## 10. What this replaced

The first proposal (commit `23d6dde`, revised in `5da003b`) was to load USDA's data ourselves, up to 100,000 foods on the Free plan.
**The founder replaced it on 23 December 2026.** Its measurements still hold: all 434,125 foods need about 360 MB, and a safe
update needs two copies, against 500 MB on Free. Loading everything stays possible later on a paid plan. It would end
the dependence on USDA's limits.

## 11. What not to claim

Do not say "every food", "all brands" or "all restaurants". The evidence supports: "Search everyday foods and many US supermarket
products. Add anything else yourself."

## 12. For a future version: barcodes

Not in V1 (FL-05). Kept here so the work is not lost. The results are in [BENCHMARK.md](BENCHMARK.md), Part 1.

- USDA mixes 12-digit and 14-digit codes: 3 of 6 test codes were found as printed, and 6 of 6 as 14 digits.
- Codes are dropped from USDA's answers now. They can be asked for again later by USDA record number.
- Still to settle then: phone browser support, camera permission, a "not found" path, a larger test with products bought in
  shops, and a licence review if Open Food Facts is wanted.
