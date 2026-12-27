# Food logging V1: screens and flows

> **Replaced for the layout on 26 December 2026:** GPT Astra's UI-3 is the approved design. The data and states are in [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md). Where this file speaks of a cache, of a
> second service asked by itself, or of one permission for all, the newer files count.

> **Input for GPT Astra, not a final design.** Since Prompt C.1, Astra owns all UI and UX design and frontend work. The layouts,
> steps and wording below are an earlier draft by Claude Code, kept as reference. **The rules about data and safety are binding.** They are
> listed in [FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md), section 10. If the two files differ, the handoff wins.
>
> **Changed on 24 December 2026:** the server now tells three things apart: not looked everywhere, found, and not listed by USDA. "No match" may be said only
> for the last one ([FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md), section 4). A new Bloat interface is being developed too, so nothing below should be read as fixed.
>
> **Needs revalidation** by Astra.

Written on 23 December 2026 (Prompt C) and adjusted for the hybrid (Prompt C.1). **Nothing here is built.** FL numbers
refer to [DECISIONS.md](DECISIONS.md). Barcodes are not in V1 (FL-05): there is no scanner,
no barcode box and no new camera permission.

## 1. The idea in five lines

1. Food logging grows inside **Add meal**. There is no new tab, page or second diary.
2. Typing "toast" and tapping **Save meal** works exactly as today. Everything new is optional.
3. While you type, matching foods appear. Tap one to add it, with an amount if you want.
4. If a food is missing, you add it yourself. A meal always saves, even when food search is down.
5. A name or a label never decides a food group. The person does.

MyFitnessPal is used only as a list of useful functions: search, recents, favorites, amounts and saved meals. Its look,
wording, artwork and data are not copied.

## 2. It must look like it was always there

### Rules

- Use only what the Silver design already has. No new color, font, shadow, gradient, corner size or animation.
- The source is `src/app/globals.css` (tokens), `src/app/silver.css` (classes), `src/components/ui.tsx` (components) and
  root `DECISIONS.md` choice 54. If this file and the code disagree, the code wins.
- Existing screens are not redesigned. Only the places in section 14 change, and only while the switch is on.
- Wording: sentence case, plain "and", no emoji, none of `BANNED_PHRASES`.

### Tokens to reuse

| Need | Token or class | Value today |
|---|---|---|
| Page, card and sheet background | `--ground`, `--surface` | Light `#fbfbfc`, `#ffffff`. Dark `#0e0f11`, `#17181b` |
| Text, quiet text | `--ink`, `--ink-muted` | Light `#111214`, `#63666c`. Dark `#f1f2f4`, `#a4a7af` |
| Hairlines | `--line`, `--s-row-line` | Light `#e2e3e6`, `#ebedef` |
| Soft panels and icon tiles | `--subtle`, `--s-tile` | Light `#f4f5f6`, `#f3f4f6` |
| Field border, chosen chip | `--s-field`, `--s-chip-on` with an `--ink` border | Light `#d7d9dd`, `#f3f4f5` |
| Warning color | `--alert` | Only for deleting and failed saves. Never for a food |
| Font | `--font-body` (Inter, bundled) | 15px rows, 14px captions, 16px fields |
| Headings | `.t-title`, `.t-section`, `.s-h4`, `.t-body-strong`, `.t-label`, `.t-caption` | As defined |
| Corners | 11px chips, 12px fields, 13px buttons and tiles, 18px cards, 29px sheet | `--radius-sm`, `--radius-md`, `--radius-lg` and Silver classes |
| Spacing | 22px sheet sides (28px from the `md` width), 20px between blocks, 7px between chips | From `Sheet` and `.s-chips` |
| Shadows | None | `--shadow-card` is `none` |
| Timing | `--dur-press` 150ms, `--dur-base` 220ms, `--ease-out` | Sheet opens in 400ms, closes in 180ms |

Dark mode needs no extra work if only tokens are used. A fixed color in new code is a defect (test V-02).

### Components to reuse

