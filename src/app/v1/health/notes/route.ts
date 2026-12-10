import { z } from "zod";
import { ApiError, route } from "@/server/http";
import { staleDoctorReportOps } from "@/server/meals";

// Optional notes about health background, in the person's own words (v4.6 amendment). Shown only to
// them and, if they include Health background, in their doctor report. Never analysed or sent to AI.
// null removes the note. Changing an earlier note flags stored doctor reports (plan B05).
export const PUT = route({ body: z.strictObject({ note: z.string().trim().min(1).max(500).nullable() }), mutation: true, feature: "health_background" }, async (ctx) => {
  const { data: prior, error } = await ctx.db.from("health_notes").select("note,revision").eq("user_id", ctx.userId).maybeSingle();
  // A failed read must never look like "no note yet": stored doctor reports would then not be flagged.
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load your note. Nothing was changed.");
  const note = ctx.body.note;
  if ((prior?.note ?? null) === note) return ctx.commit([], 200, { note });
  const stale = prior ? await staleDoctorReportOps(ctx.db, ctx.userId) : [];
  if (note === null) return ctx.commit([{ op: "delete", table: "health_notes", match: {} }, ...stale], 200, { note: null });
  return ctx.commit([
    { op: "upsert", table: "health_notes", row: { note, revision: (prior?.revision ?? 0) + 1, updated_at: new Date(ctx.now).toISOString() }, conflict: ["user_id"] },
    ...stale,
  ], 200, { note });
});
