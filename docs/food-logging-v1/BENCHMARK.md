# USDA search test: results

Run on 23 December 2026, 10:00 to 10:03 UTC, with the owner's USDA key. All searches were made up for this test. No
person's data was used. **FatSecret was not tested:** access is pending, so every FatSecret result is still open.

> **Added later on 23 December 2026:** the owner deferred barcodes to a future version (FL-05). The barcode results below
> are kept as a record. They are no longer a V1 target.

## Result in short

| Group | Searches | Right answer first | Right answer in top five | Target | Met? |
|---|---:|---:|---:|---:|---|
| Everyday foods | 25 | 21 (84%) | **24 (96%)** | 90% | Yes |
| Supermarket products | 35 | 18 (51%) | **27 (77%)** | 80% | No, just under |
| Restaurant items | 30 | 15 (50%) | **16 (53%)** | 80% | No |
| Real barcodes, as printed on the pack | 6 | 3 (50%) | **3 (50%)** | 80% | No |
| Same barcodes, after fixing the number format | 6 | 6 | **6 of 6** | 80% | Yes, but only six codes |
| Edge cases | 4 | | 3 behaved as expected | | |

- **Everyday foods are strong.** USDA can be the base for them.
- **National brands are strong: 25 of 27 in the top five.** Store brands are weak: 2 of 8.
- **Restaurants are the real gap.** Chipotle: 0 of 5. Starbucks cafe items: 0 of 3. McDonald's: 6 of 6, but most of
  those records are from a set that stopped in 2018.
- These figures describe 100 chosen searches. They are not a share of all US products.

## How it was scored

- The 100 searches and a pass rule for each were fixed before any result was seen. The mix is the handoff's: 25
  everyday, 35 supermarket, 30 restaurant (15 chains), 10 barcode and edge.
- Each search ran once with USDA's normal settings and 50 results. Everyday foods used the Foundation, FNDDS and
  SR Legacy sets; supermarket products used Branded; restaurant searches used all four.
- **Rule rank** is what the fixed rule gave. **Reviewed rank** is after reading the results by eye. The table above uses
  the reviewed rank. By the rule alone, the top-five figures are 23, 28 and 17 instead of 24, 27 and 16.
- The review changed 16 searches: 1, 7, 25, 27, 37, 38, 41, 43, 45, 60, 61, 62, 64, 65, 75 and 77. It made one search
  pass (25) and two fail (41 and 77). One person's reading, not a second reviewer's.
- Barcodes came from a different source, the public Open Food Facts search, so USDA was not checked against itself. They
  are widely scanned products, so real coverage is probably lower.

## Why products were missed

Eight supermarket searches failed. Five of the products **are in USDA** but its search ranked them badly. Three were not
found by any search tried.

| Search | In USDA? | What happened |
|---|---|---|
| Great Value whole milk | Yes | The name is only "WHOLE MILK"; the brand is in another field, so Great Value cereal and lemonade came first |
| Great Value creamy peanut butter | Yes, 14 records | Same cause |
| Oreo cookies original | Yes | Named "CHOCOLATE SANDWICH COOKIES". A European-label Oreo came second |
| Kirkland Signature protein bar | Yes, 2 records | Same cause as Great Value |
| Ben & Jerry's Half Baked | Yes, 5 records | Came ninth |
| Kirkland Signature almonds | Only Marcona almonds found | Plain almonds not found |
| Trader Joe's everything but the bagel seasoning | Not found | USDA has about 229 Trader Joe's records |
| Aldi Millville granola | Not found | Only 3 Millville records |

**What this means:** a better search over the same data could reach at most 32 of these 35 (91%). That is a ceiling, not
a measured result.

Asking USDA to match every word did not help. By the fixed rules, supermarket products fell from 28 to 24 in the top
five.

## Restaurants