| Need | Component | Where |
|---|---|---|
| The sheet: bottom on phones, right side on computers | `LogSurface` around `Sheet` | `components/today/log-surface.tsx`, `components/ui.tsx` |
| Main, second and quiet buttons | `Button` | `ui.tsx` |
| Saving, saved, retry, check save status | `SaveButton`, `SaveStatus`, `useSave()` | `save-button.tsx`, `ui.tsx`, `lib/client/hooks.ts` |
| Two to four short choices | `Segmented` (at most four, each up to 18 letters) | `ui.tsx` |
| Quick picks and more than four choices | `Chip`, `ChipGroup` | `ui.tsx` |
| Text box and unit list | `Field`, `inputClass`, a native `select` as in Add meal | `ui.tsx`, `meal.tsx` |
| A tappable result row | `.s-histrow`: name, small line, chevron | `silver.css` |
| Food group answers | `FoodGroupsField` | `components/today/food-groups.tsx` |
| Several foods in a meal | `MealItemsField`, extended | `components/today/meal-items.tsx` |
| Time and portion questions | `TimePick`, `QuestionField` with `ML-04` | `timepick.tsx`, `question.tsx` |
| Loading rows inside a sheet | `.skeleton h-12`, as in "Checking ingredients…" | `globals.css` |
| Whole-screen loading, error and empty | `Loading`, `ErrorState`, `Empty` | `ui.tsx` |
| Notice inside a sheet | `rounded-[14px] bg-subtle p-3 t-caption`, as today | `meal.tsx` |
| Field problem | `FieldMessage` | `field-message.tsx` |
| Pro marker | `ProTag` | `ui.tsx` |
| Icons | `SIcon` first (`meal`, `plus`, `close`, `right`, `left`, `check`, `info`, `trash`, `replay`). Lucide with `ICON` (20px, 1.7) only for what it lacks: `Star`, `Search` | `silver/art.tsx`, `ui.tsx` |

### New pieces, and why each is needed

| New piece | Built from | Why |
|---|---|---|
| `FoodResults` | `.s-histrow` rows in a list | Today's suggestions are chips. Chips cannot show a brand and pack size |
| `FoodAmount` | Input, `select`, `Chip`, `Segmented` | One place for amount and serving |
| `MealBuilder` | `Chip`, `Segmented` | Parts of a bowl, burrito or burger |

They live in `src/components/food-logging/` and hold no styles of their own beyond existing classes and tokens. No new
package is needed.

## 3. Where things live

| Place | Change |
|---|---|
| Today, "Meal" tile | None. It opens Add meal, as now |
| Today, "Today so far" | Same row. The small text may read "12:30 PM · Lunch" |
| History, a chosen day | Same rows. The caption "Meal" becomes "Lunch" when a label was chosen. "Have again" joins View, Edit and Actions |
| Day page | The meal card lists foods with amounts, grouped by restaurant meal |
| Computer sidebar | None. "Log something" already opens the same sheet |
| Phone bottom bar | None. Still five places |
| Patterns, Journey, Reports | None. They read the same answers as today |
| "Keep an eye on it" mode | None |

**The food diary is Today and History.** Meals stay in time order. Labels are a caption, not a new grouping, so a
meal with no label is never hidden.

## 4. Add meal, with food search

All steps are in the same sheet. Its title changes with the step.

```text
Add meal                                    (x)
What did you have?
[ chobani van                                ]
  Chobani Vanilla Blended Non-Fat Greek…     >
  Chobani · 150 g serving
  Chobani Yogurt, Greek, Nonfat, Zero S…     >
  Chobani
  See all results
Food names and labels from USDA FoodData Central…

In this meal                                     (after the first food is added)
  Chobani Vanilla Blended…     1 serving     >
  + Add another food

Which meal was it? (optional)
[ Breakfast | Lunch | Dinner | Snack ]
When did you have it?      (as today)
How much did you have?     (as today)
[ Save meal ]                                    (fixed at the bottom, as today)
```

- **Search starts at two letters**, 250ms after the last key, as today. The newest text wins; older replies are dropped.
- **Up to four matches** show under the box. "See all results" opens Find food.
- **Order:** your own recent foods, favorites and private foods first, then our small list and cached foods.
- **The wider USDA search** starts only when the person asks, with a button or Enter. The words then leave our server (FL-16).
- **Tapping a match** adds it to the meal and opens its amount. The typed words leave the box.
- **The typed text can always be saved as it is.** No match is ever required.
- **The meal's name** is made from its foods ("Chobani vanilla yogurt and granola"), up to 300 letters, and can be edited.
- **Meal label:** nothing is chosen in advance, whatever the time is. Tapping the chosen one again clears it.
- The existing questions about size, speed and where it was made stay in their places. The size question still matters: it
  feeds the "large meal" comparison, and an amount in grams never answers it.
- **Limit:** 12 foods or parts in a meal, as today. At 12, the add button is replaced by "This meal has 12 items, the
  most it can hold."

