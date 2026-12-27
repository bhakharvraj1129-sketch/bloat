# USDA search test: results

Run on 23 December 2026, 10:00 to 10:03 UTC, with the owner's USDA key. All searches were made up for this test. No
person's data was used. **FatSecret was not tested:** access is pending, so every FatSecret result is still open.

> **Added later on 23 December 2026:** the owner deferred barcodes to a future version (FL-05). The barcode results below
> are kept as a record. They are no longer a V1 target.

> **Part 2 was added on 23 December 2026 (Prompt C.1).** It compares USDA direct, our own copy, and a hybrid. Part 1 below is
> unchanged.

> **Part 3 was added on 24 December 2026.** It tests the order of results again, on 190 new searches. Parts 1 and 2 are unchanged, and
> their figures belong to the methods of their day.

> **Part 4 was added on 25 December 2026.** It tests FatSecret for the first time and compares it with USDA. Parts 1 to 3 are unchanged. Where they say that
> FatSecret was not tested, Part 4 now has the answer.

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

---

# Part 3: fresh test of the order of results

Run on 24 December 2026, 07:17 to 07:23 UTC, after the technical review. 190 new made-up searches, 270 requests to USDA in all, none
failed. Everything below is measured, except where it says "estimate". FatSecret was not tested.

## Answer in short

| Question of the review | Answer |
|---|---|
| Do everyday foods come before packaged ones when no brand is typed? | **Yes, in 38 of 40 new searches.** It was 33 of 40 with the first method |
| Is the first one also the ordinary form (cooked rice, not puffed rice)? | In 34 of 40, read by eye (85%). It was 29 (73%) |
| Did brands suffer from it? | No. In 95 new searches with a brand or an asked kind, the right product was first in 93, and in the top five in all |
| Are flavors, kinds and sizes kept apart? | Yes. In 15 of 15 searches for a flavor or kind, the asked one came first |
| Is something shown as a hit that USDA does not have? | No, in 10 of 10 |
| Can people read on past the first 20 rows? | Yes. USDA's pages fit together without repeats |

## How it was kept fair

1. Version 2 of the method was adjusted only on the 190 searches of Parts 1 and 2. Then it was fixed.
2. **Test A:** 130 new searches, written after that. Run once.
3. Test A showed two mistakes and one weakness (below). Version 3 corrects them. Then it was fixed as well.
4. **Test B:** 60 more new searches, written after that, with stricter rules for plain foods. Run once. Nothing was adjusted afterwards.

File fingerprints (SHA-256), noted before each run: version 2 `8e049707…`, test A `f3409846…`, version 3 `0b9af0a4…`, test B
`71164af7…`. **The figures to quote for the final method are those of test B.** One person wrote and read these searches. That is a
weakness, and they are examples, not a share of all foods.

## Results

Each cell: right one first / right one in the top five.

| Group | Searches | First method | New method | New, first, read by eye |
|---|---:|---:|---:|---:|
| **Test A, version 2** | | | | |
| Plain foods | 40 | 30 / 33 | 35 / 36 | 26 (first method: 20) |
| Brands | 30 | 30 / 30 | 30 / 30 | |
| Brands that are also everyday words | 20 | 18 / 20 | 19 / 20 | |
| Packaged kinds without a brand | 15 | 15 / 15 | 15 / 15 | |
| Asked flavor or kind | 15 | 15 / 15 | 15 / 15 | |
| Foods USDA should not have | 10 | none shown as a hit | none shown as a hit | |
| **Test B, version 3** | | | | |
| Plain foods, stricter | 40 | 31 / 35 | 35 / 36 | **34** (first method: 29) |
| Brands | 15 | 14 / 14 | 14 / 15 | |
| Chain items | 5 | 4 / 4 | 4 / 4 | |

- By rule, a plain food counts as right only if it is an everyday food, not a packaged one. By eye, it must also be the ordinary form.
- Read by eye, one of the 80 packaged searches of test A is weaker than its rule says: "M&M's peanut" gives a seasonal pack first.

### What test A showed, and version 3 corrects

| Found | Example | Now |
|---|---|---|
| **A mistake:** a chain was recognized by its first six letters | "cheeseburger" was read as Burger King | A chain counts only as a whole name |
| **A mistake:** a repeated word was removed from a name although it was only part of another word | "Strawberries, raw" became "Strawberries". Found while adjusting version 2 | Whole words only |
| The ordinary form did not come first | Puffed rice, light sour cream, "Pina Colada" for cola | The ordinary form first, special forms after |
| Words written together or apart did not meet | "Silk soy milk" and "SOYMILK" | They agree |

### Weak points that remain

- **Missing everyday names.** "Maple syrup", "vanilla pudding", "turkey breast" and "corn on the cob" have no plain entry in our
  list, so packaged foods come first. These foods are right, but they carry a brand.
- "Soy milk" gives the chocolate one first, and "zucchini" the pickled one.
- "Cup Noodles chicken" gives a plain soup first, because both words of the brand are everyday words. The product is second. It is
  also the only one of 170 searches with a brand where the wider search is not offered first. The button is still there.
- "Wendy's chili" is not among our chain items. A shop product with that name comes first.
- Restaurants are as weak as in Part 2. Only five more searches were made here.

## Flavors, sizes and labels

10,232 different USDA records from these searches and the page test:

| What | Count |
|---|---:|
| Rows after grouping by brand and name | 8,057 |
| Rows that stand for several records | 1,246 |
| … where the package or the serving differs | 1,085 |
| … **where the ingredient labels differ** | **766 (61%)** |
| … that are only exact repeats | 68 |
| Most separate choices behind one row | 17 |

**This is why every record now stays its own choice.** The first plan counted the sizes, but said nothing about labels.

The new comparison was also tried on 16 made-up pairs: 12 that must stay apart, such as peanut butter cup ice cream and peanut butter ice cream,
and 4 that belong together. All 16 were right. A full test with 50 pairs is in [QA-GATE.md](QA-GATE.md) (HY-09).

## Reading on past the first rows

Ten broad searches such as "potato chips" and "orange juice", four pages of 50 records each.

| Question | Measured |
|---|---|
| Does a record come twice? | No. 200 different records in each search |
| Is a page the same when asked again? | Yes, in 10 of 10 |
| New products on each further page | 11 to 48 |
| Time for a page of 50 | Middle 585 ms, slow 1,140 ms |
| Time for one page of 200 instead | Middle 833 ms, and four times the data (1.4 MB) |

Pages of 50 are kept: the first answer is faster, and most people never read on.

## Speed and reliability

| What | Middle (P50) | Slow (P95) |
|---|---:|---:|
| One request, test A (143 requests) | 571 ms | 736 ms |
| One request, test B (67 requests) | 590 ms | 739 ms |

A second try was needed for 20 of 190 searches, 11 in 100. In Part 2 it was 21 in 100.

## Users and requests (estimate, updated)

