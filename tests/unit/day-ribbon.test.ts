import { describe, expect, it } from "vitest";
import { ribbonGeometry, type RibbonEpisode } from "@/lib/day-ribbon";
const ms = Date.parse;
const ep = (start: string, end: string | null, open = false): RibbonEpisode => ({ start: ms(start), end: end ? ms(end) : null, open, samples: [{ at: ms(start), strength: 5 }] });
describe("Today ribbon uses real time without inventing an end", () => {
  it("autumn's repeated hour is twenty minutes, not a reversed interval", () => {
    const r = ribbonGeometry("2026-11-01", "America/New_York", ms("2026-11-01T15:00Z"), [ep("2026-11-01T01:50-04:00", "2026-11-01T01:10-05:00")], []);
    expect(r.dayEnd - r.dayStart).toBe(25 * 3600000);
    expect(r.steps[0]!.b - r.steps[0]!.a).toBe(20 * 60000);
  });
  it("spring's missing hour does not add an hour of bloating", () => {
    const r = ribbonGeometry("2026-03-08", "America/New_York", null, [ep("2026-03-08T01:50-05:00", "2026-03-08T03:10-04:00")], []);
    expect(r.dayEnd - r.dayStart).toBe(23 * 3600000);
    expect(r.steps[0]!.b - r.steps[0]!.a).toBe(20 * 60000);
  });
  it("clips an overnight record to this day without moving its reading", () => {
    const r = ribbonGeometry("2026-11-02", "America/New_York", null, [ep("2026-11-01T23:00-05:00", "2026-11-02T02:00-05:00")], []);
    expect(r.steps[0]!.a).toBe(r.dayStart);
    expect(r.steps[0]!.b - r.steps[0]!.a).toBe(2 * 3600000);
  });
  it("ending at midnight leaves no mark on the next day", () => {
    const r = ribbonGeometry("2026-11-02", "America/New_York", null, [ep("2026-11-01T23:00-05:00", "2026-11-02T00:00-05:00")], []);
    expect(r.steps).toEqual([]);
  });
  it("an unknown end shows only the recorded point, even with a clock supplied", () => {
    const r = ribbonGeometry("2026-11-01", "America/New_York", ms("2026-11-01T15:00Z"), [ep("2026-11-01T01:50-04:00", null)], []);
    expect(r.steps[0]!.a).toBe(r.steps[0]!.b);
    expect(r.steps[0]!.point).toBe(true);
  });
  it("only an explicitly open record extends to now, and readings stay in time order", () => {
    const e = ep("2026-11-01T01:50-04:00", null, true);
    e.samples.unshift({ at: ms("2026-11-01T01:10-05:00"), strength: 3 });
    const now = ms("2026-11-01T02:00-05:00");
    const r = ribbonGeometry("2026-11-01", "America/New_York", now, [e], []);
    expect(r.steps.map((s) => s.v)).toEqual([5, 3]);
    expect(r.steps[1]!.b).toBe(now);
    expect(r.steps[0]!.b).toBe(r.steps[1]!.a);
  });
  it("an empty diary has no strength marks or invented zero", () => {
    const r = ribbonGeometry("2026-11-01", "Asia/Kolkata", ms("2026-10-31T19:00Z"), [], []);
    expect(r.steps).toEqual([]);
    expect(r.from).toBe(r.dayStart);
    expect(r.to).toBeGreaterThan(r.from);
  });
});
