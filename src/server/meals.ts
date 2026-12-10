import "server-only";
import { timeInput } from "./schemas";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Db } from "./supabase";
import { ApiError, notFound } from "./http";
import type { Op } from "./db";
import { deriveGroup, normalizeRecordedIngredient } from "@/lib/food-keywords";
import { FOOD_TAG_IDS, tagLabel } from "@/lib/registry";
import type { CheckItem } from "./ai/check";
import { PROMPT_VERSION } from "./ai/types";
import type { Meal } from "@/lib/domain/types";

export const ingredientInput = z.strictObject({
  name: z.string().trim().min(1).max(60),
  // ML-03: Had / Didn't have / Not sure. An untouched item arrives as not_sure.
  answer: z.enum(["had", "didnt_have", "not_sure"]),
  kind: z.enum(["listed", "added"]),
});

export const ingredientsBody = {
  // marked = ML-03 answers; dont_know = ML-10; assume_usual = ML-11
  mode: z.enum(["marked", "dont_know", "assume_usual"]).optional(),
  ingredients: z.array(ingredientInput).max(30).optional(),
  save_as_dish: z.strictObject({ place: z.string().trim().max(80).optional(), replace: z.uuid().optional(), revision: z.number().int().positive().optional() }).refine((r) => Boolean(r.replace) === Boolean(r.revision)).optional(),
};

/**
 * Food groups marked by hand (D30, owner's 30 Nov 2026 message): one answer per food group, chosen by the
 * person, with no AI involved. A group left out stays unknown: it is never stored as "didn't have".
 */
export const foodGroupInput = z.strictObject({
  food_group: z.enum(FOOD_TAG_IDS as [string, ...string[]]),
  answer: z.enum(["had", "didnt_have", "not_sure"]),
});
export const foodGroupsField = z.array(foodGroupInput).min(1).max(12)
  .refine((g) => new Set(g.map((x) => x.food_group)).size === g.length, { message: "Each food group can be answered once." });

/** Rows for hand-marked food groups. Named after the group, so they can be told apart and replaced. */
export function foodGroupRows(mealId: string, groups: Array<z.infer<typeof foodGroupInput>>) {
  return groups.map((g) => ({ meal_id: mealId, name: tagLabel(g.food_group), food_group: g.food_group, answer: g.answer, source: "user_added", source_label: null, ai_listed: false }));
}
export const MANUAL_GROUP_NAMES = FOOD_TAG_IDS.map((t) => tagLabel(t));

export async function getMeal(db: Db, userId: string, id: string): Promise<Meal> {
  const { data } = await db.from("meals").select("*").eq("user_id", userId).eq("id", id).maybeSingle();
  if (!data) notFound("Meal");
  return data as Meal;
}

export type Suggestion = { status: string; model: string | null; promptVersion?: string | null; items: CheckItem[] } | null;

export async function loadSuggestion(db: Db, userId: string, saveKey: string): Promise<Suggestion> {
  const { data } = await db.from("food_suggestions").select("status,model,prompt_version,output").eq("user_id", userId).eq("save_key", saveKey);
  if (!data || !data.length) return null;
  const items = data.flatMap((d) => ((d.output as { items?: CheckItem[] } | null)?.items ?? []));
  const okRow = data.find((d) => d.status === "ok") ?? data[0]!;
  return { status: okRow.status as string, model: okRow.model as string | null, promptVersion: okRow.prompt_version, items };
}

/**
 * Turn the user's answers into ingredient rows using the plan's answer mapping (A11). Listed items
 * must come from the stored AI result for this save key; the food group is always derived by the
 * server, and anything the client says about groups is ignored.
 */
export function ingredientOps(
  mealId: string, mode: "marked" | "dont_know" | "assume_usual",
  inputs: Array<z.infer<typeof ingredientInput>>, suggestion: Suggestion, recalled: boolean,
): { ops: Op[]; rows: Array<Record<string, unknown>> } {
  const listed = new Map((suggestion?.items ?? []).map((i) => [i.name.toLowerCase(), i]));
  const rows: Array<Record<string, unknown>> = [];
  const seen = new Set<string>();
  const push = (r: Record<string, unknown>) => {
    const key = String(r.name).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    rows.push({ meal_id: mealId, ...r });
  };

  if (mode === "dont_know" || mode === "assume_usual") {
    for (const it of listed.values()) {
      push({
        name: it.name, food_group: it.food_group, ai_listed: true, source_label: it.source_label,
        answer: mode === "dont_know" ? "unknown" : "had", source: mode === "dont_know" ? "dont_know" : "guess",
        model_version: suggestion?.model ?? null, prompt_version: suggestion?.promptVersion ?? PROMPT_VERSION,
      });
    }
  }
  for (const input of inputs) {
    const name = input.name.toLowerCase();
    if (input.kind === "listed") {
      if (mode !== "marked") continue;
      const it = listed.get(name);
      if (!it) throw new ApiError(422, "NOT_IN_SUGGESTION", "That ingredient was not in the list for this meal.");
      push({
        name: it.name, food_group: it.food_group, ai_listed: true, source_label: it.source_label,
        answer: input.answer, source: recalled ? "recalled" : "ai_confirmed",
        model_version: suggestion?.model ?? null, prompt_version: suggestion?.promptVersion ?? PROMPT_VERSION,
      });
    } else {
      // ML-09: an added ingredient keeps the person’s explicit answer; the server maps its group.
      push({ name, food_group: deriveGroup(name), ai_listed: false, source_label: null, answer: input.answer, source: recalled ? "recalled" : "user_added" });
    }
  }
  if (mode === "marked") {
    // Any listed item the client left out is untouched: Not sure, never Didn't have.
    for (const it of listed.values()) {
      push({
        name: it.name, food_group: it.food_group, ai_listed: true, source_label: it.source_label,
        answer: "not_sure", source: recalled ? "recalled" : "ai_confirmed",
        model_version: suggestion?.model ?? null, prompt_version: suggestion?.promptVersion ?? PROMPT_VERSION,
      });
    }
  }
  return { ops: rows.map((row) => ({ op: "insert" as const, table: "meal_ingredients", row })), rows };
}

