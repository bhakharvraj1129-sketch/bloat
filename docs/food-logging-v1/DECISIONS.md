# Decision register for food logging V1

Updated 23 December 2026. **Settled so far:** FL-01 (the limits on Phase 1), FL-05 (no barcodes in V1) and
FL-14 (the USDA key). The owner has not yet approved any of the other proposals below.

- FL-01 to FL-12 come from the supplied tracker and keep its numbers.
- FL-13 to FL-18 were added here, because the tracker does not cover them.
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
| Barcode APIs and stored barcode numbers | USDA as the packaged-food source, if FL-06 is approved |
| Barcode acceptance tests and targets | All other tests |

What follows from this:

- **Open Food Facts has no part in V1.** Barcodes were its only proposed V1 use. Its licence review can wait.
- **The app's existing camera setting is not touched.** It was there before this project (`next.config.ts`). V1 neither uses
  nor changes it.
- The barcode results in [BENCHMARK.md](BENCHMARK.md) stay as a record. What we learned is kept in
  [CATALOGUE.md](CATALOGUE.md), "For a future version".

Bringing barcodes back needs a new owner decision.

## The D56 conflict

D56 (owner, 10 Dec 2026) allows **USDA food names only**. It rules out nutrients, guessing ingredients from a name,
Open Food Facts, MyFitnessPal, Monash and recipe collections. Brand names were also left out when the list was built.

Food logging V1 needs brands, restaurant items and serving sizes. These go beyond D56. **D56 stays in force
until the owner approves FL-06.** Nothing in this folder changes it.

Three more owner rules are affected. The handoff covers calories, and notes that the app has no gram portions today. It
does not mention the feature freeze. The Master Plan's "Later" listing for label scanning is no longer affected, because
V1 scans nothing.

| Rule | Where | Question |
|---|---|---|
| Feature freeze: no new development cycle, no unrelated features | Root `DECISIONS.md`, 10 Dec 2026, evening | FL-13 |
| No calorie number anywhere | Master Plan C34, test Q104 | FL-08 |
| Portions in everyday units; portion weight is never estimated | Master Plan C33 and the photo-meal rules | FL-07 |

## Closed

- **FL-05, barcodes** (owner, 23 Dec 2026): deferred to a future version. Details above.
- **FL-14, USDA key** (owner, 23 Dec 2026): obtained. It is stored outside the repository, and the USDA test is done.

## Needed first

| # | Question for the owner | Recommendation |
|---|---|---|
| FL-06 | Do you approve an addition to D56 for named fields only: food names, brands, market, source ID numbers, serving size and weight, and optional label ingredients where the licence allows? | Yes, for USDA data. Approve each other source on its own |
| FL-13 | Does V1 lift the feature freeze of 10 Dec? | Yes, for food logging only, starting with Phase 2 |
| FL-07 | May people enter grams and ounces, as well as today's units? | Yes, as an option. Only an amount the person types or the label states. Never a guessed weight or conversion |
| FL-08 | Do calories, macros and nutrition targets stay out of V1? | Yes, keep them out |

## Needed before the specification is final

| # | Question for the owner | Recommendation |
|---|---|---|
| FL-02 | Which countries, in what order? | US first, then the UK, then continental Europe country by country. India and Canada keep what they have today |
| FL-03 | Is USDA FoodData Central the base for everyday and branded foods? | Yes, using its downloads and with USDA credited. Measured on 23 Dec: right answer in the top five for 96% of everyday and 77% of supermarket searches ([BENCHMARK.md](BENCHMARK.md)) |
| FL-04 | How do restaurant foods work? | USDA found 53% of the restaurant searches and nothing for Chipotle, so it is not enough. Always offer private manual entry. Add FatSecret only if access, coverage and storage rights are all confirmed. Simple meal builders that we write are a further option ([PROVIDERS.md](PROVIDERS.md)) |
| FL-09 | How is a customized restaurant meal recorded? | One meal with the exact item, variant and size, plus parts the person confirms. A part not mentioned is unknown, never "didn't have". No part is counted twice |
| FL-10 | What is Free and what is Pro? | Free: search, diary, private custom foods and favorites. Pro: ingredient answers and insights, as now. Saved dishes hold ingredient answers and are Pro today, so a Free custom food must be a simpler, separate thing |
| FL-11 | May anything cost money? | No paid provider, hosting plan or API use without your clear yes |
| FL-12 | How would it be released later? | Behind a switch that is off by default. Local tests with made-up data first, then the test preview if you approve |
| FL-15 | May FatSecret be asked two things in writing: can food names stay in a person's diary for good, and is a symptom diary allowed? | Yes, now that you have applied. The text is ready in [fatsecret-questions.md](fatsecret-questions.md). Its pages allow only ID numbers to be kept for good |
| FL-16 | May typed food text go to an outside service? | Prefer our own stored USDA copy, so nothing leaves. If a service is used, send only the food text, from our server, and update the privacy text |
| FL-17 | Do meals get Breakfast, Lunch, Dinner and Snacks or drinks labels? | Yes, always optional. This is new: meals have no such label today |
| FL-18 | May the app offer USDA's older chain items, mostly from 2018? | Yes, as names only, with the year shown. The person confirms what they had |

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
