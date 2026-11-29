// Synthetic data for the local chart previews only (never shipped, never a real person's records). Shapes
// match the app's API answers: /v1/history days, /v1/journey, /v1/days/{date} and the weekly report.
import type { DayRow } from "@/app/(app)/history/history";

export const TODAY = "2026-11-28";
export const ZONE = "America/New_York";
const add = (d: string, n: number) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

// Oldest first: [status, score (or highest logged for provisional/conflict), episodes, meals]
type Spec = [DayRow["status"], number | null, number, number];
const SPEC: Spec[] = [
  ["CONFIRMED", 3, 1, 3], ["CONFIRMED", 6, 2, 3], ["CONFIRMED", 2, 1, 2], ["UNKNOWN", null, 0, 0], ["CONFIRMED", 3, 1, 3], ["CONFIRMED", 6, 1, 3],
  ["LATE", 2, 1, 2], ["CONFIRMED", 7, 2, 3], ["CONFIRMED", 3, 1, 3], ["CONFIRMED", 6, 1, 2], ["CONFIRMED", 2, 1, 3], ["CONFIRMED", 7, 2, 3],
  ["CONFIRMED", 2, 1, 2], ["LATE", 6, 1, 3], ["CONFIRMED", 3, 1, 3], ["CONFIRMED", 6, 1, 3], ["CONFIRMED", 2, 1, 2], ["CONFIRMED", 7, 2, 3],
  ["PROVISIONAL", 5, 1, 2], ["CONFIRMED", 6, 1, 3], ["CONFIRMED", 3, 1, 2], ["CONFIRMED", 6, 1, 3], ["CONFLICT", 4, 1, 3], ["CONFIRMED", 7, 2, 3],
  ["CONFIRMED", 2, 1, 2], ["CONFIRMED", 4, 1, 3], ["CONFIRMED", 0, 0, 3], ["UNKNOWN", null, 0, 0], ["CONFIRMED", 5, 1, 2], ["CONFIRMED", 9, 3, 3],
  ["PROVISIONAL", 5, 1, 2],
];
export const DAYS: DayRow[] = SPEC.map(([status, v, episodes, meals], i) => ({
  date: add(TODAY, i - (SPEC.length - 1)), status,
  score: status === "CONFIRMED" || status === "LATE" ? v : null,
  highest_logged: status === "UNKNOWN" ? null : v,
  provisional_zero: false, episodes, meals, baseline: null,
})).reverse(); // the history API sends the newest day first

export const CONTEXT = [{ from: add(TODAY, -9), to: add(TODAY, -6), kind: "Period" }];
export const SEVEN_DAY = { value: 3.8, days: 5 };

export const JOURNEY = {
  from: add(TODAY, -30), to: add(TODAY, -1),
  since: { days_tracked: 28, days: 30, confirmed_days: 22, completeness: 73, bloating_days_30: 26, typical_episode_minutes: 90, episodes_with_length: 26 },
  trend: [
    { week_start: "2026-10-26", value: 4.5, days: 4 }, { week_start: "2026-11-02", value: 4.0, days: 6 }, { week_start: "2026-11-09", value: 4.2, days: 5 },
    { week_start: "2026-11-16", value: null, days: 0 }, { week_start: "2026-11-23", value: 3.8, days: 4 },
  ],
  coverage: { confirmed: 22, late: 3, days: 30 },
  usual: { first: { typical_score: 5, confirmed_days: 18 }, recent: { typical_score: 4, confirmed_days: 22 } },
  hours: [0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 1, 4, 7, 4, 3, 2, 0, 1, 2, 1, 0, 0, 0],
  medicine: { medicine: "Iron tablet", event: "started", date: "2026-11-10", before_mean: 4.6, after_mean: 3.9, before_days: 9, after_days: 11 },
};

const ny = (date: string, time: string) => new Date(`${date}T${time}:00-05:00`).toISOString();
export const DAY = {
  date: "2026-11-26", status: "CONFIRMED" as const, score: 7,
  episodes: [{ started_at: ny("2026-11-26", "13:10"), ended_at: ny("2026-11-26", "14:40"), samples: [{ strength: 5, observed_at: ny("2026-11-26", "13:10") }, { strength: 7, observed_at: ny("2026-11-26", "14:05") }] }],
  meals: [{ eaten_at: ny("2026-11-26", "08:15"), dish_text: "Porridge with banana" }, { eaten_at: ny("2026-11-26", "12:30"), dish_text: "Burger and fries" }],
  exercise: [{ started_at: ny("2026-11-26", "18:00"), type: "Walk", minutes: 30 }],
  bowel: [{ occurred_at: ny("2026-11-26", "07:40") }],
};
// 1 November 2026: the clocks go back in New York, so the day has 25 hours (the timeline already handles it).
export const CLOCKS_DAY = {
  date: "2026-11-01",
  episodes: [{ started_at: "2026-11-01T05:50:00Z", ended_at: "2026-11-01T06:10:00Z", samples: [{ strength: 5, observed_at: "2026-11-01T05:50:00Z" }, { strength: 7, observed_at: "2026-11-01T06:05:00Z" }] }],
  meals: [{ eaten_at: "2026-11-01T16:30:00Z", dish_text: "Toast and tea" }], exercise: [], bowel: [],
};

export const WEEK = {
  from: add(TODAY, -7), to: add(TODAY, -1),
  days: DAYS.slice(1, 8).reverse(),
  habits: [{ label: "Ate quickly", days: 4 }, { label: "Talked a lot while eating", days: 3 }, { label: "Walked after a meal", days: 2 }],
};
export const WEEK_COUNTS = {
  confirmed: WEEK.days.filter((d) => d.status === "CONFIRMED").length,
  late: WEEK.days.filter((d) => d.status === "LATE").length,
  days: WEEK.days.length,
};