| Chain | In top five | Chain | In top five | Chain | In top five |
|---|---|---|---|---|---|
| McDonald's | 6 of 6 | Subway | 1 of 1 | Chipotle | **0 of 5** |
| Wendy's | 2 of 2 | Burger King | 1 of 1 | Starbucks | **0 of 3** |
| Taco Bell | 2 of 3 | KFC | 1 of 1 | Panda Express | 0 of 1 |
| Chick-fil-A | 1 of 2 | Domino's | 1 of 1 | Popeyes | 0 of 1 |
| | | Pizza Hut | 1 of 1 | Five Guys, Dunkin | 0 of 1 each |

Chain items found by name in USDA's non-packaged sets:

| Chain | SR Legacy (final release 2018) | FNDDS (2021-2023) |
|---|---:|---:|
| McDonald's | 45 | 7 |
| KFC | 22 | 0 |
| Burger King | 18 | 7 |
| Pizza Hut | 18 | 0 |
| Wendy's | 13 | 0 |
| Popeyes | 13 | 0 |
| Subway | 11 | 0 |
| Taco Bell | 11 | 0 |
| Domino's | 10 | 0 |
| Chick-fil-A | 3 | 0 |
| Chipotle, Starbucks, Dunkin, Panda Express, Five Guys, Dairy Queen, Shake Shack, In-N-Out, Panera | 0 | 0 |

- **Old menus.** 14 of the 16 matches come from SR Legacy. Items may have changed or gone. The Crunchwrap, Popeyes
  chicken sandwich and Chick-fil-A nuggets were not found.
- **No ingredients.** None of the 16 matched chain records lists ingredients, so food groups stay unknown.
- **Supermarket look-alikes.** "Starbucks caffe latte" returns bottled shop drinks. "Chipotle guacamole" returns foods
  flavored with chipotle pepper. An app must not present these as the restaurant's item.
- **Generic stand-ins** exist for some: "Burrito bowl, chicken, with beans and rice", "Orange chicken", "Cheeseburger".

This corrects the first research pass, which said USDA had no restaurant chain source.

## Barcodes

USDA stores some codes with 12 digits and some with 14, and matches them exactly as stored.

| Product | 12 digits | 13 digits | 14 digits |
|---|---|---|---|
| Lay's Classic, Oreo, Doritos | Found | Not found | Not found |
| Chobani, Honey Nut Cheerios, Coca-Cola | Not found | Not found | Found |

Dropping the leading zero found none of the five codes that have one. The fix is to store every code as 14 digits and
convert each scan the same way.
An unknown code correctly returned nothing.

## Edge cases

| Test | Result |
|---|---|
| Unknown barcode | Correct: no result |
| Nonsense words | Correct: no result |
| UK product (Walkers ready salted crisps) | Not found, as expected, but 287,616 unrelated results came back instead of "not found" |
| Typing mistakes ("chobanni vanila") | **Failed.** USDA does not correct spelling |
| Service outage | Not tested. No outage happened and none was simulated |

## Variants, servings and ingredients

Measured on the 1,597 different packaged foods returned by the 35 supermarket searches. This is not a random sample.

| Field | Filled in |
|---|---:|
| Barcode, serving size, market country | 100% |
| Ingredients | 1,595 of 1,597 |
| Brand name | 94% |
| Household serving, such as "15 chips" | 91% |
| Package size | 73% |

- **Variants** are mostly present: flavors, fat levels and sizes are separate records.
- **Serving units are untidy:** grams appear as both "g" and "GRM", milliliters as "ml" and "MLT", and 26 records use mg
  or IU.
- **Everyday foods** have household portions such as "1 cup, cooked". So do the chain items: McDonald's fries list small,
  medium and large.
- **Age:** 549 records (34%) were last changed by the supplier in 2019 or earlier, and 80 have no date.

## Duplicates

- No barcode appeared twice.
- 171 names were shared by 463 records with the same brand, usually different pack sizes. "COOL RANCH FLAVORED TORTILLA
  CHIPS" appeared 13 times.
- 9 of the 35 supermarket searches showed the same name more than once in the top five. People could not tell them apart
  without the pack size, which is missing for 27%.

## Speed and limits

| Searches | Typical (median) | Slow (95th percentile) |
|---|---:|---:|
| All 100 | 0.65 s | 1.06 s |
| Everyday | 0.80 s | 1.11 s |
| Supermarket | 0.59 s | 0.82 s |
| Restaurant | 0.74 s | 0.87 s |
| Barcode | 0.20 s | 0.49 s |

