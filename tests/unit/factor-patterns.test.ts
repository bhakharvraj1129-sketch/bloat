// Functional upgrade P2 (analytical spec D, section 3): bowel and daily-check comparisons reuse the
// Possible triggers rules. Unknown stays unknown; synthetic data only.
import { describe, expect, it } from "vitest";
import { factorDays, factorPatterns, type DailyCheck } from "@/lib/domain/factor-patterns";
import type { InsightInput } from "@/lib/domain/insights";
import type { DaySummary } from "@/lib/domain/day";
import type { Bowel, Review } from "@/lib/domain/types";
import { addDays, type ZonePeriod } from "@/lib/time";

const periods: ZonePeriod[] = [{ effective_from: "2000-01-01", zone: "UTC" }];
const bowel = (date: string, fields: Partial<Bowel> = {}): Bowel => ({
  id: `${date}-${Math.random()}`, occurred_at: `${date}T09:00:00Z`, zone: "UTC", offset_min: 0, time_precision: "exact",
  scale_version: 2, stool_type: null, consistency: null, urgency: null, relief_after: null, strain: null, complete: null, revision: 1, ...fields,
});
const review = (date: string, bowel_answer: Review["bowel_answer"]): Review => ({
  date, worst: 2, cannot_remember: false, whole_day: "yes", food_coverage: "all", bowel_answer, watched: {},
  reviewed_at: `${date}T22:00:00Z`, late: false, metric_version: "test", revision: 1,
});
const check = (date: string, mood: string | null, energy: string | null = null): DailyCheck => ({ date, sleep_hours: null, mood, energy });

describe("factor days", () => {
  it("decides with and without only from what was recorded", () => {
    const days = factorDays([
      bowel("2026-11-01", { consistency: "loose", urgency: "yes" }),
      bowel("2026-11-02", { scale_version: 1, stool_type: "type_4" }),
      bowel("2026-11-03", { consistency: "not_sure", urgency: "no" }),
      bowel("2026-11-05", { consistency: "hard", urgency: "no" }),
      bowel("2026-11-05", { consistency: "usual_for_me", urgency: "not_sure" }),
    ], [review("2026-11-04", "no"), review("2026-11-05", "no"), review("2026-11-06", "not_sure")], [
      check("2026-11-01", "low", "okay"), check("2026-11-02", "good", "not_sure"), check("2026-11-03", "not_sure", null),
    ], periods);
    expect(Object.fromEntries(days.bowel_movement!)).toEqual({ "2026-11-01": "PRESENT", "2026-11-02": "PRESENT", "2026-11-03": "PRESENT", "2026-11-04": "ABSENT", "2026-11-05": "PRESENT" });
    // A loose day; an earlier-scale day and a "not sure" day stay unknown; a day with no movement is not part of it.
    expect(Object.fromEntries(days.bowel_loose!)).toEqual({ "2026-11-01": "PRESENT", "2026-11-05": "ABSENT" });
    expect(Object.fromEntries(days.bowel_hard!)).toEqual({ "2026-11-01": "ABSENT", "2026-11-05": "PRESENT" });
    // Urgency: any "yes" counts; "without" needs every record that day to say no.
    expect(Object.fromEntries(days.bowel_urgency!)).toEqual({ "2026-11-01": "PRESENT", "2026-11-03": "ABSENT" });
    expect(Object.fromEntries(days.mood_low!)).toEqual({ "2026-11-01": "PRESENT", "2026-11-02": "ABSENT" });
    expect(Object.fromEntries(days.energy_low!)).toEqual({ "2026-11-01": "ABSENT" });
  });
});

describe("factor comparisons", () => {
  const from = "2026-10-01";
  const summaries: DaySummary[] = [];
  const records: Bowel[] = [];
  const checks: DailyCheck[] = [];
  // 28 days: loose movement on every even day (score 6), a usual one on odd days (score 2). Mood is
  // recorded on three days only. Day 27 is still provisional, so it never counts.
  for (let i = 0; i < 28; i++) {
    const date = addDays(from, i);
    summaries.push({ date, status: i === 27 ? "PROVISIONAL" : "CONFIRMED", score: i % 2 ? 2 : 6, highestLogged: null, provisionalZero: false, conflictReason: null } as DaySummary);
    records.push(bowel(date, { consistency: i % 2 ? "usual_for_me" : "loose", urgency: "not_sure" }));
    if (i < 3) checks.push(check(date, i ? "good" : "low"));
  }
  const input = {
    from, to: addDays(from, 27), today: addDays(from, 28), periods, summaries, reviews: [], observations: [],
    ctx: { periods, meals: [], ingredientsByMeal: new Map(), episodes: [], samples: [] },
    followed: [], cycle: [], medicines: [], medicineChanges: [],
  } as unknown as InsightInput;

  it("uses the Possible triggers rules: 7 days in each group, both halves, and a 1.0 difference", () => {
    const result = factorPatterns(input, factorDays(records, [], checks, periods));
    expect(result.worth_watching.map((c) => c.target.id)).toEqual(["bowel_loose"]);
    const loose = result.worth_watching[0]!;
    expect(loose).toMatchObject({ with_days: 14, without_days: 13, mean_with: 6, mean_without: 2, difference: 4, state: "DESCRIPTIVE_COMPARISON" });
    expect(loose.first_half).toBe(4);
    expect(loose.second_half).toBe(4);
    // Every day had a movement, so there is nothing to compare it with; mood has 3 days; urgency is unknown.
    const waiting = Object.fromEntries(result.not_enough_data.map((c) => [c.target.id, [c.state, c.with_days, c.without_days]]));
    expect(waiting.bowel_movement).toEqual(["ONE_GROUP_ONLY", 27, 0]);
    expect(waiting.mood_low).toEqual(["SPARSE", 1, 2]);
    expect(waiting.bowel_urgency).toEqual(["NO_ELIGIBLE_DATA", 0, 0]);
    expect(waiting.energy_low).toEqual(["NO_ELIGIBLE_DATA", 0, 0]);
  });

  it("sorts each section by name, never by the size of the difference", () => {
    const result = factorPatterns(input, factorDays(records, [], checks, periods));
    const names = result.not_enough_data.map((c) => c.target.label);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
