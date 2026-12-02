import { z } from "zod";
import { LAG_WINDOWS } from "@/lib/domain/meal-lag";
import { FOOD_TAG_IDS } from "@/lib/registry";
import { ApiError, ok, route } from "@/server/http";
import { mealTiming } from "@/server/meal-lag";
import { exploratoryPatternsOn } from "@/server/availability";
import { normalizeRecordedIngredient } from "@/lib/food-keywords";

const input = z.object({
  days: z.enum(["30", "60", "90"]).default("90"),
  window: z.enum(["0", "1", "2", "3", "4"]).default("0"),
  kind: z.enum(["ingredient", "group"]),
  value: z.string().trim().min(1).max(60),
  portion: z.enum(["small", "medium", "large"]).nullable(),
  dish: z.uuid().nullable(),
  version: z.coerce.number().int().min(1).nullable(),
  context: z.enum(["period", "bowel"]).nullable(),
}).refine((arg) => Boolean(arg.dish) === (arg.version !== null));

export const GET = route({ feature: "pattern_report" }, async (ctx) => {
  if (!exploratoryPatternsOn()) throw new ApiError(404, "NOT_AVAILABLE", "Meal timing comparisons are unavailable.");
  const q = new URL(ctx.req.url).searchParams;
  const parsed = input.safeParse({
    days: q.get("days") ?? undefined, window: q.get("window") ?? undefined,
    kind: q.get("kind"), value: q.get("value"), portion: q.get("portion"),
    dish: q.get("dish"), version: q.get("version"), context: q.get("context"),
  });
  if (!parsed.success || (parsed.data.kind === "group" && !FOOD_TAG_IDS.includes(parsed.data.value))) {
    throw new ApiError(422, "VALIDATION", "Choose an ingredient or a food group, and a valid comparison window.");
  }
  const p = parsed.data;
  return ok(await mealTiming(ctx, {
    ...p, days: Number(p.days), window: LAG_WINDOWS[Number(p.window)]!,
    value: p.kind === "ingredient" ? normalizeRecordedIngredient(p.value) : p.value,
  }));
});
