# Food logging V1: tests and release gate

Written on 23 December 2026 (Prompt C), revised for the hybrid (Prompt C.1), on 24 December after the technical review, and on 25 December for
FatSecret (section 18). **None of these tests has been run, because nothing is built.** Trials were run on the plans themselves: the database SQL (135 checks passed), the
contract and samples (324), the door to outside services (318), the signed copy (17), the FatSecret adapter (29), older tabs (200,000 random edits), and the search
methods on 472 new searches ([BENCHMARK.md](BENCHMARK.md), Parts 2 to 4). **A trial of a plan is not a passed test.**

Barcode tests are not part of V1 (FL-05). All tests use made-up accounts and made-up meals.

### Who runs what

| Sections | Owner |
|---|---|
| 2 to 5, 7, 9, 10 and 15 (search, amounts, saving, export, failures, speed, hybrid) | Claude Code |
| 6 (security and privacy) | Claude Code writes the tests. **The security agent judges the result** |
| 11, 12 and 13 (look, access, phones) | GPT Astra |
| 8 (the rest of the app) | Both |

## 1. How the gate works

- **Every test marked "Must" has to pass** before a preview is even considered. A preview still needs the owner's yes.
- A test that did not run counts as not passed. Nothing is marked done from a plan or a guess.
- Results go in the root `TEST_RESULTS.md` in Phase 2, with the date, the commit and the numbers.
- The target most likely to be missed is restaurants. If a target is missed, the choices are: improve the search, add an
  approved source, or promise less. The target is not lowered quietly.

## 2. Search

Run on the hybrid with the wider search. **A fresh set is written first,** because the 562 searches in [BENCHMARK.md](BENCHMARK.md) have now
been seen: 100 new ones, then 500 before launch. Pass rules are written before the results, and results are read by eye.