export function checkStatusFor(mode: "marked" | "dont_know" | "assume_usual" | undefined, suggestion: Suggestion, hasAdded: boolean, recalled = false): string {
  if (mode === "dont_know") return "dont_know";
  if (suggestion && (suggestion.status === "ok" || suggestion.status === "abstained")) {
    if (suggestion.status === "ok" && mode) return recalled ? "recalled" : "checked";
    return hasAdded ? "manual" : "abstained";
  }
  if (hasAdded) return "manual";
  if (suggestion) return suggestion.status === "paused" ? "paused" : suggestion.status === "limited" ? "limited" : "failed";
  return "not_requested";
}

export async function hasAiConsent(db: Db, userId: string): Promise<boolean> {
  const { data } = await db.from("consents").select("granted_at,withdrawn_at,created_at").eq("user_id", userId).eq("type", "ai_meal").order("created_at", { ascending: false }).limit(1);
  const last = data?.[0];
  return !!last && !!last.granted_at && !last.withdrawn_at;
}


/**
 * A record was deleted or corrected (plan B05, "Record deleted or corrected: recompute; flag dependent
 * reports; revoke shares"): stored reports whose range overlaps the days it touched become stale and
 * their share links are revoked. Used by every delete and correction, not only meals.
 */
export async function staleReportOps(db: Db, userId: string, ...dates: string[]): Promise<Op[]> {
  const days = dates.filter(Boolean).sort();
  if (!days.length) return [];
  const { data } = await db.from("reports").select("id").eq("user_id", userId).lte("range_from", days[days.length - 1]!).gte("range_to", days[0]!).eq("stale", false);
  const at = new Date().toISOString();
  return (data ?? []).flatMap((r) => [
    { op: "update" as const, table: "reports", match: { id: r.id }, set: { stale: true } },
    { op: "update" as const, table: "report_shares", match: { report_id: r.id }, set: { revoked_at: at } },
  ]);
}

/**
 * A record without a date that the doctor report shows (medicines, health background, family history,
 * tests, optional context answers) was deleted or corrected: every stored doctor report is flagged
 * and its share links revoked (plan B05). Adding new information does not flag anything.
 */
export async function staleDoctorReportOps(db: Db, userId: string): Promise<Op[]> {
  const { data } = await db.from("reports").select("id").eq("user_id", userId).eq("kind", "doctor").eq("stale", false);
  const at = new Date().toISOString();
  return (data ?? []).flatMap((r) => [
    { op: "update" as const, table: "reports", match: { id: r.id }, set: { stale: true } },
    { op: "update" as const, table: "report_shares", match: { report_id: r.id }, set: { revoked_at: at } },
  ]);
}

/**
 * ML-12: keep a meal's ingredients as one of the person's dishes for one-tap reuse. A dish built from
 * guesses or unknowns is stored as not confirmed, so it never creates absence evidence.
 */
export function saveDishOps(name: string, place: string | undefined, rows: Array<Record<string, unknown>>): { dishId: string; ops: Op[] } {
  const dishId = randomUUID();
  const confirmed = recipeConfirmed(rows);
  return {
    dishId,
    ops: [
      { op: "insert", table: "saved_dishes", row: { id: dishId, name, place: place ?? null, current_version: 1 } },
      { op: "insert", table: "saved_dish_versions", row: { dish_id: dishId, version: 1, confirmed, ingredients: recipeSnapshot(rows) } },
    ],
  };
}

export const mealTimeInput = z.union([timeInput, z.strictObject({ mode: z.literal("unknown"), zone: z.string().max(64).optional() })]);

export const manualIngredient = z.strictObject({
  name: z.string().trim().min(1).max(60),
  answer: z.enum(["had", "didnt_have", "not_sure"]),
});
export const manualIngredients = z.array(manualIngredient).max(30)
  .refine((items) => new Set(items.map(({ name }) => normalizeRecordedIngredient(name))).size === items.length, { message: "Add each ingredient only once." });

