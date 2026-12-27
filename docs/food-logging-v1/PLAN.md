> **Working copy of the handoff, made on 23 December 2026 (Prompt A).** It is the
> text as supplied, except for this note and the owner change below. The untouched original is [Bloat_Food_Logging_Phase_1.md](Bloat_Food_Logging_Phase_1.md).
>
> **Owner change, 23 December 2026 (FL-05): barcodes are not in V1.** Barcode scanning and typing in a barcode number both
> move to a future version. V1 has no scanner screen, no new camera permission, no barcode API and no barcode acceptance
> test. The affected lines below are marked "Owner, 23 Dec 2026". Prompt B is already done, so its text is unchanged.
>
> **Founder change, 23 December 2026 (Prompt C.1).** Nine decisions were approved, and the food data plan became a **hybrid**: USDA live, plus
> a small list and a cache of our own. See [DECISIONS.md](DECISIONS.md) and [CATALOGUE.md](CATALOGUE.md). (26 December: each person has their own
> lists, there is no shared cache, and each service needs the person's own permission.) Where the text below says to load USDA's
> branded release, the hybrid replaces it. Work is now split:
>
> | Who | Owns |
> |---|---|
> | GPT Astra | Screens, prototypes, frontend code, accessibility, visual tests ([FRONTEND-HANDOFF.md](FRONTEND-HANDOFF.md)) |
> | Claude Code | Backend, database, providers, search, ingredient recognition, backend tests and security controls |
> | Security agent | The independent audit ([SECURITY-HANDOFF.md](SECURITY-HANDOFF.md)) |
>
> **Technical review, 24 December 2026.** Its ten findings are answered in the design. New files: [ARCHITECTURE.md](ARCHITECTURE.md),
> [MIGRATION-PLAN.md](MIGRATION-PLAN.md), [BUILD-SEQUENCE.md](BUILD-SEQUENCE.md) and [samples for Astra](fixtures/README.md). A new Bloat interface is being
> developed separately. The backend stays independent of it. Food logging is designed against the current approved interface and must also fit the new one.
>
> **FatSecret, 25 December 2026 (Prompt C.3).** The account was upgraded to Premier Free, and FatSecret allowed the storage of logged foods in writing
> ([fatsecret-permission.md](fatsecret-permission.md)). It was tested against USDA ([BENCHMARK.md](BENCHMARK.md), Part 4). It would be asked for restaurants and as a second
> source ([CATALOGUE.md](CATALOGUE.md), section 8). **It stays switched off.** Where the text below calls its access or storage unconfirmed, this note replaces it.
>
> Read these with it:
>
> - Section 1 says the branch has not been created. It now exists, made from the expected baseline `6a06657`.
> - The plan is a proposal. What is approved, and with which limits, is in [DECISIONS.md](DECISIONS.md).
> - It does not mention the feature freeze of 10 Dec 2026 (FL-13).
> - Status is kept only in [TRACKER.md](TRACKER.md).

# Bloat Buddy — Food Logging V1: Phase 1 decision and Claude Code handoff

Prepared 23 December 2026 (America/Chicago). Planning deadline: Sunday, 27 December 2026. This is a proposed addendum, not authorization to change the running application or its approved Master Plan.

## 1. Repository, boundary and current evidence

- Repository: `https://github.com/bhakharvraj1129-sketch/bloat` only.
- Proposed new branch: `feature/food-logging-v1`.
- Base: `claude/bloat-software-build-uxzoru`, verified head `6a06657be5e1ae3be35084a671b4e89b11853f19` (documentation commit after the tested Silver preview at `2241b00`). Recheck the base before creating the branch; stop on unexpected drift.
- Branch creation was attempted on 23 December from the exact SHA. GitHub returned 403, Resource not accessible by integration. It has NOT been created by this assistant. Claude Code should use the owner's authenticated Git access, not bypass a restriction. Existing branches `codex/food-cycle-engine-v5` and `docs/food-cycle-engine-v5` must not be reused or modified for this project.
- Read `CLAUDE.md`, `PROGRESS.md`, `DECISIONS.md`, `TEST_RESULTS.md`, `DEPLOYMENT.md`, the two source PDFs, and `docs/upgrade-2026-12/food-catalogue.md` before planning. The existing project rules remain in force until the owner changes them explicitly.
- Known existing code: `src/server/food-names.ts`, `src/server/meals.ts`, `src/app/v1/meals/route.ts`, `src/app/v1/meals/[id]/route.ts`, `src/lib/domain/exposure.ts`, `POST /v1/food-suggestions/names`. Existing USDA catalogue: 5,212 names (Foundation and Survey releases), 30 other authored names, maximum four USDA suggestions; existing `meals`, `meal_items`, `meal_ingredients`, saved recipes and recent foods. Food groups require confirmed answers. Existing meal items permit up to 12 food entries and qualitative portions/preparation.
- D56 (10 Dec 2026) is names/IDs only and excludes Open Food Facts, other apps, Monash and recipe sources; D57 excludes preparation comparisons. No calorie figures or gram-based portions currently in the documented product. A new explicitly approved decision must supersede the specific restrictions before a later implementation (not silently alter the plan).
- Preview workflow fetch was reviewed: direct push trigger is restricted to `claude/bloat-software-build-uxzoru`; PRs and manual dispatch can run checks. Do not open a PR, dispatch workflows, merge, publish, use the existing preview, change Vercel variables, or touch Supabase projects during Phase 1. Verify other workflows and Vercel Git integration before pushing any branch; if there is a risk of automatic deployment, stop.

### Hard scope

From now to Sunday: planning only. Add new markdown files exclusively under `docs/food-logging-v1/` in the new branch, after owner Git access permits it. No edits to existing files, dependencies, app/UI, migrations, test fixtures, settings, workflows, profiles, feature flags, auth, database or real data. No production, test-preview or hosted migrations. Local, disposable provider probes may be run outside the repository, only if authorized and complies with terms. Do not commit raw provider responses, credentials or private search data. Never reset, overwrite, stash or discard existing working changes; stop and ask if dirty or branch conflicts exist. Do not create a second mobile app or another food diary database model that conflicts with meals.

## 2. Product definition

**Promise:** Log what you ate with the speed of a mainstream food diary and use confirmed entries alongside digestive observations. Not a calorie or weight-loss app, and never a diagnosis, dietary prescription, food safety or intolerance judgment. No copy of competitor UI/data. US-first, then UK followed by continental Europe, with Canada and India existing experiences unchanged. Users in other markets can still manually record any food.

### Must-have for later V1

- A Food Diary with Breakfast, Lunch, Dinner, Snacks/Drinks as optional labels, exact/approximate/unknown time, and editable items; retain current quick text logging and Keep an eye on it mode. Entry points in Today and History, no navigation overhaul. Design with existing Silver tokens, desktop sidebar and mobile drawers; no implementation now.
- Search everyday food, exact branded product/variant, chain menu item and custom user-created food. Search across names, brands, aliases and regional spellings; distinguish cooked/raw and serving variants. Search 20 results/page, rank exact product/brand first; recent and favorites appear privately before repeat searches. Never claim every food exists.
- US priority supermarket examples: Chobani (plain, vanilla, individual flavors/fat percentages), Fage, Oikos, Yoplait, Lay's Classic, Doritos Nacho Cheese, Cheetos, Pringles, Ruffles, Oreo, Nature Valley, Cheerios, Coca-Cola, Pepsi, Gatorade, store-brand Great Value, Kroger, Trader Joe's, Costco/Kirkland, Aldi. Exact package size/flavor/region must be distinguished; brand is text, no logo scraping or implied partnership.
- US chain coverage targets: Chipotle, McDonald's, Chick-fil-A, Taco Bell, Starbucks, Subway, Wendy's, Burger King, Dunkin', Panera, Panda Express, Domino's, Pizza Hut, Popeyes, KFC, Five Guys, Dairy Queen, Shake Shack, In-N-Out and other chains based on measured demand. No claim of coverage until tested. Chain search and restaurant input must work even when no catalogue result is found.
- Restaurant flow: select chain and market; choose an exact menu item / variant with piece count or size. Support user-created customizations (e.g., Chipotle bowl with chicken, white rice, black beans, cheese and salsa; extra/half/no if user reports it; McDonald's burger without pickles). Display one parent meal and item components without double-counting. Never assume omitted ingredients absent. Restore source only if catalogue identity remains valid after edits. Temporary/seasonal/regional menus are dated; exact product and consumed customization are separate.
- Serving sizes: qualitative portion always supported; propose grams, oz, servings, cups, pieces, ml, etc. Explicitly distinguish mass and volume; only convert when verified product-specific weight/density exists; unknown never zero. Retain user-entered quantity and serving label without inventing precision.
- Barcode: **not in V1** (Owner, 23 Dec 2026). Scanning and manual barcode lookup are deferred to a future version. The original wording is in the supplied handoff. No third-party photos by default.
- Save items once, transaction through existing server-controlled `srv_tx` and idempotency semantics. Edit, repeat and favorite; custom foods private, never automatically publish. On provider downtime user can still type a food and save using legacy flow. Provider failure cannot block symptom logging.
- Ingredient label text or chain components may suggest food groups, not automatically count as confirmed; user can mark Had / Didn't have / Not sure. Mixed-meal rules remain: a confirmed presence on any item can establish presence; absence requires sufficient coverage and every item definitively absent (or whole-meal answer). No new comparison thresholds or FODMAP dosage, allergy guarantees or health claims. Respect existing Pro and safety boundaries.
- History and export must preserve the actual user-entered/confirmed diary, no retroactive product overwrites, no duplicated meals; only provider fields with permitted storage may be held historically. If permanent display of selected provider data is not licensed, either store permitted IDs plus independently user-authored diary fields, use verified licensed sources, or exclude provider from saving. Do not assume that user confirmation licenses copying an API response.

## 3. Providers and tool decision (proposed)

| Provider | Decision | Strength | Constraint |
|---|---|---|---|
| USDA FoodData Central (FDC) | SELECTED core, subject to explicit scope approval | CC0 data, foundation/survey and branded supermarket records; downloadable release | Default API 1,000 requests/hour/IP; do not depend on per-keystroke API calls; product coverage must be tested |
| FatSecret Platform | CONDITIONAL US chain and commercial gap-fill | US generic, branded and restaurant food; startup Premier Free option, commercial use per terms | Approval and API credentials needed; API search/docs permit indefinite storage only of specific IDs, not search results or copied product names/details. Do not use for persistent diary data without verified written permission or a compliant model |
| Open Food Facts | NOT IN V1 (Owner, 23 Dec 2026: barcodes deferred). Later: conditional EU packaged/barcode source | International product and label catalogue | ODbL attribution/share-alike and source-specific image/content terms; use separate source partition, license review of combined displays/databases; no remote autocomplete; direct search 10/min/IP and read product 15/min/IP per docs at review date |
| UK CoFID / France Ciqual | DEFER until country rollout | National generic composition datasets | Review and record applicable reuse/attribution before import; US sprint not dependent on them |
| Restaurant official menus | CONDITIONAL gap validation/fallback | Verify current menu names, components and variants | No bulk scraping or reuse of protected assets/compiled data without permission. Manual user entry remains available independently |
| MyFitnessPal, Monash, unlicensed third-party sites | EXCLUDED | Inspiration only, not source | No copying data, artwork, proprietary interface or FODMAP scores |

Decision rule (Founder, C.1: replaced by the hybrid. USDA branded foods are searched live and cached, not loaded): start with USDA's downloadable generic and branded release. Apply to FatSecret Premier Free for US coverage only if founder authorizes signup, confirm actual terms and test search/restaurant coverage; subscription not authorized. FatSecret search API response storage restrictions also apply through MCP; do not bulk import it into Supabase. Only provider IDs explicitly permitted may be stored until approved terms say otherwise. OFF is deferred until separate ODbL/legal and storage review; if enabled, source-specific bulk dataset and index under appropriate license, not an unlicensed merge. An API call returns product data, not proof the provider's information is the user's consumption. Product ingredient labels may be missing/outdated. No nutrition/ingredient fields displayed unless separately approved, licensed, and appropriate.

Official links (review 23 Dec 2026):
- https://fdc.nal.usda.gov/api-guide/ ; https://fdc.nal.usda.gov/download-datasets/ ; https://fdc.nal.usda.gov/
- https://platform.fatsecret.com/upgrade-account ; https://platform.fatsecret.com/api-editions ; https://platform.fatsecret.com/api-demo ; https://platform.fatsecret.com/docs/v6/foods.search ; https://platform.fatsecret.com/docs/guides/storable-data ; https://platform.fatsecret.com/brand-tools
- https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/ ; https://world.openfoodfacts.org/terms-of-use ; https://support.openfoodfacts.org/help/en-gb/12-api-data-reuse/94-are-there-conditions-to-use-the-api
- https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid ; https://ciqual.anses.fr/cms/en/legal-information

### Stack and integration design

Reuse Next.js App Router, TypeScript, pnpm, Zod, Supabase/Postgres, server-only route wrapper `route()`/`ctx.commit()`, `srv_tx`, existing auth, RLS/select-only grants, Silver components (Vaul, Lucide, motion and shadcn), Vitest/Playwright. Use built-in PostgreSQL full-text search and optional `pg_trgm` after compatibility/performance verification; no Elasticsearch/Algolia or new subscription at MVP. A server-only provider interface will separate USDA-owned catalogue, conditional FatSecret remote lookup and conditional OFF licensed catalogue. Later propose new namespaced files/components/routes (e.g. `src/server/food-logging/`, `src/app/v1/foods/`, `src/components/food-logging/`) with smallest explicitly approved integration changes only. Do not implement now. Use feature flag default OFF, source-specific limits/timeouts, cancellation, no provider calls on initial app boot, no raw health search strings in logs or analytics; public food terms only to provider, never account identity, symptom, health history, or recorded diary. Store market, source, stable source record ID, source revision, provenance, field availability, user-approved amount/time, and snapshots only where license allows. Secrets are server env or local secret manager, not commits. Proposed data model is additive and migration must be reviewed for RLS, grants, old records and measured rollback risk; no migration written now.

### Scope approvals before implementation

Record a new decision that supersedes D56 only for permitted product names/IDs, market, brand, serving details and optional label ingredient suggestions (Owner, 23 Dec 2026: barcodes removed); owner explicitly approves provider/license, cost, exact field set and sources, grams/units, restaurant customizations, whether favorites Free (recommend yes), whether ingredients remain Pro (recommend preserve), and whether factual nutrient data will be excluded (recommend exclude calories/macros and targets in V1). No other product policy changes. Obtain qualified legal review before production or European health-data launch, update privacy/processor terms and confirm storage/deletion policy. Direct provider approval is separate from approval to use a data source. Do not input real health data in testing.

## 4. Coverage benchmark and Sunday acceptance gate

Phase 1 goal is evidence-based selection, not a fake benchmark. Benchmark with public demo or authorized account/API, respecting all terms; no scraping, no provider keys in results. Actual API results and licensing approvals are not yet verified. Use 100-query seed: 25 everyday, 35 supermarket, 30 restaurant, 10 barcode/edge (verified public package codes; do not invent). Expand to 500 before launch, without barcodes (Owner, 23 Dec 2026). For each record exact query, market, provider, category, expected product, exact match top 5, relevant generic match, variant/serving, ingredient availability, source link/ID (only allowed fields), error/latency, and date. No raw restricted API payloads in files. Include Chipotle chicken burrito bowl, chicken burrito, steak bowl, rice, beans, guacamole, salsa; McDonald's Big Mac, Quarter Pounder, McNuggets, fries sizes, McFlurry; Chick-fil-A sandwich/nuggets, Taco Bell Crunchwrap, Starbucks latte sizes, Wendy's Dave's Single, Subway 6-inch turkey, Panda Express Orange Chicken; Chobani plain vs vanilla vs strawberry, Lay's/Doritos flavor, exact retailer products. Test a typo, unsupported/seasonal item, wrong region, unknown barcode, UPC leading zeros, no match, duplicate, ingredient missing, outage. (Owner, 23 Dec 2026: the barcode cases were run once and are kept as history. They are not repeated for V1.)

Proposed gate targets (not measured): >=90% exact/top-five generic; >=80% exact/top-five branded and restaurant separately with at least 15 priority chains represented; no barcode target for V1 (Owner, 23 Dec 2026); test latency and rate limit, report p50/p95 not guesses. If failure, select fallback/manual or narrow claim; do not ship misleading coverage. For FatSecret, no persisted data until permission/resolved storage model, even if coverage is better. Select database by quality and licensing, not catalogue count.

Sunday approval means branch exists from verified baseline; docs-only diff; provider selection and evidence table (or explicit external dependency blocker with fallback); approved scope or listed owner decisions; complete UX, data/API contract and test design including integration risks; no implementation, migrations, deployment, publishing or privileged changes. If provider account/approval is pending, mark blocked; do not count this as solved. No deadline guarantees for external approvals.

## 5. Claude Code prompts (copy in order)

### Prompt A — today: create isolated docs-only branch and install handoff

```text
You are planning Food Logging V1 for Bloat Buddy (repo bhakharvraj1129-sketch/bloat only). Read the attached Bloat Food Logging Phase 1 handoff and tracker. Deadline Sunday Dec 27 2026 Central time. PHASE 1 IS PLANNING ONLY. Do not change ANY existing tracked file, app code, tests, migrations, dependencies, auth, settings, workflow, deployment or database. Do not open PR, merge, push to main/publishing branch, run deployment, or use real user data. Read CLAUDE.md, PROGRESS.md, DECISIONS.md, TEST_RESULTS.md, DEPLOYMENT.md, source PDFs and docs/upgrade-2026-12/food-catalogue.md. Verify actual remote and clean working tree: git remote -v; git status --porcelain; git fetch origin; git rev-parse origin/claude/bloat-software-build-uxzoru. Baseline expected 6a06657be5e1ae3be35084a671b4e89b11853f19 (notes after tested 2241b00). Stop on divergence or dirty tree and ask; do not discard or stash changes. Check if feature/food-logging-v1 exists locally/remotely; if absent, create from verified baseline (git switch -c feature/food-logging-v1 6a06657be5e1ae3be35084a671b4e89b11853f19). Verify all push triggers/Vercel configuration; stop if push could publish or deploy. Only add new Markdown under docs/food-logging-v1/: PLAN.md, TRACKER.md, PROVIDERS.md, UX.md, API-CONTRACT.md, QA-GATE.md, DECISIONS.md as appropriate. Copy the attached handoff/tracker into PLAN and TRACKER. Do not modify root progress/decisions. Record this scope freeze and D56 conflict in new decision register. Before commit verify git diff --name-status against baseline and only additions under the new directory. Commit docs only and push only this new branch if authenticated and verified safe; if denied, report exact blocker without bypass. Read back git ls-remote --heads origin feature/food-logging-v1. Report branch URL, base/head SHA, file change list and unresolved decisions. Stop; no implementation.
```

### Prompt B — Thursday: provider due diligence and benchmark

```text
Continue only feature/food-logging-v1 after reading docs/food-logging-v1/PLAN.md, TRACKER.md and project standing rules. Do not modify any existing application or project files; new documentation directory only. Confirm USDA FDC public-domain fields and branded downloads, FatSecret US Premier Free/Basic eligibility, API search details and exact storable-data restrictions, and OFF source-specific ODbL attribution/sharing and limits. Use official docs and dates; no secrets or user data. If owner has authorized test access, run a disposable synthetic provider benchmark OUTSIDE repo using explicit public/demo/API access and reasonable limits; otherwise mark blocked. Record benchmark matrix for 100 representative queries with coverage by generic, branded, restaurant, variant, barcode; specifically verify Chobani and snack brands, and Chipotle/McDonald's and priority chains; do not claim API hits from public marketing alone. Use no restricted raw results in repo. Identify gaps, select core USDA and conditional restaurant provider, propose compliant historical log model, verify if permanent snapshots permitted. Record source URLs, tested vs not tested, metrics and fallback. If terms or access block restaurant storage/search, propose narrow launch with USDA + private manual restaurant entry and clearly state conditions. Update only feature-plan docs and tracker; docs-only commit; do not purchase, create provider accounts, or change environment without explicit approval. Stop with evidence and open decisions.
```

### Prompt C — Friday/Saturday: product and integration specification

```text
Read PLAN, TRACKER and provider report in feature/food-logging-v1. Produce planning docs only: UX.md (Food Diary, search, branded products, chain restaurant browse, exact item/variant/size, Chipotle customizable build and McDonald's simple items, manual fallback, custom foods, repeat/favorites, corrections, accessibility and mobile Silver style); API-CONTRACT.md (proposed endpoints and JSON schema examples, separate adapter/source IDs, RLS and srv_tx, permitted persistable fields, immutable user record, market, quantity conversions, pagination, timeout/circuit breaker, feature flag default off, idempotency, If-Match, old API compatibility); DECISIONS.md (new D56 addendum, market sequence, source/field, license, cost, nutrition exclusion, entitlement and no-change constraints); QA-GATE.md (unit, API, two-user RLS, browser, real phone, export/delete, legacy regression, missing ingredients, outage and no duplicate). Inspect current code read-only and call out precise future minimal touch points without touching files. Propose one consistent meals/meal_items model, not a second diary. Retain unknown != absent and do not generate medical conclusions. Barcodes are not in V1 (Owner, 23 Dec 2026): specify no scanner, camera permission, barcode lookup, barcode API or barcode test. Use only synthetic examples. Check no existing code changed; update tracker with evidence links, proposed decisions, dependencies and blockers. Commit docs only on new branch. No implementation or deployment.
```

### Prompt D — Sunday: independent readiness audit and freeze

```text
Run Phase 1 closeout for feature/food-logging-v1. Check repo and branch, compare exact baseline to HEAD: git diff --name-status 6a06657be5e1ae3be35084a671b4e89b11853f19...HEAD. Every diff must be A under docs/food-logging-v1; no merge/rebase/reset of other branches. Confirm publishing and main have not been touched by this work, branch remote exists, no workflow dispatched/preview or hosted data changed. Verify provider selection with real coverage evidence or explicit blockers. Read every doc and check contradictions, D56 approval and license/retention issues; do not mark unknown as done. Review 100-query protocol/results, restaurant customization semantics, portion conversions, health boundaries, API and test matrix, rollback and release gate. Record Sunday closure ledger: Done / Blocked / Awaiting owner, exact evidence, costs not committed and next actions. Freeze planning docs, deliver branch URL/head, docs diff and top decisions owner must approve. Do not begin Phase 2, implement code, open PR or deploy even if everything passes. Wait for owner's explicit go-ahead.
```

### Daily continuation prompt (use every session)

```text
Continue Bloat Food Logging V1 on feature/food-logging-v1 only. Read docs/food-logging-v1/PLAN.md, TRACKER.md, DECISIONS.md (if present) and CLAUDE.md. Check remote/branch/working tree. Pick highest-priority unblocked planning task due next, state what you'll do, then execute within docs-only scope. Record exact evidence, owner decisions, next task, any blocker, and actual status in TRACKER. Before committing confirm only additions/edits to new docs are present; no app, tests, settings or database changes. Never claim completion without evidence; stop on permissions/license ambiguity. Return short progress and next step.
```
