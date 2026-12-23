# USDA search test: results

Run on 23 December 2026, 10:00 to 10:03 UTC, with the owner's USDA key. All searches were made up for this test. No
person's data was used. **FatSecret was not tested:** access is pending, so every FatSecret result is still open.

> **Added later on 23 December 2026:** the owner deferred barcodes to a future version (FL-05). The barcode results below
> are kept as a record. They are no longer a V1 target.

> **Part 2 was added on 23 December 2026 (Prompt C.1).** It compares USDA direct, our own copy, and a hybrid. Part 1 below is
> unchanged.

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

---

# Part 2: three ways to search, compared

Run on 23 December 2026, 22:46 to about 22:55 UTC, for Prompt C.1. Made-up food searches only. FatSecret was not tested.
**"Measured" means a real answer from USDA or from a test database. "Estimate" means a calculation from assumptions.**

## Answer in short

| Question | 1. USDA direct | 2. Our own small copy only | 3. Hybrid |
|---|---|---|---|
| Right packaged food in the top five (55 new searches) | 65% as it is; 95% with a better question | 2% | 93% by rule, **91% read by eye** |
| Right everyday food in the top five (25) | 92% to 96% | 92% | 100% by rule, **96% by eye** |
| Right restaurant item in the top five (20) | 45% to 50% | 40% | 50% by rule, **35% by eye** |
| First answer appears | About 0.6 s | A few milliseconds, plus the network | A few milliseconds, then about 0.6 s for the wider search |
| Works when USDA is down | No | Yes | Yes, with fewer foods |
| Busiest-hour USDA requests, 1,000 daily users (estimate) | About 440 | 0 | About 160 |
| Database space | None | About 2 MB | About 40 MB |

**The hybrid is the best of the three.** It finds packaged foods about as well as USDA direct, answers everyday foods at once,
keeps working without USDA, and cuts requests by about two thirds. **None of the three solves restaurants.**

## What was compared

| Option | What it means here |
|---|---|
| 1a. USDA as it is | The typed words sent unchanged, in USDA's own order. The same method as Part 1 |
| 1b. USDA, better question | Every important word marked as required, then ordered by our own rules. If fewer than five come back, one looser second try |
| 2. Our own small copy | The app's 5,212 everyday names, plus 227 chain items that USDA holds. No cache |
| 3. Hybrid | Option 2, plus option 1b for packaged foods, merged and grouped |

**The finding that matters most:** marking each word as required (`+great +value +whole +milk`) brings back store-brand foods
that USDA's normal search buries. USDA's help page describes this for its website. Its API guide does not mention it, so it
could change. A test must watch for that.

## How it was kept fair

1. The method was adjusted using only the 90 text searches of Part 1.
2. It was then frozen, with 100 **new** searches and a pass rule for each. File fingerprints (SHA-256) were recorded:
   method `eb00d521…`, searches `c6fdd14a…`.
3. The new searches were run once. Nothing was adjusted afterwards.
4. The rule was then checked by eye for the hybrid. The by-eye figures are stricter, and are the ones to quote. The other
   columns are by rule only, so compare columns with "3. Hybrid", not with the last one.

One person wrote and read these searches. They are 100 examples, not a share of all US foods.

## Results on the 100 new searches (measured)

Each cell shows: right answer first / right answer in the top five.

| Group | Searches | 1a. USDA as it is | 1b. USDA, better question | 2. Our small copy only | 3. Hybrid | 3. Hybrid, read by eye |
|---|---:|---:|---:|---:|---:|---:|
| Everyday foods | 25 | 21 / 23 | 22 / 24 | 21 / 23 | 24 / 25 | **19 / 24** (96%) |
| National brands | 40 | 21 / 32 | 39 / 40 | 1 / 1 | 39 / 40 | **35 / 39** (98%) |
| Store brands | 15 | 4 / 4 | 11 / 12 | 0 / 0 | 10 / 11 | **10 / 11** (73%) |
| Restaurant items | 20 | 8 / 9 | 10 / 10 | 8 / 8 | 10 / 10 | **7 / 7** (35%) |

- **Packaged foods together:** 50 of 55 in the top five by eye. The target is 80%.
- **Store brands** improved from 4 to 11 of 15 by rule, but stay the weaker group. Three were not found by any method: Kirkland olive oil, and
  Trader Joe's orange chicken and cauliflower gnocchi.
