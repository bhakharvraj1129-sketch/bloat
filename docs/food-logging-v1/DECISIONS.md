# Decision register for food logging V1

Updated 23 December 2026. **Settled so far:** FL-01 (the limits on Phase 1), FL-05 (no barcodes in V1) and
FL-14 (the USDA key). The owner has not yet approved any of the other proposals below.

- FL-01 to FL-12 come from the supplied tracker and keep its numbers.
- FL-13 to FL-22 were added here, because the tracker does not cover them.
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

## Decisions the owner still needs to make

**These are recommendations, not approvals.** Every row is open. To answer, name the number and say yes, no, or what you want instead.

| # | Decision required | Recommended answer | Reason | Alternatives | Risks and dependencies |
|---|---|---|---|---|---|
| | **Before Phase 2 can start** | | | | |
| FL-06 | Add to D56: may V1 use USDA brands, market, record numbers, serving sizes and weights, package sizes and label ingredients? | Yes, for USDA only | Without it V1 can only show today's plain names. USDA data is public domain | Names and brands only, no labels. Or keep D56 as it is, and V1 stops here | Label data can be old. Brand names are trademarks: plain text only, and a qualified person should confirm. Every other source needs its own yes |
| FL-13 | Lift the feature freeze of 10 Dec 2026? | Yes, for food logging only, from the start of Phase 2 | V1 is a new feature, and the freeze forbids that | Keep the freeze until after launch. The plans stay ready | Other launch work may slow down. Needs FL-06 |
| FL-08 | Keep calories, macros and nutrition targets out? | Yes | The Master Plan says no calories (C34, test Q104), and they do not feed the food-group comparisons | Show them later, as a separate reviewed decision | People used to calorie apps may miss them |
| FL-07 | May people also enter grams and ounces? | Yes, optional | Labels use them, and you asked for detailed portions | Today's everyday units only (Master Plan C33) | Changes C33. Never a guessed weight. Amounts must not feed the large-meal comparison |
| FL-10 | What is Free and what is Pro? | Free: search, amounts, own foods, favorites. Pro: ingredient answers and insights, as now | Meals are Free today and ingredients are Pro (C26) | Make own foods or favorites Pro. Or show label suggestions to everyone | Label suggestions for Free would change C26 and what Pro sells |
| FL-20 | Are saved meals Free? | Yes, holding foods and amounts only | Logging the same breakfast again should be quick for everyone | Pro only, like today's saved recipes | Two similar features. The screens show both in one list (UX.md section 10) |
| FL-19 | How much of USDA's packaged-food data should be loaded, and on which Supabase plan? | Up to 100,000 foods on the Free plan first: priority brands, then the newest | All 434,125 need about 360 MB, and a safe update needs two copies. Free allows 500 MB | All of it on Pro, from $25 a month. Or everyday foods only | Coverage of the smaller set is not measured. Free has no backups. Pro needs FL-11 |
| FL-21 | Approve the wording of the new questions: which meal it was, how much, and what was left out? | Approve them as an amendment, as was done for v4.6 | The project loads questions only from its approved files, so code may not invent them | Reuse only existing questions, without meal labels or amounts | Needed before the screens are built. Linked to FL-07 and FL-17 |
| FL-22 | Approve a separate word list for reading labels? | Yes, checked on 200 real labels first | Today's list reads coconut milk as dairy and rice flour as wheat | No label suggestions in V1. People mark food groups themselves | Wrong suggestions could mislead. Someone must decide on words such as lactose, casein and inulin, which today's list misses |
| | **Before the screens are final** | | | | |
| FL-04 | How do restaurant meals work? | Always offer private entry and Build a meal. Add FatSecret only with confirmed access, coverage and storage rights | USDA found 53% of the restaurant searches and nothing for Chipotle | Wait for FatSecret before launch. Or offer private entry only | People may expect full menus. The app must say plainly that it does not have them |
| FL-09 | How is a customized meal recorded? | One meal whose parts share a group. A part not picked is unknown. "Left out" is only a note | No double counting, and unknown stays unknown | One line of text with no parts | At most 12 parts and foods in a meal, as today |
| FL-18 | Offer USDA's older chain items, mostly from 2018? | Yes, as names only, with the year shown | They cover McDonald's and others well | Only the 14 newer ones from McDonald's and Burger King. Or none | Menus have changed since. None lists ingredients |
| FL-17 | Add optional Breakfast, Lunch, Dinner and Snack labels? | Yes, with nothing chosen in advance | Familiar, and you asked for them | No labels. Time is enough | New question wording (FL-21). Not used in any comparison |
| FL-03 | Is USDA the main food source? | Yes, credited and stored by us | Right answer in the top five for 96% of everyday and 77% of supermarket searches | FatSecret as the main source, if its terms allow storage | Store brands are weak: 2 of 8. Our own search should help, but that is not yet measured |
| FL-16 | May typed food text go to an outside service? | No for USDA, because we search our own copy. For FatSecret, only in the Restaurants tab | What someone eats, in this app, is close to health data | Call outside services for every search | An outside service needs a privacy text change and a legal check |
| | **Can be settled later** | | | | |
| FL-15 | Send FatSecret the drafted storage and use questions? | Yes, now | Its rules allow only ID numbers to be kept, and a reply may take time | Wait for approval first. Or drop FatSecret | Access is pending. Its terms also forbid health advice |
| FL-02 | Which countries, in what order? | US first, then the UK, then other European countries one by one. India and Canada stay as they are | The food data is American | US and UK together | Sign-up allows only the US, Canada and India today, so the UK needs more than food data. European health-data rules need legal review |
| FL-11 | May anything cost money? | Not without your clear yes each time | You set this limit | Approve a monthly limit in advance | FL-19 on Pro would cost from $25 a month |
| FL-12 | How is it released? | Behind its own switch, off by default. Local tests, then the test preview if you approve | Safe to stop at any time | Release straight to everyone on the preview | The preview's settings check must learn about the new switch |

**Shortest way to unblock Phase 2:** FL-06, FL-07, FL-08, FL-10, FL-13, FL-19, FL-20, FL-21 and FL-22, plus your yes to Phase 2 itself.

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