## 5. Find food

Opened by "See all results" or "Add another food".

```text
Find food                                   (x)
[ search box                                 ]
[ All | Everyday | Brands | Restaurants ]
Favorites                 (before typing)
Recent
Your foods
Saved meals
---- or, once typing ----
  name                                       >
  brand · pack or serving · 12 sizes
  …20 rows
[ Show more ]
Add it yourself
Back to meal
```

| Part | Rule |
|---|---|
| Before typing | Favorites, recent (30 days, as today), your foods, saved meals. A section with nothing in it is not shown |
| Row, first line | The food's name, up to two lines, then cut with "…" |
| Row, second line | Brand, then pack size or serving, then "12 sizes" when records share a name |
| Old record | "Label from 2017" when the supplier's date is before 2020. "From a 2018 menu" for older chain items (FL-18) |
| Close matches | Under the heading "Close matches" when the words do not match exactly, so a guess never looks like a hit |
| Same name, different sizes | One row. The size is chosen in the next step |
| Show more | Adds 20 rows, up to 100. Then: "Try adding a brand or flavor." |
| Quick and wider results | Quick results come from our own copy and are **not complete**. The wider search replaces them after about 0.6 seconds |
| Nothing in the quick results | Never "not found". Offer the wider search |
| Restaurants | See section 9 |

**Exact product choice.** Flavor, fat level and variety are separate rows, because they are separate products. Pack size
is chosen in the amount step. The app never merges two flavors and never picks one for the person.

## 6. Amount

```text
How much?                                   (x)
Classic potato chips
Lay's
Which size?      ( 8 oz ) ( 10 oz ) ( Not sure )      (only when there are several)
Quick amounts    ( 15 chips ) ( Half ) ( 2 servings )
[ 1      ] [ servings  v ]
1 serving is 15 chips (28 g)
[ Small | Medium | Large | Not sure ]
How was it made?                                       (as today)
☆ Add to favorites
[ Add to meal ]
Back
```

- **Everything is optional.** "Add to meal" works with nothing filled in. Nothing is chosen in advance.
- **Units** (FL-07): servings, g, oz, cups, pieces, slices, bowls, plates, cans or bottles, packages, fl oz, ml. The list
  starts with units that make sense for the food, then follows the person's US or metric setting.
- **Quick amounts** come only from the food's own record. A food without them shows none.
- **The helper line** shows only facts from the record. For 2 servings of a 28 g serving it may say "2 servings (56 g)".
- **Conversions** are allowed only for g and oz, for fl oz and ml, and between servings and weight or volume when the
  record states both. Cups to grams only when that food's record gives a cup weight. Otherwise no conversion is shown.
- **What is saved** is what the person entered. A conversion is only displayed.
- Small, Medium and Large always stay available, and always include Not sure.

## 7. Ingredient answers

Pro, as today (FL-10). Opened from a food in the meal. It uses `FoodGroupsField` with its existing three answers.

```text
What was in it?                             (x)
Chobani Vanilla Blended Non-Fat Greek Yogurt
The label mentions milk. Labels can be out of date.
Milk and dairy with lactose    [ Had | Didn't have | Not sure ]
The label also lists flavors or spices, so other things may be in it.
Other food groups              (opens the rest)
Groups you leave alone stay unknown, not "didn't have".
[ Done ]
```

- **Nothing is answered in advance**, even when the label is clear.
- **The label only moves a group to the top.** Groups it does not mention are never marked "Didn't have".
- "May contain" and "made in a facility" lines are ignored: they are about traces.
- 26% of labels sampled mention flavors, spices or seasoning without saying which. The note above appears for those.
- **Today's keyword list cannot be used on labels.** On the real Chobani vanilla label it reads "locust bean gum" as
  beans and "lemon juice concentrate" as fruit sugars. It also reads coconut milk as dairy and rice flour as wheat. V1
  needs its own reviewed list for labels (FL-22).
- Free accounts see one quiet line with `ProTag`, in the same style as the existing Pro row in Add meal.
- **Leaving something out is not a "Didn't have" answer.** "Without onions" on a burger does not clear onion and garlic,
  because the sauce may contain them.

## 8. Your own foods

```text
Add your own food                           (x)
Name            [ Grandma's dal              ]
Brand or place  [ optional                   ]
One serving is  [ 1 bowl ]  [ 250 ] [ g v ]     (optional)
[ Save and add ]     Only you can see this food.
```

