import { randomUUID } from "node:crypto";
import { route } from "@/server/http";
import { loadUser, resolveTime } from "@/server/userdata";
import { BOWEL_SCALE, bowelRecord } from "@/server/activity-records";

// Bowel log (Pro). Stored exactly as described; never labelled and never alerted on. New entries use
// the consistency scale (scale 2); earlier entries keep the scale they were made with.
export const POST = route({ capability: "recording", body: bowelRecord, mutation: true, feature: "bowel_log" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const t = resolveTime(ctx.body.occurred, u, ctx.now);
  const id = randomUUID();
  const row = {
    id, occurred_at: t.iso, zone: t.zone, offset_min: t.offset_min, time_precision: t.precision,
    scale_version: BOWEL_SCALE, stool_type: null, consistency: ctx.body.consistency ?? null,
    urgency: ctx.body.urgency ?? null, relief_after: ctx.body.relief_after ?? null,
    strain: ctx.body.strain ?? null, complete: ctx.body.complete ?? null,
  };
  return ctx.commit([{ op: "insert", table: "bowel_movements", row }], 201, { bowel_movement: row });
});