| ID | Test | Pass | Must |
|---|---|---|---|
| S-01 | Everyday foods, right answer in the top five | At least 90% (trial: 96%) | Yes |
| S-02 | Supermarket products, top five | At least 80% (trial: 91%) | Yes |
| S-03 | Supermarket products, first place | Reported. Aim 75% (trial: 82%) | No |
| S-04 | Store brands, top five: Great Value, Kroger, Kirkland, Trader Joe's, Aldi | Reported by brand (trial: 11 of 15 together). Any brand under 50% is not named in public | Yes |
| S-05 | The five badly ranked products: two Great Value, Oreo, Kirkland bar, Half Baked | All five in the top five, by eye | Yes |
| S-06 | Variants: plain, vanilla and strawberry Chobani; 0% and 5% Fage; classic and barbecue Lay's | The asked variant ranks above the others, 7 of 7 | Yes |
| S-07 | Same name, several records | One row. Every package, serving and label behind it can be chosen on its own. Only exact repeats are missing | Yes |
| S-08 | One typing mistake in a brand or food, 30 searches | The right spelling is offered in 80%. The words are never changed without asking | Yes |
| S-09 | Nonsense, and products USDA lacks, 20 searches | No exact match shown. Close ones are marked. "Add it yourself" is always there | Yes |
| S-10 | A chain we have no items for, and every chain while FatSecret is off | The "We don't have…" message. Never a shop product under Restaurants | Yes |
| S-11 | Chains with items, top five | At least 80% for chains the app claims to have. Every 2018 item shows its year | Yes |
| S-12 | A UK-only product | No false match | Yes |
| S-13 | Searches with symbols, quotes, emoji, other scripts and 120 letters | No error | Yes |
| S-14 | FatSecret, a fresh set of 100 restaurant searches, read by eye | At least 85% in the top five (trial: 138 of 149). Needed only if FatSecret is switched on | If on |
| S-15 | Plain foods without a brand, 40 searches | An everyday food is on top in at least 90% (trial: 38 of 40) | Yes |
| S-16 | The same, read by eye | The ordinary form is first in at least 80% (trial: 34 of 40) | Yes |
| S-17 | Brands that are also everyday words, and chain names inside other words ("cheeseburger") | The asked brand is in the top five in at least 90%. No chain is recognized that was not typed | Yes |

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
| R-10 | Label word list on at least 200 real labels, checked by people and written down (FL-22) | No group suggested wrongly for: coconut milk, cocoa or peanut butter, cream of tartar, rice or corn flour, vanilla bean, locust bean gum. At least 95% of suggestions right | Yes |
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
| D-05 | An older tab changes one portion in a new-style meal with different names | Brands, amounts, groups and answers all remain | Yes |
| D-06 | An older tab edits an item with a "Fruit sugars" answer | It is still Fruit sugars, for all 12 groups | Yes |
| D-07 | The same favorite added twice | One favorite | Yes |
| D-08 | Have again | A new meal. The old one is unchanged. No ingredient answer copied without the tap | Yes |
| D-09 | A new catalogue release, a refreshed food, and an emptied cache, then the old meals | Every name, brand, package, amount and serving is identical | Yes |
| D-10 | Delete a private food used in old meals | Meals keep its name | Yes |
| D-11 | Edit or delete a meal that a report used | The report is marked out of date and its links stop | Yes |
| D-12 | An older tab changes a meal with two "Milk" items of different brands: remove one, rename one, add one, change one | Never the other's brand. 409 and "Reload this day" where it cannot be told. Nothing is changed then | Yes |
| D-13 | 10,000 random edits from an older tab, through the real API | No item holds another product's details | Yes |
| D-14 | A food is chosen. Then the cache is emptied, refreshed, or its secret changed. Then the meal is saved | The meal saves in all three cases. With a valid copy it holds exactly what was shown | Yes |
| D-15 | Read a saved meal with a held food, a food that is gone, a deleted own food and a typed one | Everything comes back. All items can be logged as they are | Yes |
| D-16 | Log a saved meal, then change the saved meal, then change the logged one | Neither changes the other | Yes |
| D-17 | Change, reorder and remove items with ids | Each remaining item keeps its id, details and answers | Yes |
| D-18 | A person who went from Pro to Free changes an amount | The answers stay. New answers are refused with 403 | Yes |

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
| P-08 | Network calls while typing | None to any outside service. USDA or FatSecret only after the person asks | Yes |
| P-09 | What USDA receives, recorded for 200 made-up searches | Cleaned food words, page and kind. No identity, session, country or symptom | Yes |
| P-10 | 100 made-up personal texts | All those with addresses, long numbers or listed words stay on our server | Yes |
| P-11 | The wider search with `BLOAT_USDA_LIVE` off, and set to `test` | Off: no request at all. Test: only the named synthetic accounts | Yes |
| P-12 | The cache tables after 200 searches | No typed words and no person, in any column | Yes |
| P-13 | Security agent's audit | No open finding that they mark as blocking | Yes |
| P-14 | Both services, each of the six kinds of outside request, against each switch, approval and limit, with made-up services | No request goes out when any of them says no (trial: 132 of 132 combinations) | Yes |
| P-15 | Saving, changing, reading and deleting 200 meals with foods | No outside request at all | Yes |
| P-16 | A changed, foreign or outdated signed copy | Never accepted. The meal still saves | Yes |
| P-17 | A search of the code | Only the one door contacts an outside food service. The files that save meals do not use it | Yes |
| P-18 | `BLOAT_USDA_LIVE=1` or `BLOAT_FATSECRET=1` without its own approval setting, or with the other one's | No request for anyone | Yes |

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
| C-03 | Answers of every existing endpoint, switch off | Identical to before, field by field, also without an empty `meal_label`. The export is the one exception | Yes |
| C-04 | Quick typed meal, switch on | The same number of taps as today: Meal, type, Save meal | Yes |
| C-05 | Past-day logging, unknown time, clock changes | Work as today | Yes |
| C-06 | Today | New meal appears at once in "Today so far", with the "Saving…" then "Saved" line | Yes |
| C-07 | History and day page | Old and new meals both show, in time order | Yes |
| C-08 | Patterns, meal timing and triggers, with the same answers entered the old way and the new way | Identical results | Yes |
| C-09 | Weekly report and doctor report, same comparison | Identical, apart from meal names | Yes |
| C-10 | "Keep an eye on it", experiments, saved recipes | Work as today | Yes |
| C-11 | Switch turned off after new meals were saved | Meals still open, edit and delete. Details return when it is on again | Yes |
| C-12 | The undo script on a copy with old records | Old records identical | Yes |
| C-13 | The [samples](fixtures/README.md) against the real server | Every request is accepted or refused as in the sample. Every answer fits the contract | Yes |
| C-14 | The same calls from today's screens and from the new design | The same answers. No call or field is for one of them only | Yes |
| C-15 | Sign-in, Free and Pro, reminders, experiments, insights and the doctor report, before and after the database change | No difference | Yes |