> **Changed on 26 December 2026.** The shared cache was dropped for privacy. The estimate is now about 2,700 daily users, or 1,300 in a busy case: [CATALOGUE.md](CATALOGUE.md), section 5. The
> text below shows the state of 24 December.

Whole pages are kept now, so the cache fills faster: 43.7 new foods for each search (measured), instead of about 16. The same assumptions as in
Part 2.

| Foods kept | Database space | Lasts to about, middle case | In a busy case |
|---:|---:|---:|---:|
| 50,000, the first plan with 20 rows | 36 MB | 5,800 daily users | 1,900 |
| **50,000, whole pages** | **46 MB** (measured) | **4,600 daily users** | **1,700** |
| 150,000, whole pages | About 130 MB | 5,900 daily users | 1,950 |

Further pages cost requests too, and are not in this estimate. Nobody knows yet how often people read on.

## Not measured

- Real people, real typing and real food choices.
- Speed between Vercel and Supabase, and on phones.
- Store brands again. Part 2 stands: 11 of 15.
- FatSecret, in any way.

## The 190 new searches

Positions are 1 for first. "none" means not in the first 60. Raw replies are kept outside this repository.

### Test A: plain foods

| # | Search | First method | Version 2 | Right first, by eye: first method | Version 2 | First result, version 2 |
|---:|---|---:|---:|---:|---:|---|
| A1 | evaporated milk | 2 | 1 | no | yes | Milk, evaporated, whole |
| A2 | skim milk | 3 | 1 | no | yes | Milk, fat free (skim) |
| A3 | swiss cheese | 1 | 1 | yes | yes | Cheese, Swiss |
| A4 | cottage cheese | 1 | 1 | yes | yes | Cheese, cottage |
| A5 | cream cheese | 1 | 1 | no | no | Cream cheese, light |
| A6 | sour cream | 1 | 1 | no | no | Sour cream, light |
| A7 | plain bagel | 42 | 1 | no | yes | Bagel |
| A8 | rye bread | 1 | 1 | yes | yes | Bread, rye |
| A9 | white rice | 1 | 1 | no | no | Rice, white, puffed |
| A10 | brown rice | 1 | 1 | no | no | Brown rice, puffed |
| A11 | spaghetti with meat sauce | 1 | 1 | no | no | Spaghetti sauce with meat |
| A12 | french fries | 1 | 1 | yes | yes | Potato, french fries |
| A13 | potato chips | 1 | 1 | yes | yes | Potato chips |
| A14 | popcorn | 1 | 1 | yes | yes | Popcorn |
| A15 | pretzels | 1 | 1 | yes | yes | Pretzels |
| A16 | apple pie | 1 | 1 | yes | yes | Pie, apple |
| A17 | chocolate cake | 1 | 1 | no | no | Snack cake, chocolate |
| A18 | vanilla ice cream | 1 | 1 | yes | yes | Ice cream, vanilla |
| A19 | chocolate milk | 1 | 1 | yes | yes | Chocolate milk |
| A20 | apple juice | 1 | 1 | yes | yes | Apple juice, 100% |
| A21 | lemonade | 1 | 1 | no | yes | Lemonade, fruit juice drink |
| A22 | beer | 1 | 1 | yes | yes | Beer |
| A23 | red wine | 1 | 1 | yes | yes | Wine, red |
| A24 | cola | 1 | 1 | no | no | Pina Colada |
| A25 | hot chocolate | 1 | 1 | yes | yes | Hot chocolate / cocoa |
| A26 | pork chop | 1 | 1 | no | no | Pork, chop, stuffed |
| A27 | turkey breast | none | none | no | no | TURKEY BREAST (SHOPRITE) |
| A28 | ham | 1 | 1 | yes | yes | Ham |
| A29 | meatloaf | none | none | no | no | MEATLOAF |
| A30 | hot dog | 1 | 1 | yes | yes | Hot dog |
| A31 | cheeseburger | 3 | 3 | no | no | Cheeseburger (Burger King) |
| A32 | pepperoni pizza | 20 | 1 | no | no | Pizza with pepperoni, stuffed crust |
| A33 | caesar salad | none | none | no | yes | Caesar salad, with romaine, no dressing |
| A34 | cooked spinach | 1 | 1 | yes | yes | Spinach, fresh, cooked with oil |
| A35 | corn on the cob | 39 | 39 | no | no | CORN ON THE COB (RALEY'S) |
| A36 | carrot raw | 1 | 1 | yes | yes | Carrots, raw |
| A37 | avocado | 1 | 1 | yes | yes | Avocado, raw |
| A38 | pineapple | 1 | 1 | yes | yes | Pineapple, raw |
| A39 | walnuts | 14 | 1 | no | no | Walnuts, honey roasted |
| A40 | fried egg | 1 | 1 | no | yes | Egg, whole, fried with oil |

### Test A: brands

| # | Search | First method | Version 2 | First result, version 2 |
|---:|---|---:|---:|---|
| A41 | Yoplait strawberry yogurt | 1 | 1 | Yoplait Protein Strawberry Yogurt |
| A42 | Activia vanilla yogurt | 1 | 1 | VANILLA LOWFAT YOGURT (ACTIVIA) |
| A43 | Oikos triple zero vanilla | 1 | 1 | VANILLA TRIPLE ZERO BLENDED GREEK NONFAT YOGURT (OIKOS) |
| A44 | Breyers natural vanilla ice cream | 1 | 1 | NATURAL VANILLA ICE CREAM (BREYERS) |
| A45 | Talenti sea salt caramel gelato | 1 | 1 | GELATO SEA SALT CARAMEL (TALENTI) |
| A46 | Philadelphia cream cheese original | 1 | 1 | Philadelphia Original Cream Cheese 2ct-8oz |
| A47 | Sargento sliced provolone | 1 | 1 | SARGENTO Provolone Sliced Cheese |
| A48 | Tillamook medium cheddar | 1 | 1 | Tillamook Medium Cheddar Cheese |
| A49 | Babybel original | 1 | 1 | Babybel Semisoft Cheeses Original - 6 count |
| A50 | Fairlife 2% milk | 1 | 1 | Fairlife Lactose- Free 2% Milk - 52 fl oz |
| A51 | Pringles sour cream and onion | 1 | 1 | Pringles Crisps Sour Cream & Onion 1.4oz |
| A52 | Takis fuego | 1 | 1 | TORTILLA CHIPS MIX, FUEGO, NITRO (TAKIS) |
| A53 | Smartfood white cheddar popcorn | 1 | 1 | WHITE CHEDDAR POPCORN (SMARTFOOD) |
| A54 | Snyder's of Hanover mini pretzels | 1 | 1 | Snyder's of Hanover Mini Pretzels, 16 oz Bag |
| A55 | Nabisco Nilla wafers | 1 | 1 | NILLA WAFERS (NABISCO) |
| A56 | Lucky Charms cereal | 1 | 1 | Lucky Charms Cereal |
| A57 | Cinnamon Toast Crunch | 1 | 1 | Cinnamon Toast Crunch Cereal |
| A58 | Raisin Bran Kellogg's | 1 | 1 | Kellogg's Raisin Bran Cereal 56oz 4ct |
| A59 | Larabar peanut butter chocolate chip | 1 | 1 | PEANUT BUTTER CHOCOLATE CHIP BARS (LARABAR) |
| A60 | Quest protein bar cookies and cream | 1 | 1 | COOKIES & CREAM PROTEIN BAR (QUEST) |
| A61 | Snickers bar | 1 | 1 | BARS (SNICKERS) |
| A62 | M&M's peanut | 1 | 1 | M&MS PEANUT MILK CHOCOLATE PASTEL EASTER CANDY |
| A63 | Reese's peanut butter cups | 1 | 1 | REESE'S, PEANUT BUTTER CUPS |
| A64 | Ghirardelli dark chocolate sea salt | 1 | 1 | DARK CHOCOLATE, SEA SALT CARAMEL (GHIRARDELLI) |
| A65 | Poland Spring sparkling water lemon | 1 | 1 | LEMON SPARKLING WATER (POLAND SPRING) |
| A66 | Monster energy original | 1 | 1 | ORIGINAL ENERGY DRINK (MONSTER ENERGY) |
| A67 | Minute Maid lemonade | 1 | 1 | MINUTE MAID LEMONADE CAN, 12 FL OZ |
| A68 | V8 vegetable juice original | 1 | 1 | V8 Original Vegetable Juice, 11.5 fl oz Can |
| A69 | Prego traditional sauce | 1 | 1 | Prego Traditional Sauce, 14 oz Jar |
| A70 | Amy's cheese pizza frozen | 1 | 1 | CHEESE PIZZA (AMY'S) |

