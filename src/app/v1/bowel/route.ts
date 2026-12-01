import { randomUUID } from "node:crypto";
import { route } from "@/server/http";
import { loadUser, resolveTime } from "@/server/userdata";
import { bowelRecord } from "@/server/activity-records";

// Bowel log (Pro). Stored exactly as described; never labelled and never alerted on.
export const POST = route({ capability: "recording", body: bowelRecord, mutation: true, feature: "bowel_log" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const t = resolveTime(ctx.body.occurred, u, ctx.now);
  const id = randomUUID();
  const row = {
    id, occurred_at: t.iso, zone: t.zone, offset_min: t.offset_min, time_precision: t.precision,
    stool_type: ctx.body.stool_type ?? null, strain: ctx.body.strain ?? null, complete: ctx.body.complete ?? null,
  };
  return ctx.commit([{ op: "insert", table: "bowel_movements", row }], 201, { bowel_movement: row });
});
