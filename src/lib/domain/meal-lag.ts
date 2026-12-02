export const LAG_METHOD = "meal-lag-v1-exploratory";
export const LAG_WINDOWS = [[0, 2], [2, 6], [6, 24], [24, 48], [48, 72]] as const;
const HOUR = 3_600_000;
const MIN_PER_GROUP = 7;

export type LagMeal = {
  id: string;
  at: number;
  date: string;
  precision: string;
  exposure: "had" | "didnt_have" | "unknown";
  selected: boolean;
};
export type LagReading = { at: number; value: number; exact: boolean };

export const CONTEXT_LABELS = {
  other_meal: "Other recorded meals", bowel: "Bowel movement", bowel_none: "Day reviewed with no bowel movement",
  period: "Recorded period", activity: "Exercise or activity", sleep: "Poor sleep", stress: "Stress",
  illness: "Feeling unwell", medicine: "Recorded medicine change",
} as const;
type Context = keyof typeof CONTEXT_LABELS;
export type LagContext = { kind: Exclude<Context, "other_meal">; at: number } | { kind: Exclude<Context, "other_meal">; date: string };

type Input = {
  from: string; to: string; now: number;
  window: typeof LAG_WINDOWS[number];
  meals: readonly LagMeal[];
  readings: readonly LagReading[];
  context: readonly LagContext[];
  dateAt: (at: number) => string;
};

const rounded = (value: number) => Math.round(value * 10) / 10;
function lowerBound<T extends { at: number }>(rows: readonly T[], value: number) {
  let lo = 0;
  let hi = rows.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (rows[mid]!.at < value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function group() {
  return { occasions: 0, observed: 0, sum: 0, baselineObserved: 0, notHigher: 0, contexts: new Map<Context, number>() };
}

/** Compare the highest recorded reading per window. Unlogged time never contributes a zero. */
export function mealLag(input: Input) {
  const [startHours, endHours] = input.window;
  const meals = [...input.meals].sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  const readings = input.readings.filter((r) => r.exact).sort((a, b) => a.at - b.at);
  const excluded = { uncertainTime: 0, unknownExposure: 0, incompleteWindow: 0, overlapping: 0, repeatedDay: 0 };
  const had = group(), without = group();
  const examples: Array<{ date: string; meal: string; exposure: "had" | "didnt_have" }> = [];
  const dates = new Set<string>();
  let priorEnd = Number.NEGATIVE_INFINITY;
  for (const meal of meals) {
    if (!meal.selected || meal.date < input.from || meal.date > input.to) continue;
    if (meal.precision !== "exact") { excluded.uncertainTime++; continue; }
    if (meal.exposure === "unknown") { excluded.unknownExposure++; continue; }
    const start = meal.at + startHours * HOUR;
    const end = meal.at + endHours * HOUR;
    if (end > input.now) { excluded.incompleteWindow++; continue; }
    if (dates.has(meal.date)) { excluded.repeatedDay++; continue; }
    if (start < priorEnd) { excluded.overlapping++; continue; }
    dates.add(meal.date);
    priorEnd = end;
    const current = meal.exposure === "had" ? had : without;
    current.occasions++;
    const seen = new Set<Context>();
    if (meals.slice(lowerBound(meals, meal.at), lowerBound(meals, end)).some((r) => r.id !== meal.id)) seen.add("other_meal");
    const last = input.dateAt(end - 1);
    for (const event of input.context) {
      if ("at" in event ? meal.at <= event.at && event.at < end : meal.date <= event.date && event.date <= last) seen.add(event.kind);
    }
    for (const kind of seen) current.contexts.set(kind, (current.contexts.get(kind) ?? 0) + 1);
    const latest = readings.slice(lowerBound(readings, Math.max(start, meal.at + 1)), lowerBound(readings, end));
    if (!latest.length) continue;
    const score = Math.max(...latest.map((r) => r.value));
    current.observed++;
    current.sum += score;
    if (meal.exposure === "had") {
      const baseline = readings[lowerBound(readings, meal.at) - 1];
      if (baseline && baseline.at >= meal.at - 2 * HOUR) {
        current.baselineObserved++;
        if (score <= baseline.value) current.notHigher++;
      }
    }
    examples.push({ date: meal.date, meal: meal.id, exposure: meal.exposure });
  }
  const relevant = Object.keys(CONTEXT_LABELS) as Context[];
  const competing = relevant.flatMap((key) => {
    const a = had.contexts.get(key) ?? 0;
    const b = without.contexts.get(key) ?? 0;
    if (!a && !b) return [];
    return [{ key, had: a, comparison: b }];
  });
  const contextImbalanced = had.occasions >= MIN_PER_GROUP && without.occasions >= MIN_PER_GROUP &&
    competing.some((factor) => Math.abs(factor.had / had.occasions - factor.comparison / without.occasions) >= 0.6);
  const adequate = [had, without].every((set) => set.observed >= MIN_PER_GROUP && set.observed / set.occasions >= 0.5);
  const state = contextImbalanced ? "imbalanced" : adequate ? "ready" : "not_enough";
  const recorded = (set: ReturnType<typeof group>) => ({
    occasions: set.occasions, observed: set.observed, missing: set.occasions - set.observed,
    mean: state === "ready" ? rounded(set.sum / set.observed) : null,
  });
  return {
    method: LAG_METHOD, from: input.from, to: input.to, window: input.window, state,
    had: recorded(had), comparison: recorded(without), excluded, competing,
    difference: state === "ready" ? rounded(had.sum / had.observed - without.sum / without.observed) : null,
    notHigher: { count: had.notHigher, withBaseline: had.baselineObserved },
    examples: examples.slice(-12).reverse(),
  };
}
