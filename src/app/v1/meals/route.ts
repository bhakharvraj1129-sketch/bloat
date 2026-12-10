import { randomUUID } from "node:crypto";
import { z } from "zod";
import { ApiError, route } from "@/server/http";
import { loadUser, resolveTime } from "@/server/userdata";
import { DbError, type Op } from "@/server/db";
import { featureOff } from "@/server/availability";
import { catalogueDish, DISH_CATALOGUE_VERSION } from "@/lib/dish-catalogue";
import { checkStatusFor, foodGroupRows, foodGroupsField, ingredientOps, ingredientsBody, loadSuggestion, manualIngredientRows, manualIngredients, mealItemRows, mealItemsInput, mealTimeInput, recipeConfirmed, rememberDish } from "@/server/meals";

const body = z.strictObject({
  save_key: z.string().min(8).max(128),
  dish_text: z.string().trim().min(1).max(300),
  eaten: mealTimeInput,
  portion: z.enum(["small", "medium", "large", "not_sure"]).optional(),
  amount: z.strictObject({ count: z.number().positive().max(10000), unit: z.enum(["slices", "pieces", "cups", "bowls", "plates", "cans_or_bottles", "fl_oz", "ml"]) }).optional(),
  pace: z.enum(["slowly", "usual_pace", "quickly", "not_sure", "skip"]).optional(),
  origin: z.enum(["home", "restaurant_or_takeaway", "someone_else_s_home", "other", "not_sure", "skip"]).optional(),
  source: z.enum(["typed", "photo", "recent", "saved_dish"]).default("typed"),
  saved_dish_id: z.uuid().optional(),
  saved_dish_version: z.number().int().positive().optional(),
  catalogue_key: z.string().max(60).optional(),
  dish_entry_text: z.string().trim().min(1).max(300).optional(),
  manual_ingredients: manualIngredients.optional(),
  ...ingredientsBody,
  // Food groups marked by hand, without the ingredient check (D30). Not combined with the check's answers.
  food_groups: foodGroupsField.optional(),
  // Optional separate items, each with its own portion and preparation (and, on Pro, ingredients).
  items: mealItemsInput.optional(),
});

