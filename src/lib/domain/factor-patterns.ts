// Functional upgrade P2 (owner's briefs of 9 and 10 Dec 2026; analytical spec D, section 3).
// Comparisons of Bloat Score on days with and without a recorded factor that is not a food group or
// a habit: bowel records (scale 2) and sleep records. They reuse compare() in insights.ts, so the
// eligible-day rule, 7 days in each group, both halves and the 1.0 difference are unchanged. All of
// these are project-defined and descriptive: they never show that one thing causes another.
// Nothing here is shown until the owner approves it: the route is behind BLOAT_EXPLORATORY_PATTERNS.
//
// Unknown stays unknown. A day is "with" or "without" only when the records say so; everything else
// is left out. Mood is deferred and energy excluded (D51): neither is recorded or compared.
import { addDays, analysisDate, type ZonePeriod } from "../time";
import { compare, type Comparison, type InsightInput, type Target } from "./insights";
import type { Bowel, Review } from "./types";

export type Exposure = "PRESENT" | "ABSENT";
export type FactorDays = Record<string, Map<string, Exposure>>;
export type SleepRow = { date: string; sleep_minutes: number | null; sleep_quality: string | null };
export type BowelCoverage = "all" | "some" | "none_recorded" | "no_movements" | "not_sure";
export type ReviewWithCoverage = Review & { bowel_coverage?: BowelCoverage | null };

export const FACTORS = [
  { id: "bowel_movement", label: "Days with a bowel movement", group: "bowel" },
  { id: "bowel_hard", label: "Days with a hard bowel movement", group: "bowel" },
  { id: "bowel_loose", label: "Days with a loose bowel movement", group: "bowel" },
  { id: "bowel_watery", label: "Days with a watery bowel movement", group: "bowel" },
  { id: "bowel_urgency", label: "Days with an urgent bowel movement", group: "bowel" },
  { id: "sleep_poor", label: "Days after a night you rated poor", group: "sleep" },
  { id: "sleep_shorter", label: "Days after a night shorter than your usual", group: "sleep" },
] as const;
export type FactorId = (typeof FACTORS)[number]["id"];

const CONSISTENCY: Partial<Record<FactorId, string>> = { bowel_hard: "hard", bowel_loose: "loose", bowel_watery: "watery" };

/** Project-defined sleep baseline (spec D, section 3.4). Proposed, waiting for the owner (D55). */
export const SLEEP_BASELINE = { min_records: 14, history_days: 90, shorter_by_minutes: 60 } as const;

/**
 * The coverage answer for a day. A review saved before BW-08 has only the yes or no answer (BW-01):
 * "no" still says no movement happened; "yes" and "not sure" say nothing about how many were
 * recorded, so coverage stays unknown.
 */
export function bowelCoverage(r: ReviewWithCoverage | undefined): BowelCoverage | "legacy_no" | null {
  if (!r) return null;
  if (r.bowel_coverage) return r.bowel_coverage;
  return r.bowel_answer === "no" ? "legacy_no" : null;
}

export type BowelConflict = { date: string; reason: "said_none_but_recorded" | "said_all_but_none_recorded" };