- Only the name is required. The search text is filled in as the name.
- Private to the account. Never published, never suggested to anyone else.
- Editing one changes future meals only. Old meals keep what was saved with them.
- Deleting one removes it from the list and from favorites. Old meals keep its name.
- Free (FL-10). It holds no ingredient answers; Pro's saved recipes still do that.

## 9. Restaurants

USDA has no menu items for Chipotle, Starbucks, Panda Express, Five Guys, Panera or Dunkin ([BENCHMARK.md](BENCHMARK.md)). So V1
says so and helps the person record the meal.

**When a chain is typed and there is no item for it:**

```text
We don't have Chipotle's menu.
Build it from parts, or add it as your own food.
[ Build a meal ]   [ Add it yourself ]
```

A small list of chain names, as plain text, makes this message possible. No logos, and no hint of a partnership. A bottled
Starbucks drink is shown with its brand under Brands, never as the cafe drink.

**Build a meal** (FL-04, FL-09)

```text
Build a meal                                (x)
What is it?  ( Burrito bowl ) ( Burrito ) ( Taco ) ( Burger ) ( Sandwich or sub )
             ( Pizza ) ( Salad ) ( Noodle or rice bowl ) ( Something else )
Where from?  [ Chipotle ]   (optional)
Base         ( White rice ) ( Brown rice ) ( Greens )
Protein      ( Chicken ) ( Steak ) ( Pork ) ( Tofu )
Beans        ( Black beans ) ( Pinto beans )
Toppings     ( Tomato salsa ) ( Corn ) ( Cheese ) ( Sour cream ) ( Guacamole )
Your own     [ add a part ]
Chosen: White rice · Black beans, half · Chicken · Cheese
[ Add to meal ]
```

- The parts are common words we write ourselves. They are not copied from any menu.
- Tap a chosen part to set Light, Regular, Extra, Half or Double. Nothing is assumed.
- Each part becomes one of the meal's 12 items, under one group name. **The bowl itself is not an item**, so nothing is
  counted twice.
- Parts that were not tapped are unknown. The sheet says so: "Parts you don't pick stay unknown."
- For a simple item, such as a burger, "Left anything out?" takes short notes such as "pickles". A note is only a note.

## 10. Favorites, saved meals and having a meal again

| Feature | How it works |
|---|---|
| Favorite | A star in the amount step. `aria-pressed`, with the word "Favorite" beside it |
| Saved meal | "Save this meal for next time" after choosing at least one food. Keeps foods and amounts, not ingredient answers |
| Use a saved meal | One tap in Find food adds all its foods. Each can be changed before saving |
| Have again | On a past meal in History. Opens Add meal with the same foods and amounts, and the time set to now |
| Ingredient answers | Not copied. On Pro, "Same ingredients as last time" copies them with one deliberate tap |

Pro's existing saved recipes keep working as they do now. They appear in the same "Saved meals" list, so there is one
place to look. Whether saved meals are Free is FL-20.

## 11. Editing and deleting

- **Edit** opens the existing Edit meal sheet with the foods, amounts, label and time.
- A name-only change still sends no time, as today.
- If the meal changed on another device: the existing message and "Reload this day".
- Without Pro, a meal that holds ingredient answers for its items is shown but its items are locked, as today.
- **Delete** uses the existing Delete button and confirmation. It removes the meal with its foods and answers. Reports that
  used it are marked out of date, as today.
- Closing with unsaved work asks "Close without saving?", as today.

## 12. States and exact words

| State | What the person sees |
|---|---|
| Searching | Three `.skeleton h-12` rows. Earlier results stay until new ones arrive. "Searching…" for screen readers |
| Slow, after 2 seconds | "Still searching. You can keep typing or save what you have." |
| No match in the quick search | Offer the wider search. Do not say "no match" |
| No match in the wider search | "No match for "xyz"." and "Add it yourself" |
| Wider search running | Quick results stay usable. It takes about 0.6 seconds, and at most 4 |
| Words that look personal | "Those words weren't sent. Try just the food's name." |
| Close matches only | Heading "Close matches" |
| Search not available | "Food search isn't available right now. Type what you had. Your meal saves as usual." |
| Too many searches | "Please wait a moment, then search again." |
| No connection | "Connection lost. Check your connection and try again." What was typed stays |
| USDA down or over its limit | Our own results show as normal. One quiet line: "The wider food search isn't available right now." |
| Food changed since it was chosen | "This food's record changed. Check it and add it again." |
| Nothing yet in Favorites, Recent or Your foods | The section is not shown |
| Save failed, or no reply | The existing "Retry" and "Check save status" |

