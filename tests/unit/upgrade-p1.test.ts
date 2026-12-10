// Functional upgrade P1 (owner's brief, 9 Dec 2026; proposed amendment v4.6): period tracking is a
// voluntary choice and is never offered or shown with the gender answer Man.
import { describe, expect, it } from "vitest";
import { answeredForEveryItem, mealKnowledge } from "@/lib/domain/exposure";
import type { Ingredient, Meal } from "@/lib/domain/types";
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

  const base = { zone: "UTC", offset_min: 0, precision: "exact" as const, revision: 1, note: null };
  const walk = (n: number, extra: Partial<{ precision: "exact" | "approximate"; duration_minutes: number | null }> = {}) =>
    ({ ...base, id: `a${n}`, episode_id: `e${n}`, kind: "walk" as const, tried_at: `2026-11-0${n}T10:00:00Z`, duration_minutes: 20, ...extra });
  const reply = (n: number, minutes: number, rating: number | null, feeling: "better" | "same" | "worse" | "not_sure" = "better") =>
    ({ ...base, id: `f${n}`, episode_id: `e${n}`, action_id: `a${n}`, checked_at: new Date(Date.parse(`2026-11-0${n}T10:00:00Z`) + minutes * 60_000).toISOString(), feeling, rating });
  const reading = (n: number, strength: number, at = "09:50") => ({ episode_id: `e${n}`, strength, observed_at: `2026-11-0${n}T${at}:00Z` });

  it("works out strength change, time to follow-up and length only with 3 records each, never filling a gap with 0", async () => {
    const { actionSummary } = await import("@/lib/domain/action-outcomes");
    const actions = [walk(1), walk(2), walk(3, { duration_minutes: null })];
    const followups = [reply(1, 60, 4), reply(2, 30, 5, "same"), reply(3, 90, 3)];
    const two = actionSummary(actions, followups, [reading(1, 6), reading(2, 5)])[0]!;
    expect(two).toMatchObject({ strength_pairs: 2, median_strength_change: null, timed_followups: 3, median_minutes_to_followup: 60, with_duration: 2, median_duration_minutes: null });
    const three = actionSummary(actions, followups, [reading(1, 6), reading(2, 5), reading(3, 7), reading(3, 9, "10:30")])[0]!;
    // The reading after the action (10:30) is never the starting strength.
    expect(three).toMatchObject({ strength_pairs: 3, median_strength_change: -2 });
  });

  it("gives no starting strength to an action with an approximate time, and keeps Nothing tried", async () => {
    const { actionSummary, startingStrength } = await import("@/lib/domain/action-outcomes");
    expect(startingStrength(walk(1, { precision: "approximate" }), [reading(1, 6)])).toBeNull();
    const none = { ...walk(4), kind: "none" as const };
    const summary = actionSummary([none], [reply(4, 45, 2)], [reading(4, 5)]);
    expect(summary.map((g) => [g.kind, g.better, g.strength_pairs])).toEqual([["none", 1, 1]]);
  });
});

