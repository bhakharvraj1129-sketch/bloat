import { createHash } from "node:crypto";
import { z } from "zod";
import { ApiError, ok, route } from "@/server/http";
import { typedReviewOn } from "@/server/availability";
import { loadUser } from "@/server/userdata";
import { hasAiConsent } from "@/server/meals";
import { runCheck } from "@/server/ai/check";
import { env } from "@/server/env";
import { reviewedIngredient } from "@/lib/reviewed-ingredients";
import { normalizeRecordedIngredient } from "@/lib/food-keywords";

const body = z.strictObject({ name: z.string().trim().min(1).max(60) });

export const POST = route({ body, feature: "ai_ingredient_check", capability: "recording" }, async (ctx) => {
  if (!typedReviewOn()) throw new ApiError(404, "NOT_AVAILABLE", "Typed ingredient review is unavailable.");
  if (!(await hasAiConsent(ctx.db, ctx.userId))) throw new ApiError(403, "CONSENT_REQUIRED", "Agree to the AI ingredient check first.");
  const direct = reviewedIngredient(ctx.body.name);
  if (direct) return ok({ match: direct });
  const user = await loadUser(ctx.db, ctx.userId, ctx.now);
  const hash = createHash("sha256").update(`${env.aiProvider}:${env.aiModel}:${normalizeRecordedIngredient(ctx.body.name)}`).digest("hex");
  const result = await runCheck(ctx.db, ctx.userId, user.today, "ingredient-v2-" + hash,
    "FOOD_GROUP_INGREDIENT_LIST", { dish_text: ctx.body.name, review: "single_ingredient" });
  const candidate = result.items.length === 1 && result.items[0]?.confidence === "high" ? result.items[0].name : null;
  return ok({ match: candidate ? reviewedIngredient(candidate) ?? null : null });
});