// Several items in one meal (brief of 10 Dec 2026, section 6c). Name, portion and preparation are
// basic recording (Free); ingredient answers for an item are Pro, like the meal's own ingredients.
export const PREPARATION = ["raw", "boiled", "steamed", "baked", "roasted", "grilled", "fried", "other", "not_sure"] as const;
export const MAX_ITEMS = 12;
export const mealItemInput = z.strictObject({
  name: z.string().trim().min(1).max(120),
  portion: z.enum(["small", "medium", "large", "not_sure"]).optional(),
  // Empty or left out: not answered. "Not sure" is an answer of its own and stands alone.
  preparation: z.array(z.enum(PREPARATION)).max(PREPARATION.length).optional()
    .refine((list) => !list || new Set(list).size === list.length, { message: "Choose each way of making it once." })
    .refine((list) => !list || !list.includes("not_sure") || list.length === 1, { message: "Not sure stands on its own." }),
  catalogue_key: z.string().max(60).optional(),
  manual_ingredients: manualIngredients.optional(),
});
export const mealItemsInput = z.array(mealItemInput).min(1).max(MAX_ITEMS);
export type MealItemInput = z.infer<typeof mealItemInput>;

/** Rows for meal_items and the ingredient rows of each item, all new. */
/** `catalogue` finds a chosen name in Bloat Buddy's dish list or the FoodData Central list, with the version to store. */
export function mealItemRows(mealId: string, items: MealItemInput[], catalogue: (key: string) => { key: string; name: string; version: string } | undefined) {
  const itemRows: Array<Record<string, unknown>> = [];
  const ingredientRows: Array<Record<string, unknown>> = [];
  items.forEach((item, index) => {
    const id = randomUUID();
    const match = item.catalogue_key ? catalogue(item.catalogue_key) : undefined;
    if (item.catalogue_key && (!match || match.name !== item.name)) throw new ApiError(422, "VALIDATION", "A chosen catalogue dish no longer matches its item.");
    itemRows.push({
      id, meal_id: mealId, position: index + 1, name: item.name, portion: item.portion ?? null, preparation: item.preparation ?? [],
      catalogue_key: match?.key ?? null, catalogue_version: match?.version ?? null,
    });
    for (const row of manualIngredientRows(mealId, item.manual_ingredients ?? [])) ingredientRows.push({ ...row, item_id: id });
  });
  return { itemRows, ingredientRows };
}

/** Stops whole-meal ingredient answers being added to a meal whose answers were given per item. */
export async function refuseIfItemAnswers(db: Db, userId: string, mealId: string) {
  const { data, error } = await db.from("meal_ingredients").select("id").eq("user_id", userId).eq("meal_id", mealId).not("item_id", "is", null).limit(1);
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load this meal’s items. Nothing was changed.");
  if (data?.length) throw new ApiError(422, "INGREDIENTS_CONFLICT", "This meal’s ingredients were recorded for each item. Change them on the item.");
}

export function manualIngredientRows(mealId: string, inputs: z.infer<typeof manualIngredients>) {
  return inputs.map(({ name, answer }) => ({
    meal_id: mealId, name, answer, food_group: deriveGroup(name), source: "user_added", ai_listed: false, source_label: null,
  }));
}

export async function rememberDish(db: Db, userId: string, name: string, choice: { place?: string; replace?: string; revision?: number }, rows: Array<Record<string, unknown>>) {
  if (!choice.replace) {
    const saved = saveDishOps(name, choice.place, rows);
    return { ...saved, version: 1 };
  }
  const { data, error } = await db.from("saved_dishes").select("id,current_version").eq("user_id", userId)
    .eq("id", choice.replace).eq("archived", false).maybeSingle();
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t read the saved recipe. Try again.");
  if (!data) notFound("Saved recipe");
  if (data!.current_version !== choice.revision) throw new ApiError(409, "REVISION_CONFLICT", "This saved recipe changed. Reopen it before replacing the usual version.");
  const version = data!.current_version + 1;
  const dishId = data!.id as string;
  const ops: Op[] = [
    { op: "update", table: "saved_dishes", match: { id: dishId, current_version: choice.revision! }, set: { current_version: version }, require: true },
    { op: "insert", table: "saved_dish_versions", row: { dish_id: dishId, version, confirmed: recipeConfirmed(rows), ingredients: recipeSnapshot(rows) } },
  ];
  return { dishId, version, ops };
}

export function recipeConfirmed(rows: Array<Record<string, unknown>>) {
  return rows.length > 0 && rows.every((r) => ["ai_confirmed", "user_added", "saved_dish", "recalled"].includes(String(r.source)) && r.answer !== "unknown");
}

function recipeSnapshot(rows: Array<Record<string, unknown>>) {
  return rows.map((r) => ({ name: r.name, food_group: r.food_group, answer: r.answer }));
}