### Test A: brands that are also everyday words

| # | Search | First method | Version 2 | First result, version 2 |
|---:|---|---:|---:|---|
| A71 | Kind peanut butter dark chocolate bar | 1 | 1 | PEANUT BUTTER DARK CHOCOLATE BAR (KIND) |
| A72 | Silk soy milk vanilla | 1 | 1 | SOYMILK, LIGHT VANILLA (SILK) |
| A73 | Simply lemonade | 1 | 1 | Simply Lemonade Bottles, 52 fl oz, 2 Pack |
| A74 | Life cereal original | 2 | 2 | CINNAMON MULTIGRAIN CEREAL (LIFE) |
| A75 | Total raisin bran | 1 | 1 | Total Raisin Bran Cereal |
| A76 | Special K red berries | 1 | 1 | RED BERRIES CEREAL (SPECIAL K) |
| A77 | Smart Balance butter spread | 1 | 1 | SMART BALANCE, BUTTER SPREAD |
| A78 | Almond Joy candy | 1 | 1 | COCONUT & ALMOND CHOCOLATE CANDY BAR (ALMOND JOY) |
| A79 | Bear Naked granola | 1 | 1 | PUMPKIN SPICE GRANOLA (BEAR NAKED) |
| A80 | Honey Maid graham crackers | 1 | 1 | HONEY MAID CRACKERS GRAHAM 1X1.06 OZ |
| A81 | Land O Lakes salted butter | 1 | 1 | SALTED BUTTER (LAND O LAKES) |
| A82 | Bush's baked beans | 1 | 1 | BUSH'S BEST, BAKED BEANS |
| A83 | Annie's shells and white cheddar | 1 | 1 | SHELLS & WHITE CHEDDAR MACARONI & CHEESE (ANNIE'S) |
| A84 | Newman's Own balsamic dressing | 1 | 1 | BALSAMIC VINAIGRETTE DRESSING (NEWMAN'S OWN) |
| A85 | Blue Diamond smokehouse almonds | 1 | 1 | SMOKEHOUSE ALMONDS (BLUE DIAMOND) |
| A86 | Ocean Spray cranberry juice cocktail | 1 | 1 | OCEAN SPRAY, JUICE COCKTAIL, CRANBERRY |
| A87 | Green Giant sweet corn | 1 | 1 | SWEET WHOLE KERNEL CORN (GREEN GIANT) |
| A88 | Uncle Ben's brown rice | 1 | 1 | BROWN BASMATI RICE (UNCLE BEN'S) |
| A89 | Sun-Maid raisins | 2 | 1 | Sun-Maid California Sun-Dried Raisins 1.33 oz Pouches |
| A90 | Dave's Killer Bread 21 whole grains | 1 | 1 | DAVE'S KILLER BREAD, 21 WHOLE GRAINS AND SEEDS ORGANIC BRE |

### Test A: packaged kinds, no brand

