import { z } from "zod";
import { ApiError, route } from "@/server/http";
import { loadAnswers } from "@/server/userdata";
import { staleDoctorReportOps } from "@/server/meals";

// FH-01 family history is no longer collected (v4.6 amendment, 9 Dec 2026; plan A13). An earlier
// answer stays in the export until the person removes it here or deletes the account. It is never
// read into a new report.
export const PUT = route({ body: z.unknown(), mutation: true, feature: "family_history" }, async () => {
  throw new ApiError(410, "NO_LONGER_COLLECTED", "Family history is no longer collected. You can remove an earlier answer.");
});

// Removes every stored FH-01 answer. Stored doctor reports that showed it are flagged and their
// share links revoked (plan B05).
export const DELETE = route({ mutation: true, feature: "family_history" }, async (ctx) => {
  const prior = (await loadAnswers(ctx.db, ctx.userId))["FH-01"];
  const { data } = await ctx.db.from("question_responses").select("id").eq("user_id", ctx.userId).eq("question_id", "FH-01").limit(1);
  if (!data?.length) return ctx.commit([], 204, null);
  return ctx.commit([
    { op: "delete", table: "question_responses", match: { question_id: "FH-01" } },
    ...(prior !== undefined && prior !== null ? await staleDoctorReportOps(ctx.db, ctx.userId) : []),
  ], 204, null);
});
