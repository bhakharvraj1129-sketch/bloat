# Food data sources: what is known and what is not

Updated 26 December 2026, from official pages, live tests of USDA and FatSecret ([BENCHMARK.md](BENCHMARK.md)), and FatSecret's written answer
([fatsecret-permission.md](fatsecret-permission.md)). Licence notes are a plain reading, not legal advice.
"Not verified" means nobody has checked it yet.

**Barcodes are not in V1** (owner, 23 Dec 2026, FL-05). Barcode facts below are kept for a future version.

**Since Prompt C.1:** USDA is used live (FL-19). **Since Prompt D** its answers are kept for the one person who searched, for 7 days at most. The design is in [CATALOGUE.md](CATALOGUE.md), and the comparison in
[BENCHMARK.md](BENCHMARK.md), Part 2.

## Short answer

**USDA and FatSecret together cover V1. Neither does alone.**

| Need | USDA FoodData Central | FatSecret Premier Free | Open Food Facts |
|---|---|---|---|
| Everyday foods | **Yes**, and we may keep them | Yes | Weak: it is a packaged-product database |
| National brands | Yes: 180 of 181 in the top five | Yes: 178 of 181 | Yes |
| Store brands | Weaker: 28 of 42 | **Strong: 41 of 42** | Yes |
| Restaurant chains | Weak: 41 of 149. Mostly records of 2018 | **Strong: 138 of 149, read by eye.** All 30 chains tested are there | Hardly any |
| Ingredient lists | **Yes, for branded foods** | **None.** Checked, and confirmed by its staff | Yes, where volunteers added them |
| Date of a record | Yes | None | Yes |
| Speed | About 0.4 to 0.6 seconds | About 0.2 seconds | Not tested |
| May we keep the data? | **Yes, freely** | **Only what a person logged.** The rest for 24 hours at most | Yes, with share-alike duties |
| Where may it be used? | Everywhere | **US only** | Everywhere |
| Cost | Free | Free for small start-ups. $3,000 a month for each further country, or $1,500 for eligible start-ups | Free |
| Barcodes | Not in V1 (FL-05) | Not in V1, although the account could | Not in V1 |

**Approved as a plan (FL-03, FL-26):** USDA is the main source. FatSecret is a limited second one for the US. It is **offered** for restaurants, and when USDA has no match. Each is asked only after a tap
on its name and with the person's own permission for it. FatSecret stays off for real people until it is cleared (FL-25).

## How this compares with the handoff

The handoff ([PLAN.md](PLAN.md), section 3) and this research were written separately and agree on the main points.

| Source | Handoff | This research |
|---|---|---|
| USDA | Selected core, once the scope is approved | Same |
| FatSecret | Conditional: US restaurants, only with confirmed access and storage rights | Same. Access works since 25 December. Storage of logged foods is allowed in writing |
| Open Food Facts | Conditional, after a licence review | Not in V1, since barcodes are deferred. Later: the same, kept apart from other data |
| UK CoFID and France Ciqual | Later, with those countries | Not researched yet |
| Restaurants' own menus | To check gaps only, no bulk copying | Same. Reuse terms not read yet |

**Both parts of the search test are done** ([BENCHMARK.md](BENCHMARK.md), Parts 1 to 4). The Open Food Facts counts below are first impressions,
not test results.

## Coverage checked against the named examples

| Example | USDA | FatSecret | Open Food Facts (US products) |
|---|---|---|---|
| Chobani | About 400 records. Plain, vanilla and strawberry found | Found, with all flavors asked | At least 150 (the number with ingredients filled in; the full count returned an error) |
| Lay's | Classic and barbecue found first in the test | Found first | 552, of which 388 have ingredients filled in |
| Chipotle | **None.** 0 of 11 searches | 6 of 11, by eye. All 20 parts of a bowl. Built meals are missing | 5 |
| McDonald's | 52 items, 45 of them from 2018. 14 of 14 searches | 14 of 14 searches | 13 |

Open Food Facts counts were read from its live search on 23 Dec 2026, 09:20 to 09:27 UTC. It listed 1,017,250 US
products: 913,806 marked as having nutrition filled in, and 416 marked fully complete. Volunteers set these marks. They
do not show what share of supermarket products is covered. Several requests failed with error 503 and were retried.

## USDA FoodData Central

