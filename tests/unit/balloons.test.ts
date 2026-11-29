import { describe, expect, it } from "vitest";
import { BALLOON_LABEL_INSIDE, BALLOON_MAX, balloonDeck, balloonSummary, balloonWidth, halvesState, usuallyWith, type CoOccurrence } from "@/lib/balloons";
import { coOccurrences, possibleTriggers } from "@/lib/domain/insights";
import { BALLOON, BANNED_PHRASES, HALVES_SENTENCE, HALVES_SHORT, needText, usuallyWithLabel, waitingText } from "@/lib/wording";
import { rep, world } from "./build";

// Balloons on Possible triggers (owner's choice, 29 Nov 2026): display rules only. Every number comes from
// the server's comparison; these tests pin how honestly those numbers are drawn.

const item = (label: string, w: number | null, o: number | null, extra: Partial<{ difference: number | null; first_half: number | null; second_half: number | null }> = {}) => ({
  target: { id: label, kind: "habit", label }, with_days: 9, without_days: 12, mean_with: w, mean_without: o,
  difference: w !== null && o !== null ? Math.round((w - o) * 10) / 10 : null, first_half: 1, second_half: 1, ...extra,
});

describe("balloon size: area follows the average on one fixed 0 to 10 scale", () => {
  it("an average of 10 fills the widest balloon; the area, not the width, is proportional to the average", () => {
    expect(balloonWidth(10)).toBe(BALLOON_MAX);
    for (const [a, b] of [[6.4, 2.4], [5.6, 4.1], [9.9, 0.3], [1, 4]] as const) {
      const ratio = (balloonWidth(a)! / balloonWidth(b)!) ** 2;
      expect(ratio).toBeCloseTo(a / b, 10);
    }
    // Twice the average is twice the area (about 1.41 times the width), not twice the width.
    expect(balloonWidth(8)! / balloonWidth(4)!).toBeCloseTo(Math.SQRT2, 10);
  });

  it("the mapping depends on the value only, so the same average is the same size on every card", () => {
    const a = [item("A", 5, 1), item("B", 5, 9), item("C", 5, 5)];
    const widths = a.map((i) => balloonWidth(i.mean_with));
    expect(new Set(widths).size).toBe(1);
    // Equal averages inside one card are equal balloons.
    expect(balloonWidth(4.3)).toBe(balloonWidth(4.3));
  });

  it("fractional averages keep their order, and nothing is enlarged to make room for its label", () => {
    const vals = [0.1, 0.5, 1, 1.6, 1.7, 2.4, 3.9, 4.0, 4.3, 6.4, 9.9];
    const ws = vals.map((v) => balloonWidth(v)!);
    for (let i = 1; i < ws.length; i++) expect(ws[i]).toBeGreaterThan(ws[i - 1]!);
    expect(balloonWidth(0.1)).toBeCloseTo(BALLOON_MAX * Math.sqrt(0.01), 10); // small stays small
    // Below the label width the number sits beside the balloon instead of inside it.
    expect(balloonWidth(1.6)!).toBeLessThan(BALLOON_LABEL_INSIDE);
    expect(balloonWidth(1.7)!).toBeGreaterThanOrEqual(BALLOON_LABEL_INSIDE);
  });

  it("zero has no area (drawn as a labelled empty outline); missing is null, never zero; values outside 0 to 10 are held to the scale", () => {
    expect(balloonWidth(0)).toBe(0);
    expect(balloonWidth(null)).toBeNull();
    expect(balloonWidth(Number.NaN)).toBeNull();
    expect(balloonWidth(12)).toBe(BALLOON_MAX);
    expect(balloonWidth(-1)).toBe(0);
  });
});

describe("the halves check is reported as it is, never forced into same or different", () => {
  it("same direction, different directions, a zero half, both zero and a missing half are five different results", () => {
    expect(halvesState(3.9, 4.1)).toBe("same");
    expect(halvesState(-0.6, -0.2)).toBe("same");
    expect(halvesState(0.6, -0.1)).toBe("differ");
    expect(halvesState(0, 0.4)).toBe("one_zero");
    expect(halvesState(-0.3, 0)).toBe("one_zero");
    expect(halvesState(0, 0)).toBe("both_zero");
    expect(halvesState(null, 1.2)).toBe("unavailable");
    expect(halvesState(1.2, null)).toBe("unavailable");
    for (const s of ["same", "differ", "one_zero", "both_zero", "unavailable"] as const) {
      expect(HALVES_SHORT[s]).toBeTruthy();
      expect(HALVES_SENTENCE[s]).toMatch(/\.$/);
    }
    // The existing sentences on the screen and in the tests stay word for word.
    expect(HALVES_SENTENCE.same).toBe("Both halves point the same way.");
    expect(HALVES_SENTENCE.differ).toBe("The halves point different ways.");
  });
});

