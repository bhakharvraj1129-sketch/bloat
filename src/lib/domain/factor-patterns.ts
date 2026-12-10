// Functional upgrade P2 (owner's brief, 9 Dec 2026; analytical spec D, section 3). Comparisons of
// Bloat Score on days with and without a recorded factor that is not a food group or a habit:
// bowel records (scale 2) and the optional daily check. They reuse compare() in insights.ts, so the
// eligible-day rule, 7 days in each group, both halves and the 1.0 difference are unchanged.
// Nothing here is shown until the owner approves it: the route is behind BLOAT_EXPLORATORY_PATTERNS.
//
// Unknown stays unknown. A day is "with" or "without" only when the records say so; everything else
// is left out. Sleep hours are not compared: that needs a cut-off the owner has not approved (D54).
import { analysisDate, type ZonePeriod } from "../time";
import { compare, type Comparison, type InsightInput, type Target } from "./insights";
import type { Bowel, Review } from "./types";

export type Exposure = "PRESENT" | "ABSENT";
export type FactorDays = Record<string, Map<string, Exposure>>;
export type DailyCheck = { date: string; sleep_hours: number | null; mood: string | null; energy: string | null };

export const FACTORS = [
  { id: "bowel_movement", label: "Days with a bowel movement", group: "bowel" },
  { id: "bowel_hard", label: "Days with a hard bowel movement", group: "bowel" },
  { id: "bowel_loose", label: "Days with a loose bowel movement", group: "bowel" },
  { id: "bowel_watery", label: "Days with a watery bowel movement", group: "bowel" },
  { id: "bowel_urgency", label: "Days with an urgent bowel movement", group: "bowel" },
  { id: "mood_low", label: "Days you rated your mood low", group: "daily_check" },
  { id: "energy_low", label: "Days you rated your energy low", group: "daily_check" },
] as const;
export type FactorId = (typeof FACTORS)[number]["id"];

const CONSISTENCY: Partial<Record<FactorId, string>> = { bowel_hard: "hard", bowel_loose: "loose", bowel_watery: "watery" };

/** Which days count as "with" and "without" each factor. Days not listed are unknown. */
export function factorDays(bowel: readonly Bowel[], reviews: readonly Review[], checks: readonly DailyCheck[], periods: ZonePeriod[]): FactorDays {
  const out: FactorDays = Object.fromEntries(FACTORS.map((f) => [f.id, new Map<string, Exposure>()]));
  const byDate = new Map<string, Bowel[]>();
  for (const b of bowel) {
    const date = analysisDate(Date.parse(b.occurred_at), periods);
    byDate.set(date, [...(byDate.get(date) ?? []), b]);
  }
  // A bowel movement: any record that day. Without: the day review said no, and nothing was recorded.
  for (const date of byDate.keys()) out.bowel_movement!.set(date, "PRESENT");
  for (const r of reviews) if (r.bowel_answer === "no" && !byDate.has(r.date)) out.bowel_movement!.set(r.date, "ABSENT");

  // Consistency and urgency: only days whose every record uses scale 2 with a known answer. A day
  // with an earlier-scale record or a "not sure" stays unknown; scales are never converted.
  for (const [date, list] of byDate) {
    const scale2 = list.every((b) => b.scale_version === 2);
    for (const [factor, value] of Object.entries(CONSISTENCY)) {
      if (!scale2) continue;
      if (list.some((b) => b.consistency === value)) out[factor]!.set(date, "PRESENT");
      else if (list.every((b) => b.consistency && b.consistency !== "not_sure")) out[factor]!.set(date, "ABSENT");
    }
    if (scale2 && list.some((b) => b.urgency === "yes")) out.bowel_urgency!.set(date, "PRESENT");
    else if (scale2 && list.every((b) => b.urgency === "no")) out.bowel_urgency!.set(date, "ABSENT");
  }

  // Daily check: "low" against "good" or "okay". "Not sure" and a blank answer stay unknown.
  for (const c of checks) {
    for (const [factor, answer] of [["mood_low", c.mood], ["energy_low", c.energy]] as const) {
      if (answer === "low") out[factor]!.set(c.date, "PRESENT");
      else if (answer === "good" || answer === "okay") out[factor]!.set(c.date, "ABSENT");
    }
  }
  return out;
}

export function factorTargets(): Target[] {
  return FACTORS.map((f) => ({ kind: "factor" as const, id: f.id, label: f.label }));
}

export type FactorPatterns = {
  from: string; to: string; worth_watching: Comparison[]; no_clear_difference: Comparison[]; not_enough_data: Comparison[];
  needs_correction: string[]; metric_version: string;
};

/** The same sections as Possible triggers, alphabetical inside each, never sorted by difference. */
export function factorPatterns(input: InsightInput, days: FactorDays): FactorPatterns {
  const all = factorTargets().map((t) => compare(t, { ...input, factors: days }));
  const sec = (s: Comparison["section"]) => all.filter((c) => c.section === s).sort((a, b) => a.target.label.localeCompare(b.target.label));
  return {
    from: input.from, to: input.to,
    worth_watching: sec("worth_watching"), no_clear_difference: sec("no_clear_difference"), not_enough_data: sec("not_enough_data"),
    needs_correction: [...new Set(all.flatMap((c) => c.conflict_dates))].sort(),
    metric_version: "factor_patterns_v1",
  };
}