| Topic | Finding |
|---|---|
| Relevant sets | Branded Foods (labels), FNDDS (foods as eaten, with portion weights), Foundation Foods, and SR Legacy (final since 2018) |
| Records on 23 Dec 2026 | Branded 434,125; SR Legacy 7,793; FNDDS 5,428; Foundation 424 |
| Branded content | Barcode number, brand, ingredients, serving size, nutrition, market country. Companies supply it voluntarily, so gaps are normal |
| Freshness | Monthly through the API; downloads every April and October. The update log shows a release on 17 Dec 2026 |
| Known change | One supplier, Label Insight, stopped feeding it in November 2023. Its older records remain, so some may be out of date |
| Restaurants | FNDDS has generic fast-food and restaurant dishes. SR Legacy names 213 items from 17 chains, and FNDDS has 14 from McDonald's and Burger King. Our app's own list leaves these out, because brand names in brackets were removed |
| Access | Free data.gov key, kept on the server |
| Limits | 1,000 requests an hour per IP address, then a one-hour block, says the guide. Its gateway's manual says per key. Replies to our key stated 3,600 an hour. Plan for 1,000. Vercel's outgoing addresses change and are shared, so counting by address is a risk (FL-23) |
| Updates | Packaged foods monthly in the API. A record gets a new number whenever its data changes, so a kept record stays true to its number |
| Better questions | Marking each word as required (`+word`) finds store brands that the normal search buries. Described on USDA's help page for its website, not in the API guide |
| Keeping copies | Nothing on its pages forbids storing. The data is CC0, and "no permission is needed" |
| Request logs | Not known. USDA's privacy policy page refused our request (403) |
| Licence | Public domain (CC0). Commercial use and storage are allowed. USDA asks for credit |
| Size | Branded download: 187 MB zipped, 3 GB unpacked (JSON). Far too big for the file method used for today's 5,212 names |

### Releases to use

Only the everyday sets and the chain items are loaded by us. Packaged foods come live from the API.

| Set | Release | Licence |
|---|---|---|
| Branded | October 2026 (JSON, 187 MB zipped) | CC0 |
| FNDDS 2021-2023 | October 2024 | CC0 |
| Foundation | October 2026. The CSV version was corrected on 19 Nov 2026 | CC0 |
| SR Legacy | April 2018, final | CC0 |

### Fields: may we keep them, and should V1 use them?

USDA publishes all of these as public domain (CC0), so all may be stored. FL-06 allows them for USDA.

| Field | Use in V1? | Note |
|---|---|---|
| Name, record number, release | Yes | Allowed today for everyday foods (D56) |
| Brand and brand owner | Yes | As plain text. No logos, and no hint of a partnership |
| Barcode | No, future version | FL-05. USDA mixes 12 and 14 digits |
| Serving size and household serving | Yes | Units need tidying |
| Package size | Yes | Missing for 27% of the records seen |
| Ingredients | As suggestions only | Supplied by companies. May be old |
| Market country and dates | Yes | To show US products and mark old records |
| Nutrients | No | FL-08 |

### Remaining USDA concerns

- Companies supply the packaged-food data and are responsible for it. USDA does not promise it is current. Label changes,
  including allergens, may be missing, so the app must never use it to say a food is safe.
- Brand names are trademarks. CC0 does not cover them. A qualified person should confirm that plain-text use is fine.
- USDA asks to be credited. The app already does this for names.

## FatSecret Platform API

### What our account can really do

Checked on 25 December 2026 with the founder's own credentials, from one computer. They are stored outside this repository.

| Topic | Result |
|---|---|
| Sign-in | OAuth 2.0 works. A token lasts 24 hours |
| Permissions granted | `basic`, `premier`, `barcode` |
| Permissions refused | `localization`, `nlp`, `image-recognition`, `feedback` |
| What we ask for | **`premier` only.** Barcodes stay out of V1, so that permission is never requested |
| Versions | Search 1 to 6 and food 2 to 6 answer. **Version 6 is the current one** of both |
| Search | At most 50 foods a page. Holds servings, so a second request is seldom needed |
| Autocomplete, version 2 | Works. Not used, because letters would leave our server while typing |
| Brand list, version 2 | Works, by kind: 1,125 restaurants and 408 store brands |
| Food categories, version 2 | Works, but FatSecret has marked it as outdated |
| Allergen marks | Not in the answers. A separate offer |
| Ingredient lists, dates | **No such field** |
| Country | US data only. **Asking for another country gives no error, just US data** |
| Limits in the answer | None stated. 0 of 582 searches failed at about 10 a second |
| Errors | Usually come with status 200. The number inside the answer counts |
| Internet addresses | Only registered addresses may use the account. This computer's works. Vercel's change (FL-27) |

### Servings

- Restaurant items often have only "1 serving": 58%. Only 39% have a weight or volume.
- Sizes such as small and large are separate foods.
- An ounce can mean weight or volume, so it stays text.
- "100 g" and "1 oz" are added by FatSecret by calculation. We leave them out.