describe("'Usually with' comes only from the server's co-occurrence result", () => {
  const pairs: CoOccurrence[] = [
    { a: "Ate quickly", b: "Talked a lot while eating", both: 12, a_only: 2, b_only: 0, neither: 12, separable: false, note: "n1" },
    { a: "Alcohol", b: "Ate quickly", both: 8, a_only: 1, b_only: 1, neither: 14, separable: false, note: "n2" },
  ];
  it("lists the other item of each pair that names this one, alphabetically, with the shared days", () => {
    expect(usuallyWith("Ate quickly", pairs).map((p) => [p.label, p.both])).toEqual([["Alcohol", 8], ["Talked a lot while eating", 12]]);
    expect(usuallyWith("Talked a lot while eating", pairs).map((p) => p.label)).toEqual(["Ate quickly"]);
  });
  it("invents nothing: no pair, no label; a missing list is an empty list", () => {
    expect(usuallyWith("Fizzy drinks", pairs)).toEqual([]);
    expect(usuallyWith("Ate quickly", undefined)).toEqual([]);
    expect(usuallyWithLabel("Talked a lot while eating")).toBe("Usually with talked a lot while eating");
  });
  it("uses the labels the real co-occurrence rule produces", () => {
    // Two habits logged on the same days usually appear together; the server's rule (80% of the days either appears) is unchanged.
    const t = possibleTriggers(world("2026-06-01", [...rep(8, { score: 6, with: true }), ...rep(8, { score: 3, with: false })]));
    expect(Array.isArray(t.co_occurrence)).toBe(true);
    for (const p of coOccurrences([...t.worth_watching, ...t.no_clear_difference])) {
      expect(typeof p.a).toBe("string");
      expect(p.both + p.a_only + p.b_only + p.neither).toBeGreaterThan(0);
    }
  });
});

describe("deck order and the words a screen reader hears", () => {
  it("Worth watching first, then No clear difference, each in the server's alphabetical order (never by size)", () => {
    const worth = [item("Ate quickly", 6.4, 2.4), item("Fizzy drinks", 5.6, 4.1)];
    const quiet = [item("Dairy", 4.4, 4.1), item("Evening walk", 3.9, 4.3)];
    const deck = balloonDeck(worth, quiet);
    expect(deck.map((d) => [d.item.target.label, d.section])).toEqual([
      ["Ate quickly", "worth_watching"], ["Fizzy drinks", "worth_watching"], ["Dairy", "no_clear_difference"], ["Evening walk", "no_clear_difference"],
    ]);
  });
  it("every exact number is in the summary, with singular days and a minus sign", () => {
    expect(balloonSummary({ ...item("Ate quickly", 6.4, 2.4), with_days: 15, without_days: 13 })).toBe("Average Bloat Score 6.4 on 15 days with it, 2.4 on 13 days without. Difference +4.0.");
    expect(balloonSummary({ ...item("Evening walk", 3.9, 4.3), with_days: 1 })).toBe("Average Bloat Score 3.9 on 1 day with it, 4.3 on 12 days without. Difference −0.4.");
    expect(balloonSummary(item("Odd", null, 4))).toContain("no average on 9 days with it");
  });
});

describe("before anything is compared", () => {
  it("14 confirmed days is never promised to be enough: each item needs days on both sides", () => {
    expect(waitingText(4, 14)).toBe("Each item needs 7 confirmed days with it and 7 without, so 14 is the fewest possible, not a promise.");
    expect(waitingText(16, 14)).toContain("still needs 7 confirmed days with it and 7 without");
  });
  it("says which side is short when the server says so", () => {
    expect(needText({ state: "SPARSE", with_days: 4, without_days: 9, needed_with: 3, needed_without: 0 })).toBe("3 more days with it needed. So far: 4 with, 9 without.");
    expect(needText({ state: "SPARSE", with_days: 7, without_days: 2, needed_with: 0, needed_without: 5 })).toBe("5 more days without it needed. So far: 7 with, 2 without.");
    expect(needText({ state: "ONE_GROUP_ONLY", with_days: 9, without_days: 0, needed_with: 0, needed_without: 7 })).toContain("none without");
  });
  it("no banned phrase and no causal wording in the new labels", () => {
    const text = [...Object.values(BALLOON).flat(), ...Object.values(HALVES_SHORT), ...Object.values(HALVES_SENTENCE), waitingText(3, 14), waitingText(20, 14)].join(" ").toLowerCase();
    for (const p of [...BANNED_PHRASES, "trigger found", "cause", "because"]) expect(text).not.toContain(p);
  });
});