- **Repeated names:** the same name and brand appeared twice in the top five in 13 of 55 packaged-food searches with 1a,
  and in none with the hybrid.
- **A weakness to fix:** for plain foods such as "tofu" or "quinoa cooked", packaged products can come above the everyday
  food. Everyday foods should come first when no brand is typed. This was seen after the freeze, so it is not in the figures.

On the 90 old searches the same method scored 33 of 35 for packaged foods by rule, against 28 before. It was adjusted on
those, so this is **not** proof.

### Restaurants

- Our copy covers 227 items from 17 chains, 213 of them from USDA's 2018 set. **Part 1 counted 178 from the 10 chains it
  had found.** Seven more chains turned up: Applebee's, Denny's, Cracker Barrel, Little Caesars, Olive Garden, Papa John's and
  Arby's.
- Nothing was found for Chipotle, Panera, Starbucks or Dunkin cafe menus. The rule counted a Panera grocery soup and a bottled
  Dunkin coffee as right. By eye they are not the restaurant's item.
- Newer items are missing even for covered chains: Baconator, Chicken Fries, chicken quesadilla and waffle fries.

## Speed (measured from one computer)

| What | Middle (P50) | Slow (P95) |
|---|---:|---:|
| 1a. USDA as it is, 100 searches | 622 ms | 939 ms |
| 1b. USDA, better question, with second try | 580 ms | 1,134 ms |
| 3. Hybrid's live part, with second try | 573 ms | 938 ms |
| One USDA request of the hybrid's kind | 512 ms | 744 ms |
| The same 20 searches again, straight after | 506 ms | 704 ms |
| 10 requests at once | 596 ms | 823 ms |
| 20 requests at once | 842 ms | 1,031 ms |
| **Warm:** own search over 50,000 cached foods, in memory | 1.4 ms | 4.3 ms |
| **Warm:** a cached answer, in memory | 1.1 ms | 1.7 ms |

- USDA is not faster the second time, so our cache is what makes repeats quick.
- **The warm figures leave out** the network between Vercel and Supabase, the sign-in check and the phone. A real warm answer
  will probably take 50 to 200 ms. That is an estimate.

## Reliability and limits

| Topic | Finding |
|---|---|
| Failures | 2 of 664 requests failed, both with error 503. One cost the hybrid a right answer ("365 organic almond butter") |
| USDA's stated limit | 1,000 requests an hour per IP address, then the key is blocked for an hour. Its gateway's manual says per key |
| Limit seen in replies | 3,600 an hour. Not promised anywhere, so the plan uses 1,000 |
| Vercel's outgoing addresses | They change and are shared. Whether USDA would count us alone is unknown. Fixed ones cost $100 a month per project on Pro |
| Higher limit | USDA invites people to ask |
| USDA down | Not seen beyond the two errors. The pause and fallback rules were tested only inside a test database |

## Requests for one food search

A simulation of typing 190 test searches, five times each. The typing speed is an assumption (about 280 ms between letters).

| When the wider search starts | USDA requests per search |
|---|---:|
| Every 250 ms pause, as today's suggestions do | 15.2 |
| Pause of 600 ms, at least 3 letters | 3.6 |
| The same, only when our copy is not enough | 3.0 |
| **Only when the person asks (button or Enter), and our copy is not enough** | **0.9** |

A second try was needed for 21 of 100 live searches (measured), so each live search costs 1.21 requests.
Our copy was enough for 53 of the 190.

## 100, 1,000 and 10,000 active users (estimate)

There is no usage data for this feature. Assumptions: each active user makes 1.2 (low), 2.4 (middle) or 5 (high) food
searches a day, beyond recents and favorites; our copy answers 25%; the busiest hour holds 15% of the day; the cache holds
50,000 foods for up to 7 days; some foods are searched far more than others.

| Daily active users | Case | Busiest hour, USDA direct on request | Busiest hour, USDA direct while typing | Busiest hour, hybrid | Answered from cache |
|---:|---|---:|---:|---:|---:|
| 100 | Middle (low to high) | 44 (22 to 91) | 131 | **22** (9 to 52) | 32% |
| 1,000 | Middle (low to high) | 436 (218 to 908) | 1,310 | **158** (55 to 470) | 52% |
| 10,000 | Middle (low to high) | 4,356 (2,178 to 9,075) | 13,104 | **1,540** (413 to 4,679) | 53% |

**Reading it against a safe 900 an hour:**

