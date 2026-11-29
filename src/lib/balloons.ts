// Balloons on Possible triggers (owner's choice, 29 Nov 2026). Pure display rules only: every number shown
// comes from the server's comparison (averages, day counts, difference, both halves, co-occurrence). Nothing
// here changes a score, an average, an eligibility rule or the alphabetical order.

/** The widest balloon, for an average of 10. One fixed mapping for every card, on every screen size. */
export const BALLOON_MAX = 136;
/** Below this width the average is printed beside the balloon instead of inside it (the mark is never enlarged). */
export const BALLOON_LABEL_INSIDE = 56;

/**
 * Balloon width for an average Bloat Score on the fixed 0 to 10 scale. The balloon's AREA follows the average,
 * so the width follows its square root: an average twice as high fills twice the area. Zero has no area (it is
 * drawn as a labelled empty outline instead); a missing average returns null and is never drawn as zero.
 */
export function balloonWidth(average: number | null): number | null {
  if (average === null || !Number.isFinite(average)) return null;
  const v = Math.min(10, Math.max(0, average));
  return BALLOON_MAX * Math.sqrt(v / 10);
}

export type HalvesState = "same" | "differ" | "one_zero" | "both_zero" | "unavailable";

/** The halves check as the server reports it: never forced into "same" or "different". */
export function halvesState(first: number | null, second: number | null): HalvesState {
  if (first === null || second === null) return "unavailable";
  if (first === 0 && second === 0) return "both_zero";
  if (first === 0 || second === 0) return "one_zero";
  return Math.sign(first) === Math.sign(second) ? "same" : "differ";
}

export type CoOccurrence = { a: string; b: string; both: number; a_only: number; b_only: number; neither: number; separable: boolean; note: string };
export type UsuallyWith = { label: string; both: number; separable: boolean; note: string };

/** The items the server already lists as usually appearing together with this one. Nothing is inferred here. */
export function usuallyWith(label: string, pairs: CoOccurrence[] | undefined): UsuallyWith[] {
  return (pairs ?? [])
    .filter((p) => p.a === label || p.b === label)
    .map((p) => ({ label: p.a === label ? p.b : p.a, both: p.both, separable: p.separable, note: p.note }))
    .sort((x, y) => x.label.localeCompare(y.label));
}

export type BalloonSource = {
  target: { id: string; kind: string; label: string };
  with_days: number; without_days: number; mean_with: number | null; mean_without: number | null;
  difference: number | null; first_half: number | null; second_half: number | null;
};

/** One deck for the phone: Worth watching first, then No clear difference, each in the server's alphabetical order. */
export function balloonDeck<T extends BalloonSource>(worth: T[], noClear: T[]) {
  return [
    ...worth.map((item) => ({ item, section: "worth_watching" as const })),
    ...noClear.map((item) => ({ item, section: "no_clear_difference" as const })),
  ];
}

/** The text a screen reader hears for one pair, with every exact number. */
export function balloonSummary(i: BalloonSource): string {
  const avg = (v: number | null) => (v === null ? "no average" : v.toFixed(1));
  const diff = i.difference === null ? "" : ` Difference ${i.difference > 0 ? "+" : i.difference < 0 ? "−" : ""}${Math.abs(i.difference).toFixed(1)}.`;
  return `Average Bloat Score ${avg(i.mean_with)} on ${i.with_days} ${i.with_days === 1 ? "day" : "days"} with it, ${avg(i.mean_without)} on ${i.without_days} ${i.without_days === 1 ? "day" : "days"} without.${diff}`;
}
