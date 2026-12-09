// Functional upgrade P1 (owner's brief, 9 Dec 2026; proposed amendment v4.6): period tracking is a
// voluntary choice and is never offered or shown with the gender answer Man.
import { describe, expect, it } from "vitest";
import { canSeePeriods, periodChoiceOffered } from "@/lib/domain/periods";

const p = (gender?: string | null, choice?: string | null) => ({ "PROFILE-GENDER": gender, "PROFILE-PERIODS": choice });

describe("period tracking visibility", () => {
  it("is never offered or shown with the answer Man, whatever was chosen before", () => {
    for (const choice of [undefined, null, "yes", "no"]) {
      expect(periodChoiceOffered(p("man", choice))).toBe(false);
      expect(canSeePeriods(p("man", choice))).toBe(false);
    }
  });

  it("keeps accounts answering Woman as they were before v4.6 until they choose", () => {
    expect(canSeePeriods(p("woman"))).toBe(true);
    expect(canSeePeriods(p("woman", "no"))).toBe(false);
    expect(canSeePeriods(p("woman", "yes"))).toBe(true);
  });

  it("starts hidden for every other answer, and for no answer, and shows only when chosen", () => {
    for (const gender of ["another_identity", "prefer_not_to_say", null, undefined]) {
      expect(periodChoiceOffered(p(gender))).toBe(true);
      expect(canSeePeriods(p(gender))).toBe(false);
      expect(canSeePeriods(p(gender, "yes"))).toBe(true);
      expect(canSeePeriods(p(gender, "no"))).toBe(false);
    }
  });
});