// Save a meal (plan A11). Meals always save: Free saves the basic fields; Pro adds ingredients.
// Whatever happened to the AI check, this route never fails because of it.
export const POST = route({ capability: "recording", body, mutation: true, feature: "meals_basic" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const b = ctx.body;
  const itemAnswers = (b.items ?? []).some((item) => item.manual_ingredients !== undefined);
  const wantsPro = itemAnswers || b.manual_ingredients !== undefined || b.mode !== undefined || b.ingredients !== undefined || b.food_groups !== undefined || b.save_as_dish !== undefined || b.saved_dish_id !== undefined || b.source === "photo" || b.source === "saved_dish";
  if (wantsPro && ctx.plan !== "pro") throw new ApiError(403, "PLAN_REQUIRED", "This is part of Bloat Buddy Pro.");
  // One set of ingredient answers per meal: either for the whole meal or for each item.
  if (itemAnswers && (b.manual_ingredients || b.mode || b.ingredients || b.saved_dish_id || b.food_groups || b.save_as_dish)) {
    throw new ApiError(422, "INGREDIENTS_CONFLICT", "Record ingredients either for the whole meal or for each item.");
  }
  if (b.food_groups && (b.mode !== undefined || b.ingredients !== undefined || b.saved_dish_id !== undefined || b.manual_ingredients !== undefined)) {
    throw new ApiError(422, "FOOD_GROUPS_CONFLICT", "Use either the ingredient check or food groups by hand for one meal.");
  }

  if (b.manual_ingredients && (b.mode || b.ingredients || b.saved_dish_id)) {
    throw new ApiError(422, "INGREDIENTS_CONFLICT", "Choose one set of ingredient answers for this serving.");
  }
  if (b.saved_dish_version && !b.saved_dish_id) throw new ApiError(422, "VALIDATION", "Choose a saved recipe for that version.");
  if ((b.saved_dish_id || b.save_as_dish) && featureOff("saved_dishes")) throw new ApiError(404, "NOT_AVAILABLE", "Saved recipes are unavailable.");
  if (b.source === "photo" && featureOff("meal_photos")) throw new ApiError(404, "NOT_AVAILABLE", "Photo checking is unavailable.");
  const catalogue = b.catalogue_key ? catalogueDish(b.catalogue_key) : undefined;
  if (b.catalogue_key && (!catalogue || catalogue.name !== b.dish_text)) throw new ApiError(422, "VALIDATION", "The chosen catalogue dish no longer matches the entry.");
  const { data: dup } = await ctx.db.from("meals").select("id").eq("user_id", ctx.userId).eq("save_key", b.save_key).maybeSingle();
  if (dup) throw new ApiError(409, "IDEMPOTENCY_KEY_REUSED", "This meal was already saved.", { meal_id: dup.id });

  const unknown = b.eaten.mode === "unknown";
  const t = resolveTime(b.eaten.mode === "unknown" ? { ...b.eaten, mode: "now" } : b.eaten, u, ctx.now);
  const id = randomUUID();
  const ops: Op[] = [];
  let status = ctx.plan === "pro" ? "not_requested" : "free_plan";
  let rows: Array<Record<string, unknown>> = [];
  let savedDishConfirmed = false;
  let savedDishId = b.saved_dish_id ?? null;
  let savedDishVersion: number | null = null;
  let rememberedId: string | null = null;

  if (ctx.plan === "pro") {
    if (b.saved_dish_id) {
      // A saved dish fills its ingredients in as saved (source saved_dish); they stay editable later.
      const { data: dish } = await ctx.db.from("saved_dishes").select("id,current_version").eq("user_id", ctx.userId).eq("id", b.saved_dish_id).eq("archived", false).maybeSingle();
      if (!dish) throw new ApiError(404, "NOT_FOUND", "Saved dish not found.");
      const version = b.saved_dish_version ?? dish.current_version;
      const { data: ver } = await ctx.db.from("saved_dish_versions").select("ingredients,confirmed").eq("user_id", ctx.userId).eq("dish_id", dish.id).eq("version", version).maybeSingle();
      if (!ver) throw new ApiError(404, "NOT_FOUND", "Saved recipe version not found.");
      savedDishVersion = version;
      const list = (ver?.ingredients ?? []) as Array<{ name: string; food_group: string; answer: string }>;
      savedDishConfirmed = !!ver?.confirmed;
      rows = list.map((i) => ({ meal_id: id, name: i.name, food_group: i.food_group, answer: i.answer, source: "saved_dish", ai_listed: false }));
      status = "checked";
    } else if (b.manual_ingredients) {
      rows = manualIngredientRows(id, b.manual_ingredients);
      status = rows.length ? "manual" : "not_requested";
    } else if (b.food_groups) {
      // Marked by hand: only the groups the person answered are stored; "manual" keeps every other group unknown.
      rows = foodGroupRows(id, b.food_groups);
      status = "manual";
    } else {
      const suggestion = await loadSuggestion(ctx.db, ctx.userId, b.save_key);
      const mode = b.mode ?? (b.ingredients ? "marked" : undefined);
      if (mode) {
        rows = ingredientOps(id, mode, b.ingredients ?? [], suggestion, false).rows;
        status = checkStatusFor(mode, suggestion, (b.ingredients ?? []).some((i) => i.kind === "added"));
      } else if (suggestion && ["paused", "limited", "failed"].includes(suggestion.status)) {
        // The AI was paused, limited or failing: the meal saves with ingredients unknown.
        status = suggestion.status;
      }
    }
  }

  if (b.save_as_dish && rows.length) {
    const dish = await rememberDish(ctx.db, ctx.userId, b.dish_text, b.save_as_dish, rows);
    rememberedId = savedDishId = dish.dishId;
    savedDishVersion = dish.version;
    savedDishConfirmed = recipeConfirmed(rows);
    ops.push(...dish.ops);
  }
  ops.push({
    op: "insert", table: "meals",
    row: {
      id, eaten_at: t.iso, zone: t.zone, offset_min: t.offset_min, time_precision: unknown ? "unknown" : t.precision, dish_text: b.dish_text,
      portion: b.portion ?? null, amount_count: b.amount?.count ?? null, amount_unit: b.amount?.unit ?? null,
      pace: b.pace && b.pace !== "skip" ? b.pace : null, origin: b.origin && b.origin !== "skip" ? b.origin : null,
      source: b.saved_dish_id ? "saved_dish" : b.source, saved_dish_id: savedDishId, saved_dish_version: savedDishVersion, saved_dish_confirmed: savedDishConfirmed,
      dish_catalogue_key: catalogue?.key ?? null, dish_catalogue_version: catalogue ? DISH_CATALOGUE_VERSION : null, dish_entry_text: b.dish_entry_text ?? null,
      ai_check_status: status, save_key: b.save_key,
    },
  });
  if (b.source === "photo") {
    const path = `${ctx.userId}/${b.save_key}.jpg`;
    ops.push({ op: "update", table: "meal_photos", match: { path }, set: { meal_id: id } });
  }
  for (const row of rows) ops.push({ op: "insert", table: "meal_ingredients", row });
  const items = b.items ? mealItemRows(id, b.items, catalogueDish, DISH_CATALOGUE_VERSION) : { itemRows: [], ingredientRows: [] };
  for (const row of items.itemRows) ops.push({ op: "insert", table: "meal_items", row });
  for (const row of items.ingredientRows) ops.push({ op: "insert", table: "meal_ingredients", row });
  if (items.ingredientRows.length && ctx.plan === "pro") status = "manual";

  ops.push({ op: "insert", table: "product_events", row: { name: "meal_saved", props: { plan: ctx.plan, with_ingredients: rows.length + items.ingredientRows.length > 0 } } });

  try { return await ctx.commit(ops, 201, {
    meal: { id, eaten_at: t.iso, dish_text: b.dish_text, ai_check_status: status, revision: 1 },
    ingredients: [...rows, ...items.ingredientRows].map((r) => ({ name: r.name, food_group: r.food_group, answer: r.answer, source: r.source, item_id: r.item_id ?? null })),
    items: items.itemRows.map((r) => ({ id: r.id, position: r.position, name: r.name, portion: r.portion, preparation: r.preparation })),
    saved_dish_id: rememberedId,
  }); } catch (error) {
    if (error instanceof DbError && error.isNoMatch) throw new ApiError(409, "REVISION_CONFLICT", "The usual recipe changed. Reopen it before saving a new version.");
    throw error;
  }
});
