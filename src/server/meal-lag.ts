import "server-only";
import { analysisDate, addDays, dayBoundsUtc, zoneForDate } from "@/lib/time";
import { mealLag, type LagContext, type LagMeal, type LagReading, type LAG_WINDOWS } from "@/lib/domain/meal-lag";
import { periodPairs } from "@/lib/domain/periods";
import { answeredForEveryItem } from "@/lib/domain/exposure";
import type { Bowel, Episode, Exercise, Ingredient, Mark, Meal, Medicine, MedicineChange, Observation, Review, Sample } from "@/lib/domain/types";
import { MANUAL_GROUP_NAMES } from "./meals";
import { normalizeRecordedIngredient } from "@/lib/food-keywords";
import { ApiError, type Ctx } from "./http";
import { loadUser, withItemIds } from "./userdata";
import { periodOptions, periodRecords } from "./periods";

type Query = {
  days: number; window: typeof LAG_WINDOWS[number]; kind: "ingredient" | "group"; value: string;
  portion: string | null; dish: string | null; version: number | null; context: "period" | "bowel" | null;
};

async function all<T>(page: (start: number, end: number) => PromiseLike<{ data: unknown; error: unknown }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; from < 5000; from += 500) {
    const { data, error } = await page(from, from + 499);
    if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t read the diary for this comparison. Try again.");
    const next = data as T[];
    rows.push(...next);
    if (next.length < 500) return rows;
  }
  throw new ApiError(422, "RANGE_TOO_BUSY", "There are too many entries in this range. Choose fewer days.");
}

const allowed = new Set(["ai_confirmed", "user_added", "saved_dish", "recalled"]);
const manualNames = new Set(MANUAL_GROUP_NAMES);

function mealExposure(meal: Meal, items: Ingredient[], query: Query): LagMeal["exposure"] {
  const rows = items.filter((item) => {
    if (!allowed.has(item.source) || (item.source === "saved_dish" && !meal.saved_dish_confirmed)) return false;
    return query.kind === "group"
      ? item.food_group === query.value && manualNames.has(item.name) && !item.ai_listed
      : !manualNames.has(item.name) && normalizeRecordedIngredient(item.name) === query.value;
  });
  const answers = new Set(rows.map((r) => r.answer));
  if (answers.size === 1 && answers.has("had")) return "had";
  // "Didn't have" only when it was answered for the whole meal or for each of its items.
  return answers.size === 1 && answers.has("didnt_have") && answeredForEveryItem(meal, rows) ? "didnt_have" : "unknown";
}

