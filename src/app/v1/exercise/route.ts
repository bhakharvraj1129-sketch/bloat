import { randomUUID } from "node:crypto";
import { z } from "zod";
import { route } from "@/server/http";
import { loadUser, resolveTime } from "@/server/userdata";
import { exerciseMealOffsets, exerciseRecord } from "@/server/activity-records";

const body = exerciseRecord.extend({
  before_score: z.number().int().min(0).max(10).optional(),
  after_score: z.number().int().min(0).max(10).optional(),
});

// Exercise log (Pro). Minutes from the last meal and to the next are calculated from logged meals.
export const POST = route({ capability: "recording", body, mutation: true, feature: "exercise_log" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const b = ctx.body;
  const t = resolveTime(b.started, u, ctx.now);
  const id = randomUUID();
  const row = {
    id, type: b.type, started_at: t.iso, zone: t.zone, offset_min: t.offset_min, time_precision: t.precision, minutes: b.minutes,
    intensity: b.intensity ?? null, meal_relation: b.meal_relation ?? null,
    ...(await exerciseMealOffsets(ctx.db, ctx.userId, t.iso, b.minutes)),
  };
  const ops = [{ op: "insert" as const, table: "exercise_records", row }];
  const extra = b.before_score !== undefined || b.after_score !== undefined
    ? [{ op: "insert" as const, table: "activity_responses", row: { ref_kind: "exercise", ref_id: b.type, date: u.today, before_score: b.before_score ?? null, after_score: b.after_score ?? null } }]
    : [];
  return ctx.commit([...ops, ...extra], 201, { exercise: row });
});
