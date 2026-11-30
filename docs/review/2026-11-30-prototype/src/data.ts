// Synthetic data for the "Summary first" prototype. Made up, never from a real person. Every figure the
// screens show (averages, day counts, the doctor line, Possible triggers) is worked out here from the daily
// records below, so Today, History and Patterns always agree. Thresholds come from the app's configuration.
import { config } from "./registry-lite";

export type Status = "confirmed" | "late" | "unconfirmed" | "none";
export type Entry = { kind: "meal" | "bloating" | "activity"; time: string; text: string; strength?: number };
export type Day = {
  date: string; // YYYY-MM-DD
  status: Status;
  score: number | null; // confirmed or late Bloat Score; null when there is none
  highest: number | null; // highest strength logged that day (shown while not yet confirmed)
  entries: Entry[];
  tags: string[]; // habit answers from the morning review, for Possible triggers
};

export type Scenario = "full" | "twoWeeks" | "new";

export const TODAY = "2026-11-30"; // Monday
export const NOW_LABEL = "2:35 pm";

const MEALS = ["Poha with peanuts", "Rajma chawal", "Masala chai and biscuits", "Curd rice", "Paneer wrap", "Dal, rice and salad", "Idli and sambar", "Chole bhature", "Vegetable pulao", "Aloo paratha with curd", "Egg sandwich", "Khichdi"];
const TIMES = ["8:10 am", "1:10 pm", "8:05 pm"];

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Entries for a past day, made from its score so the day screen and the lists agree. */
function entriesFor(date: string, status: Status, strength: number | null): Entry[] {
  if (status === "none") return [];
  const seed = Number(date.slice(8, 10)) + Number(date.slice(5, 7)) * 3;
  const meals = 1 + (seed % 3);
  const out: Entry[] = [];
  for (let i = 0; i < meals; i += 1) out.push({ kind: "meal", time: TIMES[i] ?? "8:05 pm", text: MEALS[(seed + i * 5) % MEALS.length] ?? "Khichdi" });
  if (strength !== null && strength > 0) out.splice(Math.min(2, out.length), 0, { kind: "bloating", time: "3:20 pm", text: "Bloating", strength });
  return out.sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
}

export function toMinutes(t: string): number {
  const m = /^(\d{1,2}):(\d{2}) (am|pm)$/.exec(t);
  if (!m) return 0;
  const h = Number(m[1]) % 12 + (m[3] === "pm" ? 12 : 0);
  return h * 60 + Number(m[2]);
}

type Raw = [Status, number | null, string[]?];
const Q = "ate_quickly", T = "talked_while_eating", W = "walked_after_meal";

// 21 Oct to 29 Nov 2026: 40 finished days. 23 confirmed, 3 late reviews, 1 not yet confirmed, 13 with nothing logged.
const FULL: Raw[] = [
  ["confirmed", 4, [W]], ["confirmed", 6, [Q]], ["none", null], ["confirmed", 2, [T, W]], ["none", null],
  ["confirmed", 7, [Q]], ["late", 5], ["none", null], ["confirmed", 3, [T, W]], ["confirmed", 0, []],
  ["none", null], ["none", null], ["confirmed", 6, [Q]], ["confirmed", 4, [W]], ["none", null],
  ["confirmed", 8, [Q, W]], ["late", 3], ["none", null], ["confirmed", 2, [T, W]], ["confirmed", 5, [Q, T]],
  ["none", null], ["confirmed", 7, [Q]], ["confirmed", 3, [T, W]], ["none", null], ["confirmed", 1, [T]],
  ["none", null], ["confirmed", 6, [Q, W]], ["late", 4], ["confirmed", 2, [T, W]], ["none", null],
  ["confirmed", 7, [Q]], ["none", null], ["none", null], ["confirmed", 5, [Q]], ["confirmed", 3, [T, W]],
  ["confirmed", 6, [Q]], ["unconfirmed", null], ["confirmed", 8, [Q, W]], ["confirmed", 1, [T, W]], ["confirmed", 3, [W]],
];
// 17 Nov to 29 Nov: 13 finished days, 9 confirmed.
const TWO: Raw[] = [
  ["confirmed", 3, [T]], ["confirmed", 2, [T, W]], ["none", null], ["confirmed", 7, [Q]], ["confirmed", 4, [W]],
  ["none", null], ["confirmed", 5, [Q]], ["confirmed", 3, [T, W]], ["confirmed", 6, [Q]], ["unconfirmed", null],
  ["confirmed", 8, [Q, W]], ["late", 1], ["confirmed", 3, [W]],
];

