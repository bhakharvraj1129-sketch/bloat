import { z } from "zod";
import { ApiError, route } from "@/server/http";
import { ifMatch } from "@/server/schemas";
import { featureOff } from "@/server/availability";
import { analysisDate } from "@/lib/time";
import { loadUser } from "@/server/userdata";
import { checkStatusFor, getMeal, ingredientOps, ingredientsBody, loadSuggestion, refuseIfItemAnswers, rememberDish, recipeConfirmed, staleReportOps } from "@/server/meals";
import { DbError, type Op } from "@/server/db";

const body = z.strictObject({ ...ingredientsBody, recalled: z.boolean().optional() });

// Replace a meal's ingredient answers (Pro). Also used by the recalled check after upgrading.
export const PUT = route({ body, mutation: true, feature: "ai_ingredient_check" }, async (ctx) => {
  const m = await getMeal(ctx.db, ctx.userId, ctx.params.id!);
  const revision = ifMatch(ctx.req);
  if (revision !== null && revision !== m.revision) throw new ApiError(409, "REVISION_CONFLICT", "This meal changed. Reopen it before saving.");
  // This replaces every answer of the meal, so it cannot run over answers given per item.
  await refuseIfItemAnswers(ctx.db, ctx.userId, m.id);
  const b = ctx.body;
  const user = await loadUser(ctx.db, ctx.userId, ctx.now);
  const stale = await staleReportOps(ctx.db, ctx.userId, analysisDate(Date.parse(m.eaten_at), user.periods));
  const mode = b.mode ?? "marked";
  const recalled = !!b.recalled;
  if (recalled && m.ai_check_status !== "free_plan" && m.ai_check_status !== "recalled") {
    throw new ApiError(422, "NOT_RECALLABLE", "Only meals saved on the Free plan can be filled in afterwards.");
  }
  const suggestion = await loadSuggestion(ctx.db, ctx.userId, m.save_key ?? "");
  const built = ingredientOps(m.id, mode, b.ingredients ?? [], suggestion, recalled);
  const status = checkStatusFor(mode, suggestion, (b.ingredients ?? []).some((i) => i.kind === "added"), recalled);
  const set: Record<string, unknown> = { ai_check_status: status, revision: m.revision + 1, saved_dish_id: null, saved_dish_version: null, saved_dish_confirmed: false };
  const ops: Op[] = [];
  let dishId: string | null = null;
  if (b.save_as_dish && built.rows.length) {
    if (featureOff("saved_dishes")) throw new ApiError(404, "NOT_AVAILABLE", "Saved recipes are unavailable.");
    const dish = await rememberDish(ctx.db, ctx.userId, m.dish_text, b.save_as_dish, built.rows);
    dishId = dish.dishId;
    Object.assign(set, { saved_dish_id: dishId, saved_dish_version: dish.version, saved_dish_confirmed: recipeConfirmed(built.rows) });
    ops.push(...dish.ops);
  }
  ops.push(
    { op: "update", table: "meals", match: { id: m.id, revision: m.revision }, set, require: true },
    { op: "delete", table: "meal_ingredients", match: { meal_id: m.id } },
    ...built.ops, ...stale,
  );
  try {
    return await ctx.commit(ops, 200, {
      meal_id: m.id, ai_check_status: status, saved_dish_id: dishId, revision: m.revision + 1,
      ingredients: built.rows.map((r) => ({ name: r.name, food_group: r.food_group, answer: r.answer, source: r.source })),
    });
  } catch (error) {
    if (error instanceof DbError && error.isNoMatch) throw new ApiError(409, "REVISION_CONFLICT", "This meal or recipe changed. Reopen it before saving.");
    throw error;
  }
});
