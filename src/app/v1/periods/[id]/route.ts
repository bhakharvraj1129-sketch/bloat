import { ApiError, notFound, route, type Ctx } from "@/server/http";
import { checkPeriodDate, commitPeriod, periodCorrection, periodInput, periodOptions, prepareBoundaries } from "@/server/periods";
import { zoneForDate } from "@/lib/time";
import { ifMatch } from "@/server/schemas";
import { loadUser } from "@/server/userdata";
import { PERIOD_OBSERVATIONS_RETIRED, type PeriodRecord } from "@/lib/domain/periods";

async function currentPeriod(ctx: Ctx<unknown>): Promise<PeriodRecord> {
  const { data, error } = await ctx.db.from("cycle_events").select("id,kind,date,date_precision,revision,zone,flow,observations")
    .eq("user_id", ctx.userId).eq("id", ctx.params.id!).maybeSingle();
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load that period record.");
  if (!data) notFound("Period record");
  const record = data as PeriodRecord;
  if (ifMatch(ctx.req) !== record.revision) throw new ApiError(409, "REVISION_CONFLICT", "This entry changed. Reload it before saving.");
  return record;
}

export const PATCH = route({ feature: "cycle_logging", body: periodInput, mutation: true }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  if (!(await periodOptions(ctx)).enabled) throw new ApiError(403, "CAPABILITY_OFF", "Period editing is unavailable for this profile.");
  const current = await currentPeriod(ctx);
  const { kind, date, precision, flow, observations } = ctx.body;
  checkPeriodDate(date, u.today);
  if (kind !== current.kind) throw new ApiError(422, "VALIDATION", "Add a separate entry to change the type of record.");
  // Answers to questions no longer asked (low mood, low energy) are carried over unchanged, never dropped.
  const kept = Object.fromEntries(Object.entries(current.observations ?? {}).filter(([k]) => k in PERIOD_OBSERVATIONS_RETIRED));
  const set = { date, date_precision: precision, zone: date === current.date ? current.zone : zoneForDate(date, u.periods), flow: flow ?? null, observations: { ...kept, ...(observations ?? {}) }, revision: current.revision + 1 };
  const boundary = kind !== "daily";
  const lock = boundary ? await prepareBoundaries(ctx, u, [current.id], [{ ...current, ...set }]) : [];
  return commitPeriod(ctx, [
    ...lock,
    { op: "update", table: "cycle_events", match: { id: current.id, revision: current.revision }, set, require: true },
    ...boundary ? await periodCorrection(ctx, current.date, date) : [],
  ], 200, { record: { ...current, ...set } });
});

export const DELETE = route({ mutation: true }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const current = await currentPeriod(ctx);
  const boundary = current.kind !== "daily";
  const lock = boundary ? await prepareBoundaries(ctx, u, [current.id], []) : [];
  return commitPeriod(ctx, [
    ...lock,
    { op: "delete", table: "cycle_events", match: { id: current.id, revision: current.revision }, require: true },
    ...boundary ? await periodCorrection(ctx) : [],
  ], 200, { deleted: true });
});
