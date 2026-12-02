import { ApiError, ok, route } from "@/server/http";

// Only the owner can see share metadata. A link's secret is shown once, when it is made.
export const GET = route({}, async (ctx) => {
  const { data, error } = await ctx.db.from("report_shares")
    .select("id,report_id,recipient,purpose,expires_at")
    .eq("user_id", ctx.userId)
    .is("revoked_at", null)
    .gt("expires_at", new Date(ctx.now).toISOString())
    .order("expires_at", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load shared links. Try again.");
  return ok({ shares: data ?? [] });
});
