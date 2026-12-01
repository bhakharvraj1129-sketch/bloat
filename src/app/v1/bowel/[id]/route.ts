import { ApiError, notFound, route } from "@/server/http";
import { loadUser, resolveTime } from "@/server/userdata";
import { staleReportOps } from "@/server/meals";
import { DbError } from "@/server/db";
import { ifMatch } from "@/server/schemas";
import { bowelRecord } from "@/server/activity-records";
import { analysisDate } from "@/lib/time";

// Deleting removes the record; stored reports that used it are flagged and their share links revoked.
export const DELETE = route({ mutation: true, feature: "bowel_log" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const { data } = await ctx.db.from("bowel_movements").select("id,occurred_at").eq("user_id", ctx.userId).eq("id", ctx.params.id!).maybeSingle();
  if (!data) notFound("Bowel record");
  const stale = await staleReportOps(ctx.db, ctx.userId, analysisDate(Date.parse(data!.occurred_at as string), u.periods));
  return ctx.commit([{ op: "delete", table: "bowel_movements", match: { id: data!.id }, require: true }, ...stale], 204, null);
});

export const PATCH = route({
  capability: "recording", mutation: true, feature: "bowel_log",
  body: bowelRecord.partial().refine((body) => Object.keys(body).length > 0),
}, async (ctx) => {
  const user = await loadUser(ctx.db, ctx.userId, ctx.now);
  const id = ctx.params.id!;
  const { data } = await ctx.db.from("bowel_movements").select("occurred_at,revision").eq("user_id", ctx.userId).eq("id", id).maybeSingle();
  if (!data) return notFound("Bowel record");
  const revision = ifMatch(ctx.req);
  if (revision === null) throw new ApiError(422, "IF_MATCH_REQUIRED", "Send the record’s revision in If-Match.");
  if (revision !== data.revision) throw new ApiError(409, "REVISION_CONFLICT", "This record changed. Reload this day and try again.");

  const { occurred, ...details } = ctx.body;
  const time = occurred ? resolveTime(occurred, user, ctx.now) : null;
  const set = {
    ...details, revision: revision + 1,
    ...(time ? { occurred_at: time.iso, zone: time.zone, offset_min: time.offset_min, time_precision: time.precision } : {}),
  };
  const dates = [data.occurred_at, time?.iso ?? data.occurred_at].map((value) => analysisDate(Date.parse(value), user.periods));
  const stale = await staleReportOps(ctx.db, ctx.userId, ...dates);
  try {
    return await ctx.commit([{ op: "update", table: "bowel_movements", match: { id, revision }, set, require: true }, ...stale], 200, { revision: set.revision });
  } catch (error) {
    if (error instanceof DbError && error.isNoMatch) throw new ApiError(409, "REVISION_CONFLICT", "This record changed. Reload this day and try again.");
    throw error;
  }
});
