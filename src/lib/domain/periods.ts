import { addDays } from "@/lib/time";
import type { CycleEvent } from "./types";

// Stored as an optional profile answer. Legacy health context is never a proxy for this choice.
export const PERIOD_PROFILE_QUESTION = "PROFILE-GENDER";
export const PROFILE_GENDER_OPTIONS = [
  { value: "woman", label: "Woman" },
  { value: "man", label: "Man" },
  { value: "another_identity", label: "Another identity" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

// v4.6 (owner's brief of 9 Dec 2026): period tracking is a voluntary choice (PROFILE-PERIODS).
// It is never offered or shown when the gender answer is Man, whatever was chosen before. Anyone
// else may choose it. With no choice made, accounts answering Woman keep what they had before v4.6
// (shown); everyone else starts hidden. Turning it off hides it without deleting any record.
// No fertility, ovulation or prediction feature exists or is offered.
export const PERIOD_CHOICE_QUESTION = "PROFILE-PERIODS";

export function periodChoiceOffered(answers: Readonly<Record<string, unknown>>): boolean {
  return answers[PERIOD_PROFILE_QUESTION] !== "man";
}

export function canSeePeriods(answers: Readonly<Record<string, unknown>>): boolean {
  if (!periodChoiceOffered(answers)) return false;
  const choice = answers[PERIOD_CHOICE_QUESTION];
  if (choice === "yes") return true;
  if (choice === "no") return false;
  return answers[PERIOD_PROFILE_QUESTION] === "woman";
}

export const PERIOD_OBSERVATIONS = {
  cramps: "Cramps", digestive: "Digestive discomfort", sleep: "Sleep difficulty",
} as const;
/**
 * No longer asked (D51, brief of 10 Dec 2026: mood deferred, energy excluded). Answers saved before
 * stay as they were: shown, exported, kept through edits and removed only when the person deletes
 * the record. They are never compared.
 */
export const PERIOD_OBSERVATIONS_RETIRED = { mood: "Low mood", energy: "Low energy" } as const;
export const PERIOD_LEVELS = ["none", "mild", "moderate", "strong", "unknown", "prefer_not_to_say"] as const;
export const PERIOD_FLOW = ["none", "spotting", "light", "medium", "heavy", "unknown", "prefer_not_to_say"] as const;

export type PeriodRecord = {
  id: string;
  kind: CycleEvent["kind"] | "daily";
  date: string;
  date_precision: "exact" | "approximate";
  zone: string | null;
  revision: number;
  flow: typeof PERIOD_FLOW[number] | null;
  observations: Partial<Record<keyof typeof PERIOD_OBSERVATIONS | keyof typeof PERIOD_OBSERVATIONS_RETIRED, typeof PERIOD_LEVELS[number]>>;
};

type Boundary = Pick<PeriodRecord, "id" | "kind" | "date"> & { date_precision: string };

export function periodPairs(records: readonly Boundary[]) {
  const ordered = records.filter((r) => r.kind !== "daily").sort((a, b) =>
    a.date.localeCompare(b.date) || Number(a.kind === "end") - Number(b.kind === "end") || a.id.localeCompare(b.id));
  const pairs: Array<{ start: Boundary; end: Boundary }> = [];
  const unmatched: Boundary[] = [];
  let start: Boundary | undefined;
  for (const record of ordered) {
    if (record.kind === "start") {
      if (start) unmatched.push(start);
      start = record;
    } else if (start) {
      pairs.push({ start, end: record });
      start = undefined;
    } else unmatched.push(record);
  }
  if (start) unmatched.push(start);
  return { pairs, unmatched };
}

const PERIOD_METHOD = "period-relative-v1";
const windows = ["before", "during", "after"] as const;
type Window = typeof windows[number];

/** Day-level comparison using completed, date-certain records. A nearby day is never coded as no bleeding. */
/** Config cycle rules (docs/data config: before_period_days, min_cycles, min_usable_days_per_window), passed in by the caller. */
export type PeriodRules = { before_period_days: number; min_cycles: number; min_usable_days_per_window: number };

export function comparePeriods(records: readonly Boundary[], scores: readonly { date: string; score: number }[], from: string, to: string, rules: PeriodRules) {
  const { pairs, unmatched } = periodPairs(records);
  const exact = pairs.filter(({ start, end }) => start.date_precision === "exact" && end.date_precision === "exact");
  const assignments = new Map<string, Array<{ cycle: string; window: Window }>>();
  const observed = new Map(scores.map((row) => [row.date, row.score]));
  // 5 days before the recorded start and 5 days after the recorded end (config: cycle.before_period_days;
  // the owner's brief of 10 Dec 2026 uses the same length after the end). Days further away belong to no window.
  const side = rules.before_period_days;
  for (const { start, end } of exact) {
    const first = addDays(start.date, -side);
    const last = addDays(end.date, side);
    for (let date = first < from ? from : first; date <= to && date <= last; date = addDays(date, 1)) {
      const window: Window = date < start.date ? "before" : date > end.date ? "after" : "during";
      const entry = { cycle: start.id, window };
      const items = assignments.get(date);
      if (items) items.push(entry);
      else assignments.set(date, [entry]);
    }
  }
  const counts = { before: { possible: 0, recorded: 0, total: 0 }, during: { possible: 0, recorded: 0, total: 0 }, after: { possible: 0, recorded: 0, total: 0 } };
  const sources: Record<Window, string[]> = { before: [], during: [], after: [] };
  const coveredCycles = new Map<string, Set<Window>>();
  let excludedOverlap = 0;
  for (const [date, items] of assignments) {
    const during = items.filter((item) => item.window === "during");
    const owner = during.length === 1 ? during[0] : items.length === 1 ? items[0] : undefined;
    if (!owner) { excludedOverlap++; continue; }
    const { cycle, window } = owner;
    counts[window].possible++;
    const score = observed.get(date);
    if (score === undefined) continue;
    counts[window].recorded++;
    sources[window].push(date);
    counts[window].total += score;
    const covered = coveredCycles.get(cycle) ?? new Set<Window>();
    covered.add(window);
    coveredCycles.set(cycle, covered);
  }
  // D58: the periods that count (a confirmed score in every window), shown with their dates.
  const contributing = exact.filter(({ start }) => coveredCycles.get(start.id)?.size === windows.length)
    .map(({ start, end }) => ({ start: start.date, end: end.date }));
  const usableCycles = contributing.length;
  const ready = usableCycles >= rules.min_cycles && windows.every((key) => counts[key].recorded >= rules.min_usable_days_per_window);
  return {
    method: PERIOD_METHOD, from, to, state: ready ? "ready" as const : "not_enough" as const,
    completedPeriods: pairs.length, uncertainPeriods: pairs.length - exact.length, missingBoundaries: unmatched.length,
    usableCycles, excludedOverlap, contributing,
    windows: windows.map((key) => ({
      key, recorded: counts[key].recorded, missing: counts[key].possible - counts[key].recorded,
      // Every day behind the figure (D58: observations are shown, not only counted), newest first.
      dates: ready ? sources[key].sort().reverse() : [],
      mean: ready ? Math.round(10 * counts[key].total / counts[key].recorded) / 10 : null,
    })),
  };
}
