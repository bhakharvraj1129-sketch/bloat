# Food logging V1: tests and release gate

A specification, written on 23 December 2026 (Prompt C). **None of these tests has been run, because nothing is built.** Two
small trials were run on the plans themselves: the database SQL (48 checks passed) and the API examples (all matched the
rules). See [DATABASE.md](DATABASE.md) and [API-CONTRACT.md](API-CONTRACT.md).

Barcode tests are not part of V1 (FL-05). All tests use made-up accounts and made-up meals.

## 1. How the gate works

- **Every test marked "Must" has to pass** before a preview is even considered. A preview still needs the owner's yes.
- A test that did not run counts as not passed. Nothing is marked done from a plan or a guess.
- Results go in the root `TEST_RESULTS.md` in Phase 2, with the date, the commit and the numbers.
- The two targets the database could miss are search accuracy and coverage. If they are missed, the choices are: improve the
  search, load more foods, or promise less. The target is not lowered quietly.

## 2. Search

Run on our own index with the chosen catalogue loaded. The searches are the 93 non-barcode ones in
[BENCHMARK.md](BENCHMARK.md), then 500 before launch. Pass rules are written before the results are seen.

| ID | Test | Pass | Must |
|---|---|---|---|
| S-01 | Everyday foods, right answer in the top five | At least 90% (USDA's own search: 96%) | Yes |
| S-02 | Supermarket products, top five | At least 80% (USDA's own search: 77%) | Yes |
| S-03 | Supermarket products, first place | Reported. Aim 60% (USDA's own search: 51%) | No |
| S-04 | Store brands, top five: Great Value, Kroger, Kirkland, Trader Joe's, Aldi | Reported by brand. Any brand under 50% is not named in public | Yes |
| S-05 | The five badly ranked products: two Great Value, Oreo, Kirkland bar, Half Baked | All five in the top five | Yes |
| S-06 | Variants: plain, vanilla and strawberry Chobani; 0% and 5% Fage; classic and barbecue Lay's | The asked variant ranks above the others, 7 of 7 | Yes |
| S-07 | Same name, several sizes | One row, with the right number of sizes. No repeated name and brand in the top five, in 35 of 35 searches | Yes |
| S-08 | One typing mistake in a brand or food, 30 searches | 80% in the top five, all marked "Close matches" | Yes |
| S-09 | Nonsense, and products USDA lacks, 20 searches | No exact match shown. Close ones are marked. "Add it yourself" is always there | Yes |
| S-10 | A chain without items: Chipotle, Starbucks, Panda Express, Five Guys, Dunkin | The "We don't have…" message. Never a shop product under Restaurants | Yes |
| S-11 | Chains with items, top five | At least 80% for chains the app claims to have. Every 2018 item shows its year | Yes |
| S-12 | A UK-only product | No false match | Yes |
| S-13 | Searches with symbols, quotes, emoji, other scripts and 120 letters | No error | Yes |
| S-14 | FatSecret, the same 93 searches | **Waits for its approval.** Not needed if it stays off | No |

## 3. Amounts

| ID | Test | Pass | Must |
|---|---|---|---|
| A-01 | g and oz; fl oz and ml; there and back, 50 values | Shown value within 0.5% | Yes |
| A-02 | Servings to g, when the record has a serving weight | Exact multiple | Yes |
| A-03 | Cups to g without a cup weight in the record | No conversion shown | Yes |
| A-04 | g to ml for any food | Never shown | Yes |
| A-05 | Records with mg, IU or no unit | Serving shown as not known | Yes |
| A-06 | Nothing entered | Saved as empty. Never 0 or 1 | Yes |
| A-07 | 0, negative, letters, over 10,000 | Refused, with a message under the field | Yes |
| A-08 | 1,000 g of a food | The meal's size stays unanswered. The large-meal comparison does not change | Yes |
| A-09 | What was typed, saved, reopened and exported | The same number and unit | Yes |

## 4. Restaurant meals and ingredients

| ID | Test | Pass | Must |
|---|---|---|---|
| R-01 | The Chipotle example in [UX.md](UX.md) | One meal, five parts, one group. No item for the bowl | Yes |
| R-02 | Beans Had on one part | The day counts beans once | Yes |
| R-03 | One part "Didn't have" dairy, others unanswered | Dairy stays unknown | Yes |
| R-04 | Every part "Didn't have" dairy | Dairy counts as not had for that meal | Yes |
| R-05 | Parts not tapped | Unknown. No row is stored | Yes |
| R-06 | "Left out: onions" | Onion and garlic stays unknown | Yes |
| R-07 | 12 parts and a drink | Stops at 12 with the message. Nothing is lost | Yes |
| R-08 | Label mentions milk, person answers nothing | Nothing stored. Dairy unknown | Yes |
| R-09 | Label does not mention wheat | Never stored as "Didn't have" | Yes |
| R-10 | Label word list on 200 real labels, read by a person | No group suggested wrongly for: coconut milk, cocoa or peanut butter, cream of tartar, rice or corn flour, vanilla bean, locust bean gum. At least 95% of suggestions right | Yes |
| R-11 | "May contain" lines | Never lead to a suggestion | Yes |
| R-12 | Status after saving with answers | `manual`, never `checked` | Yes |
| R-13 | Free account sends ingredient answers | 403. Nothing saved | Yes |

## 5. Saving, editing and duplicates

| ID | Test | Pass | Must |
|---|---|---|---|
| D-01 | Save tapped twice, or sent again after a lost reply | One meal | Yes |
| D-02 | The same key with a different body | 409 | Yes |
| D-03 | A failure halfway through a save | Nothing saved, in 10 of 10 forced failures | Yes |
| D-04 | Two devices edit the same meal | The second gets "changed somewhere else" | Yes |
| D-05 | An older tab changes one portion in a new-style meal | Brands, amounts, groups and answers all remain | Yes |
| D-06 | An older tab edits an item with a "Fruit sugars" answer | It is still Fruit sugars, for all 12 groups | Yes |
| D-07 | The same favorite added twice | One favorite | Yes |
| D-08 | Have again | A new meal. The old one is unchanged. No ingredient answer copied without the tap | Yes |
| D-09 | A new catalogue release, then the old meals | Every name, brand, amount and serving is identical | Yes |
| D-10 | Delete a private food used in old meals | Meals keep its name | Yes |
| D-11 | Edit or delete a meal that a report used | The report is marked out of date and its links stop | Yes |

## 6. Security and privacy

| ID | Test | Pass | Must |
|---|---|---|---|
| P-01 | Two accounts, every new table and endpoint | Neither can read, change, delete or attach the other's rows | Yes |
| P-02 | Direct writes from a signed-in browser | Refused on every new table | Yes |
| P-03 | Signed-out visitor | No read permission on the new tables. 401 from every endpoint | Yes |
| P-04 | The catalogue from any browser | Refused, for reading and writing | Yes |
| P-05 | `tests/api/privacy.test.ts` | Passes, with the new tables included | Yes |
| P-06 | Logs, events and addresses during 100 searches and saves | No food name, search text, amount or food number | Yes |
| P-07 | Browser download and page source | No server secret, no provider key, no catalogue file | Yes |
| P-08 | Network calls while searching | None to any outside food service while FatSecret is off | Yes |

## 7. Export and account deletion

| ID | Test | Pass | Must |
|---|---|---|---|
| E-01 | Export, JSON and CSV | Every new table and column is there, with the right row counts | Yes |
| E-02 | `export-complete.test.ts` | Passes. It fails if a table with a person's data is missing | Yes |
| E-03 | Delete the account | No row left in any table. Other accounts unchanged | Yes |
| E-04 | Delete the account when it has own foods used in meals and saved meals | Works in one go | Yes |

## 8. The rest of the app

Last full baseline, on the published build `2241b00` and the days before it, is in the root `TEST_RESULTS.md`.

| ID | Test | Pass | Must |
|---|---|---|---|
| C-01 | All existing rule, API and browser tests, switch **off** | All pass, with no test changed | Yes |
| C-02 | The same, switch **on** | All pass. Any test that needs a change is listed and approved by the owner | Yes |
| C-03 | Answers of every existing endpoint, switch off | Identical to before, field by field | Yes |
| C-04 | Quick typed meal, switch on | The same number of taps as today: Meal, type, Save meal | Yes |
| C-05 | Past-day logging, unknown time, clock changes | Work as today | Yes |
| C-06 | Today | New meal appears at once in "Today so far", with the "Saving…" then "Saved" line | Yes |
| C-07 | History and day page | Old and new meals both show, in time order | Yes |
| C-08 | Patterns, meal timing and triggers, with the same answers entered the old way and the new way | Identical results | Yes |
| C-09 | Weekly report and doctor report, same comparison | Identical, apart from meal names | Yes |
| C-10 | "Keep an eye on it", experiments, saved recipes | Work as today | Yes |
| C-11 | Switch turned off after new meals were saved | Meals still open, edit and delete. Details return when it is on again | Yes |
| C-12 | The undo script on a copy with old records | Old records identical | Yes |

## 9. When things go wrong

| ID | Test | Pass | Must |
|---|---|---|---|
| O-01 | Catalogue database unreachable | The message appears within 5 seconds. The meal still saves | Yes |
| O-02 | Search takes 10 seconds | "Still searching" at 2 seconds, gives up at 5. Typing never freezes | Yes |
| O-03 | Connection lost while searching or saving | What was typed stays. "Check save status" works | Yes |
| O-04 | Over 60 searches in a minute | 429 and the "wait a moment" message. Saving still works | Yes |
| O-05 | No current release | Search says it is not available. No error page | Yes |
| O-06 | Going back to the previous release | Under 5 minutes, with no meal changed | Yes |
| O-07 | FatSecret slow, down, or refusing | Our own results are not delayed. Only if it is ever switched on | No |

## 10. Speed

Measured on the test setup with the chosen catalogue fully loaded, 500 different searches.

| ID | Measure | Pass | Must |
|---|---|---|---|
| F-01 | Database search time, 95th percentile | 150 ms or less | Yes |
| F-02 | Whole search answer from the server, 95th percentile | 500 ms or less (USDA's own service: 1,060 ms) | Yes |
| F-03 | From last key to results on a mid-range phone, 95th percentile | 1 second or less | Yes |
| F-04 | 20 people searching at once | F-02 still holds | Yes |
| F-05 | Add meal opens | No slower than today by more than 50 ms | Yes |
| F-06 | Extra download for Today | 0 KB before Add meal is opened, 25 KB or less (compressed) after | Yes |
| F-07 | Database size with two releases | Under 70% of the plan's limit | Yes |

## 11. Look and layout

| ID | Test | Pass | Must |
|---|---|---|---|
| V-01 | Every existing screen, switch off, before and after. Fixed clock and records. 390 and 1440 wide, light and dark | No visible change: 0 different pixels, apart from text smoothing (at most 0.1%) | Yes |
| V-02 | New code searched for colors, shadows, gradients, fonts and fixed timings | None. Only existing tokens and classes | Yes |
| V-03 | New packages | None | Yes |
| V-04 | Switch on: screens not listed in UX.md section 14 | No visible change, measured as V-01 | Yes |
| V-05 | New steps beside existing sheets | Same title size, side spacing, buttons, chips, fields, corners and motion. Measured, not judged by eye | Yes |
| V-06 | Light, dark and system themes on every new step and state | Text contrast at least 4.5 to 1. Edges and icons at least 3 to 1 | Yes |
| V-07 | 320, 390, 430, 768, 1024 and 1440 wide, and 200% zoom | No sideways scrolling. No cut-off button | Yes |
| V-08 | Computers | Side sheet at 460px. Sidebar unchanged | Yes |
| V-09 | Phone keyboard open | The search box and the first two results stay visible | Yes |
| V-10 | Names of 120 letters, and brands of 120 | Wrap to two lines, then "…". Rows stay tidy | Yes |
| V-11 | Owner looks at every new step beside Today and the bloating sheet | Owner says it belongs | Yes |

## 12. Access

| ID | Test | Pass | Must |
|---|---|---|---|
| X-01 | All four worked examples with the keyboard only | Finished with no trap | Yes |
| X-02 | Focus on each step, and after closing | On the step's title, then back on what opened it | Yes |
| X-03 | Automatic access check on each new step and state | No serious problem | Yes |
| X-04 | VoiceOver on an iPhone and TalkBack on Android, by a person | All four examples finished. Result counts and choices are read out | Yes |
| X-05 | Reduce motion, from the device and from You | Nothing moves | Yes |
| X-06 | Touch size | Rows at least 44px high. Chips as in Silver, at least 24px with space | Yes |

X-03 needs a checking tool that the project does not have today. Adding one is a Phase 2 choice. The project has existing
keyboard and 200% zoom tests to extend.

## 13. On real phones

One recent iPhone (Safari) and one Android phone (Chrome), as a web page and installed: the four examples, a lost
connection, and dark mode. **No camera test.**

## 14. Release steps

| Step | Needs |
|---|---|
| 1. Start Phase 2 | Owner's yes, with FL-06 and FL-13 |
| 2. Build with the switch off | Nothing published |
| 3. Local tests | Every "Must" above |
| 4. Database change on `bloat-test` | A separate owner's yes, with checks before and after |
| 5. Load the catalogue there | A separate owner's yes |
| 6. Preview with the switch on | A separate owner's yes. The Preview workflow and its settings check updated first |
| 7. Real people | Legal and privacy review, as already required for launch |

**Stop at once** if a person's data shows to someone else, a saved meal changes by itself, an unknown answer becomes "Didn't
have", or a meal cannot be saved. Switch the feature off first, then look for the cause.

## 15. Requirement check

| Asked for | Tests |
|---|---|
| Search accuracy and relevance, missing products | S-01 to S-13 |
| Branded variants | S-02 to S-07 |
| Portion conversions | A-01 to A-09 |
| Restaurant customization, ingredient confirmation | R-01 to R-13 |
| Database security and user isolation | P-01 to P-08 |
| Duplicate entry prevention | D-01, D-02, D-07, S-07 |
| Existing meal logging, Today, History, Patterns, Reports | C-01 to C-12, D-05, D-06 |
| Export and deletion | E-01 to E-04 |
| Provider outages | O-01 to O-07 |
| Search performance | F-01 to F-07 |
| Phones and computers, light and dark | V-05 to V-10 |
| Accessibility | X-01 to X-06 |
| Consistency with Silver, no unrelated change | V-01 to V-05, V-11, C-01 to C-03 |