## 9. When things go wrong

| ID | Test | Pass | Must |
|---|---|---|---|
| O-01 | Our food tables unreachable | A clear message within 5 seconds. A typed meal still saves | Yes |
| O-02 | USDA takes 10 seconds | The wider search gives up at 4 seconds. Quick results stay usable. Typing never freezes | Yes |
| O-03 | Connection lost while searching or saving | What was typed stays. "Check save status" works | Yes |
| O-04 | Over 60 searches in a minute | 429 and the "wait a moment" message. Saving still works | Yes |
| O-05 | Small list missing or cache empty | Search still answers. No error page | Yes |
| O-06 | Going back to the previous small list, and emptying the cache | Under 5 minutes, with no meal changed | Yes |
| O-08 | USDA down, for real or blocked in the test | Quick search, own foods, Build a meal and saving all work. `complete` is false | Yes |
| O-09 | USDA answers 429, 503, broken text, or a changed shape | Paused or retried as designed. Nothing wrong is stored or shown | Yes |
| O-07 | FatSecret slow, down, or refusing | Gives up after 1.5 seconds. Older chain items stand in with their year. Nothing else is delayed | If on |

## 10. Speed

Measured on the test setup with a full cache of 50,000 foods, 500 different searches.

| ID | Measure | Pass | Must |
|---|---|---|---|
| F-01 | Database time for a quick search with a full cache, 95th percentile | 150 ms or less (4.3 ms in memory) | Yes |
| F-02 | Whole quick answer from the server, 95th percentile | 500 ms or less | Yes |
| F-03 | From last key to quick results on a mid-range phone, 95th percentile | 1 second or less | Yes |
| F-08 | Whole wider answer from the server, not in the cache | Middle 900 ms, 95th percentile 2 seconds (USDA alone in the trial: 573 and 938 ms) | Yes |
| F-09 | Whole wider answer from the server, in the cache, 95th percentile | 500 ms or less | Yes |
| F-04 | 20 people searching at once | F-02 still holds | Yes |
| F-05 | Add meal opens | No slower than today by more than 50 ms | Yes |
| F-06 | Extra download for Today | 0 KB before Add meal is opened, 25 KB or less (compressed) after | Yes |
| F-07 | Database size with a full cache | Food data under 60 MB. The whole database under 70% of the plan's limit | Yes |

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
| 1. Start Phase 2 | Technical acceptance, the security agent's design review, and the founder's separate yes. FL-06 and FL-13 are approved. The order of work is in [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) |
| 2. Build with the switch off | Nothing published |
| 3. Local tests | Every "Must" above |
| 4. Database change on `bloat-test` | A separate owner's yes, with the checks in [MIGRATION-PLAN.md](MIGRATION-PLAN.md) |
| 5. Load the small everyday list there | A separate owner's yes |
| 6. Preview with the switch on, wider search on `test` only | A separate owner's yes. The Preview workflow and its settings check updated first |
| 6b. Label suggestions | The check by people on at least 200 real labels, written down (FL-22) |
| 6c. Real people's words to USDA | FL-16 settled, and P-13 passed |
| 6d. Real people's words to FatSecret, in the US | FL-25, FL-27 and FL-29 settled, questions Q1 and Q3 answered or the risk accepted, section 18 and P-13 passed |
| 7. Real people | Legal and privacy review, as already required for launch |