describe("reminders", () => {
  const clock = (kind: "meals" | "evening" | "morning_review" | "period", local_time: string, enabled = true) => ({ kind, local_time, delay_minutes: null, medicine_id: null, enabled });
  const at = (hour: number, minute: number) => ({ hour, minute, ms: Date.parse("2026-12-10T00:00:00Z") + (hour * 60 + minute) * 60_000 });
  const all = { meals: true, evening: true, morning_review: true, period: true };

  it("are due only after their local time, only while the task is open, and never when switched off", async () => {
    const { dueReminders } = await import("@/lib/domain/reminders");
    const set = [clock("meals", "13:00"), clock("evening", "20:30:00"), clock("morning_review", "09:00", false)];
    const kinds = (now: ReturnType<typeof at>, open = all) => dueReminders(set, now, open, [], []).map((d) => d.kind);
    expect(kinds(at(12, 59))).toEqual([]);
    expect(kinds(at(13, 0))).toEqual(["meals"]);
    expect(kinds(at(21, 0))).toEqual(["meals", "evening"]);
    expect(kinds(at(21, 0), { ...all, meals: false })).toEqual(["evening"]);
    expect(dueReminders([], at(23, 59), all, [], [])).toEqual([]);
  });

  it("asks about period records only while the period task is open (hidden profiles pass period: false)", async () => {
    const { dueReminders } = await import("@/lib/domain/reminders");
    const set = [clock("period", "21:00")];
    expect(dueReminders(set, at(21, 5), all, [], []).map((d) => d.kind)).toEqual(["period"]);
    expect(dueReminders(set, at(21, 5), { ...all, period: false }, [], [])).toEqual([]);
  });

  it("names the medicine, never a dose, and drops a reminder whose medicine is gone", async () => {
    const { dueReminders, dueText } = await import("@/lib/domain/reminders");
    const set = [{ kind: "medicine" as const, local_time: "09:00", delay_minutes: null, medicine_id: "m1", enabled: true },
      { kind: "medicine" as const, local_time: "09:00", delay_minutes: null, medicine_id: "gone", enabled: true }];
    const due = dueReminders(set, at(9, 30), all, [{ id: "m1", name: "Peppermint oil" }], []);
    expect(due).toEqual([{ kind: "medicine", medicine_id: "m1", medicine_name: "Peppermint oil" }]);
    expect(dueText(due[0]!)).toBe("Your record for Peppermint oil is here if anything changed.");
    expect(dueText(due[0]!)).not.toMatch(/dose|take|mg|schedule/i);
  });

  it("follows up on a relief action only after the chosen wait and for at most 24 hours", async () => {
    const { dueReminders, dueText } = await import("@/lib/domain/reminders");
    const set = [{ kind: "relief_followup" as const, local_time: null, delay_minutes: 60, medicine_id: null, enabled: true }];
    const tried = at(10, 0);
    const pending = [{ id: "a1", episode_id: "e1", label: "Walking", tried_at: new Date(tried.ms).toISOString(), date: "2026-12-10" }];
    expect(dueReminders(set, at(10, 59), all, [], pending)).toEqual([]);
    const due = dueReminders(set, at(11, 0), all, [], pending);
    expect(due).toEqual([{ kind: "relief_followup", action_id: "a1", episode_id: "e1", action: "Walking", date: "2026-12-10" }]);
    expect(dueText(due[0]!)).toBe("How is your bloating now, after walking?");
    expect(dueReminders(set, { ...at(10, 1), ms: tried.ms + 24 * 3600_000 + 60_000 }, all, [], pending)).toEqual([]);
    expect(dueReminders([{ ...set[0]!, enabled: false }], at(12, 0), all, [], pending)).toEqual([]);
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

describe("several items in one meal (brief of 10 Dec 2026, section 6c)", () => {
  const base = (o: Partial<Meal> = {}): Meal => ({
    id: "m1", eaten_at: "2026-06-10T17:00:00.000Z", zone: "America/New_York", offset_min: -240, time_precision: "exact", dish_text: "Rajma, rice",
    portion: null, amount_count: null, amount_unit: null, pace: null, origin: "home", source: "typed", saved_dish_id: null, saved_dish_confirmed: false,
    ai_check_status: "manual", revision: 1, ...o,
  });
  const row = (name: string, group: string, answer: Ingredient["answer"], item_id: string | null): Ingredient =>
    ({ id: `${name}-${item_id}`, meal_id: "m1", item_id, name, food_group: group, answer, source: "user_added", source_label: null, ai_listed: false });

  it("a Had answer on any item means the meal had that group", () => {
    const m = base({ item_ids: ["a", "b"] });
    expect(mealKnowledge(m, [row("milk", "TAG-01", "had", "a")], "TAG-01")).toBe("contains");
  });

  it("Didn't have on one item says nothing about the other item: unknown", () => {
    const m = base({ item_ids: ["a", "b"] });
    expect(mealKnowledge(m, [row("milk", "TAG-01", "didnt_have", "b")], "TAG-01")).toBe("unknown");
    expect(answeredForEveryItem(m, [{ item_id: "b" }])).toBe(false);
  });

  it("Didn't have on every item is a known absence", () => {
    const m = base({ item_ids: ["a", "b"] });
    expect(mealKnowledge(m, [row("milk", "TAG-01", "didnt_have", "a"), row("curd", "TAG-01", "didnt_have", "b")], "TAG-01")).toBe("not_contains");
  });

  it("Not sure on any item keeps the group unknown", () => {
    const m = base({ item_ids: ["a", "b"] });
    expect(mealKnowledge(m, [row("milk", "TAG-01", "didnt_have", "a"), row("curd", "TAG-01", "not_sure", "b")], "TAG-01")).toBe("unknown");
  });

  it("an answer for the whole meal still covers a meal with items, and meals without items are unchanged", () => {
    expect(mealKnowledge(base({ item_ids: ["a", "b"] }), [row("Milk and dairy with lactose", "TAG-01", "didnt_have", null)], "TAG-01")).toBe("not_contains");
    expect(mealKnowledge(base(), [row("milk", "TAG-01", "didnt_have", null)], "TAG-01")).toBe("not_contains");
    expect(mealKnowledge(base({ item_ids: [] }), [row("milk", "TAG-01", "didnt_have", null)], "TAG-01")).toBe("not_contains");
  });
});
