# Final decisions review, 10 Dec 2026 (D49, D51, D54, D55, D57, D58, claims sweep)

This records the checks the third brief of 10 Dec 2026 asked for, what was found and what was changed.
Statuses use the brief's words. Every "Tested locally" result is from tests run in this session.

## 1. D49 wording (approved by the owner)

| Item | Stored wording | Matches the approval | Locked by |
|---|---|---|---|
| Bowel categories (BW-05) | "What was it like?" Hard, Usual for me, Soft, Loose, Watery, Not sure, Skip | Yes | `tests/unit/d49-wording.test.ts` |
| Rush (BW-06) | "Did you need to rush to the toilet?" Yes, No, Not sure, Skip | Yes | same |
| Relief (BW-07) | "Did you notice relief from bloating afterward?" Yes, No, Not sure, Skip | Yes | same |
| Straining and completeness (BW-03, BW-04) | "Did you strain?" "Did it feel complete?" | Yes | same |
| Coverage (BW-08) | "Did you record every bowel movement on [date]?" Yes, all of them / Some of them / I had some but recorded none / I had no bowel movements / Not sure | Yes: all recorded, some recorded, movements but none recorded, no movements, not sure | same |
| Sleep (SL-01, SL-02) | "How long did you sleep last night?" (hours and minutes) and "How did you sleep?" Poor, Fair, Good, Not sure | Yes | same |
| Water, preparation (ML-13), items, observation (OB-01, OB-02), reminders | As built in v4.6 amendments and the reminder settings | Approved as drafted (D49) | Sentence case, banned words and no emoji: `tests/unit/rules.test.ts` |

"Usual for me" is stored as `usual_for_me`, shown as "Usual for me", and never mapped to "normal" or
"healthy". A test scans every source file for such a mapping. Status: **Tested locally.**

Remaining new strings were scanned for sentence case, banned words, emoji and medical claims (section 6).
No change was needed beyond section 6.

## 2. D51: sleep, stress, ACT-11

- Sleep recording is optional and Free for everyone (`/v1/days/[date]/sleep` has no `feature:` gate).
  Stress (ACT-12) is kept. Mood and energy are no longer asked; earlier answers stay readable and are never
  compared. No new score exists. Status: **Complete**, **Tested locally** (earlier suites).
- **ACT-11 review ("Poor or short sleep", a habit tap with optional hours).** It overlaps in meaning with
  the new sleep questions. They are kept separate: neither fills in the other, a contradiction (for
  example ACT-11 tapped and SL-02 "Good") is left as the person recorded it, and both are used only as
  recorded. ACT-11 also feeds the existing shared-context note, the "poor sleep" card and the meal-timing
  context. Retiring or merging it would change existing comparisons and earlier records, so nothing was
  changed during the feature freeze. **Owner question:** keep both (current), or retire ACT-11 for new
  entries in a later version and keep earlier taps readable.

## 3. D52 and D53

- D52: period tracking as built (Man: hidden and refused; Woman: shown by default, can be turned off;
  others: their choice). No fertility, ovulation, pregnancy, contraception or hormonal output exists. The
  next-period estimate is **Deferred** (not built). Status: **Complete**.
- D53: reminders are diary prompts only, in the app; no medicine name, dose or schedule is suggested; no
  push, email or streaks. Status: **Complete**.

## 4. D54 and D55: exploratory analyses and the sleep baseline

- The exploratory analyses stay off on the preview (`BLOAT_EXPLORATORY_PATTERNS` is not set there). The
  Preview workflow tests them switched on, on a third server. Status: **Disabled** on the preview.
- D55 accepted the sleep baseline as project-defined: 14 nights, 90 days, median, 60 minutes below.
- **Look-ahead found and fixed.** Before this change the "usual night" was worked out once from every
  night up to the end of the period, and each earlier night was compared with it. That let later nights,
  and the night itself, decide whether an earlier night counted as "shorter than usual". Now each night is
  compared only with the median of the nights recorded in the 90 days before it, and only once there are 14
  of them; a night with fewer earlier nights stays unknown. The figure shown is the usual night at the end
  of the period. Code: `sleepBaseline(sleep, before)` and `factorDays` in `src/lib/domain/factor-patterns.ts`.
  Test: "D55 no look-ahead…" in `tests/unit/factor-patterns.test.ts` (thirty later short nights cannot
  change how an earlier night is judged). Status: **Tested locally.**
- The other comparisons are same-day (with and without) and use no baseline. "Your usual" on Your journey
  is a descriptive median of the last 28 confirmed days and is not used to judge any single day.

## 5. D57 and D58: preparation and periods

- D57 (no): no comparison uses the preparation answer (ML-13 is recorded only). Status: **Excluded**.
- D58 (yes, amended Q166): 5 days before a recorded start, the recorded period, 5 days after the recorded
  end; at least 3 periods with an exact start and end, and 7 confirmed scores in each window; no halves
  check (settings `thresholds.cycle`: 5, 3, 7).
- **Added:** the contributing periods (their recorded start and end dates) and every day behind each
  figure are now shown, not only counted: Your journey ("View details"), the Periods page and the
  Patterns period scene. The period engine returns `contributing`; the day lists are no longer cut at 12.
  No significance language is used. Code: `src/lib/domain/periods.ts`, `src/lib/domain/insights.ts`,
  `src/components/periods-used.tsx`. Tests: `tests/unit/insights.test.ts` (Q166 and the exact-period
  test). Status: **Tested locally.**

## 6. Legal product boundaries: claims sweep

Searched the screens, API text, rules, cards, Learn outlines, reports, the start page, the upgrade page,
metadata and the manifest for: clinically proven, medically validated, doctor approved, guaranteed relief,
cure, discover the cause, identify your food intolerance, predict, diagnose, treat, heal, risk-free,
accurate, validated.

| Found | Where | Action |
|---|---|---|
| None of the listed claims | Start page, About, How it works, upgrade, metadata (`layout.tsx`), cards, Learn | No change. Every "diagnose" or "treat" is in a denial ("does not diagnose or treat anything"). |
| "Losing weight without trying is worth raising with a doctor." | Swap-experiment safety check (FX-04), `src/lib/domain/experiments.ts` | **Changed (D47):** a recommendation worked out from a symptom answer. Now the fixed safety reference with the help link. Swap experiments are off. Test added in `tests/unit/rules.test.ts`. |
| Bloat Score described without saying it is self-reported | How it works | **Added:** "It is a personal measurement you report yourself, not a medical test or a clinical scale." (G correction) |
| Journey phase name "Discover" | Your journey | Kept: it names a stage of using the app, not a discovery of a cause. |
| Tagline "Spot your possible triggers" | Start page, metadata | Kept: "possible" is the app's fixed term, and every result says it is a pattern, not proof of a cause. Listed for the legal reviewer. |
| "Adapted from NHS, Bloating" | Help page, About | **Changed:** see `help-page-provenance.md`. |

The sweep is a text search plus reading, done by the developer; it is not a legal review. Status:
**Complete** for the search; the legal review stays **Blocked by external approval**.