function build(start: string, raw: Raw[]): Day[] {
  return raw.map(([status, score, tags], i) => {
    const date = addDays(start, i);
    const highest = status === "unconfirmed" ? 5 : score;
    return { date, status, score: status === "confirmed" || status === "late" ? score : null, highest, entries: entriesFor(date, status, highest), tags: tags ?? [] };
  });
}

/** Today so far: what each scenario starts with. */
export function todayEntries(s: Scenario): Entry[] {
  if (s !== "full") return [];
  return [
    { kind: "meal", time: "8:10 am", text: "Poha with peanuts" },
    { kind: "meal", time: "1:10 pm", text: "Rajma chawal" },
    { kind: "bloating", time: "1:40 pm", text: "Bloating", strength: 5 },
  ];
}

export function pastDays(s: Scenario): Day[] {
  if (s === "full") return build("2026-10-21", FULL);
  if (s === "twoWeeks") return build("2026-11-17", TWO);
  return [];
}

export const daysIn = (s: Scenario) => pastDays(s);

// ---------- Figures worked out from the records ----------

const round1 = (n: number) => Math.round(n * 10) / 10;

export function sevenDay(days: Day[]) {
  const last = days.filter((d) => d.date >= addDays(TODAY, -7) && d.date < TODAY);
  const scored = last.filter((d) => d.score !== null);
  const late = scored.filter((d) => d.status === "late").length;
  const needed = 4;
  if (scored.length < needed) return { available: false as const, days: scored.length, needed };
  const value = round1(scored.reduce((a, d) => a + (d.score ?? 0), 0) / scored.length);
  return { available: true as const, value, days: scored.length, late, from: last[0]?.date ?? TODAY, to: last[last.length - 1]?.date ?? TODAY };
}

/** Typical daily score (median of confirmed days), shown only from 14 confirmed days, like the app. */
export function usual(days: Day[]): number | null {
  const c = days.filter((d) => d.status === "confirmed" && d.score !== null).map((d) => d.score as number).sort((a, b) => a - b);
  if (c.length < config.yourUsualMin) return null;
  const mid = Math.floor(c.length / 2);
  return c.length % 2 ? (c[mid] as number) : round1(((c[mid - 1] as number) + (c[mid] as number)) / 2);
}

export function doctorLine(days: Day[]) {
  const from = addDays(TODAY, -config.doctorWindow);
  const bloatingDays = days.filter((d) => d.date >= from && d.date < TODAY && (d.highest ?? 0) > 0).length;
  return { show: bloatingDays >= config.doctorDaysMin, days: bloatingDays, window: config.doctorWindow };
}

export function counts(days: Day[]) {
  return {
    logged: days.filter((d) => d.status !== "none").length,
    confirmed: days.filter((d) => d.status === "confirmed").length,
    late: days.filter((d) => d.status === "late").length,
    finished: days.length,
  };
}

// ---------- Possible triggers, with the app's rules ----------

export type Item = {
  id: string; label: string; kind: "habit" | "food";
  with_days: number; without_days: number; mean_with: number | null; mean_without: number | null;
  difference: number | null; first_half: number | null; second_half: number | null;
  section: "worth_watching" | "no_clear_difference" | "not_enough";
  needed_with: number; needed_without: number; state: string;
  experiment: { key: string; name: string } | null;
};

const HABITS: Array<{ id: string; label: string; experiment: Item["experiment"] }> = [
  { id: Q, label: "Ate quickly", experiment: { key: "eat_slowly", name: "Eat more slowly" } },
  { id: T, label: "Talked a lot while eating", experiment: null },
  { id: W, label: "Walked after a meal", experiment: null },
];

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const diffOf = (a: number | null, b: number | null) => (a === null || b === null ? null : round1(a - b));