- Direct search would pass the limit at about 2,000 daily users, or about 700 if it searched while typing.
- **The hybrid lasts to roughly 5,800 daily users**, and to about 1,900 in the high case.
- At 10,000 users it needs a higher USDA limit or a bigger cache. With 200,000 foods, cached answers rise to about 72%.
- Keeping answers for 7 or for 30 days made almost no difference, so 7 is enough. USDA updates packaged foods monthly.

### Space and infrastructure

| Item | Size or need |
|---|---|
| Small everyday list with its indexes | 1.9 MB (measured) |
| 50,000 cached foods with indexes | 32.4 MB (measured) |
| 3,125 cached searches | 3.4 MB (measured) |
| **Total, with a quarter spare** | **About 50 MB of the Free plan's 500 MB** |
| 200,000 cached foods | About 130 MB (estimate) |
| New paid services | None at the start |

## Freshness

- USDA gives a record a new number whenever its data changes. So a cached record never becomes wrong. It can only be
  replaced by a newer one.
- What can go stale is a cached **search**. After 7 days it is asked again.
- A saved meal keeps its own copy, whatever happens to the cache.

## Typing mistakes (measured, small)

USDA does not correct spelling: of 20 misspelled searches, most found nothing useful. A small helper that compares each word
with a list of food and brand words fixed 20 of 20. **The list already held the brands tested, so this shows the idea works,
not how often it would.**

## Not measured

- Real people, real typing and real food choices.
- Speed between Vercel and Supabase, and on phones.
- Our own copy with every USDA product in it. That needs USDA's 187 MB file (FL-24).
- FatSecret, in any way.

## The 100 new searches

Positions are 1 for first. "none" means not in the first 50.

### Everyday foods

