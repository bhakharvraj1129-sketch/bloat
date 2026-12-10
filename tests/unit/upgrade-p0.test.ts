// Functional upgrade P0 (owner's brief, 9 Dec 2026; proposed amendment v4.6): new bowel scale,
// questions no longer collected, observations in place of swap programmes, report sections.
import { describe, expect, it } from "vitest";
import { isRetired, isRetiredField, optionValues, question, questions } from "@/lib/registry";
import { advance, dayNumber, experimentDef, OBSERVATIONS, result, SWAPS_RETIRED, type Exp } from "@/lib/domain/experiments";
import { COLLECTED_DOCTOR_SECTIONS, DOCTOR_SECTIONS, includedSections } from "@/lib/domain/report-privacy";
import { BANNED_PHRASES } from "@/lib/wording";
import type { DaySummary } from "@/lib/domain/day";
import { addDays } from "@/lib/time";

describe("v4.6 amendment registry", () => {
  it("keeps the extracted 91 questions untouched and adds the new ones on top", () => {
    expect(questions).toHaveLength(91);
    expect(question("BW-02").input.options?.map((o) => o.value)).toContain("separate_hard_lumps");
    expect(optionValues("BW-05")).toEqual(["hard", "usual_for_me", "soft", "loose", "watery", "not_sure", "skip"]);
    for (const id of ["BW-06", "BW-07", "BW-08", "SL-01", "SL-02", "OB-01", "OB-02", "PROFILE-PERIODS"]) expect(question(id).id).toBe(id);
    // D49 and D51 (brief of 10 Dec 2026): relief is about bloating; sleep is Free; mood and energy are withdrawn.
    expect(question("BW-07").prompt).toBe("Did you notice relief from bloating afterward?");
    expect(optionValues("SL-02")).toEqual(["poor", "fair", "good", "not_sure"]);
    expect([question("SL-01").plan, question("SL-02").plan]).toEqual(["all", "all"]);
    expect(optionValues("BW-08")).toEqual(["all", "some", "none_recorded", "no_movements", "not_sure"]);
    for (const id of ["DC-01", "DC-02", "DC-03"]) {
      expect(isRetired(id)).toBe(true);
      expect(() => question(id)).toThrow();
    }
  });

  it("marks family history, tests and the breath test as no longer collected, while keeping their labels", () => {
    expect(isRetired("FH-01")).toBe(true);
    expect(isRetired("HC-04")).toBe(true);
    expect(isRetired("HC-01")).toBe(false);
    expect(isRetiredField("HC-03", "breath_test")).toBe(true);
    expect(isRetiredField("HC-03", "after_dairy")).toBe(false);
    expect(question("FH-01").prompt.length).toBeGreaterThan(0);
  });

  it("new wording is sentence case, has no emoji and none of the banned phrases", () => {
    const ids = ["BW-05", "BW-06", "BW-07", "BW-08", "SL-01", "SL-02", "OB-01", "OB-02", "PROFILE-PERIODS"];
    const texts = ids.flatMap((id) => [question(id).prompt, ...(question(id).input.options ?? []).map((o) => o.label)]);
    for (const t of texts) {
      expect(t[0], t).toBe(t[0]!.toUpperCase());
      expect(/\p{Extended_Pictographic}/u.test(t), t).toBe(false);
      for (const b of BANNED_PHRASES) expect(t.toLowerCase().includes(b.toLowerCase()), `${t} has "${b}"`).toBe(false);
    }
    // The consistency scale never labels a result.
    expect(optionValues("BW-05").join(" ")).not.toMatch(/normal|constipat|diarrh/i);
  });
});

describe("observations in place of swap programmes", () => {
  const base = { id: "e1", food_group: null, phase: "RUNNING", paused_from: null, swap_ends_on: null, add_back_ends_on: null, ended_on: null, end_reason: null, result: null } as const;

  it("offers one observation per OB-01 choice, with no instruction from Bloat Buddy", () => {
    expect(OBSERVATIONS.map((o) => o.key)).toEqual(optionValues("OB-01").map((v) => `observe_${v}`));
    for (const o of OBSERVATIONS) { expect(o.type).toBe("observation"); expect(o.instruction).toBe(""); expect(o.days).toBe(7); }
    expect(experimentDef("observe_portion")?.name).toBe("How much I eat at a meal");
  });

  it("closes every swap programme with the same plain reason", () => {
    expect(experimentDef("swap_onion_and_garlic")?.paused).toBe(SWAPS_RETIRED);
  });

  it("runs for 7 days and completes like a habit experiment; no add-back step", () => {
    const e: Exp = { ...base, type: "observation", key: "observe_meal_timing", started_on: "2026-12-01" };
    expect(dayNumber(e, "2026-12-03")).toEqual({ day: 3, of: 7 });
    expect(advance(e, "2026-12-07")).toBeNull();
    expect(advance(e, "2026-12-08")).toEqual({ phase: "COMPLETED", ended_on: "2026-12-07" });
  });

  it("keeps the missing-data rules: 4 confirmed days each side and 4 yes days, else not enough", () => {
    const e: Exp = { ...base, type: "observation", key: "observe_meal_timing", phase: "COMPLETED", started_on: "2026-12-08", ended_on: "2026-12-14" };
    const day = (date: string, score: number): DaySummary => ({ date, status: "CONFIRMED", score } as DaySummary);
    const summaries = [...Array(7)].flatMap((_, i) => [day(addDays("2026-12-01", i), 5), day(addDays("2026-12-08", i), 3)]);
    expect(result(e, summaries, 3).kind).toBe("not_enough");
    const r = result(e, summaries, 4);
    expect(r.kind).toBe("habit");
    expect(r.numbers).toMatchObject({ before: 5, during: 3, before_days: 7, during_days: 7 });
    expect(r.text).toMatch(/not proof/);
    expect(result(e, summaries.slice(0, 6), 7).kind).toBe("not_enough");
  });
});

describe("doctor report sections", () => {
  it("new reports no longer offer family history or tests; older reports that hold them still show them", () => {
    expect(COLLECTED_DOCTOR_SECTIONS).not.toContain("family");
    expect(COLLECTED_DOCTOR_SECTIONS).not.toContain("tests");
    expect(COLLECTED_DOCTOR_SECTIONS.length).toBe(DOCTOR_SECTIONS.length - 2);
    expect(includedSections({ included: ["symptoms", "family", "tests"] })).toEqual(["symptoms", "family", "tests"]);
  });
});
