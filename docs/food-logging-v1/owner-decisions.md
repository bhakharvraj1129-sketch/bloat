# Owner decisions for food logging V1

Open on 23 December 2026. Nothing here has been decided. "FL" numbers belong to this folder and do not clash with the
"D" numbers in `DECISIONS.md`.

## Needed first

| # | Question | Why it matters | Recommendation |
|---|---|---|---|
| FL-1 | Please send `Bloat_Food_Logging_Phase_1.md` and `Bloat_Food_Logging_Progress_Tracker.md` | Neither arrived. Prompt A cannot be followed without them | Attach both to the chat |
| FL-2 | Does V1 replace decision D56 and lift the feature freeze of 10 Dec? | D56 allows USDA names only. It rules out Open Food Facts, and brand names were left out of the list. V1 needs brands and restaurants | Yes to USDA branded foods. Decide restaurants and Open Food Facts separately |
| FL-3 | Do calories and nutrients stay hidden? | The plan says no calorie number anywhere, and test Q104 checks it. Most food databases are built around calories | Keep them hidden. Use names, ingredients and serving sizes only |
| FL-4 | What does "detailed portions" mean? | The plan uses everyday units and avoids grams | Count and unit for each item, plus the label's serving ("1 container"). No weight guessing |

## Needed before the specification is final

| # | Question | Why it matters | Recommendation |
|---|---|---|---|
| FL-5 | Which parts are Free and which are Pro? | Meals are Free today. Ingredients and saved dishes are Pro | Free: search, barcode, portions and simple private foods. Pro: ingredient answers and comparisons, as now |
| FL-6 | Will you open two free accounts: a data.gov key and FatSecret? | Real coverage cannot be measured without them. FatSecret's free start-up plan has income and funding limits | data.gov now. FatSecret only to test. You create the accounts; keys go in environment settings, never in chat or this public repository |
| FL-7 | May FatSecret be asked two questions in writing: can we keep food names in a person's diary, and is a symptom diary allowed? | Its terms limit storage to 24 hours and forbid health advice | Ask before any design depends on it |
| FL-8 | Is Open Food Facts acceptable if a lawyer confirms the share-alike terms? | Excluded by D56. It can help with barcodes USDA lacks | Leave it out of V1 unless USDA barcode coverage proves poor |
| FL-9 | May typed food text or barcodes go to an outside service? | Today a food search stays on our server. What someone eats, in this app, is close to health data | Prefer a stored USDA copy, so nothing leaves. If a service is used, call it from our server, send no user details, and update the privacy text |
| FL-10 | Is V1 for US users only? | The app also serves India and Canada. The request says US | Show it for US users first. Others keep today's search |
| FL-11 | How should restaurant meals work if no source fits? | Only FatSecret of the three has a restaurant type, and its terms are a problem | Start with our own meal builders where the person ticks what they had |
