// Functional upgrade P2 (analytical spec D, section 3), corrected by the owner's brief of 10 Dec 2026:
// bowel and sleep comparisons reuse the Possible triggers rules. A missing record never shows absence
// unless the review says every movement was recorded. Unknown stays unknown; synthetic data only.
import { describe, expect, it } from "vitest";
import { bowelCoverage, factorDays, factorPatterns, sleepBaseline, type ReviewWithCoverage, type SleepRow } from "@/lib/domain/factor-patterns";
import type { InsightInput } from "@/lib/domain/insights";
import type { DaySummary } from "@/lib/domain/day";
import type { Bowel } from "@/lib/domain/types";
import { addDays, type ZonePeriod } from "@/lib/time";

const periods: ZonePeriod[] = [{ effective_from: "2000-01-01", zone: "UTC" }];
const bowel = (date: string, fields: Partial<Bowel> = {}): Bowel => ({
  id: `${date}-${Math.random()}`, occurred_at: `${date}T09:00:00Z`, zone: "UTC", offset_min: 0, time_precision: "exact",
  scale_version: 2, stool_type: null, consistency: null, urgency: null, relief_after: null, strain: null, complete: null, revision: 1, ...fields,
});
const review = (date: string, coverage: ReviewWithCoverage["bowel_coverage"], bowel_answer: ReviewWithCoverage["bowel_answer"] = null): ReviewWithCoverage => ({
  date, worst: 2, cannot_remember: false, whole_day: "yes", food_coverage: "all", bowel_answer, bowel_coverage: coverage, watched: {},
  reviewed_at: `${date}T22:00:00Z`, late: false, metric_version: "test", revision: 1,
});
const sleep = (date: string, sleep_minutes: number | null, sleep_quality: string | null = null): SleepRow => ({ date, sleep_minutes, sleep_quality });
const map = (m: Map<string, string> | undefined) => Object.fromEntries(m ?? []);

describe("bowel coverage", () => {
  it("reads BW-08, and an earlier BW-01 'no' only as no movement", () => {
    expect(bowelCoverage(review("2026-11-01", "some"))).toBe("some");
    expect(bowelCoverage(review("2026-11-01", null, "no"))).toBe("legacy_no");
    // An earlier "yes" or "not sure" says nothing about how many movements were recorded.
    expect(bowelCoverage(review("2026-11-01", null, "yes"))).toBeNull();
    expect(bowelCoverage(review("2026-11-01", null, "not_sure"))).toBeNull();
    expect(bowelCoverage(undefined)).toBeNull();
  });
});