/** Days whose review answer and bowel records cannot both be true. They are left out, never guessed. */
export function bowelConflicts(byDate: Map<string, Bowel[]>, reviews: readonly ReviewWithCoverage[]): BowelConflict[] {
  const out: BowelConflict[] = [];
  for (const r of reviews) {
    const c = bowelCoverage(r);
    const n = byDate.get(r.date)?.length ?? 0;
    if ((c === "no_movements" || c === "none_recorded" || c === "legacy_no") && n > 0) out.push({ date: r.date, reason: "said_none_but_recorded" });
    else if (c === "all" && n === 0) out.push({ date: r.date, reason: "said_all_but_none_recorded" });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

export type SleepBaseline = { records: number; median_minutes: number | null; ready: boolean };

/**
 * The person's own usual night before a given date: the median of the durations they recorded in the
 * 90 days before it (that date not included), never a universal figure. Only earlier nights count, so a
 * night is never judged against itself or against nights that came after it (no look-ahead, D55).
 */
export function sleepBaseline(sleep: readonly SleepRow[], before: string): SleepBaseline {
  const from = addDays(before, -SLEEP_BASELINE.history_days);
  const mins = sleep.filter((s) => s.date >= from && s.date < before && s.sleep_minutes !== null).map((s) => s.sleep_minutes!);
  if (mins.length < SLEEP_BASELINE.min_records) return { records: mins.length, median_minutes: null, ready: false };
  return { records: mins.length, median_minutes: median(mins), ready: true };
}

export type FactorInput = { days: FactorDays; conflicts: BowelConflict[]; sleep_baseline: SleepBaseline };

/** Which days count as "with" and "without" each factor. Days not listed are unknown. */
export function factorDays(bowel: readonly Bowel[], reviews: readonly ReviewWithCoverage[], sleep: readonly SleepRow[], periods: ZonePeriod[], to: string): FactorInput {
  const out: FactorDays = Object.fromEntries(FACTORS.map((f) => [f.id, new Map<string, Exposure>()]));
  const byDate = new Map<string, Bowel[]>();
  for (const b of bowel) {
    const date = analysisDate(Date.parse(b.occurred_at), periods);
    byDate.set(date, [...(byDate.get(date) ?? []), b]);
  }
  const reviewBy = new Map(reviews.map((r) => [r.date, r]));
  const conflicts = bowelConflicts(byDate, reviews);
  const conflicted = new Set(conflicts.map((c) => c.date));

  // A bowel movement: a record shows one happened. Without: the review said there were none, and
  // nothing was recorded. "Not sure", a blank and incomplete coverage say nothing about absence.
  for (const date of byDate.keys()) if (!conflicted.has(date)) out.bowel_movement!.set(date, "PRESENT");
  for (const r of reviews) {
    const c = bowelCoverage(r);
    if ((c === "no_movements" || c === "legacy_no") && !byDate.has(r.date)) out.bowel_movement!.set(r.date, "ABSENT");
  }

  // Consistency and urgency. A scale-2 record with the answer shows it was there. It counts as absent
  // only when the review says every movement was recorded and every record has a known scale-2
  // answer. Scale-1 records are never converted, so a day with one cannot show absence. A day with
  // no movements says nothing about consistency or urgency: it stays unknown.
  for (const [date, list] of byDate) {
    if (conflicted.has(date)) continue;
    const complete = bowelCoverage(reviewBy.get(date)) === "all";
    const allScale2 = list.every((b) => b.scale_version === 2);
    for (const [factor, value] of Object.entries(CONSISTENCY)) {
      if (list.some((b) => b.scale_version === 2 && b.consistency === value)) out[factor]!.set(date, "PRESENT");
      else if (complete && allScale2 && list.every((b) => b.consistency && b.consistency !== "not_sure")) out[factor]!.set(date, "ABSENT");
    }
    if (list.some((b) => b.scale_version === 2 && b.urgency === "yes")) out.bowel_urgency!.set(date, "PRESENT");
    else if (complete && allScale2 && list.every((b) => b.urgency === "no")) out.bowel_urgency!.set(date, "ABSENT");
  }

  // Sleep the night before the date. Quality: "poor" against "fair" or "good"; "not sure" and blank
  // stay unknown. Duration: compared only with the person's own usual night as it stood before that
  // night (their median over the 90 days before it, at least 14 nights), at least 60 minutes shorter
  // against not; no universal cut-off. A night with fewer than 14 earlier nights stays unknown.
  for (const s of sleep) {
    if (s.sleep_quality === "poor") out.sleep_poor!.set(s.date, "PRESENT");
    else if (s.sleep_quality === "fair" || s.sleep_quality === "good") out.sleep_poor!.set(s.date, "ABSENT");
    if (s.sleep_minutes === null) continue;
    const usual = sleepBaseline(sleep, s.date);
    if (usual.ready) out.sleep_shorter!.set(s.date, s.sleep_minutes <= usual.median_minutes! - SLEEP_BASELINE.shorter_by_minutes ? "PRESENT" : "ABSENT");
  }
  // For display: the usual night as it stands at the end of the period (nights up to and including `to`).
  return { days: out, conflicts, sleep_baseline: sleepBaseline(sleep, addDays(to, 1)) };
}

export function factorTargets(): Target[] {
  return FACTORS.map((f) => ({ kind: "factor" as const, id: f.id, label: f.label }));
}

export type FactorPatterns = {
  from: string; to: string; worth_watching: Comparison[]; no_clear_difference: Comparison[]; not_enough_data: Comparison[];
  needs_correction: string[]; bowel_conflicts: BowelConflict[]; sleep_baseline: SleepBaseline; metric_version: string;
};

export const FACTOR_PATTERNS_VERSION = "factor_patterns_v2";

/** The same sections as Possible triggers, alphabetical inside each, never sorted by difference. */
export function factorPatterns(input: InsightInput, f: FactorInput): FactorPatterns {
  const all = factorTargets().map((t) => compare(t, { ...input, factors: f.days }));
  const sec = (s: Comparison["section"]) => all.filter((c) => c.section === s).sort((a, b) => a.target.label.localeCompare(b.target.label));
  return {
    from: input.from, to: input.to,
    worth_watching: sec("worth_watching"), no_clear_difference: sec("no_clear_difference"), not_enough_data: sec("not_enough_data"),
    needs_correction: [...new Set(all.flatMap((c) => c.conflict_dates))].sort(),
    bowel_conflicts: f.conflicts.filter((c) => c.date >= input.from && c.date <= input.to),
    sleep_baseline: f.sleep_baseline,
    metric_version: FACTOR_PATTERNS_VERSION,
  };
}
