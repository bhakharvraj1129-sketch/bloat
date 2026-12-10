import { z } from "zod";
import { route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import { getEpisode, warningOps } from "@/server/episodes";
import { safetyNote } from "@/lib/wording";

// Warning signs are free for everyone. Nothing pauses. D47: the answer carries the same fixed safety
// note whatever was chosen; no urgency level is worked out from the signs.
export const POST = route({ body: z.strictObject({ codes: z.array(z.string()).min(1).max(10) }), mutation: true, feature: "warning_signs" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const e = await getEpisode(ctx.db, ctx.userId, ctx.params.id!);
  return ctx.commit(warningOps(e.id, ctx.body.codes), 200, { episode_id: e.id, safety: safetyNote(u.profile.residence_country) });
});
