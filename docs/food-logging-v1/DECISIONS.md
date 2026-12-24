# Decision register for food logging V1

Updated 24 December 2026, after the technical review. **The review changed the design, but no decision.** No new decision was needed.

| State | Decisions |
|---|---|
| **Approved** | FL-01, FL-05, FL-06, FL-07, FL-08, FL-10, FL-13, FL-14, FL-19, FL-20, FL-21, FL-22. Some have conditions: see below |
| **Still open** | FL-02, FL-03, FL-04, FL-09, FL-11, FL-12, FL-15, FL-16, FL-17, FL-18, FL-23, FL-24 |

An approval here covers only what its row says. **None of them starts Phase 2.**

- FL-01 to FL-12 come from the supplied tracker and keep its numbers.
- FL-13 to FL-24 were added here, because the tracker does not cover them.
- "FL" numbers belong to this folder. "D" numbers are in the root `DECISIONS.md`, which Phase 1 does not edit.

## In force now: the Phase 1 scope freeze (FL-01)

Set by the owner's request of 23 Dec 2026 and by the handoff ([PLAN.md](PLAN.md), "Hard scope").

- Planning only, until Sunday 27 December 2026 (Central time).
- Changes only inside `docs/food-logging-v1/`, on `feature/food-logging-v1`.
- No app code, tests, migrations, dependencies, settings, workflows, Supabase or Vercel changes.
- No pull request, merge, publishing or workflow run. No real user data. No spending.
- Phase 2 waits for the owner's separate yes, even if every check passes.

## Decided: no barcodes in V1 (FL-05)

**Owner, 23 December 2026:** barcode scanning and manual barcode lookup are deferred to a future version of food logging.

| Not in V1 | Still in V1 |
|---|---|
| Scanner screens and buttons | Finding packaged foods by name and brand |
| Any new camera permission | Pack size, serving size and flavor choices |
| A box to type a barcode number | Private entry for anything not found |
| Barcode APIs and stored barcode numbers | USDA as the packaged-food source, approved in FL-06 |
| Barcode acceptance tests and targets | All other tests |

What follows from this:

- **Open Food Facts has no part in V1.** Barcodes were its only proposed V1 use. Its licence review can wait.
- **The app's existing camera setting is not touched.** It was there before this project (`next.config.ts`). V1 neither uses
  nor changes it.
- The barcode results in [BENCHMARK.md](BENCHMARK.md) stay as a record. What we learned is kept in
  [CATALOGUE.md](CATALOGUE.md), "For a future version".

Bringing barcodes back needs a new owner decision.

## Approved by the founder on 23 December 2026 (Prompt C.1)

| # | What was approved | Conditions and limits | What it does not approve |
|---|---|---|---|
| FL-06 | D56 is widened: USDA food names, brands, variants, record numbers, market, published serving sizes, package sizes and ingredient labels | USDA only | Any other provider. Each needs its own approval |
| FL-07 | Optional grams, ounces and everyday units | Never guess a weight. Never change the meal-size answer by itself | Conversions the record does not support |
| FL-08 | Calories, macros and nutrition targets stay out of V1 | | |
| FL-10 | Free: food search, brands, restaurant logging, amounts, favorites, own foods. Pro: ingredient answers, ingredient suggestions and advanced insights | | Any change to what Pro has today |
| FL-13 | The feature freeze is lifted for Food Logging V1 only | **Takes effect only when Phase 2 is authorized separately** | Phase 2 itself |
| FL-19 | The hybrid: USDA live, plus a small list and a cache in Supabase. It replaces the 100,000-food proposal | The design still needs technical review. No spending | Sending real people's searches to USDA (FL-16). A paid plan (FL-11) |
| FL-20 | Saved meals with foods and amounts are Free | Pro's saved recipes stay exactly as they are | Ingredient answers in saved meals |
| FL-21 | Optional questions on meal type, amount and left-out parts, **in principle** | Final wording is reviewed in Astra's design phase | Any wording |
| FL-22 | Building a separate word list for reading labels | **May be switched on only after a documented check by people on at least 200 real labels.** It never confirms a food group by itself | Switching it on now |

**In force now:** the approvals guide the planning. The app and its rules are unchanged, because Phase 2 has not been authorized.

### How D56 stands

D56 (10 Dec 2026) allowed USDA food **names** only. FL-06 widens it for USDA, as listed above. Everything else D56 rules out stays
ruled out: Open Food Facts, MyFitnessPal, Monash, recipe collections, nutrients, and guessing ingredients from a name.
The root `DECISIONS.md` still shows the old text, because Phase 1 may not change it. **Copying FL-06, FL-07 and FL-13 there is the first
step of Phase 2.** FL-07 also changes the Master Plan's rule on everyday units (C33).

## Closed

- **FL-05, barcodes** (owner, 23 Dec 2026): deferred to a future version. Details above.
- **FL-14, USDA key** (owner, 23 Dec 2026): obtained. It is stored outside the repository, and the USDA test is done.
- **The nine approvals of Prompt C.1** are in the table above.

## Decisions still open

**These are recommendations, not approvals.** To answer, name the number and say yes, no, or what you want instead.