describe("factor days", () => {
  it("never reads absence from incomplete logging", () => {
    const { days } = factorDays([
      bowel("2026-11-01", { consistency: "usual_for_me", urgency: "no" }),
      bowel("2026-11-02", { consistency: "usual_for_me", urgency: "no" }),
      bowel("2026-11-03", { consistency: "usual_for_me", urgency: "no" }),
    ], [review("2026-11-01", "some"), review("2026-11-02", "not_sure")], [], periods, "2026-11-30");
    // A movement happened every day, but only "all" lets a missing hard, loose, watery or urgent record count as absent.
    expect(map(days.bowel_movement)).toEqual({ "2026-11-01": "PRESENT", "2026-11-02": "PRESENT", "2026-11-03": "PRESENT" });
    expect(map(days.bowel_hard)).toEqual({});
    expect(map(days.bowel_loose)).toEqual({});
    expect(map(days.bowel_urgency)).toEqual({});
  });

  it("reads absence only from complete coverage with every answer known", () => {
    const { days } = factorDays([
      bowel("2026-11-01", { consistency: "usual_for_me", urgency: "no" }),
      bowel("2026-11-01", { consistency: "soft", urgency: "no" }),
      bowel("2026-11-02", { consistency: "usual_for_me", urgency: "not_sure" }),
      bowel("2026-11-03", { consistency: null, urgency: "no" }),
      bowel("2026-11-04", { consistency: "hard", urgency: "yes" }),
    ], [review("2026-11-01", "all"), review("2026-11-02", "all"), review("2026-11-03", "all"), review("2026-11-04", "some")], [], periods, "2026-11-30");
    expect(map(days.bowel_hard)).toEqual({ "2026-11-01": "ABSENT", "2026-11-02": "ABSENT", "2026-11-04": "PRESENT" });
    // A skipped consistency (null) leaves the day unknown even with complete coverage.
    expect(days.bowel_hard!.has("2026-11-03")).toBe(false);
    // Urgency: "not sure" on one record leaves the day unknown; a "yes" shows presence whatever the coverage.
    expect(map(days.bowel_urgency)).toEqual({ "2026-11-01": "ABSENT", "2026-11-03": "ABSENT", "2026-11-04": "PRESENT" });
  });

  it("keeps hard, loose and watery separate and never converts the earlier scale", () => {
    const { days } = factorDays([
      bowel("2026-11-01", { consistency: "watery" }),
      bowel("2026-11-02", { scale_version: 1, stool_type: "type_7" }),
      bowel("2026-11-03", { scale_version: 1, stool_type: "type_4" }),
      bowel("2026-11-03", { consistency: "loose", urgency: "no" }),
    ], [review("2026-11-01", "all"), review("2026-11-02", "all"), review("2026-11-03", "all")], [], periods, "2026-11-30");
    expect(map(days.bowel_watery)).toEqual({ "2026-11-01": "PRESENT" });
    // Watery is not loose: with complete coverage and a known answer, the day is without loose.
    expect(map(days.bowel_loose)).toEqual({ "2026-11-01": "ABSENT", "2026-11-03": "PRESENT" });
    // A scale-1 "type 7" is never read as watery, and a day with a scale-1 record cannot show absence.
    expect(days.bowel_watery!.has("2026-11-02")).toBe(false);
    expect(days.bowel_watery!.has("2026-11-03")).toBe(false);
    expect(days.bowel_urgency!.has("2026-11-03")).toBe(false);
  });

  it("treats 'no bowel movements' as no movement only, never as no consistency", () => {
    const { days } = factorDays([], [review("2026-11-01", "no_movements"), review("2026-11-02", null, "no"), review("2026-11-03", "not_sure")], [], periods, "2026-11-30");
    expect(map(days.bowel_movement)).toEqual({ "2026-11-01": "ABSENT", "2026-11-02": "ABSENT" });
    for (const f of ["bowel_hard", "bowel_loose", "bowel_watery", "bowel_urgency"]) expect(map(days[f])).toEqual({});
  });

  it("leaves out days where the review and the records disagree, and lists them", () => {
    const { days, conflicts } = factorDays([
      bowel("2026-11-01", { consistency: "hard" }),
      bowel("2026-11-02", { consistency: "loose" }),
      bowel("2026-11-03", { consistency: "hard" }),
    ], [review("2026-11-01", "no_movements"), review("2026-11-02", "none_recorded"), review("2026-11-03", null, "no"), review("2026-11-04", "all")], [], periods, "2026-11-30");
    expect(conflicts).toEqual([
      { date: "2026-11-01", reason: "said_none_but_recorded" },
      { date: "2026-11-02", reason: "said_none_but_recorded" },
      { date: "2026-11-03", reason: "said_none_but_recorded" },
      { date: "2026-11-04", reason: "said_all_but_none_recorded" },
    ]);
    for (const f of ["bowel_movement", "bowel_hard", "bowel_loose"]) expect(map(days[f])).toEqual({});
  });

  it("keeps days with no review unknown, apart from what a record shows", () => {
    const { days } = factorDays([bowel("2026-11-01", { consistency: "usual_for_me", urgency: "no" })], [], [], periods, "2026-11-30");
    expect(map(days.bowel_movement)).toEqual({ "2026-11-01": "PRESENT" });
    expect(map(days.bowel_hard)).toEqual({});
    expect(map(days.bowel_urgency)).toEqual({});
  });

  it("compares sleep quality as recorded, with 'not sure' and blank unknown", () => {
    const { days } = factorDays([], [], [sleep("2026-11-01", null, "poor"), sleep("2026-11-02", null, "fair"), sleep("2026-11-03", 420, "good"), sleep("2026-11-04", 400, "not_sure"), sleep("2026-11-05", 400, null)], periods, "2026-11-30");
    expect(map(days.sleep_poor)).toEqual({ "2026-11-01": "PRESENT", "2026-11-02": "ABSENT", "2026-11-03": "ABSENT" });
  });

  it("compares sleep duration only with the person's own usual night, after 14 earlier nights", () => {
    const rows: SleepRow[] = [];
    for (let i = 0; i < 13; i++) rows.push(sleep(addDays("2026-11-01", i), 480));
    expect(sleepBaseline(rows, "2026-12-01")).toEqual({ records: 13, median_minutes: null, ready: false });
    expect(map(factorDays([], [], rows, periods, "2026-11-30").days.sleep_shorter)).toEqual({});
    rows.push(sleep("2026-11-14", 420), sleep("2026-11-15", 419), sleep("2026-11-16", null, "poor"));
    const { days, sleep_baseline } = factorDays([], [], rows, periods, "2026-11-30");
    // The figure shown: the usual night at the end of the period.
    expect(sleep_baseline).toEqual({ records: 15, median_minutes: 480, ready: true });
    // 14 Nov has only 13 earlier nights, so it stays unknown; 15 Nov has 14 (median 480) and is 61
    // minutes shorter. The first nights have no earlier nights to compare with. A blank stays unknown.
    expect(days.sleep_shorter!.has("2026-11-14")).toBe(false);
    expect(days.sleep_shorter!.get("2026-11-15")).toBe("PRESENT");
    expect(days.sleep_shorter!.has("2026-11-01")).toBe(false);
    expect(days.sleep_shorter!.has("2026-11-16")).toBe(false);
    // Nights more than 90 days before are not part of the usual night.
    expect(sleepBaseline(rows, "2027-03-01").records).toBe(0);
  });

  it("D55 no look-ahead: a night is judged only against earlier nights, never against itself or later ones", () => {
    const rows: SleepRow[] = [];
    for (let i = 0; i < 14; i++) rows.push(sleep(addDays("2026-10-01", i), 480)); // 1 to 14 Oct
    rows.push(sleep("2026-10-15", 420)); // 60 minutes below the earlier median of 480
    const before = factorDays([], [], rows, periods, "2026-10-15").days.sleep_shorter!.get("2026-10-15");
    // Thirty short nights afterwards would pull a whole-period median down to 300, which would make
    // 15 Oct look longer than usual. With only earlier nights counted, its result cannot change.
    for (let i = 0; i < 30; i++) rows.push(sleep(addDays("2026-10-16", i), 300));
    const after = factorDays([], [], rows, periods, "2026-11-30").days;
    expect(before).toBe("PRESENT");
    expect(after.sleep_shorter!.get("2026-10-15")).toBe("PRESENT");
    // The baseline used for 15 Oct is built only from 1 to 14 Oct.
    expect(sleepBaseline(rows, "2026-10-15")).toEqual({ records: 14, median_minutes: 480, ready: true });
    // A night's own duration is never part of its baseline.
    expect(sleepBaseline([...rows, sleep("2026-12-01", 0)], "2026-12-01").records).toBe(sleepBaseline(rows, "2026-12-01").records);
  });
});