- Measured one after another from one computer in one short session. A short barcode test ran at the same time at the
  start. Other places and times will differ.
- A little over 300 requests were used in total. None failed and none was refused for going over the limit.
- **Limit:** USDA's replies stated 3,600 requests an hour for this key. Its guide says 1,000 an hour per IP address.
  Plan for 1,000.
- Both the speed and the limit are too low for searching on every key press.

## Size of USDA's data on the test date

Packaged foods 434,125. SR Legacy 7,793. FNDDS 5,428. Foundation 424.

## Every search

"Rule rank" and "Reviewed rank" are explained above; "none" means no match in the first 50. "Portion" and "Ingredients"
say whether the matched record has them. Market is the US for every search except 99. Numbers link to USDA's public
record. USDA data is public domain (CC0).

### Everyday foods

| # | Search | Hits | Rule rank | Reviewed rank | Matched USDA record | Set | Portion | Ingredients | ms |
|---:|---|---:|---:|---:|---|---|---|---|---:|
| 1 | white rice cooked | 3,416 | 1 | 3 | [2708404](https://fdc.nal.usda.gov/food-details/2708404/nutrients) Rice, white, cooked, made with oil | FNDDS | Yes | No | 1106 |
| 2 | brown rice cooked | 2,860 | 1 | 1 | [2710789](https://fdc.nal.usda.gov/food-details/2710789/nutrients) Rice, brown, cooked, as ingredient | FNDDS | No | No | 668 |
| 3 | egg fried | 1,082 | 1 | 1 | [173423](https://fdc.nal.usda.gov/food-details/173423/nutrients) Egg, whole, cooked, fried | SR Legacy | Yes | No | 714 |
| 4 | egg boiled | 1,090 | 1 | 1 | [2707154](https://fdc.nal.usda.gov/food-details/2707154/nutrients) Egg, whole, boiled or poached | FNDDS | Yes | No | 739 |
| 5 | scrambled eggs | 666 | 1 | 1 | [172187](https://fdc.nal.usda.gov/food-details/172187/nutrients) Egg, whole, cooked, scrambled | SR Legacy | Yes | No | 704 |
| 6 | chicken breast grilled | 1,083 | 1 | 1 | [2705969](https://fdc.nal.usda.gov/food-details/2705969/nutrients) Chicken breast, grilled with sauce, skin eaten | FNDDS | Yes | No | 744 |
| 7 | chicken thigh roasted | 1,515 | 1 | 2 | [173625](https://fdc.nal.usda.gov/food-details/173625/nutrients) Chicken, broilers or fryers, thigh, meat and skin, cooked, roasted | SR Legacy | Yes | No | 820 |
| 8 | ground beef cooked | 3,184 | 1 | 1 | [169447](https://fdc.nal.usda.gov/food-details/169447/nutrients) Beef, ground, patties, frozen, cooked, broiled | SR Legacy | Yes | No | 1063 |
| 9 | broccoli steamed | 313 | 38 | 38 | [2709658](https://fdc.nal.usda.gov/food-details/2709658/nutrients) Broccoli, Chinese, cooked | FNDDS | Yes | No | 610 |
| 10 | carrots raw | 1,984 | 1 | 1 | [2709660](https://fdc.nal.usda.gov/food-details/2709660/nutrients) Carrots, raw | FNDDS | Yes | No | 800 |
| 11 | onion raw | 1,977 | 1 | 1 | [2709795](https://fdc.nal.usda.gov/food-details/2709795/nutrients) Onions, raw | FNDDS | Yes | No | 803 |
| 12 | spinach raw | 1,817 | 1 | 1 | [2709614](https://fdc.nal.usda.gov/food-details/2709614/nutrients) Spinach, raw | FNDDS | Yes | No | 580 |
| 13 | potato baked | 1,205 | 1 | 1 | [2709383](https://fdc.nal.usda.gov/food-details/2709383/nutrients) Potato, baked, NFS | FNDDS | Yes | No | 809 |
| 14 | banana raw | 1,776 | 1 | 1 | [2709224](https://fdc.nal.usda.gov/food-details/2709224/nutrients) Banana, raw | FNDDS | Yes | No | 728 |
| 15 | apple raw | 1,817 | 1 | 1 | [2709215](https://fdc.nal.usda.gov/food-details/2709215/nutrients) Apple, raw | FNDDS | Yes | No | 1085 |
| 16 | strawberries raw | 1,764 | 1 | 1 | [2709283](https://fdc.nal.usda.gov/food-details/2709283/nutrients) Strawberries, raw | FNDDS | Yes | No | 802 |
| 17 | avocado raw | 1,708 | 1 | 1 | [2709223](https://fdc.nal.usda.gov/food-details/2709223/nutrients) Avocado, raw | FNDDS | Yes | No | 816 |
| 18 | pasta cooked | 2,726 | 1 | 1 | [2708357](https://fdc.nal.usda.gov/food-details/2708357/nutrients) Pasta, cooked | FNDDS | Yes | No | 799 |
| 19 | whole wheat bread | 1,398 | 1 | 1 | [2707709](https://fdc.nal.usda.gov/food-details/2707709/nutrients) Bread, whole wheat | FNDDS | Yes | No | 812 |
| 20 | white bread | 1,238 | 1 | 1 | [2707598](https://fdc.nal.usda.gov/food-details/2707598/nutrients) Bread, white | FNDDS | Yes | No | 809 |
| 21 | whole milk | 1,098 | 1 | 1 | [2705385](https://fdc.nal.usda.gov/food-details/2705385/nutrients) Milk, whole | FNDDS | Yes | No | 1693 |
| 22 | cheddar cheese | 1,089 | 1 | 1 | [2705709](https://fdc.nal.usda.gov/food-details/2705709/nutrients) Cheese, Cheddar | FNDDS | Yes | No | 802 |
| 23 | plain yogurt | 435 | 1 | 1 | [2647437](https://fdc.nal.usda.gov/food-details/2647437/nutrients) Yogurt, plain, nonfat | Foundation | Yes | No | 644 |
| 24 | black beans cooked | 2,716 | 1 | 1 | [175237](https://fdc.nal.usda.gov/food-details/175237/nutrients) Beans, black, mature seeds, cooked, boiled, with salt | SR Legacy | Yes | No | 416 |
| 25 | oatmeal cooked | 2,423 | none | 2 | [2708380](https://fdc.nal.usda.gov/food-details/2708380/nutrients) Oatmeal, NFS | FNDDS | Yes | No | 643 |

### Supermarket products

| # | Search | Hits | Rule rank | Reviewed rank | Matched USDA record | Set | Portion | Ingredients | ms |
|---:|---|---:|---:|---:|---|---|---|---|---:|
| 26 | Chobani plain greek yogurt | 24,390 | 1 | 1 | [2755534](https://fdc.nal.usda.gov/food-details/2755534/nutrients) Chobani Plain Low- Fat Greek Yogurt (Chobani) | Branded | Yes | Yes | 564 |
| 27 | Chobani vanilla greek yogurt | 54,286 | 1 | 2 | [2757738](https://fdc.nal.usda.gov/food-details/2757738/nutrients) Chobani Vanilla Blended Non- Fat Greek Yogurt (Chobani) | Branded | Yes | Yes | 418 |
| 28 | Chobani strawberry greek yogurt | 35,240 | 1 | 1 | [2756974](https://fdc.nal.usda.gov/food-details/2756974/nutrients) Chobani Strawberry on the Bottom Non- Fat Greek Yogurt (Chobani) | Branded | Yes | Yes | 514 |
| 29 | Fage total 0% plain yogurt | 24,303 | 1 | 1 | [2756888](https://fdc.nal.usda.gov/food-details/2756888/nutrients) Fage Total 0% Nonfat Greek Strained Yogurt (Fage) | Branded | Yes | Yes | 483 |
| 30 | Fage total 5% plain yogurt | 72,342 | 1 | 1 | [2756936](https://fdc.nal.usda.gov/food-details/2756936/nutrients) Fage Total 5% Greek Strained Yogurt (Fage) | Branded | Yes | Yes | 531 |
| 31 | Oikos triple zero vanilla yogurt | 55,978 | 3 | 3 | [2756948](https://fdc.nal.usda.gov/food-details/2756948/nutrients) Dannon Oikos Triple Zero Greek Vanilla - 5.3oz / 4pk (Dannon) | Branded | Yes | Yes | 617 |
| 32 | Yoplait original strawberry yogurt | 46,833 | 1 | 1 | [2233965](https://fdc.nal.usda.gov/food-details/2233965/nutrients) Yoplait Original Strawberry Low Fat Yogurt (Yoplait) | Branded | Yes | Yes | 612 |
| 33 | Lay's classic potato chips | 54,591 | 1 | 1 | [1633665](https://fdc.nal.usda.gov/food-details/1633665/nutrients) LAY'S, CLASSIC POTATO CHIPS (LAY'S) | Branded | Yes | Yes | 610 |
| 34 | Lay's barbecue potato chips | 51,190 | 1 | 1 | [1635705](https://fdc.nal.usda.gov/food-details/1635705/nutrients) LAY'S, POTATO CHIPS, BARBECUE, BARBECUE (LAY'S) | Branded | Yes | Yes | 574 |
| 35 | Doritos nacho cheese | 59,808 | 1 | 1 | [1629973](https://fdc.nal.usda.gov/food-details/1629973/nutrients) DORITOS, TORTILLA CHIPS, NACHO CHEESE, NACHO CHEESE (DORITOS) | Branded | Yes | Yes | 610 |
| 36 | Doritos cool ranch | 3,789 | 1 | 1 | [1633766](https://fdc.nal.usda.gov/food-details/1633766/nutrients) DORITOS, TORTILLA CHIPS, COOL RANCH, COOL RANCH (DORITOS) | Branded | Yes | Yes | 818 |
| 37 | Cheetos crunchy | 3,431 | 3 | 4 | [1633683](https://fdc.nal.usda.gov/food-details/1633683/nutrients) CHEETOS, CHESTER CHEETAH, CRUNCHY SNACKS, CHEESE, CHEESE (CHEETOS) | Branded | Yes | Yes | 555 |
| 38 | Cheetos flamin hot | 10,202 | 1 | 3 | [1458260](https://fdc.nal.usda.gov/food-details/1458260/nutrients) Cheetos Crunchy Flamin' Hot 2.375 Ounce Plastic Bag (Cheetos) | Branded | Yes | Yes | 557 |
| 39 | Pringles original | 13,299 | 1 | 1 | [2242656](https://fdc.nal.usda.gov/food-details/2242656/nutrients) PRINGLES, POTATO CRISPS, ORIGINAL, ORIGINAL (PRINGLES) | Branded | Yes | Yes | 710 |
| 40 | Ruffles original potato chips | 60,707 | 1 | 1 | [1629965](https://fdc.nal.usda.gov/food-details/1629965/nutrients) RUFFLES, POTATO CHIPS, ORIGINAL, ORIGINAL (RUFFLES) | Branded | Yes | Yes | 576 |
| 41 | Oreo cookies original | 35,982 | 1 | none |  |  |  |  | 613 |
| 42 | Oreo double stuf | 5,388 | 1 | 1 | [2107905](https://fdc.nal.usda.gov/food-details/2107905/nutrients) NABISCO, OREO, DOUBLE STUF SANDWICH COOKIES (NABISCO) | Branded | Yes | Yes | 560 |
| 43 | Nature Valley oats n honey granola bars | 228,896 | 1 | 2 | [2770747](https://fdc.nal.usda.gov/food-details/2770747/nutrients) Nature Valley Crunchy Oats 'n Honey Granola Bar (Nature Valley) | Branded | Yes | Yes | 598 |
| 44 | Cheerios original cereal | 24,056 | 1 | 1 | [2777025](https://fdc.nal.usda.gov/food-details/2777025/nutrients) Cheerios Cereal (Cheerios) | Branded | Yes | Yes | 709 |
| 45 | Honey Nut Cheerios | 33,153 | 1 | 2 | [610432](https://fdc.nal.usda.gov/food-details/610432/nutrients) Honey Nut Cheerios Cereal | Branded | Yes | Yes | 1187 |
| 46 | Coca-Cola classic can | 29,654 | 1 | 1 | [2678649](https://fdc.nal.usda.gov/food-details/2678649/nutrients) COCA-COLA, COLA (COCA-COLA) | Branded | Yes | Yes | 645 |
| 47 | Diet Coke | 1,457 | 1 | 1 | [2742339](https://fdc.nal.usda.gov/food-details/2742339/nutrients) Diet Coke Bottle, 1.25 Liters (Coca-Cola light/diet Coke) | Branded | Yes | Yes | 687 |
| 48 | Pepsi cola | 2,915 | 3 | 3 | [1460452](https://fdc.nal.usda.gov/food-details/1460452/nutrients) Pepsi Cola 12 Fluid Ounce Aluminum Can (Pepsi) | Branded | Yes | Yes | 547 |
| 49 | Gatorade lemon lime | 40,561 | 3 | 3 | [1457840](https://fdc.nal.usda.gov/food-details/1457840/nutrients) Gatorade Lemon Lime 64 Fluid Ounce Plastic Bottle (Gatorade) | Branded | Yes | Yes | 602 |
| 50 | Great Value whole milk | 168,727 | none | none |  |  |  |  | 592 |
| 51 | Great Value creamy peanut butter | 93,109 | none | none |  |  |  |  | 634 |
| 52 | Kroger cheddar cheese | 64,862 | 1 | 1 | [2035925](https://fdc.nal.usda.gov/food-details/2035925/nutrients) KROGER, MEDIUM CHEDDAR CHEESE (KROGER) | Branded | Yes | Yes | 568 |
| 53 | Trader Joe's hummus | 2,671 | 1 | 1 | [1866504](https://fdc.nal.usda.gov/food-details/1866504/nutrients) TRADER JOE'S, EDAMAME HUMMUS (TRADER JOE'S) | Branded | Yes | Yes | 550 |
| 54 | Trader Joe's everything but the bagel seasoning | 32,928 | none | none |  |  |  |  | 215 |
| 55 | Kirkland Signature almonds | 26,076 | none | none |  |  |  |  | 620 |
| 56 | Kirkland Signature protein bar | 58,831 | none | none |  |  |  |  | 712 |
| 57 | Aldi Millville granola | 10,733 | none | none |  |  |  |  | 498 |
| 58 | Ben & Jerry's Half Baked | 48,000 | 9 | 9 | [2581220](https://fdc.nal.usda.gov/food-details/2581220/nutrients) HALF BAKED A MIXTURE OF CHOCOLATE CHIP COOKIE DOUGH & FUDGE BROWNIES C (BEN & JERRY'S) | Branded | Yes | Yes | 560 |
| 59 | Heinz tomato ketchup | 47,785 | 1 | 1 | [1624854](https://fdc.nal.usda.gov/food-details/1624854/nutrients) HEINZ, TOMATO KETCHUP (HEINZ) | Branded | Yes | Yes | 410 |
| 60 | Jif creamy peanut butter | 86,065 | 1 | 2 | [2794975](https://fdc.nal.usda.gov/food-details/2794975/nutrients) Jif 12 Ounce Creamy Peanut Butter Each (Jif) | Branded | Yes | Yes | 629 |

### Restaurant items

| # | Search | Hits | Rule rank | Reviewed rank | Matched USDA record | Set | Portion | Ingredients | ms |
|---:|---|---:|---:|---:|---|---|---|---|---:|
| 61 | Chipotle chicken burrito bowl | 26,874 | 20 | none |  |  |  |  | 666 |
| 62 | Chipotle chicken burrito | 23,411 | 7 | none |  |  |  |  | 766 |
| 63 | Chipotle steak burrito bowl | 11,136 | none | none |  |  |  |  | 733 |
| 64 | Chipotle guacamole | 3,948 | 6 | none |  |  |  |  | 602 |
| 65 | Chipotle cilantro lime rice | 56,220 | 19 | none |  |  |  |  | 615 |
| 66 | McDonald's Big Mac | 4,548 | 1 | 1 | [2706916](https://fdc.nal.usda.gov/food-details/2706916/nutrients) Big Mac (McDonalds) | FNDDS | Yes | No | 804 |
| 67 | McDonald's Quarter Pounder with cheese | 60,980 | 1 | 1 | [170719](https://fdc.nal.usda.gov/food-details/170719/nutrients) McDONALD'S, QUARTER POUNDER with Cheese | SR Legacy | Yes | No | 1224 |
| 68 | McDonald's Chicken McNuggets | 19,897 | 1 | 1 | [173297](https://fdc.nal.usda.gov/food-details/173297/nutrients) McDONALD'S, Chicken McNUGGETS | SR Legacy | Yes | No | 732 |
| 69 | McDonald's medium french fries | 13,673 | 1 | 1 | [170721](https://fdc.nal.usda.gov/food-details/170721/nutrients) McDONALD'S, french fries | SR Legacy | Yes | No | 749 |
| 70 | McDonald's McFlurry Oreo | 762 | 1 | 1 | [173304](https://fdc.nal.usda.gov/food-details/173304/nutrients) McDONALD'S, McFLURRY with OREO cookies | SR Legacy | Yes | No | 738 |
| 71 | McDonald's Egg McMuffin | 49,424 | 1 | 1 | [173307](https://fdc.nal.usda.gov/food-details/173307/nutrients) McDONALD'S, Egg McMUFFIN | SR Legacy | Yes | No | 817 |
| 72 | Chick-fil-A chicken sandwich | 27,216 | 1 | 1 | [170790](https://fdc.nal.usda.gov/food-details/170790/nutrients) CHICK-FIL-A, chicken sandwich | SR Legacy | Yes | No | 660 |
| 73 | Chick-fil-A nuggets | 1,936 | none | none |  |  |  |  | 723 |
| 74 | Taco Bell Crunchwrap Supreme | 16,931 | none | none |  |  |  |  | 817 |
| 75 | Taco Bell crunchy taco | 19,434 | 3 | 4 | [170332](https://fdc.nal.usda.gov/food-details/170332/nutrients) TACO BELL, Original Taco with beef, cheese and lettuce | SR Legacy | Yes | No | 866 |
| 76 | Taco Bell bean burrito | 54,241 | 1 | 1 | [170734](https://fdc.nal.usda.gov/food-details/170734/nutrients) TACO BELL, Bean Burrito | SR Legacy | Yes | No | 824 |
| 77 | Starbucks caffe latte grande | 1,946 | 1 | none |  |  |  |  | 650 |
| 78 | Starbucks caramel frappuccino | 39,054 | none | none |  |  |  |  | 424 |
| 79 | Starbucks egg bites | 53,270 | none | none |  |  |  |  | 413 |
| 80 | Wendy's Dave's Single | 1,341 | 1 | 1 | [170772](https://fdc.nal.usda.gov/food-details/170772/nutrients) WENDY'S, DAVE'S Hot 'N Juicy 1/4 LB, single | SR Legacy | Yes | No | 743 |
| 81 | Wendy's Frosty chocolate | 47,598 | 1 | 1 | [170326](https://fdc.nal.usda.gov/food-details/170326/nutrients) WENDY'S, Frosty Dairy Dessert | SR Legacy | Yes | No | 486 |
| 82 | Subway 6 inch turkey breast sub | 54,030 | 1 | 1 | [170711](https://fdc.nal.usda.gov/food-details/170711/nutrients) SUBWAY, turkey breast sub on white bread with lettuce and tomato | SR Legacy | Yes | No | 788 |
| 83 | Panda Express orange chicken | 33,291 | none | none |  |  |  |  | 724 |
| 84 | Burger King Whopper | 3,458 | 1 | 1 | [2706931](https://fdc.nal.usda.gov/food-details/2706931/nutrients) Whopper (Burger King) | FNDDS | Yes | No | 754 |
| 85 | Popeyes chicken sandwich | 26,514 | none | none |  |  |  |  | 325 |
| 86 | KFC original recipe chicken breast | 35,384 | 1 | 1 | [170744](https://fdc.nal.usda.gov/food-details/170744/nutrients) KFC, Fried Chicken, ORIGINAL RECIPE, Breast, meat and skin with breadi | SR Legacy | Yes | No | 774 |
| 87 | Five Guys cheeseburger | 1,162 | none | none |  |  |  |  | 731 |
| 88 | Domino's pepperoni pizza | 14,941 | 1 | 1 | [170370](https://fdc.nal.usda.gov/food-details/170370/nutrients) DOMINO'S 14" Pepperoni Pizza, Crunchy Thin Crust | SR Legacy | Yes | No | 753 |
| 89 | Pizza Hut pan pizza cheese | 65,429 | 1 | 1 | [172041](https://fdc.nal.usda.gov/food-details/172041/nutrients) PIZZA HUT 12" Cheese Pizza, Pan Crust | SR Legacy | Yes | No | 827 |
| 90 | Dunkin glazed donut | 12,358 | none | none |  |  |  |  | 383 |

### Barcodes

Lookup exactly as printed (12 digits). See "Barcodes" above for the other formats.

| # | Search | Hits | Rule rank | Reviewed rank | Matched USDA record | Set | Portion | Ingredients | ms |
|---:|---|---:|---:|---:|---|---|---|---|---:|
| 91 | 894700010137 (Chobani plain nonfat 32 oz) | 0 | none | none |  |  |  |  | 188 |
| 92 | 028400199148 (Lay's Classic 8 oz) | 1 | 1 | 1 | [2632274](https://fdc.nal.usda.gov/food-details/2632274/nutrients) CLASSIC POTATO CHIPS, CLASSIC (LAY'S) | Branded | Yes | Yes | 187 |
| 93 | 044000060237 (Oreo 18.12 oz) | 1 | 1 | 1 | [2655823](https://fdc.nal.usda.gov/food-details/2655823/nutrients) CHOCOLATE SANDWICH COOKIES, CHOCOLATE (OREO) | Branded | Yes | Yes | 195 |
| 94 | 016000124950 (Honey Nut Cheerios 27.2 oz) | 0 | none | none |  |  |  |  | 487 |
| 95 | 049000028904 (Coca-Cola 12 x 12 fl oz) | 0 | none | none |  |  |  |  | 185 |
| 96 | 028400516464 (Doritos Nacho Cheese 9.25 oz) | 1 | 1 | 1 | [2672123](https://fdc.nal.usda.gov/food-details/2672123/nutrients) NACHO CHEESE TORTILLA CHIPS, NACHO CHEESE (DORITOS) | Branded | Yes | Yes | 197 |

### Edge cases

| # | Search | Hits | Rule rank | Reviewed rank | Matched USDA record | Set | Portion | Ingredients | ms |
|---:|---|---:|---:|---:|---|---|---|---|---:|
| 97 | 200000000004 (Unknown barcode (GS1 in-store prefix 2, never a national | 0 | none | none |  |  |  |  | 198 |
| 98 | chobanni vanila yogurt (Two typing mistakes) | 22,912 | none | none |  |  |  |  | 427 |
| 99 | Walkers ready salted crisps (UK product, wrong region) | 287,616 | none | none |  |  |  |  | 864 |
| 100 | zzqxv blorptart (Nonsense, no match expected) | 0 | none | none |  |  |  |  | 184 |

## Pending

| Test | Waits for |
|---|---|
| 93 of the same searches on FatSecret, above all the 14 restaurant misses. The seven barcode searches are left out (FL-05) | FatSecret approval |
| More searches, up to 500 before launch, without barcodes | Phase 2, not approved |
| More barcodes, including less common products | A future version (FL-05) |
| Search quality of our own index | Phase 2, not approved |

The test script and USDA's raw replies are kept outside this repository. The key is in neither.