| # | Decision required | Recommended answer | Reason | Alternatives | Risks and dependencies |
|---|---|---|---|---|---|
| | **Blocks real people using the wider search** | | | | |
| FL-16 | May real people's food words be sent to USDA, and how? | Yes, but only: on a tap or Enter; cleaned and filtered; without any identity; with a clear privacy notice; after the security review | The hybrid needs it to find most packaged foods. What someone eats, in this app, is close to health data | Ask for agreement first. Or never send, and use only our small list. Or load all of USDA's data on a paid plan | **Not authorized today.** USDA's own privacy policy could not be read. Needs the security agent and legal advice. Since 24 December the design needs a second setting that names this approval, so it cannot start by accident |
| | **Needed during design and build** | | | | |
| FL-04 | How do restaurant meals work at launch? | Private entry and Build a meal for everyone. FatSecret only after its five checks | C.1 keeps both. By eye, 7 of 20 new restaurant searches found the right item | Wait for FatSecret before launch | People may expect menus. The app must say plainly that it lacks them |
| FL-09 | How is a customized meal recorded? | One meal whose parts share a group. A part not picked is unknown. "Left out" is only a note | No double counting. FL-21 approves the left-out question in principle, not this rule | One line of text with no parts | At most 12 parts and foods in a meal |
| FL-17 | Which meal types, and is anything chosen in advance? | Breakfast, Lunch, Dinner and Snack. Nothing chosen in advance | FL-21 approves the question in principle. The choices are not confirmed | Other names, or a choice suggested by the time | Wording review with Astra |
| FL-18 | Offer USDA's older chain items, mostly from 2018? | Yes, as names only, with the year shown | 227 items from 17 chains, and our only restaurant data | Only the 14 newer ones. Or none | Menus have changed. None lists ingredients |
| FL-24 | May USDA's packaged-food file (187 MB) be downloaded once, outside the repository? | Yes, in Phase 2 | It gives the list of brand words for "Did you mean…" | No brand spelling help at first | Free. No product is loaded from it |
| | **Needed before launch** | | | | |
| FL-23 | Who asks USDA for a higher limit, and when? | You, before the public launch. The text can be drafted | The stated limit is 1,000 requests an hour. The hybrid is estimated to reach it near 4,600 daily users, or 1,700 in a busy case (updated 24 December: whole pages are kept now) | A bigger cache. Fixed addresses at $100 a month. Or all data on a paid plan | USDA counts by address, and Vercel's addresses are shared. It also likes to know which products use its data |
| FL-12 | How is it released? | Behind switches that are off. Local tests, then the test preview if you approve | Safe to stop at any time | Straight to everyone on the preview | The preview's settings check must learn the new switches |
| FL-02 | Which countries, in what order? | US first, then the UK, then other European countries one by one | The food data is American | US and UK together | Sign-up allows only the US, Canada and India today. European health-data rules need legal review |
| FL-03 | Confirm USDA as the main source for V1? | Yes | FL-19 builds on it, but it was not named in the approvals | Another main source | Follows from FL-19 |
| | **Any time** | | | | |
| FL-15 | Send FatSecret the drafted questions? | Yes, now | Its rules allow only ID numbers to be kept, and a reply may take time | Wait for approval first. Or drop FatSecret | Its terms also forbid health advice |
| FL-11 | May anything cost money? | Not without your clear yes each time. C.1 repeats this for now | You set this limit | A monthly limit agreed in advance | Nothing in the hybrid needs money at the start |

### What only others can settle

| Who | What |
|---|---|
| FatSecret | Account approval. Written permission to store. Whether a symptom diary is allowed |
| USDA | A higher request limit. How it treats API request logs |
| Security agent | The audit of [SECURITY-HANDOFF.md](SECURITY-HANDOFF.md) |
| Technical coordinator | Review of the hybrid, the database and the API |
| GPT Astra | Screens and the wording for FL-21 |
| Legal advice | Sending food words outside. Brand names as plain text. Any European launch |

## How decisions changed

| When | Change |
|---|---|
| 23 Dec, Prompt B | FL-16 recommended **not** sending any text to USDA, because all data would be stored by us |
| 23 Dec, Prompt C | FL-19 proposed up to 100,000 stored foods on the Free plan |
| 23 Dec, Prompt C.1 | The founder chose the hybrid. FL-16 is now a real question again. FL-23 and FL-24 were added |
| 24 Dec, technical review | No decision changed. FL-16 became smaller: saving a meal no longer contacts USDA at all. Only the wider search and an unknown food's details do |

## Where the first draft's numbers went

The first version of this register (commit `b7e8d5d`, file `owner-decisions.md`) was written before the tracker arrived
and used clashing numbers. Use only the numbers above.

| Old | Now |
|---|---|
| FL-1 (send the two documents) | Closed: both arrived on 23 Dec 2026 |
| FL-2 (D56 and the freeze) | FL-06 and FL-13 |
| FL-3 (calories) | FL-08 |
| FL-4 (portions) | FL-07. The old advice was no weights at all. The handoff proposes optional grams and ounces, so the advice changed |
| FL-5 (Free and Pro) | FL-10 |
| FL-6 (two accounts) | FL-14 for data.gov, tracker task P08 for FatSecret |
| FL-7 (ask FatSecret) | FL-15 |
| FL-8 (Open Food Facts) | FL-05, now closed: not in V1 |
| FL-9 (text sent outside) | FL-16 |
| FL-10 (US only?) | FL-02 |
| FL-11 (restaurants without a source) | FL-04 |