Search trouble never blocks **Save meal**, bloating, or anything else on Today.

## 13. Phones, computers and access

| Topic | Rule |
|---|---|
| Phone | Bottom sheet, at most 91% of the height, as today. The main button stays fixed at the bottom |
| Computer, from 1024px | The same sheet on the right, 460px wide. No second column and no new page |
| Keyboard open on a phone | The sheet already moves above it. Results must stay visible under the box |
| Widths to check | 320, 390, 430, 768, 1024, 1440, and 200% zoom. No sideways scrolling |
| Touch size | Rows at least 51px, buttons 52px, chips 39px, as in Silver |
| Keyboard | Everything reachable with Tab. Enter in the search box searches; it never saves the meal |
| Focus | Moves to the step's title on a new step, and back to what opened it on closing |
| Screen reader | The number of results is announced once, politely. Rows read name, brand, then size |
| Selection | Shown with a tick and a border, never color alone |
| Reduce motion | Nothing moves, using the app's existing setting |
| Long names | Wrap to two lines. The full name is on the amount step |
| Languages | Any script can be typed and saved. Catalogue names are English |

## 14. Existing files Phase 2 would touch

Listed so the change stays small. **None has been changed.** These files are Astra's to change, in Phase 2 only.

| File | Smallest change |
|---|---|
| `src/components/today/meal.tsx` | With the switch on, show `FoodResults` in place of the two suggestion chip groups, and the label question |
| `src/components/today/log-surface.tsx` | Pass the inner step on, so focus moves on each step. Today only the outer step is passed |
| `src/components/today/meal-items.tsx` | Show the amount and group on an item, and keep the item's id when editing |
| `src/app/(app)/day/[date]/day.tsx` | Show amounts, groups and the label. Add "Have again" |
| `src/app/(app)/today/today.tsx` | Add the label to the small text of a meal row |
| `src/components/today/types.ts` | New optional fields |

With the switch off, none of these screens may change by a single visible pixel (test V-01).

## 15. Four worked examples

Real USDA records from the benchmark. Taps are counted from Today.

### A. Chobani yogurt

1. Tap **Meal**. Type "chobani vanilla".
2. Tap "Chobani Vanilla Blended Non-Fat Greek Yogurt". The record says 150 g in a serving.
3. Tap "1 serving", then **Add to meal**.
4. Optional: Breakfast. On Pro, the label mentions milk, so "Milk and dairy with lactose" is at the top. Tap Had.
5. **Save meal**. Five taps without the optional parts.

Saved: the name, "Chobani", 1 serving, 150 g in a serving, the USDA record number and release. A later label change does
not alter it.

### B. Lay's chips

1. **Meal**, type "lays classic", tap "Classic potato chips", Lay's, "12 sizes".
2. Choose 8 oz, then "15 chips". **Add to meal**, **Save meal**.
3. On Pro, the label lists potatoes, oil and salt. None of these points to a food group, so nothing is suggested. The
   person can still mark "Fried or high-fat food".

### C. McDonald's

1. **Meal**, type "big mac", tap "Big Mac (McDonalds)". Amount: 1 piece. "Left anything out?" pickles.
2. "Add another food", type "mcdonalds fries". The row says "From a 2018 menu". Choose Medium.
3. Lunch, Restaurant or takeaway, **Save meal**.
4. All food groups stay unknown until the person answers. "Without pickles" changes no answer.

### D. A Chipotle bowl

1. **Meal**, type "chipotle". The sheet says "We don't have Chipotle's menu."
2. **Build a meal**, Burrito bowl, Where from: Chipotle.
3. Tap White rice, Black beans (Half), Chicken, Cheese, Tomato salsa (Extra). **Add to meal**.
4. On Pro: beans Had, dairy Had, onion and garlic Not sure.
5. "Save this meal for next time" if wanted. **Save meal**.

Saved: one meal, "Chicken burrito bowl, Chipotle", with five parts in one group. Beans and dairy count as had. Onion and
garlic stays unknown. No other group is ruled out.

## 16. What is decided, and what is not

Approved: FL-06, FL-07, FL-08, FL-10 and FL-20, as this file assumed. FL-21 is approved in principle, and its wording comes from Astra's design
phase. FL-22 may be switched on only after the 200-label check. FL-09, FL-16, FL-17 and FL-18 were approved on 26 December, with the conditions in [DECISIONS.md](DECISIONS.md).
