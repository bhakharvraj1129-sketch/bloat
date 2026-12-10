// Sleep records (v4.6 amendment SL-01, SL-02; D51). Self-reported duration for the night before a
// date, stored in whole minutes. These helpers only format and split; they never judge a night.

/** "7 h 30 min", "7 h" or "45 min". */
export function sleepLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h} h ${m} min`;
  if (h) return `${h} h`;
  return `${m} min`;
}

/** Whole hours and the minutes left over, for the two inputs. */
export function splitSleep(minutes: number | null): { hours: number; minutes: number } | null {
  return minutes === null ? null : { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
}
