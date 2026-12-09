# Data-flow inventory (brief item 6.6)

Date: 9 Dec 2026. **Draft for the owner and a privacy adviser. Not legal advice, not a compliance
statement.** Built from the code and migrations on `claude/bloat-continuation-9mjd46` (commit
39f2ddb and later). Anything marked **[to confirm]** was not checked from here; anything marked
**[owner]** needs a business decision.

## 1. Who handles the data

| Service | What it does for Bloat Buddy | Data it receives | Switched on today |
|---|---|---|---|
| Supabase (`bloat-test`, project `qntazirusbuwfmnmihzu`) | Database, sign-in, file storage for meal photos | Everything in section 2 | Yes (test project, synthetic and invited-tester data). Region **[to confirm in the Supabase dashboard]**. Free plan: no automatic backups (D27). |
| Vercel | Hosts the app and runs the server code | Every request passes through it; request logs keep paths, times and status codes, not request bodies. The app writes no health data to logs (CLAUDE.md rule). Region **[to confirm]** | Yes |
| Anthropic (AI meal check) | Lists likely ingredients for a typed dish, or reads a meal photo | The dish text, or the photo (resized to 1000 px, metadata removed), and nothing that names the person | **No.** `BLOAT_AI_PROVIDER=off` on the preview; needs the CN-04 consent and Pro; D46 |
| Email sender | Invitations, sign-up confirmation, password reset | Email address, the link | **No.** Not chosen (D45); local mail capture only |
| Razorpay | Payments | Name, email, payment details (held by Razorpay) | **No.** Payments off (D19) |
| Others | None. No advertising, no third-party analytics or error-reporting service, fonts are bundled (no font service), the PIN-code data is bundled on the server. | — | — |

## 2. What is stored, and why

All tables below hold one person's rows, readable only by that person (row-level security) and
written only by the server (`srv_tx`). `tests/api/privacy.test.ts` checks every table.

| Category | Tables | Purpose | Health data? |
|---|---|---|---|
| Account | Supabase Auth (email, hashed password), `profiles` (country, state, time zone, units, preferred name, settings), `zone_periods`, `consents` (type, version, time) | Sign-in, showing times correctly, recording consent | No (profile holds optional age range, gender and ovaries answers via `question_responses`: yes) |
| Setup answers | `question_responses` (incl. optional age range, gender, "do you have ovaries", how long bloating has lasted; earlier FH-01 answers) | Showing only relevant questions and cards | Yes |
| Bloating | `episodes`, `strength_samples`, `episode_symptoms`, `warning_signs`, `episode_suspicions`, `episode_actions`, `episode_action_followups`, `day_reviews`, `day_marks`, `weekly_impacts` | The diary and the Bloat Score | Yes |
| Food | `meals`, `meal_ingredients`, `meal_photos` (files in storage), `saved_dishes`, `saved_dish_versions`, `food_suggestions` | The diary, possible-trigger comparisons | Yes (in context) |
| Habits and lifestyle | `followed_activities`, `activity_observations`, `activity_responses`, `exercise_records`, `daily_checks` (sleep, mood, energy, fizzy drinks; v4.6) | Comparisons | Yes |
| Bowel | `bowel_movements` (v4.6 scale: consistency, rush, relief; earlier records keep their earlier description) | Diary, doctor report | Yes |
| Periods | `cycle_events` | Context in comparisons, only when period tracking is shown | Yes (special care) |
| Medicines and background | `medicines`, `medicine_changes`, `health_conditions`, `lactose_details`, `health_notes` (v4.6); earlier `health_tests` and breath-test answers (no longer collected) | Before/after view, hiding cards that don't fit, doctor report | Yes |
| Reports and sharing | `reports`, `report_shares` (link stored only as a hash) | Doctor and weekly reports, shared links | Yes |
| Programmes and cards | `experiments` (incl. own observations with a private plan), `experiment_days`, `experiment_checks`, `wellbeing_checks`, `card_events`, `hidden_cards`, `focus_state`, `nudge_state` | Experiments, cards | Yes |
| Reminders | `reminders` (kind and local time; v4.6) | In-app reminders | No |
| Product events | `product_events` | Counting use of features. Only allowed property names (plan, count, type…); no health values, food, symptoms or free text (test Q185) | No |
| Exports | `export_jobs` (link stored only as a hash, expires after 15 minutes) | Data export | No |
| Server only | `billing_events`, `ai_usage`, `review_queue`, `audit_log`, `command_log`, private tables (waitlist email and country, alerts, settings, deletion tombstones) | Billing, cost limits, safety review, idempotency, deletion after a restore | Some: `review_queue` records that a card felt worse, an experiment felt worse or a wellbeing check paused a programme (kind and a reference, no free text) **[retention: owner]** |

## 3. The person's controls

| Control | How | Checked by |
|---|---|---|
| See own data | Every screen; full export as JSON or CSV from You | `tests/api/export*.test.ts`, `export-complete.test.ts` |
| Correct | Edit on the day screen; health background; remove earlier answers no longer collected | API and browser tests |
| Delete one record | Delete on the day screen and in each section | `tests/e2e/mutations.spec.ts` |
| Delete the account | You → Delete account: photos first, then every row (database cascade); a tombstone re-deletes after a backup restore | `photo-cleanup.test.ts`, `slice-a-account.test.ts` |
| Withdraw AI consent | You → consents | `tests/e2e/navigation.spec.ts` |
| Meal photos | Deleted after the check unless "Keep my meal photos" is on (D9 open for kept photos) | `photo-cleanup.test.ts` |

## 4. Retention **[owner]**

No automatic retention period is set for diary data: it stays until the person deletes it or the
account. Decide: how long backups are kept (none on the free plan, D27), how long server-only
tables are kept, and what happens to inactive accounts.

## 5. Not covered here

- Where each service stores data (regions) and the transfer basis for each country **[to confirm]**.
- Contracts with each service (data processing terms) **[owner]**.
- The legal basis for each purpose under each country's law (adviser).
