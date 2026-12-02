import { randomUUID } from "node:crypto";
import { z } from "zod";
import { ApiError, ok, route } from "@/server/http";
import { deriveGroup } from "@/lib/food-keywords";

const ingredient = z.strictObject({ name: z.string().trim().min(1).max(60), answer: z.enum(["had", "didnt_have", "not_sure"]) });
const body = z.strictObject({
  name: z.string().trim().min(1).max(300),
  place: z.string().trim().max(80).optional(),
  ingredients: z.array(ingredient).max(30),
});

export const GET = route({ feature: "saved_dishes" }, async (ctx) => {
  const { data: dishes, error } = await ctx.db.from("saved_dishes").select("*").eq("user_id", ctx.userId).eq("archived", false).order("created_at", { ascending: false }).limit(100);
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t read saved recipes.");
  if (!dishes?.length) return ok({ dishes: [] });
  const history = new URL(ctx.req.url).searchParams.get("versions") === "1";
  const { data, error: versionError } = await ctx.db.from("saved_dish_versions").select("dish_id,version,ingredients,confirmed")
    .eq("user_id", ctx.userId).in("dish_id", dishes.map((d) => d.id)).order("version", { ascending: false });
  if (versionError) throw new ApiError(503, "UNAVAILABLE", "Couldn’t read saved recipe versions.");
  const byDish = new Map<string, NonNullable<typeof data>>();
  for (const version of data ?? []) {
    const list = byDish.get(version.dish_id) ?? [];
    list.push(version);
    byDish.set(version.dish_id, list);
  }
  return ok({ dishes: dishes.map((dish) => {
    const versions = byDish.get(dish.id) ?? [];
    const current = versions.find((version) => version.version === dish.current_version);
    return { ...dish, ingredients: current?.ingredients ?? [], confirmed: current?.confirmed ?? false, ...(history ? { versions: versions.map((version) => version.version) } : {}) };
  }) });
});

export const POST = route({ body, mutation: true, feature: "saved_dishes" }, async (ctx) => {
  const id = randomUUID();
  const ingredients = ctx.body.ingredients.map((i) => ({ name: i.name.toLowerCase(), food_group: deriveGroup(i.name), answer: i.answer }));
  return ctx.commit([
    { op: "insert", table: "saved_dishes", row: { id, name: ctx.body.name, place: ctx.body.place ?? null, current_version: 1 } },
    { op: "insert", table: "saved_dish_versions", row: { dish_id: id, version: 1, ingredients, confirmed: true } },
  ], 201, { dish: { id, name: ctx.body.name, place: ctx.body.place ?? null, current_version: 1, ingredients } });
});