## What may be kept, field by field

"Written" means the answer of 24 December 2026. "General rule" means FatSecret's published terms. USDA's data is public domain (CC0), so nothing
there has a limit set by USDA. Limits in its column are our own choice. **Every length of time and every destination** is in [SECURITY-DESIGN.md](SECURITY-DESIGN.md), sections 4 and 5.

| Data | USDA | FatSecret |
|---|---|---|
| **Our small list for everybody** | Kept. Loaded by us, never from a search | **Never** |
| **Search results** | For the one person who searched, 7 days at most, never extended | **Not kept.** Asked again each time |
| **Food number, serving number** | Kept with a logged meal | Kept with a logged meal. Written |
| **Logged meal: name, brand, restaurant, serving, amount** | Kept until the person deletes it | **Kept until the person deletes it. Written** |
| **Ingredient lists** | Not kept. Only which groups a label suggests asking about (FL-22, off) | **None exist.** Unknown stays unknown |
| **Raw nutrition values** | Dropped at once (FL-08) | Dropped at once. At most 24 hours would be allowed |
| **Daily or meal totals** | None (FL-08) | None (FL-08), although allowed |
| **Favorites, saved meals, recipes** | Kept until deleted | **No** (question 2) |
| **Own foods** | Not from a service | **Never made from one** |
| **Recents** | Read from logged meals | Read from logged meals, with the mark. No second copy. Never among the quick picks of "Add meal" |
| **Data download** | All of it | The person's own part. FatSecret's fields are withheld (question 3) |
| **Signed copy in the browser** | Ends after 24 hours | Ends after 24 hours |
| **List of restaurant brands** | None | Not used in V1. Otherwise at most 24 hours in memory |
| **Sign-in token** | None | In memory only, until its own end |

### Deleting, devices and the end of access

| Case | USDA | FatSecret |
|---|---|---|
| The person deletes a meal or the account | Their copy goes at once | Same |
| Same person, several devices | No limit | Allowed in writing |
| Search lists are deleted | No meal changes | There are none |
| **Access ends** | Nothing changes | **Open (question 1, FL-32).** Every such food is marked. "Retain" and "remove" are ready. Withdrawing, an outage or a move are **not** the end of the licence, and change no meal |
| Another country | No limit | Its own licence. Until then only people who live in the US |

**The permission is for logged meals, not for the catalogue.** Tried on 26 December: our database refuses a FatSecret food in the small list, in search lists, as a favorite and in a saved meal,
whatever the code does.

## Credit and notice

### FatSecret's credit

Its rules ask for the text below, **unchanged**, or one of its badges.

```html
<!-- Begin fatsecret Platform API HTML Attribution Snippet -->
<a href="https://platform.fatsecret.com">Powered by fatsecret Platform API</a>
<!-- End fatsecret Platform API HTML Attribution Snippet -->
```

| Where | Needed | For Bloat Buddy |
|---|---|---|
| Wherever its content is shown | Yes | Results, details, recents, meals, the day, the history, and reports that name such foods |
| In at least one place open without sign-in | Yes | For example the public page about how Bloat Buddy works |
| On our website | Yes | The start page or its footer |
| App stores | Yes, the phrase "Powered by fatsecret nutrition API" (www.fatsecret.com) in the description | Only if there is ever a store listing |
| After we stop using it | The terms ask to keep credit links | To check with a lawyer |

**Use the text, not the badge loaded from their server.** A picture from their address would tell them who opens the page.

### USDA's credit

"Food names and labels from USDA FoodData Central, public domain (CC0 1.0)." USDA asks for it. The app already shows one like it.

### The medical notice

FatSecret's condition: the app must say clearly that the information does not replace professional medical advice, evaluation or treatment. The app
already says it is a wellness tracker and gives no medical advice. **It does not yet say this in these terms.** Approved in principle (FL-29). These words still need a qualified review:

> Food information is general information. It is not a substitute for professional medical advice, evaluation or treatment.

Fixed wording like this belongs into `src/lib/wording.ts` in Phase 2, and only after that review and the founder's yes.

## Open Food Facts

| Topic | Finding |
|---|---|
| What it is | A volunteer-built database of packaged products, looked up by barcode |
| Access | No key for reading. Each app must identify itself with a name and contact |
| Limits | 15 product lookups and 10 searches a minute per IP address. Search as you type is not allowed. Calls from our server share one limit across all users, so a stored copy would be needed for real use |
| Licence | Database: ODbL. Contents: DbCL. Photos: CC BY-SA, and packaging artwork may have other owners |
| Commercial use | Allowed, with credit and share-alike |
| Accuracy | No guarantee, and not for medical purposes |

