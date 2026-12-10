# Owner's brief: final founder decisions, legal boundary corrections and release preparation (10 Dec 2026)

Condensed record of the owner's instruction. The decisions are recorded in DECISIONS.md; this file keeps what was asked.

Baseline named by the owner: branch `claude/bloat-continuation-9mjd46` at `c827710`, app code `a88b12a`, preview `0c1e378`.
Finish this development cycle: no restart, no redesign, no open-ended feature growth.

1. **D44, D48: yes.** Apply `20261130120000_preferred_name`, then `20261209120000_functional_upgrade`, to `bloat-test` only,
   one at a time, through the Supabase connector (never `supabase db push`). Before: verify the project, that neither is
   applied, that the hosted schema still matches the compatibility report, that the files match the tested versions,
   that a backup or approved recovery mechanism exists; record counts and schema information without personal data.
   Verify after the first before the second. After both: recorded identifiers, columns, tables, constraints, indexes,
   RLS and grants, existing records intact, the previous preview still compatible; update the ledger with the hosted
   identifiers and times. Stop on any surprise. Never run the destructive rollback or the data-loss override. If a later
   build fails, restore the previous app deployment and keep the additive schema. Publishing is a separate approval.
2. **D45:** Resend custom SMTP for Supabase Auth. Prepare invitation, verification and password reset emails, redirect
   URLs, token expiry and single use, rate limits and sending documentation. No invented domain or support address, no
   keys in chat or git. Sending stays off until credentials are set securely and real delivery is tested.
3. **D46:** real AI stays off; spending zero until a budget is approved. Keep the provider architecture, typed review,
   photos, ingredient confirmation, recipe reuse and manual logging. Prepare exact key, model and cap instructions.
   After approval: the 300 typed dishes and 100 photos benchmark (wrong and missed ingredients, dish recognition,
   abstention, cost per request and per active user, monthly cost, latency, failures). Mock results are never real
   validation; never market AI or photo recognition as working on the preview.
4. **D47: remove individualised medical urgency classification.** Keep warning-sign recording, the general medical-help
   page and general emergency information for everyone (never Pro-only). Remove urgency categories and emergency,
   urgent or routine outputs computed from selected symptoms, in the API as well as the screens. Replace with one
   non-classifying reference, suggested: "Bloat Buddy cannot assess how serious your symptoms are. See When to get
   medical help for general guidance. Seek medical care if you are concerned about your symptoms." Keep general safety
   information visible during symptom logging, including contacting local emergency services in an emergency. No
   all-clear, no "safe" from unselected symptoms, nothing that delays care. **Doctor line** (`doctorline.ts`): remove
   recommendations from the 13-of-30-days threshold, age or reproductive anatomy; keep the descriptive counts and general
   information that persistent or concerning symptoms may need professional attention. Regulatory review stays a
   public-launch requirement. Sources named: CDSCO Medical Device Software guidance (21 Jul 2026, sections 5.2, 6.0,
   7.0), FDA general wellness guidance (Jan 2026), Health Canada software examples.
5. **NHS licensing:** review the label "Adapted from NHS, Bloating" against the NHS terms (sections 3.3 to 3.11, 3.6 in
   particular); use the Open Government Licence attribution "Contains public sector information licensed under the
   Open Government Licence v3.0." with the licence link; never imply NHS approval. Compare the current NHS page with
   `wording.ts`, keep the substance of the warning signs, verify emergency numbers and care routes from official
   sources, and record source, version, licence, attribution, copied or adapted, date checked and review date.
6. **D49: approved:** bowel categories (Hard, Usual for me, Soft, Loose, Watery, Not sure, Skip), the rush and relief
   questions, straining and completeness, the coverage question with options that separate all recorded, some recorded,
   movements but none recorded, no movements, not sure; the sleep questions and Poor, Fair, Good, Not sure; water,
   preparation, item, observation and reminder wording. "Usual for me" never means clinically normal. Review the
   remaining new strings.
7. **D50:** complete the legal drafts and data-flow inventory for professional review without inventing business
   details; list exactly which owner details are needed. India-first launch preference: country-readiness assessment;
   legal scope for India (Drugs and Cosmetics Act and MDR 2017, CDSCO software guidance, DPDP Act 2023 and Rules 2025
   with phased commencement, IT Act and SPDI Rules, Consumer Protection Act 2019, misleading advertisements,
   e-commerce, subscription, payment and refund duties); future US (FDA wellness boundary, FTC Act, Health Breach
   Notification Rule, state consumer-health-data and privacy laws, subscription and cancellation rules; the September
   2026 withdrawal of the 2021 policy statement did not repeal the amended HBNR); future Canada. For each: source,
   section, effective date, jurisdiction, applicability, evidence, remaining obligations, professional approval. No
   public registration, no change to tester eligibility, no other market without separate approval.
8. **D51:** confirm sleep optional and Free, stress kept, mood and energy removed, no new scores; review ACT-11 for
   duplication. **D52:** approved as built; no fertility, ovulation, pregnancy, contraception or hormonal outputs; next
   period estimate deferred. **D53:** approved; diary reminders only, never a dose or schedule.
9. **D54, D55:** the sleep baseline (14 nights, 90 days, median, 60 minutes below) accepted as project-defined for
   exploratory testing; verify no look-ahead; exploratory comparisons stay off on the preview; no new thresholds.
10. **D56: yes** to USDA FoodData Central names (CC0), names only, with attribution and dataset version, in a local
    indexed dataset: search, normalisation, duplicates, regional aliases, recent and saved foods, independent Indian
    dish names, custom entries, provenance, versioning. No nutrients, no ingredient inference from a name, no claim of
    complete Indian coverage, no ICMR-NIN, Open Food Facts, MyFitnessPal, Monash or recipe collections. Direct tests for
    recent food selection, cuisine ordering, autocomplete and provenance.
11. **D57: no** preparation comparison. **D58: yes** to the amended Q166; show contributing periods and observations.
12. **Evidence register:** "No directly relevant study was identified in this review"; eating speed has a general
    rationale (NIDDK, swallowed air) that does not validate a personal comparison; Bloat Score is a self-reported
    personal measurement, not a validated instrument; project-defined thresholds stay labelled.
13. **Feature freeze** and **legal product boundaries** (adult personal digestive wellness diary; full exclusion list);
    review APIs, rules, jobs, text, reports, cards, promotion, subscription text, onboarding and metadata; remove claims
    such as "clinically proven", "discover the cause", "identify your food intolerance", "predict future bloating".
14. **Data handling:** keep every safeguard; inventory of processors and data flows for legal review.
15. **Tests:** complete suites on the final code (typecheck, lint, rule, API, browser, beta, exploratory switched on,
    authentication and password reset, database failures, migration compatibility, medical-boundary regression, food
    autocomplete, menstrual visibility, isolation, export, deletion); urgency and threshold advice must not appear on
    hidden API paths. Update the Preview workflow where needed. Synthetic data only.
16. **Documents:** DECISIONS, PROGRESS, TEST_RESULTS, DEPLOYMENT, A to G, registry, analytical spec, acceptance table,
    migration ledger, legal checklist, food provenance; statuses Complete, Tested locally, Hosted and verified,
    Disabled, Deferred, Excluded, Blocked by external approval, Not checked.
17. **Finish:** report the final app commit, branch commit, hosted migration identifiers, verification, tests, external
    approvals, enabled, disabled and deferred features, preview unchanged; then ask one separate question: "Shall I
    publish the completed build to the existing test preview through the approved Preview workflow?" Do not publish
    before that yes.
