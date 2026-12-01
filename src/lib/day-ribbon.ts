// Display geometry only. Preserve real instants through midnight and clock changes; this never
// changes a day's score or comparison eligibility. An unknown end has no invented duration.
import { dayBoundsUtc, zonedToUtc } from "./time";

export type RibbonEpisode = {
  start: number; end: number | null; open: boolean;
  samples: Array<{ at: number; strength: number }>;
};
export function ribbonGeometry(date: string, zone: string, now: number | null, episodes: RibbonEpisode[], marks: number[]) {
  const [dayStart, dayEnd] = dayBoundsUtc(date, zone);
  const clip = (t: number) => Math.max(dayStart, Math.min(dayEnd, t));
  const morning = zonedToUtc(`${date}T06:00`, zone)[0] ?? dayStart;
  const afternoon = zonedToUtc(`${date}T15:00`, zone)[0] ?? dayEnd;
  const earliest = Math.min(morning, now ?? dayEnd, ...episodes.map((e) => e.start), ...marks);
  const from = clip(Math.floor((earliest - dayStart - 30 * 60000) / 3600000) * 3600000 + dayStart);
  const to = clip(Math.max(afternoon, now === null ? dayEnd : now + 150 * 60000));
  const steps = episodes.flatMap((e, ei) => {
    const samples = [...e.samples].sort((a, b) => a.at - b.at);
    return samples.flatMap((s, i) => {
      const next = samples[i + 1]?.at;
      const end = Math.min(next ?? Infinity, e.end ?? (e.open && now !== null ? now : next ?? s.at));
      const start = Math.max(e.start, s.at);
      if (end < dayStart || start >= dayEnd || end < start || (end === dayStart && start < dayStart)) return [];
      return [{ key: `${ei}-${s.at}`, a: clip(start), b: clip(end), v: s.strength, point: end === start }];
    });
  });
  const ticks = [0, 3, 6, 9, 12, 15, 18, 21].flatMap((h) => zonedToUtc(`${date}T${String(h).padStart(2, "0")}:00`, zone))
    .filter((t) => t >= from && t <= to - 30 * 60000);
  return { dayStart, dayEnd, from, to, steps, ticks };
}
