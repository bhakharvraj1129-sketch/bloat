import { addDays, analysisDate, type ZonePeriod } from "../time";

type RecentMeal = { eaten_at: string; dish_text: string; meal_items?: Array<{ name: string }> | null };

/**
 * Recent foods for Add meal's quick picks (everyone, plan 0.4; items from brief section 6b). Only the
 * person's own meals from the last 30 days, by the day they count for. Each list holds a name once.
 * - frequent: the 5 names eaten most often, ties in alphabetical order;
 * - latest: the 5 most recent names, newest first;
 * - items: up to 8 names of separate items, newest first.
 * A quick pick only fills in the name: never a suggestion of what to eat.
 */
export function recentFoods(meals: readonly RecentMeal[], today: string, periods: ZonePeriod[]) {
  const from = addDays(today, -30);
  const recent = [...meals]
    .filter((m) => analysisDate(Date.parse(m.eaten_at), periods) >= from)
    .sort((a, b) => Date.parse(a.eaten_at) - Date.parse(b.eaten_at));
  const counts = new Map<string, number>();
  for (const m of recent) counts.set(m.dish_text, (counts.get(m.dish_text) ?? 0) + 1);
  const frequent = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5).map(([d]) => d);
  const newest = [...recent].reverse();
  const latest = [...new Set(newest.map((m) => m.dish_text))].slice(0, 5);
  const items = [...new Set(newest.flatMap((m) => (m.meal_items ?? []).map((i) => i.name)))].slice(0, 8);
  return { frequent, latest, items };
}
