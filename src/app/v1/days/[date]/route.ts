import { ApiError, ok, route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import { diaryActions } from "@/server/diary-actions";
import { daysView, mealsOn } from "@/server/days";
import { addDays, diffDays, isDate, analysisDate, zoneForDate } from "@/lib/time";
import { activity, tagLabel } from "@/lib/registry";
import { episodeDates } from "@/lib/domain/day";

// Day detail: status, score, the day's timeline and the review answers, for correcting any record.
export const GET = route({ feature: "history_list" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const date = ctx.params.date!;
  if (!isDate(date) || date > u.today) throw new ApiError(422, "VALIDATION", "That date is not valid.");
  if (diffDays(u.today, date) > 3650) throw new ApiError(422, "VALIDATION", "That date is not valid.");
  // Keep the query small even for a long diary. A UTC day of padding on either
  // side covers every supported zone. The analysis periods still decide the exact date.
  const start = `${addDays(date, -1)}T00:00:00.000Z`;
  const end = `${addDays(date, 2)}T00:00:00.000Z`;
  const [view, { data: bowel }, { data: exercise }, actions, { data: sleep }, { data: water }] = await Promise.all([
    daysView(ctx.db, ctx.userId, u, date, date, ctx.now),
    ctx.db.from("bowel_movements").select("*").eq("user_id", ctx.userId).gte("occurred_at", start).lt("occurred_at", end).order("occurred_at"),
    ctx.db.from("exercise_records").select("*").eq("user_id", ctx.userId).gte("started_at", start).lt("started_at", end).order("started_at"),
    diaryActions(ctx, u, date),
    ctx.db.from("sleep_records").select("sleep_minutes,sleep_quality,revision").eq("user_id", ctx.userId).eq("date", date).maybeSingle(),
    ctx.db.from("water_records").select("id,date,drank_at,zone,offset_min,amount_ml,entered_unit,revision").eq("user_id", ctx.userId).eq("date", date).order("created_at"),
  ]);
  const s = view.summaries[0]!;
  const on = (iso: string) => analysisDate(Date.parse(iso), u.periods) === date;
  // The same rule the day's summary uses (episodeDates): a finished record is on every local date it
  // overlaps, so a Monday-to-Wednesday record is also on Tuesday, and one that ends exactly at
  // midnight is not on the next day; an open or unknown-end record is on its start date only.
  const episodes = view.data.episodes.filter((e) => episodeDates(e, u.periods).includes(date));
  const epIds = episodes.map((e) => e.id);
  const [{ data: warnings }, { data: symptoms }] = await Promise.all([
    epIds.length ? ctx.db.from("warning_signs").select("episode_id,code").eq("user_id", ctx.userId).in("episode_id", epIds) : Promise.resolve({ data: [] }),
    epIds.length ? ctx.db.from("episode_symptoms").select("episode_id,code").eq("user_id", ctx.userId).in("episode_id", epIds) : Promise.resolve({ data: [] }),
  ]);
  const meals = mealsOn(date, u, view.data);
  return ok({
    date, today: u.today, plan: ctx.plan, date_format: u.profile.date_format, units: u.profile.units, zone: u.zone, entry_zone: zoneForDate(date, u.periods),
    actions, status: s.status, score: s.score, highest_logged: s.highestLogged, provisional_zero: s.provisionalZero,
    conflict_reason: s.conflictReason, duration_ms: s.durationMs, duration_partial: s.durationPartial,
    review: view.data.reviews[0] ?? null,
    episodes: episodes.map((e) => ({
      ...e,
      samples: view.data.samples.filter((x) => x.episode_id === e.id),
      warning_signs: (warnings ?? []).filter((w) => w.episode_id === e.id).map((w) => w.code),
      symptoms: (symptoms ?? []).filter((w) => w.episode_id === e.id).map((w) => w.code),
    })),
    meals: meals.map((m) => ({
      ...m,
      ingredients: view.data.ingredients.filter((i) => i.meal_id === m.id).map((i) => ({
        id: i.id, item_id: i.item_id ?? null, name: i.name, food_group: i.food_group, group_label: tagLabel(i.food_group), answer: i.answer, source: i.source, source_label: i.source_label,
      })),
    })),
    activities: view.data.observations.filter((o) => o.date === date).map((o) => ({ ...o, label: activity(o.activity_id)?.label ?? o.activity_id })),
    bowel: (bowel ?? []).filter((b) => on(b.occurred_at)),
    exercise: (exercise ?? []).filter((x) => on(x.started_at)),
    // Optional sleep record for the night before (SL-01, SL-02). null when nothing was answered.
    sleep: sleep ? { minutes: sleep.sleep_minutes, quality: sleep.sleep_quality, revision: sleep.revision } : null,
    // Optional water records for the date, in the unit each was entered in. No total against a target.
    water: water ?? [],
  });
});
