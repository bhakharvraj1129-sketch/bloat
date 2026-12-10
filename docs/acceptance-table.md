| ID | Scenario | Status | Evidence (tests/) | Note |
|---|---|---|---|---|
| Q01 | Start episode, reply lost, retry same action | Test reference | api/slice-a-episodes.test.ts |  |
| Q02 | Second tab starts while episode open | Test reference | api/slice-a-episodes.test.ts |  |
| Q03 | End before start or future end | Test reference | api/slice-a-episodes.test.ts |  |
| Q04 | 23:00-02:00 episode | Test reference | api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q05 | DST transition and ambiguous clock time | Test reference | api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q06 | Travel changes device time zone | Test reference | api/slice-a-account.test.ts, unit/rules.test.ts |  |
| Q07 | Unknown end after forgotten close | Test reference | api/slice-a-episodes.test.ts |  |
| Q08 | Episode still open for 25 hours but user forgot | Test reference | api/slice-a-episodes.test.ts |  |
| Q09 | No bloating so far, later episode | Test reference | api/slice-a-days.test.ts |  |
| Q10 | Final daily zero conflicts with a severity sample | Test reference | api/slice-a-days.test.ts |  |
| Q11 | No meal records but valid daily symptom answer | Test reference | api/slice-a-meals.test.ts |  |
| Q12 | Full meals with no category and confirmed symptom zero | Test reference | unit/insights.test.ts |  |
| Q13 | Confirmed category present but partial food coverage | Test reference | unit/insights.test.ts |  |
| Q14 | Accepted typical recipe guess | Test reference | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q15 | Activity not tapped | Test reference | api/slice-a-days.test.ts |  |
| Q16 | Late daily recall | Test reference | api/slice-a-days.test.ts, unit/insights.test.ts |  |
| Q17 | 7 with / 7 without and a zero difference | Test reference | unit/insights.test.ts |  |
| Q18 | 7 with / 7 without and negative difference | Test reference | unit/insights.test.ts |  |
| Q19 | Only exposed days | Test reference | unit/insights.test.ts |  |
| Q20 | Two foods always together | Test reference | unit/insights.test.ts |  |
| Q21 | New medicine added with MD-04 group during a comparison window | Partial | – | Medicine changes are shaded on charts and the before/after view is tested (Q168, Q169). The separate 'sensitivity view' that records exclusions is not built. |
| Q22 | AI malformed JSON / prompt injection / timeout | Test reference | api/slice-c-meal-ai.test.ts, unit/rules.test.ts |  |
| Q23 | User edits private recipe | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q24 | Shared catalogue taxonomy updated | Not implemented | – | There is no shared food catalogue. Each ingredient row stores the model and prompt version. |
| Q29 | Swap experiment requested with FX answers Not sure / Prefer not to say | Test reference | api/slice-ef.test.ts |  |
| Q30 | FX-03 Yes (coeliac, allergy or IBD) or HC-01 coeliac | Test reference | api/slice-ef.test.ts |  |
| Q31 | Direct API request to start a swap experiment by an ineligible Pro user | Test reference | api/slice-ef.test.ts |  |
| Q32 | Cross-user row ID / report ID / recipe ID | Test reference | api/privacy.test.ts |  |
| Q33 | Delete account then restore backup | Partial | api/slice-a-account.test.ts | Deletion, token refusal and re-applying tombstones are tested. A real backup restore on Supabase has not been rehearsed. |
| Q34 | Signed report link expires or sharing revoked | Test reference | api/slice-bd-pro.test.ts |  |
| Q35 | Duplicate or out-of-order payment webhook | Test reference | api/slice-ef.test.ts |  |
| Q37 | Country becomes unsupported | Test reference | api/slice-ef.test.ts |  |
| Q38 | Country without a listed emergency number | Test reference | api/slice-a-account.test.ts, unit/rules.test.ts |  |
| Q39 | User signs out on shared device | Test reference | e2e/core.spec.ts, unit/rules.test.ts |  |
| Q40 | Rule/formula/model version changes | Partial | api/slice-bd-pro.test.ts | Reports store rule versions and are immutable snapshots (tested). A versioned rollout process for rule changes is not built. |
| Q41 | Recipe saved from AI guess | Test reference | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q42 | All episodes closed; review untouched | Test reference | api/slice-a-days.test.ts |  |
| Q43 | Partial or cannot-remember recall | Test reference | api/slice-a-days.test.ts |  |
| Q44 | Today versus completed day | Test reference | api/slice-a-days.test.ts |  |
| Q45 | Average with three usable dates | Test reference | api/slice-bd-pro.test.ts |  |
| Q47 | Google redirect after the help page | Blocked | – | Google sign-in needs the Google provider switched on in Supabase (owner). The help acknowledgement is kept in the tab across the redirect by design; untested. |
| Q48 | Authenticated onboarding commit loses reply | Test reference | api/slice-a-account.test.ts |  |
| Q51 | Personal Focus dismissal/edit/expiry | Test reference | api/slice-bd-pro.test.ts |  |
| Q52 | Upgrade prompt for a free user | Test reference | e2e/core.spec.ts |  |
| Q53 | Downgrade with old PDF and recipes | Test reference | api/slice-bd-pro.test.ts |  |
| Q54 | Delete meal referenced by report | Test reference | api/slice-bd-pro.test.ts |  |
| Q55 | Delete while job is running | Test reference | api/slice-a-account.test.ts |  |
| Q56 | Source update races older recompute | Not implemented | – | Not built as written: results are worked out on read from current records, so there is no stored result for an older job to overwrite. |
| Q57 | Free account calls insights APIs | Test reference | api/slice-bd-pro.test.ts |  |
| Q58 | Founding-member payment before gate | Test reference | api/slice-ef.test.ts |  |
| Q59 | Screen-reader/keyboard/mobile flow | Partial | e2e/core.spec.ts | Keyboard use, names and focus ring are browser-tested on core recording. No screen-reader session was run. |
| Q60 | Client sends invented tag/other-user child ID | Test reference | api/privacy.test.ts, api/slice-c-meal-ai.test.ts, unit/rules.test.ts |  |
| Q61 | USA, Canada and India synthetic accounts complete Slice A | Test reference | api/slice-a-account.test.ts, e2e/core.spec.ts |  |
| Q62 | Country ready for tracking but not payments | Test reference | api/slice-ef.test.ts |  |
| Q63 | Unknown country configuration | Test reference | api/slice-a-account.test.ts |  |
| Q64 | Residence differs from current location | Test reference | api/slice-a-account.test.ts |  |
| Q65 | Device locale MM/DD differs from DD/MM | Test reference | unit/rules.test.ts |  |
| Q66 | DST, half-hour/quarter-hour zones and travel | Test reference | api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q67 | Non-English food name in English interface | Test reference | api/slice-a-meals.test.ts |  |
| Q68 | Same brand/product name in different markets | Not implemented | – | No brand or product catalogue exists. |
| Q69 | Cuisine preference differs from residence | Partial | – | v4.6 (local only): dish-name suggestions put the person's country, and an Indian or South Asian cuisine preference, first; logging stays unrestricted. The country order is tested (unit/upgrade-p1.test.ts); the cuisine order has no test, and no test names Q69. |
| Q70 | Help page not available in the user's language | Not implemented | – | The app is English only; the 'English only' note is not shown (wording needs the owner's yes). |
| Q71 | Foreign currency offer and renewal | Test reference | unit/rules.test.ts |  |
| Q72 | Billing country changes | Test reference | unit/rules.test.ts |  |
| Q73 | Payment provider unavailable in selected market | Test reference | api/slice-ef.test.ts |  |
| Q74 | Regional consent withdrawn | Test reference | api/slice-a-account.test.ts |  |
| Q75 | Deletion spans regional stores/processors | Blocked | – | Database rows and stored photos are deleted (tested under Q33). Notifying outside processors needs those accounts. |
| Q76 | Cross-region staff or tenant access attempt | Test reference | api/slice-ef.test.ts, e2e/admin.spec.ts |  |
| Q77 | Notification at recipient local time | Partial | – | v4.6 (local only): optional in-app reminders appear on Today after their time in the person's own time zone and hold no health content (unit/upgrade-p1.test.ts, api/upgrade-p1.test.ts, e2e/upgrade-p1.spec.ts). No notification is ever sent (no push or email, D53), so there is no consent recheck to test. |
| Q79 | Global beta aggregate masks one poor cohort | Not implemented | – | No beta cohort reporting. |
| Q80 | Policy suspension during job/checkout | Test reference | api/slice-ef.test.ts |  |
| Q85 | Multi-select submits an exclusive option with another option (e.g. none + gas) | Test reference | api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q86 | EP-01 severity 0 or 11, DY-01 value 11 or 3.5 | Test reference | api/slice-a-days.test.ts, api/slice-a-episodes.test.ts, unit/rules.test.ts |  |
| Q87 | EP-08 Constipation on 3 completed dates in 14 | Test reference | api/slice-bd-pro.test.ts |  |
| Q88 | PATCH episode with stale If-Match, or edit that creates an overlap | Test reference | api/slice-a-episodes.test.ts |  |
| Q89 | DELETE a meal referenced by a stored report | Test reference | api/slice-bd-pro.test.ts |  |
| Q90 | Profile with residence IN, locale en-CA, time zone America/Toronto | Test reference | api/slice-a-account.test.ts |  |
| Q91 | Residence country outside the enabled launch wave | Test reference | api/slice-a-account.test.ts, e2e/core.spec.ts |  |
| Q92 | New user reaches sign-up | Test reference | api/slice-a-account.test.ts, e2e/core.spec.ts |  |
| Q93 | Search every screen | Test reference | api/slice-a-account.test.ts, unit/rules.test.ts |  |
| Q94 | Episode with tummy pain and nausea at strength 10 | Test reference | e2e/core.spec.ts |  |
| Q95 | 14 days of scores 8-10 | Test reference | api/slice-a-days.test.ts |  |
| Q96 | Search all outputs, cards, summaries and PDFs | Test reference | unit/rules.test.ts | Amended by D47 and the NHS terms review (10 Dec 2026): the per-sign and ovarian sentences are gone; the help page is adapted public sector information under the Open Government Licence, never called word for word. |
| Q97 | Free account calls each Pro endpoint | Test reference | api/slice-a-episodes.test.ts, api/slice-a-meals.test.ts, api/slice-bd-pro.test.ts |  |
| Q98 | Pro typed dish 'chicken burrito with beans' | Test reference | api/slice-c-meal-ai.test.ts, unit/rules.test.ts |  |
| Q99 | Save with 2 of 5 items marked Had, 3 marked Didn't have | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q100 | Save with 2 marked Had and 3 untouched | Test reference | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q101 | AI times out twice | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q102 | Photo with GPS metadata | Test reference | api/slice-c-meal-ai.test.ts, e2e/core.spec.ts, unit/rules.test.ts |  |
| Q103 | Inspect AI request | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q104 | Any meal screen | Test reference | api/slice-a-meals.test.ts, unit/rules.test.ts |  |
| Q105 | Stool type 7 logged 3 times | Test reference | api/slice-bd-pro.test.ts |  |
| Q106 | Start experiment with 3 confirmed days in prior 7 | Test reference | api/slice-ef.test.ts |  |
| Q107 | Second experiment while one runs | Test reference | api/slice-ef.test.ts |  |
| Q108 | 6 + 7 confirmed days, 5 Yes days | Test reference | api/slice-ef.test.ts |  |
| Q109 | 3 Yes days | Test reference | api/slice-ef.test.ts |  |
| Q110 | Ended early: I felt worse | Test reference | api/slice-ef.test.ts |  |
| Q111 | Card opened twice same day, then day 5 | Test reference | api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q112 | Card marked Worse | Test reference | api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q113 | Publish card without source link | Partial | unit/cards.test.ts | Publishing rule is enforced in the content schema (tested). The founder publishing screen is not built. |
| Q114 | Free user logs Fever or chills (EP-08a) | Test reference | api/slice-a-episodes.test.ts, e2e/core.spec.ts | Amended by D47 (owner, 10 Dec 2026): saved for Free users with one fixed safety note and the local emergency line, the same for every sign; no per-sign urgency sentence. |
| Q115 | Free user opens Pro logging fields | Test reference | api/slice-a-days.test.ts, api/slice-a-episodes.test.ts |  |
| Q116 | Free user logs bloating on 13 of the last 30 days | Test reference | api/slice-a-days.test.ts | Amended by D47 (owner, 10 Dec 2026): the doctor line is replaced by a records note (a plain count of days with bloating in the last 30 and one general sentence), shown whatever the count. |
| Q117 | FX-02 Yes | Test reference | api/slice-ef.test.ts |  |
| Q118 | WB-01 Yes during a swap experiment | Test reference | api/slice-ef.test.ts |  |
| Q119 | Swap step reaches 2 weeks | Test reference | api/slice-ef.test.ts |  |
| Q120 | Scan UI strings | Test reference | unit/rules.test.ts |  |
| Q121 | ML-10 I don't know | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q122 | ML-11 Assume usual recipe | Test reference | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q123 | Saved dish reused | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q124 | Possible triggers with 6 days with | Test reference | api/slice-bd-pro.test.ts, unit/insights.test.ts |  |
| Q125 | Next best log suggestion | Test reference | api/slice-ef.test.ts |  |
| Q126 | Daily cards | Test reference | api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q127 | Before/after scores | Test reference | api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q128 | HC-01 coeliac | Test reference | api/slice-ef.test.ts |  |
| Q129 | Network inspection on all screens | Partial | e2e/core.spec.ts, unit/rules.test.ts | Browser tests visit 22 screens as a Pro user plus the whole sign-up flow: zero third-party requests, no server errors, no page errors (e2e/core.spec.ts). Not visited by that check: experiment detail, morning review, the sign-in code screen and the public share page. |
| Q130 | Helpline and emergency numbers | Test reference | api/slice-a-account.test.ts, unit/rules.test.ts |  |
| Q131 | Ingredient left untouched on the checklist | Test reference | api/slice-c-meal-ai.test.ts, unit/insights.test.ts |  |
| Q132 | ML-08 None of these, then one item changed to Had | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q133 | Restaurant meal: onion Not sure, dairy Didn't have; rest of day fully known | Test reference | unit/insights.test.ts |  |
| Q134 | Onion eaten at 20:00 on day D-1, none on day D | Test reference | unit/insights.test.ts |  |
| Q135 | DY-03 Mostly | Test reference | unit/insights.test.ts |  |
| Q136 | Possible triggers with 5 groups compared | Test reference | unit/insights.test.ts |  |
| Q137 | Difference 1.4 overall but opposite direction in the two halves | Test reference | unit/insights.test.ts |  |
| Q138 | Group present on 85% of usable days after 21 days | Test reference | unit/insights.test.ts |  |
| Q139 | Free user with 14 logged and 9 confirmed days | Test reference | api/slice-a-days.test.ts |  |
| Q140 | User upgrades with 12 free meals in last 7 days | Test reference | api/slice-bd-pro.test.ts |  |
| Q141 | Keep an eye on it mode with KM-02 No for dairy | Test reference | api/slice-bd-pro.test.ts, unit/insights.test.ts |  |
| Q142 | Every allowed card shown within 14 days | Test reference | unit/cards.test.ts |  |
| Q143 | Third swap experiment within 180 days | Superseded | – | v4.6 (C section 4, the owner's brief of 9 Dec 2026): swap programmes take no new starts, so no swap can start and the 180-day limit no longer applies. Its test was removed with them; habit experiments are unchanged. |
| Q144 | API request for wheat or multi-group experiment | Test reference | api/slice-ef.test.ts |  |
| Q145 | User pauses Pro for 2 months | Test reference | api/slice-ef.test.ts |  |
| Q146 | User logs an unfollowed habit on 10 days | Test reference | unit/insights.test.ts |  |
| Q147 | AI accuracy harness run | Blocked | unit/ai-eval.test.ts | Harness built and unit-tested. The real run needs the 300 dishes, 100 photos and an AI key. No accuracy number is claimed. |
| Q148 | Scan UI, cards and help page | Partial | unit/cards.test.ts, unit/rules.test.ts | Help text matches the stored copy and, since 10 Dec 2026, carries the Open Government Licence v3.0 attribution with no NHS name (rule test; it also blocks any 'word for word' claim). Every published card links a source. Automated source check 17-18 Nov (docs/content/): kiwifruit card draft (broken source), seven cards have proposed corrections awaiting review, CDC page blocks automated checks. Not a human review. |
| Q149 | Restaurant paneer curry: AI lists dairy and chilli, misses garlic; user marks both Had | Test reference | unit/insights.test.ts |  |
| Q150 | Home-made meal (ML-06 Home): AI lists dairy only; user marks it Had | Test reference | unit/insights.test.ts |  |
| Q151 | Strongest episode starts 11:00; onion eaten at 20:00 the same day | Test reference | unit/insights.test.ts |  |
| Q152 | DY-03 Mostly; dairy logged at lunch; no fizzy drinks logged | Test reference | unit/insights.test.ts |  |
| Q153 | Kiwifruit experiment requested with FX-03 Yes or not answered | Test reference | api/slice-ef.test.ts |  |
| Q154 | Registry consistency check | Test reference | unit/rules.test.ts |  |
| Q155 | Bloating on exactly 12 of the last 30 days | Test reference | api/slice-a-days.test.ts, unit/rules.test.ts | Amended by D47 (owner, 10 Dec 2026): no 13-of-30 threshold; the same records note at 12 and 13 days. |
| Q156 | Bloating on 13 of 30 days; user opens Today | Test reference | api/slice-a-days.test.ts | Amended by D47 (owner, 10 Dec 2026): the records note never appears on Today. |
| Q157 | 13 of 30 days; ON-14 50-59 and ON-15 Yes | Test reference | api/slice-a-days.test.ts, unit/rules.test.ts | Amended by D47 (owner, 10 Dec 2026): no age or ovary message for anyone; ON-15 is no longer asked. |
| Q158 | 13 of 30 days; ON-14 skipped, or 40-49, or ON-15 No / Prefer not to say | Test reference | api/slice-a-days.test.ts, unit/rules.test.ts | Amended by D47 (owner, 10 Dec 2026): no age or ovary message for anyone. |
| Q159 | AI request, analytics events and cards for a user with ON-14 / ON-15 / FH-01 / ON-10 answers | Test reference | api/slice-c-meal-ai.test.ts, api/slice-ef.test.ts, unit/cards.test.ts |  |
| Q160 | Each EP-08a option selected in turn | Test reference | api/slice-a-episodes.test.ts | Amended by D47 (owner, 10 Dec 2026): no sign has its own level or sentence; every choice gets the same fixed safety note. |
| Q161 | User selects 'Sudden, severe stomach ache with a swollen tummy' in a country without a listed number | Test reference | unit/rules.test.ts | Amended by D47 (owner, 10 Dec 2026): no per-sign sentence; where no number is listed the fixed emergency line says 'contact your local emergency services', never a guessed number. |
| Q162 | Pro user ticks Abdominal pain in EP-08 twice in one day | Test reference | api/slice-bd-pro.test.ts |  |
| Q163 | Blood in poo selected | Test reference | api/slice-a-episodes.test.ts | Amended by D47 (owner, 10 Dec 2026): no level for any sign; blood in poo gets the same fixed safety note as every other choice. |
| Q164 | CY-01 visible without ON-10 Cycle context | Test reference | unit/insights.test.ts |  |
| Q165 | Your cycle with 2 complete cycles logged | Test reference | unit/insights.test.ts |  |
| Q166 | Your cycle with 3+ cycles and 7+ usable days per window | Test reference | unit/insights.test.ts | Amended in v4.6 and confirmed by the owner on 10 Dec 2026 (D58); the contributing periods and days are shown: the windows are 5 days before, during and 5 days after each period, with no 'other days' group and no two-halves check. |
| Q167 | ON-10 Perimenopause or menopause selected | Test reference | unit/insights.test.ts |  |
| Q168 | Medicine with MD-04 'Iron' started; 9 usable days before and 8 after within 14 days | Test reference | unit/insights.test.ts |  |
| Q169 | Medicine change with only 4 usable days after | Test reference | unit/insights.test.ts |  |
| Q170 | WK-01 answered on Monday | Test reference | api/slice-a-days.test.ts |  |
| Q171 | EP-03 Clothes felt tighter | Test reference | api/slice-bd-pro.test.ts |  |
| Q172 | Days with a large meal (ML-04 Large) vs without, 7+ each | Test reference | unit/insights.test.ts |  |
| Q173 | Your usual with 14+ confirmed days | Test reference | unit/insights.test.ts |  |
| Q174 | Possible-trigger result where 6 of 9 'with' days also had poor sleep | Test reference | unit/insights.test.ts |  |
| Q175 | Any comparison result | Test reference | api/slice-bd-pro.test.ts |  |
| Q176 | Pro user in week 2, after first possible trigger, and in Keep an eye on it mode | Test reference | api/slice-bd-pro.test.ts |  |
| Q177 | 90 days since Pro start | Partial | api/slice-bd-pro.test.ts | A quarterly snapshot is created after 90 days (tested once). The quarterly summary screen is labelled 'later' in the plan and is not built. |
| Q178 | AI result for a photo and for a typed dish | Partial | api/slice-c-meal-ai.test.ts | Typed dishes are tested. Photo labels depend on a real AI provider, which is not connected. |
| Q179 | Doctor PDF generated | Test reference | api/slice-bd-pro.test.ts |  |
| Q180 | FH-01 answered | Test reference | api/slice-bd-pro.test.ts |  |
| Q181 | HC-04 'Anaemia found' recorded | Test reference | api/slice-bd-pro.test.ts |  |
| Q182 | AI provider switched in configuration | Partial | unit/rules.test.ts | Both providers share one fixed schema and the mock passes it. Switching to the real provider is untested (no key). |
| Q183 | AI failure rate above threshold, or a background job stuck | Not implemented | – | AI failure counts show in the founder tools and a failed check is shown plainly to the user (tested under Q130). No automatic alert yet: the plan gives no threshold, so the owner must choose one (DECISIONS.md). |
| Q184 | Security suite: expired export link, revoked share link, deleted account, admin access, restored backup | Partial | api/slice-a-account.test.ts, api/slice-ef.test.ts | Expired export link, revoked share, deleted account and founder access are tested. Restored backup: see Q33. |
| Q185 | Product analytics events | Test reference | api/slice-ef.test.ts |  |
| Q186 | Feature registry | Test reference | unit/rules.test.ts |  |
| Q187 | Any research or secondary-use request | Not implemented | – | No research or secondary use exists anywhere; a refusal path is not built because there is nothing to request. |
| Q188 | AI accuracy harness | Blocked | unit/ai-eval.test.ts | Harness reports the regional Indian set separately (unit-tested). Real run blocked as Q147. |
| Q189 | Learn library | Partial | api/slice-ef.test.ts, unit/cards.test.ts | All 15 articles are listed with sources, as outlines. The full article texts are not written. |
| Q190 | Monthly AI spending limit reached | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q191 | AI spend reaches 50%, 80% and 100% of the monthly limit | Partial | api/slice-c-meal-ai.test.ts | Alerts are created once per level in the founder outbox with no user data (tested). Sending them by email needs Resend, which is not connected. |
| Q192 | 11th AI check by one user within an hour | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q193 | 41st AI check by one user in a day | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q194 | Dish text of 250 characters | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q195 | Photo still over 2 MB after shrinking to 1600px | Test reference | unit/rules.test.ts |  |
| Q196 | AI provider returns errors | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q197 | Same meal submitted twice with the same save key | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q198 | Founder turns the AI kill switch on | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q199 | Configuration names a model not on the approved list | Test reference | unit/rules.test.ts |  |
| Q200 | One request's cost is 3 times the expected cost or more | Test reference | api/slice-c-meal-ai.test.ts |  |
| Q201 | Client bundle, logs and error reports scanned | Partial | unit/rules.test.ts | Source scan for keys and client env use passes. Separate test and live keys cannot be checked: no real key exists yet. |
| Q202 | Pro user opens Your journey | Test reference | api/slice-bd-pro.test.ts | Amended by D47 (owner, 10 Dec 2026): 'the doctor line when due' is now the records note. |
| Q203 | Free user taps Your journey | Test reference | api/slice-bd-pro.test.ts, e2e/core.spec.ts |  |
| Q204 | ON-16 'Getting ready for a doctor visit' chosen | Test reference | api/slice-bd-pro.test.ts |  |
| Q205 | 'Make doctor report' tapped in Your journey | Test reference | api/slice-bd-pro.test.ts |  |
| Q206 | ON-16 changed in Me | Test reference | api/slice-bd-pro.test.ts |  |
| Q207 | Baseline markers with fewer than 14 confirmed days | Test reference | api/slice-bd-pro.test.ts, unit/insights.test.ts |  |
| Q208 | User has never used 'Ate out' or 'Constipated' in 30 days (after 14 days of use) | Test reference | api/slice-bd-pro.test.ts |  |
| Q209 | Add meal opened by a user with saved dishes and frequent meals | Test reference | api/slice-bd-pro.test.ts |  |
| Q210 | New user signs up | Test reference | api/slice-a-account.test.ts |  |
| Q211 | User buys the 3-month plan | Test reference | api/slice-ef.test.ts |  |
| Q212 | User picked India at sign-up but pays with a US card | Test reference | api/slice-ef.test.ts, unit/rules.test.ts |  |
| Q213 | Price shown on web, iPhone and Android in each country | Test reference | unit/rules.test.ts |  |