**Share-alike is the main risk.** If we mix this data with other food data and make the result public, we may have to
share the mixed database under the same licence. Keeping it in its own table, unmixed, lowers the risk. A lawyer
should confirm. The owner excluded this source on 10 Dec 2026 (D56).

## Restaurant chains: other routes

- Chipotle and McDonald's publish their own US nutrition calculators. Their terms for reuse in another app are **not
  verified**. Copying from them without permission is not planned.
- **An option with no outside data:** we write simple meal builders ourselves, for example a burrito bowl with rice,
  beans, protein, salsa, cheese and extras. The person ticks what they had. No nutrition, no copied menu. This fits the
  rule that people confirm ingredients, and gives the food-group answers the app needs. It does not list a chain's full
  menu.

## Checks still open

| # | Check | Needs |
|---|---|---|
| 1 | Branded food count, Chobani, and share of entries with ingredients | **Done** 23 Dec: [BENCHMARK.md](BENCHMARK.md) |
| 2 | FatSecret coverage of the four examples and of the largest US chains | **Done** 25 Dec: [BENCHMARK.md](BENCHMARK.md), Part 4 |
| 3 | FatSecret's written answer on storage and purpose | **Received** 24 Dec: [fatsecret-permission.md](fatsecret-permission.md). Nine more questions were sent. No answer yet (29 Dec) |
| 4 | Whether SR Legacy names restaurant chains | **Done** 23 Dec: yes, 17 found so far |
| 5 | Reuse terms of chain nutrition pages | Reading each chain's terms |
| 6 | Barcode scanning in iPhone and Android browsers | **Not needed for V1.** Future version |
| 7 | Database size against the current Supabase plan | **Done** 23 Dec: about 360 MB for everything, against 500 MB on the Free plan ([DATABASE.md](DATABASE.md)) |

## Sources

**USDA:** [API guide](https://fdc.nal.usda.gov/api-guide/) ·
[Downloads](https://fdc.nal.usda.gov/download-datasets) ·
[Data types](https://fdc.nal.usda.gov/data-documentation/) ·
[Branded Foods one-pager, Aug 2026](https://fdc.nal.usda.gov/docs/USDA_GBFPD_1-Pager_v6_August2026.pdf) ·
[Update log](https://fdc.nal.usda.gov/log/) ·
[Home page notice on Label Insight](https://fdc.nal.usda.gov/) ·
[Branded search page showing Lay's](https://fdc.nal.usda.gov/food-search?marketCountries=United+States%2CCanada%2CNew+Zealand&type=Branded) ·
[SR27 documentation](https://www.ars.usda.gov/ARSUserFiles/80400525/data/sr27/sr27_doc.pdf)

**FatSecret:** [Editions](https://platform.fatsecret.com/api-editions) ·
[Terms](https://platform.fatsecret.com/terms) ·
[Storable data](https://platform.fatsecret.com/docs/guides/storable-data) ·
[Attribution](https://platform.fatsecret.com/attribution) ·
[Data types](https://platform.fatsecret.com/docs/guides/data-types) ·
[Barcode lookup](https://platform.fatsecret.com/docs/v1/food.find_id_for_barcode) ·
[OAuth 2.0](https://platform.fatsecret.com/docs/guides/authentication/oauth2) ·
[Search, version 6](https://platform.fatsecret.com/docs/v6/foods.search) ·
[Food, version 6](https://platform.fatsecret.com/docs/v6/food.get) ·
[Error codes](https://platform.fatsecret.com/docs/guides/error-codes) ·
[Written permission](fatsecret-permission.md) · [Open questions](fatsecret-questions.md) ·
[Chipotle search, public site](https://foods.fatsecret.com/calories-nutrition/search?q=chipotle+mexican+grill&pg=1) ·
Burrito Bowl [910](https://foods.fatsecret.com/calories-nutrition/chipotle-mexican-grill/burrito-bowl) and
[710](https://mobile.fatsecret.com/calories-nutrition/chipotle-mexican-grill/burrito-bowl)

**Open Food Facts:** [API](https://openfoodfacts.github.io/openfoodfacts-server/api/) ·
[Terms](https://world.openfoodfacts.org/terms-of-use) · [Data](https://world.openfoodfacts.org/data)

**Chains:** [Chipotle calculator](https://www.chipotle.com/nutrition-calculator) ·
[McDonald's calculator](https://www.mcdonalds.com/us/en-us/about-our-food/nutrition-calculator.html)

Most provider pages were read on 22 and 23 Dec 2026, FatSecret's again on 25 Dec. Terms can change, so read them again before launch.
