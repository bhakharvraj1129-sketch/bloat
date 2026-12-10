// Functional upgrade P1 (owner's brief, 9 Dec 2026; proposed amendment v4.6): period tracking is a
// voluntary choice and is never offered or shown with the gender answer Man.
import { describe, expect, it } from "vitest";
import { canSeePeriods, periodChoiceOffered } from "@/lib/domain/periods";
import { catalogueDish, catalogueMatches, DISH_CATALOGUE_PROVENANCE, DISH_CATALOGUE_VERSION, foldSpelling } from "@/lib/dish-catalogue";
import { BANNED_PHRASES } from "@/lib/wording";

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

describe("relief actions", () => {
  it("a medicine is never part of an action summary, even with follow-ups", async () => {
    const { actionSummary } = await import("@/lib/domain/action-outcomes");
    const base = { episode_id: "e", zone: "UTC", offset_min: 0, precision: "exact" as const, revision: 1, duration_minutes: null, note: null };
    const actions = [
      { ...base, id: "a1", kind: "medicine" as const, tried_at: "2026-11-01T10:00:00Z" },
      { ...base, id: "a2", kind: "breathing" as const, tried_at: "2026-11-02T10:00:00Z", episode_id: "f" },
    ];
    const followups = [{ ...base, id: "f1", action_id: "a1", checked_at: "2026-11-01T11:00:00Z", feeling: "better" as const, rating: null }];
    const kinds = actionSummary(actions, followups).map((g) => g.kind);
    expect(kinds).toEqual(["breathing"]);
  });
});

describe("reminders", () => {
  it("are due only after their local time, only while the task is open, and never when switched off", async () => {
    const { dueReminders } = await import("@/lib/domain/reminders");
    const all = { meals: true, evening: true, morning_review: true };
    const set = [
      { kind: "meals" as const, local_time: "13:00", enabled: true },
      { kind: "evening" as const, local_time: "20:30:00", enabled: true },
      { kind: "morning_review" as const, local_time: "09:00", enabled: false },
    ];
    expect(dueReminders(set, { hour: 12, minute: 59 }, all)).toEqual([]);
    expect(dueReminders(set, { hour: 13, minute: 0 }, all)).toEqual(["meals"]);
    expect(dueReminders(set, { hour: 21, minute: 0 }, all)).toEqual(["meals", "evening"]);
    expect(dueReminders(set, { hour: 21, minute: 0 }, { ...all, meals: false })).toEqual(["evening"]);
    expect(dueReminders([], { hour: 23, minute: 59 }, all)).toEqual([]);
  });
});

describe("dish-name suggestions v2", () => {
  const keys = (text: string, country = "IN") => catalogueMatches(text, country).map((dish) => dish.key);

  it("keeps every v1 key, so earlier meals still point to the same dish", () => {
    for (const key of ["dal-tadka", "dal-makhani", "chana-masala", "masala-dosa", "jain-pav-bhaji", "pav-bhaji", "poutine", "burrito", "clam-chowder", "caesar-salad"]) {
      expect(catalogueDish(key)?.key).toBe(key);
    }
    expect(DISH_CATALOGUE_VERSION).toBe("dish-names-v2");
    expect(DISH_CATALOGUE_PROVENANCE.reviewed).toBe(false);
  });

  it("folds everyday Hinglish spellings together", () => {
    expect(foldSpelling("Daal")).toBe(foldSpelling("dal"));
    expect(foldSpelling("chhole")).toBe(foldSpelling("chole"));
    expect(foldSpelling("chawal")).toBe(foldSpelling("chaval"));
    expect(foldSpelling("Paneer")).toBe(foldSpelling("panir"));
    expect(keys("daal chaawal")[0]).toBe("dal-chawal");
    expect(keys("rajmah chawal")[0]).toBe("rajma-chawal");
    expect(keys("aaloo parantha")[0]).toBe("aloo-paratha");
    expect(keys("khichri")[0]).toBe("khichdi");
  });

  it("forgives a small typo but not a short word", () => {
    expect(keys("biryni")).toContain("veg-biryani");
    expect(keys("pancaks", "US")[0]).toBe("pancakes");
    expect(keys("poutnie", "CA")[0]).toBe("poutine");
    expect(keys("xq")).toEqual([]);
    expect(keys("zzz")).toEqual([]);
  });

  it("ranks the person's own country first and never returns more than four", () => {
    expect(keys("che", "US")[0]).not.toBe(undefined);
    expect(keys("cheese", "US")[0]).toBe("grilled-cheese");
    expect(keys("a").length).toBe(0);
    expect(keys("pa").length).toBeLessThanOrEqual(4);
  });

  it("holds names only: no banned words and no health wording", () => {
    for (const key of ["rajma-chawal", "curd-rice", "masala-chai", "mac-and-cheese", "butter-tart"]) {
      const dish = catalogueDish(key)!;
      for (const text of [dish.name, ...dish.aliases]) {
        for (const phrase of BANNED_PHRASES) expect(text.toLowerCase()).not.toContain(phrase.toLowerCase());
        expect(text).not.toMatch(/healthy|bloat|gas|safe|trigger|low fodmap/i);
      }
      expect(dish.hints).toBeUndefined();
    }
  });
});
