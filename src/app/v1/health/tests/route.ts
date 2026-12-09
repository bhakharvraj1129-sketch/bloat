import { staleDoctorReportOps } from "@/server/meals";
import { z } from "zod";
import { ApiError, notFound, route } from "@/server/http";

// HC-04 tests are no longer collected (v4.6 amendment, 9 Dec 2026). Earlier entries stay in the
// export until the person removes them here or deletes the account. They are never read into a new report.
export const POST = route({ body: z.unknown(), mutation: true, feature: "health_background" }, async () => {
  throw new ApiError(410, "NO_LONGER_COLLECTED", "Tests are no longer collected. You can remove earlier entries, or add a note instead.");
});

export const DELETE = route({ mutation: true, feature: "health_background" }, async (ctx) => {
  const id = new URL(ctx.req.url).searchParams.get("id") ?? "";
  const { data } = await ctx.db.from("health_tests").select("id").eq("user_id", ctx.userId).eq("id", id).maybeSingle();
  if (!data) notFound("Test");
  // A deleted test also flags stored doctor reports and revokes their share links (plan B05).
  return ctx.commit([{ op: "delete", table: "health_tests", match: { id: data!.id }, require: true }, ...(await staleDoctorReportOps(ctx.db, ctx.userId))], 204, null);
});
