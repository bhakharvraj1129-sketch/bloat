import { describe, expect, it } from "vitest";
import { LAG_WINDOWS, mealLag, type LagMeal } from "@/lib/domain/meal-lag";
import { comparePeriods, periodPairs } from "@/lib/domain/periods";
import { catalogueMatches } from "@/lib/dish-catalogue";
import { addDays, localDate } from "@/lib/time";
import { thresholds } from "@/lib/registry";

const hour = 3600000;
const day = 24 * hour;
const at = Date.parse("2026-03-08T04:30:00Z"); // 23:30 in New York, just before the DST jump.
const dateAt = (time: number) => localDate(time, "America/New_York");
const format = (time: number) => dateAt(time);
const mk = (time: number, exposure: LagMeal["exposure"], opts: Partial<LagMeal> = {}): LagMeal => ({
  id: String(time), at: time, date: format(time), precision: "exact", exposure, selected: true, ...opts,
});
const base = { from: "2026-03-01", to: "2026-04-30", now: at + 52 * day, window: LAG_WINDOWS[0], context: [], dateAt };

describe("Personal meal timing", () => {
  it("uses elapsed time across local midnight and a spring-forward, and assigns an exact boundary to one window", () => {
    const m = mk(at, "had");
    const sample = { at: at + 2 * hour, value: 6, exact: true };
    expect(m.date).toBe("2026-03-07");
    expect(dateAt(sample.at)).toBe("2026-03-08");
    expect(mealLag({ ...base, meals: [m], readings: [sample] }).had.observed).toBe(0);
    expect(mealLag({ ...base, window: LAG_WINDOWS[1], meals: [m], readings: [sample] }).had.observed).toBe(1);
  });

  it("reports an observed 24–48 h difference and an explicitly recorded zero across distinct windows", () => {
    const meals = Array.from({ length: 14 }, (_, i) => mk(at + i * 3 * day, i % 2 ? "didnt_have" : "had"));
    const readings = meals.map((m) => ({ at: m.at + 25 * hour, value: m.exposure === "had" ? 5 : 0, exact: true }));
    const data = mealLag({ ...base, window: LAG_WINDOWS[3], meals, readings });
    expect(data).toMatchObject({ state: "ready", difference: 5, had: { observed: 7 }, comparison: { observed: 7, mean: 0 } });
    const incomplete = mealLag({ ...base, window: LAG_WINDOWS[3], meals, readings: readings.slice(0, 13) });
    expect(incomplete).toMatchObject({ state: "not_enough", difference: null, comparison: { missing: 1, mean: null } });
  });

  it("excludes uncertain times, unconfirmed ingredients, repeated servings and overlapping windows", () => {
    const meals = [
      mk(at, "had"), mk(at + hour / 4, "had"), mk(at + 27 * hour, "had"),
      mk(at + 4 * day, "unknown"), mk(at + 5 * day, "had", { precision: "approximate" }), mk(at + 6 * day, "didnt_have", { precision: "unknown" }),
    ];
    const data = mealLag({ ...base, window: LAG_WINDOWS[4], meals, readings: [{ at: at + 49 * hour, value: 7, exact: false }] });
    expect(data.excluded).toMatchObject({ uncertainTime: 2, unknownExposure: 1, repeatedDay: 1, overlapping: 0 });
    expect(data.had).toMatchObject({ observed: 0, occasions: 2, missing: 2 });
    const overlap = mealLag({ ...base, window: LAG_WINDOWS[4], meals: [mk(at, "had"), mk(at + 3 * hour, "had")], readings: [] });
    expect(overlap.excluded.overlapping).toBe(1);
  });

  it("withholds a difference when contrasting windows have very different recorded context", () => {
    const meals = Array.from({ length: 14 }, (_, i) => mk(at + i * 2 * day, i % 2 ? "didnt_have" : "had"));
    const readings = meals.map((m) => ({ at: m.at + hour, value: 4, exact: true }));
    const context = meals.filter((m) => m.exposure === "had").map((m) => ({ kind: "illness" as const, date: m.date }));
    expect(mealLag({ ...base, meals, readings, context })).toMatchObject({ state: "imbalanced", difference: null, competing: [{ key: "illness", had: 7, comparison: 0 }] });
  });
});

describe("Recorded periods", () => {
  it("recalculates after historical corrections and excludes approximate dates and missing scores", () => {
    const starts = ["2026-01-10", "2026-02-09", "2026-03-16"];
    const periods = starts.flatMap((date, i) => [
      { id: `start-${i}`, kind: "start" as const, date, date_precision: "exact" },
      { id: `end-${i}`, kind: "end" as const, date: addDays(date, 3), date_precision: "exact" },
    ]);
    const scores = starts.flatMap((date) => Array.from({ length: 14 }, (_, n) => ({ date: addDays(date, n - 5), score: n === 5 ? 0 : 5 })));
    const compare = (rows: typeof periods) => comparePeriods(rows, scores, "2026-01-01", "2026-04-30", thresholds.cycle);
    expect(compare(periods)).toMatchObject({ state: "ready", usableCycles: 3 });
    const corrected = periods.map((p) => p.id === "end-1" ? { ...p, date_precision: "approximate" } : p);
    expect(compare(corrected)).toMatchObject({ state: "not_enough", usableCycles: 2, uncertainPeriods: 1 });
    expect(periodPairs(periods.slice(1)).unmatched.map((r) => r.id)).toEqual(["end-0"]);
    expect(comparePeriods(periods, [], "2026-01-01", "2026-04-30", thresholds.cycle).windows.map((w) => w.missing)).toEqual([15, 12, 15]);
  });

  it("suggests names across regions without filling any confirmed ingredients", () => {
    expect(catalogueMatches("pao bhaji", "US").map((dish) => dish.key)).toContain("pav-bhaji");
    expect(catalogueMatches("jain pao bhaji", "IN").map((dish) => dish.key)).toEqual(["jain-pav-bhaji"]);
  });
});