describe("factor comparisons", () => {
  const from = "2026-10-01";
  const summaries: DaySummary[] = [];
  const records: Bowel[] = [];
  const reviews: ReviewWithCoverage[] = [];
  const nights: SleepRow[] = [];
  // 28 days: a loose movement on even days (score 6), a usual one on odd days (score 2), every one
  // recorded. Sleep quality on three days only. Day 27 is still provisional, so it never counts.
  for (let i = 0; i < 28; i++) {
    const date = addDays(from, i);
    summaries.push({ date, status: i === 27 ? "PROVISIONAL" : "CONFIRMED", score: i % 2 ? 2 : 6, highestLogged: null, provisionalZero: false, conflictReason: null } as DaySummary);
    records.push(bowel(date, { consistency: i % 2 ? "usual_for_me" : "loose", urgency: "not_sure" }));
    reviews.push(review(date, "all"));
    if (i < 3) nights.push(sleep(date, null, i ? "good" : "poor"));
  }
  const input = {
    from, to: addDays(from, 27), today: addDays(from, 28), periods, summaries, reviews: [], observations: [],
    ctx: { periods, meals: [], ingredientsByMeal: new Map(), episodes: [], samples: [] },
    followed: [], cycle: [], medicines: [], medicineChanges: [],
  } as unknown as InsightInput;

  it("uses the Possible triggers rules: 7 days in each group, both halves, and a 1.0 difference", () => {
    const result = factorPatterns(input, factorDays(records, reviews, nights, periods, input.to));
    expect(result.metric_version).toBe("factor_patterns_v2");
    expect(result.worth_watching.map((c) => c.target.id)).toEqual(["bowel_loose"]);
    const loose = result.worth_watching[0]!;
    expect(loose).toMatchObject({ with_days: 14, without_days: 13, mean_with: 6, mean_without: 2, difference: 4, state: "DESCRIPTIVE_COMPARISON" });
    expect(loose.first_half).toBe(4);
    expect(loose.second_half).toBe(4);
    const waiting = Object.fromEntries(result.not_enough_data.map((c) => [c.target.id, [c.state, c.with_days, c.without_days]]));
    expect(waiting.bowel_movement).toEqual(["ONE_GROUP_ONLY", 27, 0]);
    expect(waiting.sleep_poor).toEqual(["SPARSE", 1, 2]);
    expect(waiting.bowel_urgency).toEqual(["NO_ELIGIBLE_DATA", 0, 0]);
    expect(waiting.sleep_shorter).toEqual(["NO_ELIGIBLE_DATA", 0, 0]);
    expect(result.sleep_baseline.ready).toBe(false);
  });

  it("without the coverage answer, the same records give no comparison of loose days", () => {
    const result = factorPatterns(input, factorDays(records, [], nights, periods, input.to));
    const loose = [...result.worth_watching, ...result.not_enough_data].find((c) => c.target.id === "bowel_loose")!;
    expect([loose.with_days, loose.without_days]).toEqual([14, 0]);
    expect(loose.state).toBe("ONE_GROUP_ONLY");
  });

  it("sorts each section by name, never by the size of the difference", () => {
    const result = factorPatterns(input, factorDays(records, reviews, nights, periods, input.to));
    const names = result.not_enough_data.map((c) => c.target.label);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