export async function mealTiming(ctx: Ctx<undefined>, query: Query) {
  const owner = ctx.userId;
  const db = ctx.db;
  const u = await loadUser(db, owner, ctx.now);
  const from = addDays(u.today, 1 - query.days);
  const dateAt = (ms: number) => analysisDate(ms, u.periods);
  const earliest = dayBoundsUtc(addDays(from, -1), zoneForDate(from, u.periods))[0];
  const start = new Date(earliest).toISOString();
  const end = new Date(ctx.now).toISOString();
  const reviewedFrom = addDays(from, -1);
  const cycleEnabled = (await periodOptions(ctx)).enabled;
  const [meals, samples, marks, observations, bowel, exercise, changes, medicines, reviews, cycle] = await Promise.all([
    all<Meal & { meal_items?: Array<{ id: string }> }>((a, b) => db.from("meals").select("*, meal_items(id)").eq("user_id", owner).gte("eaten_at", start).lte("eaten_at", end).order("id").range(a, b)).then(withItemIds),
    all<Sample>((a, b) => db.from("strength_samples").select("id,episode_id,observed_at,strength").eq("user_id", owner).gte("observed_at", start).lte("observed_at", end).order("id").range(a, b)),
    all<Mark>((a, b) => db.from("day_marks").select("date,no_bloating_at").eq("user_id", owner).not("no_bloating_at", "is", null).gte("date", reviewedFrom).lte("date", u.today).order("date").range(a, b)),
    all<Observation>((a, b) => db.from("activity_observations").select("date,activity_id,answer,observed_at").eq("user_id", owner).gte("date", reviewedFrom).lte("date", u.today).eq("answer", "yes").order("id").range(a, b)),
    all<Bowel>((a, b) => db.from("bowel_movements").select("occurred_at,time_precision").eq("user_id", owner).gte("occurred_at", start).lte("occurred_at", end).order("id").range(a, b)),
    all<Exercise>((a, b) => db.from("exercise_records").select("started_at,time_precision").eq("user_id", owner).gte("started_at", start).lte("started_at", end).order("id").range(a, b)),
    all<MedicineChange>((a, b) => db.from("medicine_changes").select("date,date_precision").eq("user_id", owner).gte("date", reviewedFrom).lte("date", u.today).order("id").range(a, b)),
    all<Medicine>((a, b) => db.from("medicines").select("started_on,started_precision").eq("user_id", owner).gte("started_on", reviewedFrom).lte("started_on", u.today).order("id").range(a, b)),
    all<Review>((a, b) => db.from("day_reviews").select("date,bowel_answer").eq("user_id", owner).gte("date", reviewedFrom).lte("date", u.today).order("date").range(a, b)),
    cycleEnabled ? periodRecords(ctx, { boundaries: true }) : [],
  ]);
  const ingredientsByMeal = new Map<string, Ingredient[]>();
  // Partition IDs so that a large diary does not exceed the PostgREST URL limit.
  for (let i = 0; i < meals.length; i += 75) {
    const batch = meals.slice(i, i + 75).map((meal) => meal.id);
    const items = await all<Ingredient>((a, b) => db.from("meal_ingredients").select("id,meal_id,item_id,name,food_group,answer,source,ai_listed").eq("user_id", owner).in("meal_id", batch).order("id").range(a, b));
    for (const item of items) {
      const rows = ingredientsByMeal.get(item.meal_id);
      if (rows) rows.push(item);
      else ingredientsByMeal.set(item.meal_id, [item]);
    }
  }
  const periodDays = new Set<string>();
  for (const { start, end } of periodPairs(cycle).pairs) {
    if (start.date_precision !== "exact" || end.date_precision !== "exact") continue;
    for (let d = start.date < reviewedFrom ? reviewedFrom : start.date; d <= end.date && d <= u.today; d = addDays(d, 1)) periodDays.add(d);
  }
  const bowelDays = new Set(bowel.map((b) => dateAt(Date.parse(b.occurred_at))));
  const context: LagContext[] = [
    ...[...periodDays].map((date) => ({ kind: "period" as const, date })),
    ...bowel.map((b) => savedContext("bowel", b.occurred_at, b.time_precision, dateAt)),
    ...exercise.map((e) => savedContext("activity", e.started_at, e.time_precision, dateAt)),
    ...reviews.filter((r) => r.bowel_answer === "no" && !bowelDays.has(r.date)).map((r) => ({ kind: "bowel_none" as const, date: r.date })),
    ...observations.map((o): LagContext => {
      const kind = o.activity_id === "ACT-11" ? "sleep" : o.activity_id === "ACT-12" ? "stress" : o.activity_id === "ACT-18" ? "illness" : "activity";
      return o.observed_at ? { kind, at: Date.parse(o.observed_at) } : { kind, date: o.date };
    }),
    ...changes.flatMap((c) => c.date ? [{ kind: "medicine" as const, date: c.date }] : []),
    ...medicines.flatMap((m) => m.started_on ? [{ kind: "medicine" as const, date: m.started_on }] : []),
  ];
  const starts = new Map<string, Episode>();
  const episodeIds = [...new Set(samples.map((sample) => sample.episode_id))];
  for (let i = 0; i < episodeIds.length; i += 75) {
    const batch = episodeIds.slice(i, i + 75);
    const episodes = await all<Episode>((a, b) => db.from("episodes").select("id,started_at,start_precision").eq("user_id", owner)
      .in("id", batch).order("id").range(a, b));
    for (const episode of episodes) starts.set(episode.id, episode);
  }
  const readings: LagReading[] = samples.flatMap((s) => {
    const e = starts.get(s.episode_id);
    return e ? [{ at: Date.parse(s.observed_at), value: s.strength, exact: Date.parse(s.observed_at) !== Date.parse(e.started_at) || e.start_precision === "exact" }] : [];
  });
  for (const mark of marks) readings.push({ at: Date.parse(mark.no_bloating_at), value: 0, exact: true });
  const inputs = meals.map((meal): LagMeal => {
    const at = Date.parse(meal.eaten_at);
    const date = dateAt(at);
    const selected = (!query.portion || meal.portion === query.portion) &&
      (!query.dish || (meal.saved_dish_confirmed && meal.saved_dish_id === query.dish && meal.saved_dish_version === query.version)) &&
      (!query.context || (query.context === "period" ? periodDays.has(date) : bowelDays.has(date)));
    return { id: meal.id, at, date, precision: meal.time_precision, exposure: mealExposure(meal, ingredientsByMeal.get(meal.id) ?? [], query), selected };
  });
  return mealLag({ from, to: u.today, now: ctx.now, window: query.window, meals: inputs, readings, context, dateAt });
}

function savedContext(kind: "bowel" | "activity", iso: string, precision: string, dateAt: (at: number) => string): LagContext {
  const at = Date.parse(iso);
  return precision === "exact" ? { kind, at } : { kind, date: dateAt(at) };
}