**Stop at once** if a person's data shows to someone else, a saved meal changes by itself, an unknown answer becomes "Didn't
have", or a meal cannot be saved. Switch the feature off first, then look for the cause.

## 15. Hybrid search

| ID | Test | Pass | Must |
|---|---|---|---|
| H-01 | Quick answer before USDA was asked | `searched` is `own_copy` and `not_listed` is false, every time | Yes |
| H-02 | Our list holds something similar to a brand: "Oreo cookies", "Ruffles chips" and 50 more | The wider search is suggested in at least 98% (trial: 169 of 170), and reachable in all | Yes |
| H-03 | Typing a food | 0 USDA requests | Yes |
| H-04 | One wider search | 1 or 2 USDA requests. Average at most 1.4 (trial: 1.21) | Yes |
| H-05 | The same words again within 7 days | 0 USDA requests, same foods, same order | Yes |
| H-06 | 20 people ask the same thing at once on one server | 1 USDA search | Yes |
| H-07 | Two servers and 1,000 searches at once against a made-up USDA, also around a full hour | The shared limit is never passed in any 60 minutes | Yes |
| H-08 | One person asks 31 times in an hour | The 31st is `limited`. Others are not affected | Yes |
| H-09 | Flavors, fat levels, "zero sugar" and "organic", 50 pairs | Never merged | Yes |
| H-10 | **50 real connections save new searches into a full cache at once** | Never above 50,000 foods or 3,000 searches, at any moment. No deadlock. No stored list lacks a food. No meal changed | Yes |
| H-11 | People read lists while others save into a full cache | Readers never wait more than 100 ms for it, and never get half a list | Yes |
| H-12 | A made-up second provider added behind the same interface | No change to any answer shape | Yes |
| H-13 | A provider marked "never store" | Nothing of its is written to the cache or a meal | Yes |
| H-14 | USDA stops supporting required words | A daily check with one fixed search notices within a day | Yes |
| H-15 | Load at 100, 1,000 and 10,000 made-up daily users, against a made-up USDA | Matches the estimate within a factor of two, or the plan is revised | Yes |
| H-16 | Read four pages of 10 broad searches, while other people search for the same | No food twice, no row moves, and every record USDA gave is reachable as a row or a size | Yes |
| H-17 | A list is renewed or removed between two pages | 409 `LIST_CHANGED`, never a mixed list | Yes |
| H-18 | Nothing found: before USDA was asked, after it failed, after a limit, after words were kept back, and after it answered with nothing | `not_listed` is true in the last case only | Yes |
| H-19 | Two people make the same new search at the same moment | Both read one and the same list | Yes |
| H-20 | A further page is wanted while USDA is off, paused or over budget | The earlier rows stay. `more` is `later` for a pause or a limit. The same cursor works afterwards | Yes |

## 16. Requirement check

| Asked for | Tests |
|---|---|
| Search accuracy and relevance, missing products | S-01 to S-17 |
| Hybrid search, cache, limits and providers | H-01 to H-20, O-08, O-09 |
| Branded variants | S-02 to S-07 |
| Portion conversions | A-01 to A-09 |
| Restaurant customization, ingredient confirmation | R-01 to R-13 |
| Database security, user isolation and what leaves our server | P-01 to P-18 |
| Duplicate entry prevention | D-01, D-02, D-07, S-07 |
| Existing meal logging, Today, History, Patterns, Reports | C-01 to C-15, D-05, D-06 |
| One contract for today's screens and the new design | C-13, C-14 |
| FatSecret, its licence and its limits | K-01 to K-19, S-14, O-07, P-14, P-18 |
| Export and deletion | E-01 to E-04 |
| Provider outages | O-01 to O-09 |
| Search performance | F-01 to F-09 |
| Phones and computers, light and dark | V-05 to V-10 |
| Accessibility | X-01 to X-06 |
| Consistency with Silver, no unrelated change | V-01 to V-05, V-11, C-01 to C-03 |