export function triggers(days: Day[]) {
  const usable = days.filter((d) => d.status === "confirmed" && d.score !== null);
  const each = config.minConfirmed / 2;
  const half = usable.length ? days[Math.floor(days.length / 2)]?.date ?? TODAY : TODAY;
  const items: Item[] = HABITS.map((h) => {
    const w = usable.filter((d) => d.tags.includes(h.id));
    const wo = usable.filter((d) => !d.tags.includes(h.id));
    const mw = mean(w.map((d) => d.score as number)); const mwo = mean(wo.map((d) => d.score as number));
    const part = (pred: (d: Day) => boolean) => diffOf(mean(w.filter(pred).map((d) => d.score as number)), mean(wo.filter(pred).map((d) => d.score as number)));
    const first = part((d) => d.date < half); const second = part((d) => d.date >= half);
    const enough = w.length >= each && wo.length >= each;
    const difference = diffOf(mw, mwo);
    const same = first !== null && second !== null && first !== 0 && second !== 0 && Math.sign(first) === Math.sign(second);
    const section: Item["section"] = !enough ? "not_enough" : difference !== null && Math.abs(difference) >= config.worthMin && same ? "worth_watching" : "no_clear_difference";
    return {
      id: h.id, label: h.label, kind: "habit", with_days: w.length, without_days: wo.length,
      mean_with: mw === null ? null : round1(mw), mean_without: mwo === null ? null : round1(mwo), difference, first_half: first, second_half: second,
      section, needed_with: Math.max(0, each - w.length), needed_without: Math.max(0, each - wo.length), state: enough ? "OK" : w.length && wo.length ? "NOT_ENOUGH" : "ONE_GROUP_ONLY", experiment: h.experiment,
    };
  });
  // Food groups: with the AI check off, most have no usable days (DECISIONS.md D30). Two are "kept an eye on".
  const kept: Record<string, [number, number]> = days.length > 30 ? { "Onion and garlic": [5, 4], "Milk and dairy with lactose": [3, 6] } : {};
  for (const label of config.foodGroups) {
    const k = kept[label];
    items.push({
      id: label, label, kind: "food", with_days: k?.[0] ?? 0, without_days: k?.[1] ?? 0, mean_with: null, mean_without: null, difference: null, first_half: null, second_half: null,
      section: "not_enough", needed_with: k ? Math.max(0, each - k[0]) : each, needed_without: k ? Math.max(0, each - k[1]) : each, state: k ? "NOT_ENOUGH" : "NO_ELIGIBLE_DATA", experiment: null,
    });
  }
  const byLabel = (a: Item, b: Item) => a.label.localeCompare(b.label);
  const confirmed = usable.length;
  return {
    examined: items.length,
    from: days[0]?.date ?? null,
    to: days[days.length - 1]?.date ?? null,
    worth: items.filter((i) => i.section === "worth_watching").sort(byLabel),
    noClear: items.filter((i) => i.section === "no_clear_difference").sort(byLabel),
    notEnough: items.filter((i) => i.section === "not_enough").sort(byLabel),
    confirmed,
    needed: config.minConfirmed,
  };
}

// ---------- Dates in words (the app's US format for this prototype) ----------

const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MO = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dateParts = (iso: string) => { const d = new Date(`${iso}T12:00:00Z`); return { wd: d.getUTCDay(), m: d.getUTCMonth(), day: d.getUTCDate() }; };
export const longDate = (iso: string) => { const p = dateParts(iso); return `${WD[p.wd]} ${p.day} ${MO[p.m]}`; };
export const shortDate = (iso: string) => { const p = dateParts(iso); return `${(WD[p.wd] ?? "").slice(0, 3)} ${(MO[p.m] ?? "").slice(0, 3)} ${p.day}`; };
export const monthDay = (iso: string) => { const p = dateParts(iso); return `${(MO[p.m] ?? "").slice(0, 3)} ${p.day}`; };
export const weekdayLetter = (iso: string) => (WD[dateParts(iso).wd] ?? "S").slice(0, 1);
export const dayNum = (iso: string) => dateParts(iso).day;
export const range = (a: string | null, b: string | null) => (a && b ? `${monthDay(a)} to ${monthDay(b)}` : null);
export { addDays };