| # | Search | 1a | 1b | 2 | 3 | By eye | First hybrid result |
|---:|---|---:|---:|---:|---:|---:|---|
| H1 | salmon baked | 1 | 1 | 1 | 1 | 1 | Fish, salmon, baked or broiled |
| H2 | tuna canned in water | 1 | 1 | 1 | 1 | 1 | Fish, tuna, light, canned in water, drained solids |
| H3 | shrimp cooked | 1 | 1 | none | 1 | 1 | COOKED SHRIMP |
| H4 | bacon cooked | 1 | 1 | 1 | 1 | 4 | Beef, bacon, cooked |
| H5 | tofu | 1 | 1 | 2 | 1 | 1 | TOFU (WILDWOOD) |
| H6 | lentils cooked | 6 | 7 | 1 | 2 | 2 | INDIAN SPINACH DAL COOKED WITH YELLOW LENTILS IN A LIGHTLY S (TASTY BITE) |
| H7 | chickpeas canned | 1 | 1 | 1 | 1 | 1 | Chickpeas, from canned, fat added |
| H8 | hummus | 1 | 1 | 1 | 1 | 1 | Hummus, plain |
| H9 | almonds raw | 1 | 1 | 1 | 1 | 1 | RAW ALMONDS |
| H10 | peanut butter | 1 | 1 | 1 | 1 | 1 | Peanut butter |
| H11 | orange juice | 9 | 3 | 1 | 1 | 1 | ORANGE JUICE |
| H12 | blueberries raw | 1 | 1 | 1 | 1 | 1 | Blueberries, raw |
| H13 | grapes | 1 | 1 | 1 | 1 | 1 | Grapes, raw |
| H14 | watermelon | 1 | 1 | 1 | 1 | 1 | Watermelon, raw |
| H15 | tomato raw | 1 | 1 | 1 | 1 | 1 | Tomatoes, raw |
| H16 | cucumber | 2 | 1 | 1 | 1 | 1 | Cucumber, raw |
| H17 | sweet potato baked | 1 | 1 | 1 | 1 | 2 | BAKED SWEET POTATOES (BRUCE'S) |
| H18 | green beans cooked | 2 | 2 | 1 | 1 | 2 | Green beans, cooked, Szechuan-style |
| H19 | mashed potatoes | 1 | 1 | 1 | 1 | 1 | Potato, mashed |
| H20 | quinoa cooked | 1 | 1 | 5 | 1 | 1 | COOKED QUINOA (MELISSA'S) |
| H21 | flour tortilla | 1 | 1 | 1 | 1 | 1 | Tortilla, flour |
| H22 | butter | 1 | 1 | 1 | 1 | 1 | Butter |
| H23 | coffee black | 1 | 1 | 9 | 1 | none | BLACK COLD BREW COFFEE (CARIBOU COFFEE) |
| H24 | green tea | 1 | 1 | 1 | 1 | 2 | GREEN TEA (SNAPPLE) |
| H25 | chicken noodle soup | 1 | 1 | 1 | 1 | 1 | Soup, chicken noodle |

### National brands

| # | Search | 1a | 1b | 2 | 3 | By eye | First hybrid result |
|---:|---|---:|---:|---:|---:|---:|---|
| H26 | Dannon light and fit greek vanilla yogurt | 6 | 1 | none | 1 | 2 | Dannon Light + Fit Greek Toasted Coconut Vanilla Fat Free Yo (Dannon) |
| H27 | Siggi's plain skyr | 1 | 1 | none | 1 | 1 | 4% Plain Skyr Yogurt, 24 oz (Siggi's) |
| H28 | Stonyfield organic whole milk plain yogurt | 3 | 1 | none | 1 | 1 | Organic Plain Whole Milk Yogurt, 2 lb (Stonyfield) |
| H29 | Tostitos scoops | 1 | 1 | none | 1 | 1 | Tostitos Scoops 14.5z (Tostitos) |
| H30 | Fritos original corn chips | 2 | 1 | none | 1 | 1 | THE ORIGINAL CORN CHIPS (FRITOS) |
| H31 | SunChips harvest cheddar | 2 | 1 | none | 1 | 1 | HARVEST CHEDDAR WHOLE GRAIN SNACKS (SUNCHIPS) |
| H32 | Cheez-It original crackers | 1 | 1 | none | 1 | 1 | Kellogg's Cheez It Crackers Original 7oz (Kellogg's Cheez It) |
| H33 | Ritz crackers original | 1 | 1 | none | 1 | 1 | RITZ CRACKERS ORIGINAL 61.65 OZ (RITZ) |
| H34 | Wheat Thins original | 2 | 1 | none | 1 | 1 | WHEAT THINS CRACKERS ORIGINAL 1X6.4 OZ (WHEAT THINS) |
| H35 | Triscuit original | 1 | 1 | none | 1 | 1 | TRISCUIT ORIGINAL CRACKERS 8.5 OZ (TRISCUIT) |
| H36 | Goldfish cheddar crackers | 1 | 1 | none | 1 | 1 | Goldfish Cheddar Crackers, 1 oz Bag (PEPPERIDGE FARM) |
| H37 | Chips Ahoy original cookies | 1 | 1 | none | 1 | 1 | CHIPS AHOY! ORIGINAL COOKIES 25.3 OZ (CHIPS AHOY!) |
| H38 | Pop-Tarts frosted strawberry | 1 | 1 | none | 1 | 1 | FROSTED STRAWBERRY TOASTER PASTRIES (POP-TARTS) |
| H39 | Kellogg's Frosted Flakes | 1 | 1 | none | 1 | 1 | Kellogg's Frosted Flakes Cereal 1oz (Kellogg's) |
| H40 | Froot Loops cereal | 2 | 1 | none | 1 | 1 | SWEETENED MULTIGRAIN CEREAL (FROOT LOOPS) |
| H41 | Quaker old fashioned oats | 1 | 1 | none | 1 | 1 | Quaker Old Fashioned Oats 42 Oz (Quaker) |
| H42 | Quaker chewy chocolate chip granola bar | 1 | 1 | none | 1 | 1 | CHOCOLATE CHIP CHEWY GRANOLA BARS (QUAKER) |
| H43 | Kind dark chocolate nuts and sea salt bar | 2 | 1 | none | 1 | 1 | DARK CHOCOLATE NUTS & SEA SALT BARS (KIND) |
| H44 | Clif bar chocolate chip | 10 | 1 | none | 1 | 1 | CHOCOLATE CHIP ENERGY BARS (CLIF BAR) |
| H45 | RXBAR blueberry | none | 1 | none | 1 | 1 | BLUEBERRY PROTEIN BAR (RXBAR) |
| H46 | Sprite soda | 1 | 1 | none | 1 | 1 | SPRITE, LIME SODA (SPRITE) |
| H47 | Dr Pepper | 1 | 1 | none | 1 | 1 | DR PEPPER SODA, 2 LITERS (DR PEPPER) |
| H48 | Mountain Dew | 1 | 1 | none | 1 | 1 | SODA (MOUNTAIN DEW) |
| H49 | Red Bull energy drink | 1 | 1 | none | 1 | 1 | RED BULL ENERGY DRINK, 12 FL OZ, 4 COUNT (RED BULL) |
| H50 | La Croix lime sparkling water | 25 | 1 | none | 1 | 1 | SPARKLING WATER, LIME (LA CROIX) |
| H51 | Simply orange juice pulp free | 16 | 1 | none | 1 | 1 | Simply Orange Pulp Free Juice Bottle, 52 fl oz (Simply) |
| H52 | Tropicana orange juice no pulp | 27 | 1 | none | 1 | none | Tropicana Trop50 No Pulp Orange Juice 12 Fluid Ounce Bottle. (Tropicana) |
| H53 | Silk unsweetened almond milk | 2 | 2 | none | 2 | 2 | Silk Unsweetened Vanilla Almond Milk, 96 Oz. (Silk) |
| H54 | Oatly oat milk | 21 | 1 | none | 1 | 1 | THE ORIGINAL OAT- MILK (OATLY!) |
| H55 | Kraft macaroni and cheese original | 1 | 1 | 1 | 1 | 1 | ORIGINAL MACARONI & CHEESE DINNER (KRAFT) |
| H56 | Campbell's tomato soup | 1 | 1 | none | 1 | 1 | Campbell's Tomato Soup, 11.1 oz Cup (CAMPBELL'S) |
| H57 | Campbell's chicken noodle soup | 1 | 1 | none | 1 | 1 | Campbell's Chicken Noodle Soup, 10.75 oz Can (CAMPBELL'S) |
| H58 | Skippy creamy peanut butter | 1 | 1 | none | 1 | 1 | CREAMY PEANUT BUTTER (SKIPPY) |
| H59 | Nutella hazelnut spread | 2 | 1 | 10 | 1 | 1 | HAZELNUT SPREAD WITH COCOA (NUTELLA) |
| H60 | Hidden Valley ranch dressing | 4 | 1 | none | 1 | 1 | RANCH DRESSING (HIDDEN VALLEY) |
| H61 | Heinz yellow mustard | 1 | 1 | none | 1 | 1 | Heinz Yellow Mustard, 20 oz Bottle (HEINZ) |
| H62 | Barilla spaghetti | 2 | 1 | none | 1 | 2 | VEGGIE SPAGHETTI (BARILLA) |
| H63 | Eggo homestyle waffles | 1 | 1 | none | 1 | 2 | EGGOJI HOMESTYLE WAFFLES (EGGO) |
| H64 | DiGiorno rising crust pepperoni pizza | 9 | 1 | none | 1 | 1 | PEPPERONI RISING CRUST PIZZA (DIGIORNO) |
| H65 | Haagen-Dazs vanilla ice cream | 3 | 1 | none | 1 | 1 | VANILLA ICE CREAM (HAAGEN-DAZS) |

### Store brands

| # | Search | 1a | 1b | 2 | 3 | By eye | First hybrid result |
|---:|---|---:|---:|---:|---:|---:|---|
| H66 | Great Value large eggs | none | 2 | none | 2 | 1 | LARGE WHITE EGGS (GREAT VALUE) |
| H67 | Great Value white bread | none | 1 | none | 1 | 1 | WHITE BREAD (GREAT VALUE) |
| H68 | Great Value black beans | none | 1 | none | 1 | 1 | BLACK BEANS (GREAT VALUE) |
| H69 | Great Value shredded mozzarella | 1 | 1 | none | 1 | 1 | MOZZARELLA SHREDDED CHEESE (GREAT VALUE) |
| H70 | Great Value vanilla ice cream | none | 1 | none | 1 | 1 | VANILLA ICE CREAM (GREAT VALUE) |
| H71 | Kroger greek yogurt plain | none | 1 | none | 1 | 1 | GREEK NONFAT YOGURT, PLAIN (KROGER) |
| H72 | Kroger peanut butter creamy | 1 | 1 | none | 1 | 1 | KROGER, CREAMY PEANUT BUTTER (KROGER) |
| H73 | Kroger 2% milk | 1 | 1 | none | 1 | 2 | Kroger Carbmaster 2% Milk (Kroger) |
| H74 | Kirkland Signature organic peanut butter | 37 | 1 | none | 1 | 1 | ORGANIC CREAMY PEANUT BUTTER (KIRKLAND SIGNATURE) |
| H75 | Kirkland Signature extra virgin olive oil | none | none | none | none | none | STAR, SIGNATURE SERIES, EXTRA VIRGIN OLIVE OIL (STAR) |
| H76 | Trader Joe's mandarin orange chicken | none | none | none | none | none | TRADER JOE'S, SAVORY BROTH, CHICKEN (TRADER JOE'S) |
| H77 | Trader Joe's cauliflower gnocchi | none | none | none | none | none | TRADER JOE'S, HALF & HALF (TRADER JOE'S) |
| H78 | Good & Gather trail mix | none | 1 | none | 1 | 1 | CASHEW CRANBERRY ALMOND TRAIL MIX (GOOD & GATHER) |
| H79 | Market Pantry tortilla chips | none | 1 | none | 1 | 1 | NACHO CHEESE TORTILLA CHIPS (MARKET PANTRY) |
| H80 | 365 organic almond butter | 1 | 1 | none | none | none | Almond butter |

### Restaurant items

| # | Search | 1a | 1b | 2 | 3 | By eye | First hybrid result |
|---:|---|---:|---:|---:|---:|---:|---|
| H81 | Chipotle barbacoa tacos | 41 | none | none | none | none | STREET TACO BARBACOA SEASONING MIX (ORTEGA) |
| H82 | Chipotle chips and queso | none | none | none | none | none | CHIPOTLE CHICKEN & QUESO QUESADILLA CHEESE CHIPOTLE SEASONED (HORMEL) |
| H83 | McDonald's cheeseburger | 1 | 1 | 1 | 1 | 1 | Cheeseburger (McDonalds) |
| H84 | McDonald's hash browns | 1 | 1 | 1 | 1 | 1 | McDONALD'S, Hash Brown |
| H85 | McDonald's filet o fish | 1 | 1 | 1 | 1 | 1 | McDONALD'S, FILET-O-FISH |
| H86 | McDonald's hotcakes | 1 | 1 | 1 | 1 | 1 | McDONALD'S, Hotcakes (plain) |
| H87 | Wendy's chicken nuggets | 1 | 1 | 1 | 1 | 1 | WENDY'S, Chicken Nuggets |
| H88 | Wendy's baconator | none | none | none | none | none | WENDY'S, french fries |
| H89 | Burger King onion rings | 1 | 1 | 1 | 1 | 1 | BURGER KING, Onion Rings |
| H90 | Burger King chicken fries | none | none | none | none | none | BURGER KING, french fries |
| H91 | Taco Bell nachos bellgrande | 1 | 1 | 1 | 1 | none | TACO BELL, Nachos |
| H92 | Taco Bell chicken quesadilla | none | none | none | none | none | TACO BELL, BURRITO SUPREME with chicken |
| H93 | Chick-fil-A waffle fries | none | none | none | none | none | CHICK-FIL-A, Chick-n-Strips |
| H94 | Subway italian bmt | none | none | none | none | none | Italian Ice |
| H95 | Subway veggie delite | none | none | none | none | none | SUBWAY, tuna sub on white bread with lettuce and tomato |
| H96 | Starbucks pumpkin spice latte | 14 | 6 | none | 6 | none | CAFFE LATTE, PUMPKIN SPICE (STARBUCKS) |
| H97 | KFC mashed potatoes with gravy | none | none | none | none | none | Potato, mashed, ready-to-heat, with gravy |
| H98 | Domino's cheese pizza hand tossed | 1 | 1 | 1 | 1 | 1 | DOMINO'S 14" Cheese Pizza, Classic Hand-Tossed Crust |
| H99 | Panera broccoli cheddar soup | 4 | 1 | none | 1 | none | BROCCOLI CHEDDAR SOUP (PANERA BREAD) |
| H100 | Dunkin iced coffee | none | 1 | none | 1 | none | ORIGINAL ICED COFFEE BEVERAGE (DUNKIN) |

## Sources for Part 2

[USDA API guide](https://fdc.nal.usda.gov/api-guide/) ·
[USDA help, search operators and record numbers](https://fdc.nal.usda.gov/help/) ·
[USDA questions and answers](https://fdc.nal.usda.gov/faq/) ·
[api.data.gov manual](https://api.data.gov/docs/developer-manual/) ·
[Vercel fixed addresses](https://vercel.com/docs/networking/static-ips) ·
[Supabase database size](https://supabase.com/docs/guides/platform/database-size)