## 17. The ten findings of the technical review

| # | Finding | Tests |
|---:|---|---|
| 1 | Reading on past the first 20 results | H-16, H-17, H-20 |
| 2 | Variants, flavors and package sizes stay apart | S-06, S-07, H-09 |
| 3 | Complete contents of a saved meal | D-15, D-16 |
| 4 | Meals stay valid when cached foods go or change | D-09, D-10, D-14, H-11 |
| 5 | Older tabs and same-named items | D-05, D-06, D-12, D-13 |
| 6 | Cache size and lifetime with many people at once | H-07, H-10, H-11, H-19 |
| 7 | Everyday or packaged food first | S-15, S-16, S-17 |
| 8 | Not looked everywhere, finished, or not listed | H-01, H-02, H-18 |
| 9 | Switches and privacy rules on every outside path | P-08 to P-11, P-14, P-15, P-17, P-18 |
| 10 | Existing meal logging and analysis unchanged | C-01 to C-15 |

## 18. FatSecret

All with made-up accounts, and first against a made-up FatSecret. **"Must" here means: before FatSecret is switched on for anyone.** Without FatSecret,
food logging can pass the gate without this section.

| ID | Test | Pass | Must |
|---|---|---|---|
| K-01 | People in Canada, India, without a country, and someone who changes it | No request to FatSecret unless the person lives in the US. Older logged foods stay | Yes |
| K-02 | A chain is typed, for all 75 names on our list | FatSecret is asked, USDA is not | Yes |
| K-03 | 100 searches without a chain | FatSecret is asked only when USDA has no full match | Yes |
| K-04 | "Chili", "church picnic salad" and 50 more words that look like chains, and 30 names typed almost right | No chain is recognized wrongly. A near spelling is only suggested | Yes |
| K-05 | 50 menu items and 50 shop products with chain names | None is shown as the other kind | Yes |
| K-06 | Small, medium, large, 4 and 10 pieces, 30 items | Always separate rows. The asked size is in the top three | Yes |
| K-07 | Searches where both services answer | No row mixes facts of the two. Each has its source and credit | Yes |
| K-08 | Every error number of its guide, sent with status 200 | Never shown as "nothing found". Paused as designed | Yes |
| K-09 | Reading on past the last page | Stops at the first page's total. No looser matches, no food twice | Yes |
| K-10 | Nutrition values, after 200 searches and saves | None in the database, answers, logs, errors or the export | Yes |
| K-11 | The database and the server after 200 searches without saving | No FatSecret food anywhere. Lists in memory are gone after 24 hours | Yes |
| K-12 | A chosen food is saved after 23 and after 25 hours | With its facts, then with the name only. Both meals save | Yes |
| K-13 | Favorite and saved meal with a FatSecret food | Refused with `NOT_KEEPABLE`, also when sent directly. Recents and logging the same meal again work | Yes |
| K-14 | Every screen, report and download that names such a food | The credit is there, unchanged, as a link. Nothing is loaded from FatSecret's server | Yes |
| K-15 | The public site, signed out | The credit and the medical notice can be read | Yes |
| K-16 | Tokens and secrets | Only the `premier` permission is asked for. Neither appears in logs, errors or the browser | Yes |
| K-17 | What leaves, recorded for 200 made-up searches | Cleaned words in the body only. No identity, country or symptom, and no words in an address | Yes |
| K-18 | Access ends, as an exercise | All logged FatSecret foods can be found and treated as decided. Nothing else changes | Yes |
| K-19 | Patterns, reports and "didn't have" answers with FatSecret foods | The same as with typed foods. A menu item answers no food group | Yes |
