# Food data sources: what is known and what is not

Updated 23 December 2026, from official pages, live counts and the USDA search test ([BENCHMARK.md](BENCHMARK.md)). Licence notes are a plain reading, not legal advice.
"Not verified" means nobody has checked it yet.

**Barcodes are not in V1** (owner, 23 Dec 2026, FL-05). Barcode facts below are kept for a future version.

**Since Prompt C.1:** USDA is used live, with a cache of our own (FL-19). The design is in [CATALOGUE.md](CATALOGUE.md), and the comparison in
[BENCHMARK.md](BENCHMARK.md), Part 2.

## Short answer

**No single source covers V1.**

| Need | USDA FoodData Central | FatSecret | Open Food Facts |
|---|---|---|---|
| Everyday foods | Yes | Yes | Weak: it is a packaged-product database |
| Supermarket brands | Yes | Yes | Yes |
| Restaurant chains | Partly: 227 items from 17 chains, 213 of them from 2018. No Chipotle or Starbucks menu | **Yes, the only one of the three with a restaurant brand type** | Hardly any |
| Ingredient lists | **Yes, for branded foods** | None found in the pages read | Yes, where volunteers added them |
| Barcode lookup (future version) | Yes, but only after converting the number format | Only on Premier or Premier Free | Yes |
| May we keep the data? | **Yes, freely** | **Only ID numbers; the rest for 24 hours,** unless it gives written permission | Yes, with share-alike duties |
| Cost | Free | Free tiers, then a quote | Free |

**Decided (FL-19):** USDA is searched live, and we keep a small list and a cache. Open Food Facts is out of V1: its only
proposed use was barcodes. Do not build on FatSecret until it agrees in writing to storage and to
this kind of app. Restaurant chains remain the hardest need.

## How this compares with the handoff

The handoff ([PLAN.md](PLAN.md), section 3) and this research were written separately and agree on the main points.

| Source | Handoff | This research |
|---|---|---|
| USDA | Selected core, once the scope is approved | Same |
| FatSecret | Conditional: US restaurants, only with confirmed access and storage rights | Same. One more risk: its terms forbid health advice (FL-15) |
| Open Food Facts | Conditional, after a licence review | Not in V1, since barcodes are deferred. Later: the same, kept apart from other data |
| UK CoFID and France Ciqual | Later, with those countries | Not researched yet |
| Restaurants' own menus | To check gaps only, no bulk copying | Same. Reuse terms not read yet |

**The USDA part of the 100-search test is done** ([BENCHMARK.md](BENCHMARK.md)). The FatSecret part waits for access. The Open
Food Facts counts below are first impressions, not test results.

## Coverage checked against the named examples

| Example | USDA | FatSecret | Open Food Facts (US products) |
|---|---|---|---|
| Chobani | About 400 records. Plain, vanilla and strawberry found | Not verified | At least 150 (the number with ingredients filled in; the full count returned an error) |
| Lay's | Classic and barbecue found first in the test | Not verified | 552, of which 388 have ingredients filled in |
| Chipotle | **None.** 0 of 5 searches | On its public website, including single parts such as rice, beans, guacamole and tortilla. Not checked through the API | 5 |
| McDonald's | 52 items, 45 of them from 2018. 6 of 6 searches | Not verified | 13 |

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
| Updates | Packaged foods monthly in the API. A record gets a new number whenever its data changes, so a cached record stays true to its number |
| Better questions | Marking each word as required (`+word`) finds store brands that the normal search buries. Described on USDA's help page for its website, not in the API guide |
| Keeping copies | Nothing on its pages forbids storing or caching. The data is CC0, and "no permission is needed" |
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

| Topic | Basic | Premier Free | Premier |
|---|---|---|---|
| Price | Free | Free, after they verify you | By quote |
| Who | Anyone | Start-ups under US$1M revenue **and** under US$1M raised, non-profits, students | Businesses |
| Calls | 5,000 a day | Unlimited | Unlimited |
| Data | US, English | US, English | 62+ countries |
| Barcode and autocomplete | No | Yes | Yes |
| Credit shown in the app | Required | Required | Not required |

**Three problems to solve before choosing it**

1. **Storage.** Only listed ID numbers may be kept for good, such as the food ID and serving ID. Everything else must go
   or be fetched again within 24 hours. The food's *name* is not on the list. Our meals, history, reports and data
   download all keep the name. The plan table mentions custom storage permission for Premier Free, and staff say many
   clients have it, so ask: [fatsecret-questions.md](fatsecret-questions.md).
2. **Purpose.** The terms forbid using it to give diet, nutrition or health advice or diagnosis. Bloat Buddy says it does
   neither, but it links food to symptoms. Ask FatSecret in writing.
3. **It can end.** They may stop access at any time, and stored content must then be removed.

**Quality.** Its public pages gave two different figures for the same item, "Burrito Bowl" from Chipotle (910 and 710
calories), and marked another Chipotle bowl as outdated. Restaurant entries need a date and a check.

**Custom meals.** Chipotle parts appear as separate foods, which suits build-your-own meals. Coverage of other chains is
not verified. No ingredient list was found in the pages read, so a restaurant meal would still leave food groups
unknown until the person answers.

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
| 2 | FatSecret coverage of the four examples and of the largest US chains | FatSecret approval, applied for (tracker task P08) |
| 3 | FatSecret's written answer on storage and purpose | Owner sends the question (FL-15) |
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
[Storage questions and draft message](fatsecret-questions.md) ·
[Chipotle search, public site](https://foods.fatsecret.com/calories-nutrition/search?q=chipotle+mexican+grill&pg=1) ·
Burrito Bowl [910](https://foods.fatsecret.com/calories-nutrition/chipotle-mexican-grill/burrito-bowl) and
[710](https://mobile.fatsecret.com/calories-nutrition/chipotle-mexican-grill/burrito-bowl)

**Open Food Facts:** [API](https://openfoodfacts.github.io/openfoodfacts-server/api/) ·
[Terms](https://world.openfoodfacts.org/terms-of-use) · [Data](https://world.openfoodfacts.org/data)

**Chains:** [Chipotle calculator](https://www.chipotle.com/nutrition-calculator) ·
[McDonald's calculator](https://www.mcdonalds.com/us/en-us/about-our-food/nutrition-calculator.html)

Most provider pages were read as stored copies dated 22 or 23 Dec 2026. Terms can change, so read them again before
signing up.
