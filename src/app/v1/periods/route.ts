import { thresholds } from "@/lib/registry";
import { randomUUID } from "node:crypto";
import { ApiError, ok, route } from "@/server/http";
import { checkPeriodDate, commitPeriod, periodCorrection, periodInput, periodOptions, periodRecords, prepareBoundaries } from "@/server/periods";
import { loadUser } from "@/server/userdata";
import { daysView } from "@/server/days";
import { addDays, zoneForDate } from "@/lib/time";
import { comparePeriods, periodPairs, type PeriodRecord } from "@/lib/domain/periods";
import { featureOff } from "@/server/availability";

export const GET = route({ feature: "cycle_logging" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const { enabled, trackingOnly } = await periodOptions(ctx);
  if (!enabled) return ok({ enabled, today: u.today, records: [], comparison: null, unmatched: [] });
  const params = new URL(ctx.req.url).searchParams;
  if (params.get("export") === "1") return ok({ cycle_events: await periodRecords(ctx) });
  const month = params.get("month") ?? u.today.slice(0, 7);
  const from = month + "-01";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || from > u.today || month < addDays(u.today, -3650).slice(0, 7)) {
    throw new ApiError(422, "VALIDATION", "Choose a month within the diary’s date range.");
  }
  const next = new Date(from + "T12:00:00Z");
  next.setUTCMonth(next.getUTCMonth() + 1);
  const to = addDays(next.toISOString().slice(0, 10), -1);
  const end = addDays(u.today, -1);
  const beginning = addDays(end, -179);
  const includeComparison = params.get("compare") === "1" && !trackingOnly && !featureOff("cycle_comparison");
  const [records, boundaries, scores] = await Promise.all([
    periodRecords(ctx, { from, to }),
    periodRecords(ctx, { boundaries: true }),
    includeComparison ? daysView(ctx.db, ctx.userId, u, beginning, end, ctx.now) : null,
  ]);
  const pairing = periodPairs(boundaries);
  return ok({
    enabled, today: u.today, month, records, unmatched: pairing.unmatched.map(({ id, kind, date }) => ({ id, kind, date })),
    comparison: scores && comparePeriods(boundaries, scores.summaries.flatMap((day) =>
      day.status === "CONFIRMED" && day.score !== null ? [{ date: day.date, score: day.score }] : []), beginning, end, thresholds.cycle),
  });
});

export const POST = route({ feature: "cycle_logging", capability: "recording", body: periodInput, mutation: true }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  if (!(await periodOptions(ctx)).enabled) throw new ApiError(403, "CAPABILITY_OFF", "Period logging is unavailable for this profile.");
  const b = ctx.body;
  checkPeriodDate(b.date, u.today);
  const record: PeriodRecord = {
    id: randomUUID(), kind: b.kind, date: b.date, date_precision: b.precision, zone: zoneForDate(b.date, u.periods), revision: 1,
    flow: b.flow ?? null, observations: b.observations ?? {},
  };
  const lock = b.kind === "daily" ? [] : await prepareBoundaries(ctx, u, [], [record]);
  return commitPeriod(ctx, [...lock, { op: "insert", table: "cycle_events", row: record }], 201, { record });
});

// Existing records can still be deliberately deleted if profile visibility changes.
export const DELETE = route({ mutation: true }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const lock = await prepareBoundaries(ctx, u, (await periodRecords(ctx, { boundaries: true })).map((r) => r.id), []);
  return commitPeriod(ctx, [...lock, { op: "delete", table: "cycle_events", match: {} }, ...await periodCorrection(ctx)], 200, { deleted: true });
});
