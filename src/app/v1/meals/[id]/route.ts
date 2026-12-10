import { z } from "zod";
import { ApiError, route } from "@/server/http";
import { loadUser, resolveTime } from "@/server/userdata";
import { ifMatch } from "@/server/schemas";
import { getMeal, mealItemRows, mealItemsInput, mealTimeInput, manualIngredients, manualIngredientRows, staleReportOps } from "@/server/meals";
import { catalogueDish, DISH_CATALOGUE_VERSION } from "@/lib/dish-catalogue";
import { DbError, type Op } from "@/server/db";

const body = z.strictObject({
  dish_text: z.string().trim().min(1).max(300).optional(),
  eaten: mealTimeInput.optional(),
  portion: z.enum(["small", "medium", "large", "not_sure"]).nullable().optional(),
  ingredient_edits: z.strictObject({ remove: z.array(z.uuid()).max(100), add: manualIngredients }).optional(),
  pace: z.enum(["slowly", "usual_pace", "quickly", "not_sure"]).nullable().optional(),
  origin: z.enum(["home", "restaurant_or_takeaway", "someone_else_s_home", "other", "not_sure"]).nullable().optional(),
  // Replaces the meal's whole item list, each item with its ingredient answers; null removes every item.
  items: mealItemsInput.nullable().optional(),
});

export const PATCH = route({ body, mutation: true, feature: "edit_delete" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const m = await getMeal(ctx.db, ctx.userId, ctx.params.id!);
  const rev = ifMatch(ctx.req);
  if (rev === null) throw new ApiError(422, "IF_MATCH_REQUIRED", "Send the record's revision in If-Match.");
  if (rev !== m.revision) throw new ApiError(409, "REVISION_CONFLICT", "This record changed somewhere else. Reload and try again.", { revision: m.revision });
  const set: Record<string, unknown> = { revision: m.revision + 1 };
  const b = ctx.body;
  if (b.dish_text !== undefined) {
    set.dish_text = b.dish_text;
    if (m.dish_text !== b.dish_text) Object.assign(set, { dish_catalogue_key: null, dish_catalogue_version: null });
  }
  const ingredients: Op[] = [];
  if (b.ingredient_edits) {
    if (ctx.plan !== "pro") throw new ApiError(403, "PLAN_REQUIRED", "Ingredient edits are part of Pro.");
    for (const id of new Set(b.ingredient_edits.remove)) {
      ingredients.push({ op: "delete", table: "meal_ingredients", match: { id, meal_id: m.id }, require: true });
    }
    for (const row of manualIngredientRows(m.id, b.ingredient_edits.add)) ingredients.push({ op: "insert", table: "meal_ingredients", row });
    if (ingredients.length) Object.assign(set, { saved_dish_version: null, saved_dish_id: null });
  }
  if (b.items !== undefined || b.ingredient_edits?.add.length) {
    // One set of ingredient answers per meal: for the whole meal or for each item, never both.
    const [{ data: oldItems, error: itemsError }, { data: rows, error: rowsError }] = await Promise.all([
      ctx.db.from("meal_items").select("id").eq("user_id", ctx.userId).eq("meal_id", m.id),
      ctx.db.from("meal_ingredients").select("id,item_id").eq("user_id", ctx.userId).eq("meal_id", m.id),
    ]);
    if (itemsError || rowsError) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load this meal’s items. Nothing was changed.");
    const removed = new Set(b.ingredient_edits?.remove ?? []);
    const wholeMeal = (rows ?? []).filter((r) => !r.item_id && !removed.has(r.id)).length + (b.ingredient_edits?.add.length ?? 0);
    const itemAnswers = b.items !== undefined
      ? (b.items ?? []).some((item) => item.manual_ingredients?.length)
      : (rows ?? []).some((r) => r.item_id && !removed.has(r.id));
    if (b.items?.some((item) => item.manual_ingredients !== undefined) && ctx.plan !== "pro") throw new ApiError(403, "PLAN_REQUIRED", "Ingredient answers are part of Pro.");
    if (itemAnswers && wholeMeal > 0) throw new ApiError(422, "INGREDIENTS_CONFLICT", "Record ingredients either for the whole meal or for each item.");
    if (b.items !== undefined) {
      for (const old of oldItems ?? []) ingredients.push({ op: "delete", table: "meal_items", match: { id: old.id, meal_id: m.id }, require: true });
      const next = mealItemRows(m.id, b.items ?? [], catalogueDish, DISH_CATALOGUE_VERSION);
      for (const row of next.itemRows) ingredients.push({ op: "insert", table: "meal_items", row });
      for (const row of next.ingredientRows) ingredients.push({ op: "insert", table: "meal_ingredients", row });
      if (next.ingredientRows.length) set.ai_check_status = "manual";
    }
  }
  if (b.portion !== undefined) set.portion = b.portion;
  if (b.pace !== undefined) set.pace = b.pace;
  if (b.origin !== undefined) set.origin = b.origin;
  if (b.eaten) {
    if (b.eaten.mode === "unknown") set.time_precision = "unknown";
    else {
      const t = resolveTime(b.eaten, u, ctx.now);
      Object.assign(set, { eaten_at: t.iso, zone: t.zone, offset_min: t.offset_min, time_precision: t.precision });
    }
  }
  const { analysisDate } = await import("@/lib/time");
  const stale = await staleReportOps(ctx.db, ctx.userId, analysisDate(Date.parse(m.eaten_at), u.periods), set.eaten_at ? analysisDate(Date.parse(set.eaten_at as string), u.periods) : "");
  try {
    return await ctx.commit(
      [{ op: "update", table: "meals", match: { id: m.id, revision: m.revision }, set, require: true }, ...ingredients, ...stale],
      200, { meal: { ...m, ...set } },
    );
  } catch (e) {
    if (e instanceof DbError && e.isNoMatch) throw new ApiError(409, "REVISION_CONFLICT", "This record changed somewhere else. Reload and try again.");
    throw e;
  }
});

// Deleting a meal removes it from every view and calculation; a stored report that used it is
// flagged for regeneration and its share link is revoked (test Q89).
export const DELETE = route({ mutation: true, feature: "edit_delete" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const m = await getMeal(ctx.db, ctx.userId, ctx.params.id!);
  const { analysisDate } = await import("@/lib/time");
  const stale = await staleReportOps(ctx.db, ctx.userId, analysisDate(Date.parse(m.eaten_at), u.periods));
  const { data: photos, error } = await ctx.db.from("meal_photos").select("path").eq("user_id", ctx.userId).eq("meal_id", m.id);
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t check this meal’s saved photos. Try again.");
  const paths = (photos ?? []).map((photo) => photo.path as string).filter((path) => path.startsWith(`${ctx.userId}/`));
  if (paths.length) {
    const result = await ctx.db.storage.from("meal-photos").remove(paths);
    if (result.error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t remove the saved photo. Try deleting the meal again.");
  }
  return ctx.commit([{ op: "delete", table: "meals", match: { id: m.id }, require: true }, ...stale], 204, null);
});