| # | Search | First method | Version 2 | First result, version 2 |
|---:|---|---:|---:|---|
| A91 | chocolate protein bar | 1 | 1 | CHOCOLATE PROTEIN BARS (CLIF) |
| A92 | frozen cheese ravioli | 1 | 1 | Bertolli Cheese & Spinach Ravioli, Frozen Appetizer, 13 oz |
| A93 | salt and vinegar chips | 1 | 1 | CHIPS, SALT AND VINEGAR (ROUNDY'S) |
| A94 | everything bagel seasoning | 1 | 1 | EVERYTHING BAGEL SEASONING (BADIA) |
| A95 | unsweetened coconut milk | 1 | 1 | UNSWEETENED COCONUT MILK (SHOPRITE) |
| A96 | gluten free pasta | 1 | 1 | Pasta, gluten free |
| A97 | beef jerky teriyaki | 1 | 1 | TERIYAKI BEEF JERKY (TILLAMOOK) |
| A98 | mango smoothie | 1 | 1 | MANGO SMOOTHIE (F'REAL) |
| A99 | rice cakes lightly salted | 1 | 1 | LIGHTLY SALTED RICE CAKES (SCHNUCKS) |
| A100 | veggie burger | 1 | 1 | Veggie burger, on bun |
| A101 | kombucha ginger | 1 | 1 | GINGER KOMBUCHA (ANNE'S KOMBUCHA) |
| A102 | ramen noodles chicken flavor | 1 | 1 | RAMEN NOODLE SOUP CHICKEN FLAVOR (MARUCHAN) |
| A103 | fig bars | 1 | 1 | Cookie, fig bar |
| A104 | seltzer grapefruit | 1 | 1 | GRAPEFRUIT SELTZER (SHOPRITE) |
| A105 | frozen blueberries | 1 | 1 | Blueberries, frozen |

### Test A: asked flavor or kind

| # | Search | First method | Version 2 | First result, version 2 |
|---:|---|---:|---:|---|
| A106 | Chobani peach greek yogurt | 1 | 1 | GREEK YOGURT, PEACH ON THE BOTTOM (CHOBANI) |
| A107 | Chobani blueberry greek yogurt | 1 | 1 | BLUEBERRY GREEK YOGURT (CHOBANI) |
| A108 | Lay's sour cream and onion | 1 | 1 | 1.87OZ LAY'S SOUR CREAM AND ONION |
| A109 | Doritos spicy sweet chili | 1 | 1 | 2.12OZ DORITOS SPICY SWEET CHILI |
| A110 | Oreo mint | 1 | 1 | OREO COOKIES MINT 1X25 LB |
| A111 | Oreo golden | 1 | 1 | OREO GOLDEN COOKIES 0.78 OZ |
| A112 | Coca-Cola zero sugar | 1 | 1 | Coca-Cola Zero Sugar Bottles, 8.5 fl oz, 12 Pack |
| A113 | Pepsi wild cherry | 1 | 1 | WILD CHERRY COLA (PEPSI) |
| A114 | Gatorade fruit punch | 1 | 1 | Gatorade Powder Fruit Punch 18.30Z |
| A115 | Cheerios apple cinnamon | 1 | 1 | Apple Cinnamon Cheerios Cereal |
| A116 | Fage total 2% plain | 1 | 1 | 2% Plain Greek Yogurt 16oz - 16 oz (Fage) |
| A117 | Ben & Jerry's cherry garcia | 1 | 1 | CHERRY GARCIA ICE CREAM (BEN & JERRY'S) |
| A118 | Ruffles cheddar and sour cream | 1 | 1 | CHEDDAR & SOUR CREAM POTATO CHIPS (RUFFLES) |
| A119 | Skippy super chunk peanut butter | 1 | 1 | SUPER CHUNK PEANUT BUTTER (SKIPPY) |
| A120 | Silk almond milk vanilla unsweetened | 1 | 1 | Silk Unsweetened Vanilla Almond Milk, 96 Oz. |

### Test A: foods USDA should not have

| # | Search | Records with every word | Shown as an exact match | First near match |
|---:|---|---:|---|---|
| A121 | Zorblatt crunch cereal | 0 | no | Cereal, crunch |
| A122 | Mrs Quimbleton oat biscuits | 0 | no | GOLDEN OATS BISCUITS (BREAKFAST) |
| A123 | Vexxo mango fizz | 0 | no | FIZZ, BOLA COLA |
| A124 | Tesco finest lasagne | 0 | no | FINEST, HOT SAUCE PICAKLE |
| A125 | Greggs sausage roll | 0 | no | SAUSAGE ROLLS (JOHNSONVILLE) |
| A126 | Haldiram's zebra mix | 0 | no | Snack mix |
| A127 | Brindlewick farm yogurt | 0 | no | SUNRIDGE FARMS, YOGURT PRETZELS |
| A128 | Oreo pickle flavor | 0 | no | OREO CONES |
| A129 | Chobani garlic yogurt | 9 | no | TZATZIKI MEZE YOGURT DIP (CHOBANI) |
| A130 | Doritos blueberry | 0 | no | .75OZ DORITOS NACHO |

### Test B: plain foods

| # | Search | First method | Version 3 | Right first, by eye: first method | Version 3 | First result, version 3 |
|---:|---|---:|---:|---:|---:|---|
| B1 | parmesan cheese | 1 | 1 | yes | yes | Cheese, Parmesan, hard |
| B2 | goat cheese | 1 | 1 | yes | yes | Cheese, goat |
| B3 | mozzarella cheese | 1 | 1 | yes | yes | Cheese, Mozzarella |
| B4 | feta | 1 | 1 | yes | yes | Cheese, Feta |
| B5 | half and half | 1 | 1 | yes | yes | Cream, half and half |
| B6 | soy milk | 2 | 2 | no | no | Soy milk, chocolate |
| B7 | oat milk | 1 | 1 | yes | yes | Oat milk |
| B8 | sourdough bread | none | none | no | yes | Bread, sour dough |
| B9 | english muffin | 1 | 1 | yes | yes | Muffin, English |
| B10 | croissant | 1 | 1 | yes | yes | Croissant |
| B11 | corn tortilla | 1 | 1 | yes | yes | Tortilla, corn |
| B12 | macaroni and cheese | none | none | no | no | Macaroni or noodles, creamed, with cheese |
| B13 | mushrooms raw | 1 | 1 | yes | yes | Mushrooms, raw |
| B14 | cauliflower cooked | 1 | 1 | yes | yes | Cauliflower, fresh, cooked, no added fat |
| B15 | asparagus | 1 | 1 | yes | yes | Asparagus, raw |
| B16 | celery | 1 | 1 | yes | yes | Celery, raw |
| B17 | bell pepper red | 1 | 1 | yes | yes | Peppers, bell, red, raw |
| B18 | zucchini | 2 | 1 | no | no | Zucchini, pickled |
| B19 | peaches | 1 | 1 | yes | yes | Peach, raw |
| B20 | pears | 1 | 1 | yes | yes | Pear, raw |
| B21 | cantaloupe | 1 | 1 | yes | yes | Cantaloupe, raw |
| B22 | raspberries | 1 | 1 | yes | yes | Raspberries, raw |
| B23 | cranberry juice | 3 | 1 | no | yes | Cranberry juice, 100%, not a blend |
| B24 | ginger ale | 1 | 1 | no | yes | Soft drink, ginger ale |
| B25 | iced tea | 9 | 1 | no | yes | Tea, iced, bottled, black |
| B26 | espresso | 1 | 1 | yes | yes | Coffee, espresso |
| B27 | white wine | 1 | 1 | yes | yes | Wine, white |
| B28 | vodka | 1 | 1 | yes | yes | Vodka |
| B29 | chicken wings | 2 | 1 | no | no | Chicken wing, stewed |
| B30 | beef steak | 1 | 1 | yes | yes | Beef, steak |
| B31 | lamb chop | 1 | 1 | yes | yes | Lamb, chop |
| B32 | crab | 1 | 1 | yes | yes | Crab |
| B33 | lobster | 1 | 1 | yes | yes | Lobster |
| B34 | cod | 1 | 1 | no | yes | Fish, cod |
| B35 | boiled egg | 1 | 1 | yes | yes | Egg, whole, boiled or poached |
| B36 | cashews | 1 | 1 | yes | yes | Cashews |
| B37 | sunflower seeds | 1 | 1 | yes | yes | Sunflower seeds |
| B38 | honey | 1 | 1 | yes | yes | Honey |
| B39 | maple syrup | 39 | 39 | no | no | MAPLE SYRUP (MEIJER) |
| B40 | vanilla pudding | none | none | no | no | VANILLA PUDDING (TROPICAL) |

### Test B: brands

| # | Search | First method | Version 3 | First result, version 3 |
|---:|---|---:|---:|---|
| B41 | Tyson chicken nuggets | 1 | 1 | TYSON, CHICKEN NUGGETS |
| B42 | Oscar Mayer turkey bacon | 1 | 1 | TURKEY BACON (OSCAR MAYER) |
| B43 | Hillshire Farm smoked sausage | 1 | 1 | SMOKED SAUSAGE (HILLSHIRE FARM) |
| B44 | StarKist chunk light tuna | 1 | 1 | CHUNK LIGHT TUNA (STARKIST) |
| B45 | Morningstar Farms veggie burger | 1 | 1 | Morningstar Farms Veggie Burgers Grillers 27oz 4ct |
| B46 | Hellmann's mayonnaise | 1 | 1 | REAL MAYONNAISE (HELLMANN'S) |
| B47 | Tabasco hot sauce | 1 | 1 | TABASCO HABANERO HOT! SAUCE, 2 FL OZ |
| B48 | Cup Noodles chicken | 13 | 2 | Soup, chicken noodle |
| B49 | Triscuit rosemary | 1 | 1 | ROSEMARY & OLIVE OIL CRACKERS (TRISCUIT) |
| B50 | Ritz bits cheese | 1 | 1 | CHEESE BITS CRACKER SANDWICHES (RITZ) |
| B51 | Orville Redenbacher butter popcorn | 1 | 1 | ORVILLE REDENBACHERS BUTTER POPCORN 3.3 OZ |
| B52 | Jello strawberry gelatin | 1 | 1 | STRAWBERRY GELATIN DESSERT (JELL-O) |
| B53 | Tropicana apple juice | 1 | 1 | APPLE JUICE (TROPICANA) |
| B54 | Swiss Miss hot cocoa | 1 | 1 | Swiss Miss Liquid Hot Cocoa, 12/26.5oz |
| B55 | Planters mixed nuts | 1 | 1 | PLANTERS MIXED NUTS, 15 OZ |

### Test B: chain items

| # | Search | First method | Version 3 | First result, version 3 |
|---:|---|---:|---:|---|
| B56 | Burger King cheeseburger | 1 | 1 | Cheeseburger (Burger King) |
| B57 | Wendy's chili | none | none | Wendy's Chili With Beans, 29g Protein Per Serving, Canned  |
| B58 | KFC coleslaw | 1 | 1 | KFC, Coleslaw |
| B59 | Taco Bell burrito supreme | 1 | 1 | TACO BELL, BURRITO SUPREME with beef |
| B60 | Pizza Hut pepperoni pizza | 1 | 1 | PIZZA HUT 12" Pepperoni Pizza, Pan Crust |

---

# Part 4: FatSecret Premier Free, compared with USDA

Run on 25 December 2026 (Central time). 562 made-up searches: 182 new ones, and 380 repeated from Parts 1 to 3. No person's data was used.

> **What is kept here.** Our own searches, counts, positions and FatSecret's food ID numbers. FatSecret allows ID numbers to be kept without limit. Its
> names, servings and nutrition values are not repeated in this public repository. The working copies are deleted within 24 hours.

## Answer in short

| Question | Answer |
|---|---|
| Does FatSecret close the restaurant gap? | **Yes, for the chains tested.** Right menu item in the top five in 138 of 149 searches, read by eye (93%). USDA: 41 of 149 (28%) |
| Are all 30 chains there? | Yes. FatSecret marks 1,125 brands as restaurants |
| What is still missing? | Build-your-own meals, such as a Chipotle steak burrito. The parts are there: 20 of 20 for a Chipotle bowl |
| Packaged foods | Both are strong. USDA with our order: 238 of 253 in the top five. FatSecret: 249 of 253 |
| Store brands | FatSecret is clearly better: 41 of 42, against 28 |
| Plain foods | Our own list with USDA is better: 121 of 130, against 114, and it answers at once |
| Ingredient lists | **None.** No answer had such a field, and FatSecret's staff say they publish none |
| Dates | **None.** The age of a menu item cannot be told |
| Speed | About three times as fast as USDA |
| Should both be asked every time? | **No.** It gives almost nothing extra, and shows the same product twice in 216 of 562 searches |

## How it was kept fair

1. The new searches and their pass rules were written and fixed before any FatSecret answer was seen. Fingerprint (SHA-256): `cf0307c6…`.
2. The order of USDA's results is version 3 of Part 3 (`0b9af0a4…`), unchanged.
3. FatSecret is judged in its own order. Our order was tried on its restaurant results as well. By rule it did about as well (142 first, 144 in the top
   five). But it ignores sizes, so it put 4 pieces first when 10 were asked for. So FatSecret's order is kept.
4. For restaurants, only an item that the source files under the chain counts. A shop product with the chain's name does not.
5. All 149 restaurant results were then read by eye. For the rest, the figures are by rule.

One person wrote and read these searches. They favor well-known chains and brands, so they are not a share of what people really eat.

## Results

Each cell: right one first / right one in the top five, by rule.

| Group | Searches | USDA with our list | FatSecret |
|---|---:|---:|---:|
| Restaurant items, new | 94 | 13 / 13 | 88 / 92 |
| Restaurant items, repeated | 55 | 26 / 28 | 49 / 51 |
| National brands | 181 | 171 / 180 | 166 / 178 |
| Store brands | 42 | 27 / 28 | 39 / 41 |
| Asked flavor or kind | 15 | 15 / 15 | 14 / 15 |
| Packaged kinds without a brand | 15 | 15 / 15 | 14 / 15 |
| Plain foods | 130 | 115 / 121 | 99 / 114 |
| Spelling mistakes | 20 | 6 / 7 | 12 / 14 |
| Foods that should not exist | 10 | none shown as a hit | none shown as a hit |

Plain foods count as right only if they are not a packaged product, for both sources.

### Restaurants, chain by chain

| Chain | Searches | USDA, top five | FatSecret, top five | First, by eye | Top five, by eye |
|---|---:|---:|---:|---:|---:|
| Chipotle | 11 | 0 | 8 | 5 | 6 |
| McDonald's | 14 | 14 | 14 | 13 | 14 |
| Starbucks | 9 | 0 | 9 | 9 | 9 |
| Chick-fil-A | 7 | 1 | 6 | 5 | 7 |
| Subway | 8 | 5 | 7 | 2 | 6 |
| Dunkin' | 7 | 0 | 7 | 6 | 7 |
| Taco Bell | 9 | 4 | 9 | 9 | 9 |
| Wendy's | 9 | 3 | 9 | 9 | 9 |
| Burger King | 8 | 4 | 8 | 8 | 8 |
| Panda Express | 5 | 0 | 5 | 5 | 5 |
| Five Guys | 5 | 0 | 4 | 3 | 3 |
| Domino's | 7 | 3 | 7 | 6 | 7 |
| Pizza Hut | 7 | 3 | 7 | 7 | 7 |
| KFC | 7 | 3 | 7 | 6 | 7 |
| Panera Bread | 6 | 0 | 6 | 5 | 6 |
| 15 other chains | 30 | 1 | 30 | 26 | 28 |
| **All 30** | **149** | **41** | **143** | **124** | **138** |

**What went wrong, by eye:**

| Kind of miss | Searches |
|---|---|
| Built meals that the chain does not list as one item | Chipotle steak burrito, chicken burrito, chicken burrito bowl, barbacoa tacos, chips with queso; a Cava bowl |
| Size or variant not listed | Subway footlong turkey |
| Not found | Five Guys veggie sandwich and bacon burger, In-N-Out animal style fries, Subway Italian B.M.T. |

**A Chipotle bowl can be built from its records.** 20 of 20 parts were found: rice, beans, meats, salsas, cheese, guacamole and more. One needed other words
("fajita vegetables").

### Menu items and shop products

FatSecret files a restaurant's items under a restaurant brand, and it can list those brands. That separates a menu item from a shop
product with a similar name, for example a frozen "Chipotle chicken burrito bowl" of another maker. Two weak points:

- 69 items stand under a second spelling of the chain ("Chick-Fil-A" beside "Chick-fil-A") that is not marked as a restaurant. The server must
  ignore capital letters.
- Some chains also list drinks of other makers, for example a soda brand.

### Are the menus current?

Nobody can tell from the data, because there is **no date in any record**. A small test with ten items that chains stopped selling, as far as is publicly
known: eight were gone, two were still listed. That is better than USDA's 2018 set, but it is not proof. The app must not promise a current menu.

## Servings, sizes and duplicates

18,866 different FatSecret foods from these searches:

| Kind | Foods | With a weight or volume of their own | Only "1 serving" |
|---|---:|---:|---:|
| Generic | 4,361 | 98% | 0% |
| **Restaurant** | 4,177 | **39%** | **58%** |
| Store brands | 2,676 | 92% | 0% |
| Other brands | 7,652 | 93% | 1% |

- **Restaurant sizes are separate foods,** not servings of one food. 38% of the names hold a size or a count. So small, medium and large must stay
  separate rows.
- The package size is not a field of its own. Sometimes it stands in brackets in the name.
- An ounce can mean weight (chicken) or volume (a latte). It must not be turned into grams.
- 607 products are listed more than once. In 488 of them the servings differ.

## The same product in both sources

In 238 packaged searches:

| What | Count |
|---|---:|
| FatSecret foods in its first ten | 2,253 |
| … that USDA's answer has too, by brand and most words | 1,378 (61%) |
| … with exactly the same words | 453 |
| Pairs where both give a serving in the same unit | 1,076 |
| … **where the servings differ** | **534 (50%)** |
| … by more than a fifth | 363 (34%) |

**So the two must not be merged into one row.** Often they are other pack sizes or other years, and nobody can say which is right.

## When should FatSecret be asked?

A simulation on all 562 searches. Right one in the top five, by rule.

| Rule | Restaurants (149) | Packaged (253) | Plain (130) | Misspelled (20) | Asks FatSecret | Asks USDA | Same product twice in the first ten |
|---|---:|---:|---:|---:|---:|---:|---:|
| A. USDA and our list only | 41 | 238 | 121 | 7 | 0% | 100% | 0 |
| B. FatSecret only | 143 | 249 | 114 | 14 | 100% | 0% | 0 |
| C. Both, every time, in one list | 144 | 253 | 128 | 10 | 100% | 100% | **216** |
| **D. FatSecret only when needed** | **143** | **252** | **122** | **14** | **36%** | 73% | **4** |

**D is recommended.** FatSecret is asked in these cases only:

1. The person typed the name of a chain, or chose "restaurant". Then USDA is not asked at all.
2. The best match in our own list is an older chain item, such as "Big Mac".
3. USDA has no food with every important word.

| Check of D | Result |
|---|---|
| Chain recognized, with our own list of 75 chain names | 149 of 149 restaurant searches, and in none of the 393 others that are spelled correctly |
| Almost typed right ("mcdonlds") | 10 of 10 recognized. Three at once, seven as "Did you mean…" |
| Famous dishes typed without the chain | 12 of 15 lead to FatSecret. "Frosty", "munchkins" and "dave's double" do not: USDA has shop products with these words. The restaurant filter helps |

One correction was made after the first run: "chili" was read as the chain Chili's. The figures are after it. Our test holds many restaurant searches, so
**36% is not a forecast** of real use.

## Speed, paging and suggestions

| What | FatSecret | USDA, same searches |
|---|---:|---:|
| One request, middle (P50) | 163 ms | 416 ms |
| One request, slow (P95) | 293 ms | 716 ms |
| Failed requests | 0 of 582 | 0 of 314 |
| Requests for one search | 1 | 1.7 in this set |

- **Paging works, with a trap.** Four pages of 50 held no food twice, and a repeated page was the same. But after the last real page FatSecret goes on with
  looser matches and a new total. "Starbucks latte" has 122 matches, and asking further still gave 50 foods. We must stop at the total of the first page.
- The largest total seen was about 2,500.
- **Autocomplete** answers in 89 ms and gave ideas in 33 of 33 tries. It does not correct spelling: nothing came for "chobanni" or "mcdonlds".
  It would send letters outside while typing, so it is **not** recommended.
- Ten requests at the same moment all worked. The limit per second was not looked for on purpose.

### Requests for one meal (estimate)

A person looks up two foods with the wider search. If a quarter of the searches name a chain, that makes about 0.7 requests to FatSecret and 1.7 to
USDA. Quick search adds none. Real use is unknown.

## How it fails

| What we did | What came back |
|---|---|
| Wrong token, missing permission, too many results asked, unknown food | **Status 200** with an error number inside. The status alone says nothing |
| Asked for Britain, Canada, India or France | **No error, and US data.** The country is silently ignored. So our server must check it |
| Asked for a page far beyond the end | An empty answer with a total of minus 3 |
| A single result | Sometimes a list with one entry, sometimes a single object |
| Nonsense | An empty answer, or loose matches. None held all words |

## Not measured

- Whether nutrition values or menus are correct. We do not use nutrition.
- Regional and small chains, and seasonal items.
- The limit per second, and longer outages. None happened.
- Speed from Vercel, which also needs an answer on internet addresses (FL-27).
- Real people and real typing.

## The 182 new searches

Positions are 1 for first. "none" means not in the first 50. The ID belongs to the first food that fits the rule.

### New searches: restaurant items

| # | Search | USDA hybrid | FatSecret | In its top five, by eye | FatSecret food ID |
|---:|---|---:|---:|---|---:|
| F1 | Chipotle steak burrito | none | 3 | no | 1192699 |
| F2 | Chipotle brown rice | none | 1 | yes | 3921504 |
| F3 | Chipotle sofritas | none | 1 | yes | 5674710 |
| F4 | Chipotle kids quesadilla | none | 1 | yes | 104054370 |
| F5 | McDonald's large fries | 1 | 1 | yes | 68444005 |
| F6 | McDonald's 10 piece chicken mcnuggets | 1 | 1 | yes | 68427859 |
| F7 | McDonald's oreo mcflurry | 1 | 1 | yes | 103243733 |
| F8 | McDonald's snack wrap | 1 | 1 | yes | 104340135 |
| F9 | Starbucks grande caffe latte | none | 1 | yes | 125075074 |
| F10 | Starbucks bacon gouda egg sandwich | none | 1 | yes | 69266360 |
| F11 | Starbucks iced matcha latte | none | 1 | yes | 103646664 |
| F12 | Starbucks cake pop | none | 1 | yes | 5290616 |
| F13 | Starbucks cold brew venti | none | 1 | yes | 103646372 |
| F14 | Chick-fil-A waffle potato fries medium | none | 1 | yes | 104058567 |
| F15 | Chick-fil-A 8 count nuggets | none | 2 | yes | 68752649 |
| F16 | Chick-fil-A cobb salad | none | 1 | yes | 5513824 |
| F17 | Chick-fil-A chick-n-minis | none | none | yes |  |
| F18 | Subway footlong turkey breast | 1 | 2 | no | 68267665 |
| F19 | Subway 6 inch meatball marinara | 1 | 1 | yes | 68265996 |
| F20 | Subway tuna sub | 1 | 1 | yes | 22316125 |
| F21 | Subway chocolate chip cookie | none | 1 | yes | 83543369 |
| F22 | Subway steak and cheese | 1 | 1 | yes | 68267715 |
| F23 | Dunkin' glazed donut | none | 1 | yes | 111928 |
| F24 | Dunkin' medium iced latte | none | 1 | yes | 133749793 |
| F25 | Dunkin' bacon egg and cheese croissant | none | 1 | yes | 104520460 |
| F26 | Dunkin' munchkins | none | 1 | yes | 68758329 |
| F27 | Dunkin' hash browns | none | 1 | yes | 68738019 |
| F28 | Taco Bell doritos locos taco | none | 1 | yes | 68994926 |
| F29 | Taco Bell cinnamon twists | none | 1 | yes | 52365 |
| F30 | Taco Bell mexican pizza | none | 1 | yes | 83500081 |
| F31 | Wendy's small chili | none | 1 | yes | 110331772 |
| F32 | Wendy's chocolate frosty large | none | 1 | yes | 123911483 |
| F33 | Wendy's spicy chicken sandwich | none | 1 | yes | 3924273 |
| F34 | Wendy's baked potato sour cream and chive | none | 1 | yes | 71231949 |
| F35 | Burger King impossible whopper | none | 1 | yes | 29778811 |
| F36 | Burger King chicken fries 9 piece | none | 1 | yes | 83793347 |
| F37 | Burger King hershey's sundae pie | none | 1 | yes | 104995 |
| F38 | Burger King french toast sticks | 1 | 1 | yes | 72269436 |
| F39 | Panda Express chow mein | none | 1 | yes | 51920 |
| F40 | Panda Express beijing beef | none | 1 | yes | 49415 |
| F41 | Panda Express fried rice | none | 1 | yes | 47577 |
| F42 | Panda Express cream cheese rangoon | none | 1 | yes | 72691038 |
| F43 | Five Guys little fries | none | 1 | yes | 76265180 |
| F44 | Five Guys cajun fries | none | 1 | yes | 76265180 |
| F45 | Five Guys veggie sandwich | none | none | no |  |
| F46 | Five Guys bacon burger | none | 1 | no | 5303704 |
| F47 | Domino's medium pepperoni hand tossed pizza | 1 | 1 | yes | 68922445 |
| F48 | Domino's parmesan bread bites | none | 1 | yes | 84025937 |
| F49 | Domino's philly cheese steak pizza | none | 1 | yes | 68922747 |
| F50 | Domino's chocolate lava crunch cake | none | 1 | yes | 650662 |
| F51 | Domino's boneless chicken | none | 1 | yes | 84025941 |
| F52 | Pizza Hut personal pan cheese pizza | none | 1 | yes | 84808419 |
| F53 | Pizza Hut meat lovers large | none | 1 | yes | 84532173 |
| F54 | Pizza Hut breadsticks | 1 | 1 | yes | 437175 |
| F55 | Pizza Hut stuffed crust pepperoni | none | 1 | yes | 84819596 |
| F56 | Pizza Hut buffalo wings | none | 1 | yes | 69868381 |
| F57 | KFC famous bowl | none | 1 | yes | 71312184 |
| F58 | KFC biscuit | 1 | 1 | yes | 4923767 |
| F59 | KFC pot pie | none | 1 | yes | 130328 |
| F60 | KFC mac and cheese | none | 1 | yes | 110078080 |
| F61 | Panera Bread broccoli cheddar soup bowl | none | 1 | yes | 122424084 |
| F62 | Panera Bread fuji apple chicken salad | none | 1 | yes | 84354254 |
| F63 | Panera Bread mac and cheese | none | 1 | yes | 84357270 |
| F64 | Panera Bread bacon turkey bravo | none | 1 | yes | 69219213 |
| F65 | Panera Bread asiago bagel | none | 1 | yes | 145772926 |
| F66 | Popeyes red beans and rice | none | 1 | yes | 74727401 |
| F67 | Arby's classic roast beef | 1 | 1 | yes | 105696130 |
| F68 | Arby's curly fries | none | 1 | yes | 68820270 |
| F69 | Sonic tater tots | none | 1 | yes | 96850691 |
| F70 | Sonic cherry limeade | none | 1 | yes | 69396547 |
| F71 | Jimmy John's italian night club | none | 1 | yes | 84114030 |
| F72 | Jimmy John's vito | none | 1 | yes | 84114005 |
| F73 | Shake Shack shackburger | none | 1 | yes | 2451339 |
| F74 | Shake Shack cheese fries | none | 1 | yes | 2451373 |
| F75 | Raising Cane's chicken fingers | none | 1 | yes | 94226 |
| F76 | Raising Cane's cane's sauce | none | 1 | yes | 113256243 |
| F77 | In-N-Out double double | none | 1 | yes | 114710631 |
| F78 | In-N-Out animal style fries | none | 3 | no | 25786 |
| F79 | Wingstop lemon pepper wings | none | 1 | yes | 73817944 |
| F80 | Wingstop cajun fried corn | none | 1 | yes | 73818347 |
| F81 | Dairy Queen oreo blizzard | none | 1 | yes | 69936725 |
| F82 | Dairy Queen dilly bar | none | 1 | yes | 139592787 |
| F83 | Olive Garden chicken alfredo | none | 1 | yes | 126588396 |
| F84 | Olive Garden breadstick | none | 1 | yes | 70359730 |
| F85 | Cheesecake Factory avocado eggrolls | none | 1 | yes | 84546919 |
| F86 | Cheesecake Factory original cheesecake | none | 1 | yes | 126590447 |
| F87 | IHOP buttermilk pancakes | none | 1 | yes | 105694053 |
| F88 | IHOP french toast | none | 1 | yes | 105694566 |
| F89 | Qdoba chicken burrito | none | 1 | yes | 1112991 |
| F90 | Qdoba queso | none | 1 | yes | 19931307 |
| F91 | Sweetgreen harvest bowl | none | 1 | yes | 9161707 |
| F92 | Sweetgreen kale caesar | none | 1 | yes | 85855339 |
| F93 | Cava greens and grains bowl | none | 1 | no | 113820748 |
| F94 | Cava harissa | none | 1 | yes | 75421304 |

### New searches: brands

| # | Search | USDA hybrid | FatSecret | FatSecret food ID |
|---:|---|---:|---:|---:|
| F95 | Chobani flip almond coco loco | 1 | 1 | 5193943 |
| F96 | Chobani zero sugar mixed berry | 1 | 1 | 50212360 |
| F97 | Chobani oat milk extra creamy | 1 | 1 | 34619226 |
| F98 | Chobani complete vanilla protein | 1 | 1 | 41041079 |
| F99 | Oikos pro strawberry | 1 | 1 | 47877447 |
| F100 | Oikos triple zero banana cream | 1 | 4 | 9585211 |
| F101 | Fage total 5% plain | 2 | 2 | 21676738 |
| F102 | Fage trublend strawberry | none | 1 | 33970049 |
| F103 | Lay's baked original | 1 | 1 | 7867888 |
| F104 | Lay's dill pickle | 1 | 1 | 99947 |
| F105 | Lay's kettle cooked jalapeno | 1 | 1 | 1933917 |
| F106 | Lay's classic 8 oz | 1 | 1 | 46031975 |
| F107 | Doritos flamin hot limon | 1 | 1 | 41047568 |
| F108 | Doritos nacho cheese party size | 1 | 1 | 62888753 |
| F109 | Doritos simply white cheddar | 2 | 1 | 15695051 |
| F110 | Cheetos puffs | 3 | 1 | 78930 |
| F111 | Cheetos flamin hot crunchy | 1 | 1 | 3592065 |
| F112 | Cheetos white cheddar bites | 1 | 1 | 139591476 |
| F113 | Kellogg's special k original | 1 | 1 | 42016 |
| F114 | Kellogg's corn flakes | 1 | 1 | 4550055 |
| F115 | Kellogg's rice krispies treats | 1 | 1 | 2982507 |
| F116 | Kellogg's frosted mini wheats | 1 | 1 | 93708341 |
| F117 | General Mills cocoa puffs | 3 | 1 | 1542551 |
| F118 | General Mills rice chex | 1 | 1 | 58992 |
| F119 | General Mills multi grain cheerios | 1 | 1 | 40954 |
| F120 | Kraft singles american | 1 | 1 | 4221463 |
| F121 | Kraft easy mac | 1 | 1 | 39766983 |
| F122 | Kraft parmesan grated | 1 | 1 | 29523 |
| F123 | Nestle nesquik chocolate milk | 1 | 1 | 2358391 |
| F124 | Nestle toll house chocolate chip morsels | 1 | 1 | 3138564 |
| F125 | Coca-Cola 12 oz can | 1 | 1 | 129637641 |
| F126 | Coca-Cola cherry zero sugar | 1 | 1 | 54835 |
| F127 | Coca-Cola vanilla coke | 1 | 1 | 71267 |
| F128 | Pepsi zero sugar | 1 | 1 | 35448222 |
| F129 | Pepsi mango | 1 | 1 | 48559144 |
| F130 | Great Value 2% milk | 1 | 1 | 4153374 |
| F131 | Great Value old fashioned oats | 1 | 2 | 73170734 |
| F132 | Great Value frozen broccoli florets | 1 | 1 | 49651 |
| F133 | Great Value sharp cheddar cheese shredded | 1 | 1 | 44768 |
| F134 | Great Value whole wheat bread | 1 | 1 | 5854597 |
| F135 | Kirkland protein bar chocolate chip cookie dough | none | 1 | 63869009 |
| F136 | Kirkland mixed nuts | 1 | 1 | 5511805 |
| F137 | Kirkland greek yogurt plain | none | 1 | 2430004 |
| F138 | Kirkland rotisserie chicken | none | 1 | 17425729 |
| F139 | Kirkland organic hummus | none | 1 | 12803027 |
| F140 | Trader Joe's dark chocolate peanut butter cups | none | 1 | 6538770 |
| F141 | Trader Joe's cold brew coffee | none | 1 | 7672358 |
| F142 | Trader Joe's chicken tikka masala | none | 1 | 6958470 |
| F143 | Kroger vitamin d whole milk | 1 | 1 | 42046 |
| F144 | Kroger cottage cheese | 1 | 1 | 6687730 |
| F145 | Good & Gather hummus classic | 1 | 1 | 49634685 |
| F146 | Good & Gather almond butter | 1 | 1 | 99462937 |
| F147 | Aldi clancy's pretzels | none | 1 | 140688971 |
| F148 | 365 organic black beans | 1 | 1 | 4669671 |
| F149 | Halo Top vanilla bean | 1 | 1 | 10278599 |
| F150 | Premier Protein chocolate shake | 1 | 1 | 50660 |
| F151 | Poppi strawberry lemon | 1 | 1 | 45700337 |
| F152 | Olipop vintage cola | 1 | 1 | 37827473 |
| F153 | Beyond Meat burger | 1 | 1 | 13935932 |
| F154 | Oatly barista | 1 | 3 | 27247607 |
| F155 | Dave's Killer Bread good seed | 1 | 1 | 107420 |
| F156 | Celsius sparkling orange | 1 | 1 | 2190816 |
| F157 | Tate's chocolate chip cookies | 1 | 1 | 760648 |
| F158 | Skinny Pop original popcorn | 1 | 1 | 97508506 |
| F159 | Liquid Death mango chainsaw | 1 | 1 | 60394380 |
| F160 | Rao's marinara | 1 | 1 | 29387 |
| F161 | Magic Spoon fruity | 1 | 1 | 29759281 |
| F162 | Siete lime tortilla chips | 1 | 1 | 34158153 |

### New searches: spelling mistakes

| # | Search | USDA hybrid | FatSecret | FatSecret food ID |
|---:|---|---:|---:|---:|
| F163 | chipotel burrito bowl | 31 | 3 | 137908742 |
| F164 | macdonalds big mac | 1 | 4 | 3145844 |
| F165 | mcdonlds fries | 10 | none |  |
| F166 | starbuks caramel macchiato | 6 | 35 | 27940 |
| F167 | chikfila nuggets | none | 1 | 5513824 |
| F168 | dunken donuts glazed | none | 1 | 111928 |
| F169 | tacobell crunchwrap | none | 1 | 83500070 |
| F170 | wendys baconater | none | 1 | 71231634 |
| F171 | panda expres orange chiken | none | none |  |
| F172 | dominoes pepperoni pizza | 1 | none |  |
| F173 | chobanni strawberry yogurt | none | none |  |
| F174 | dorritos cool ranch | 1 | 1 | 71985768 |
| F175 | cheetoes puffs | 2 | 1 | 78930 |
| F176 | kelloggs frosted flaks | 1 | 1 | 76851 |
| F177 | coca cola zero suger | 1 | 1 | 146496095 |
| F178 | grate value milk | none | none |  |
| F179 | trader joes gnochi | none | 1 | 62585903 |
| F180 | oreo cookys | 1 | 1 | 7024269 |
| F181 | bannana | none | 1 | 35755 |
| F182 | brocoli steamed | none | 1 | 74896160 |
