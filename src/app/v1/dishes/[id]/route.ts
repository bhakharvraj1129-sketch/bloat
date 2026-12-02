import { ApiError, notFound, ok, route } from "@/server/http";

export const GET = route({ feature: "saved_dishes" }, async (ctx) => {
  const { data: dish, error } = await ctx.db.from("saved_dishes").select("id,name,place,current_version")
    .eq("user_id", ctx.userId).eq("id", ctx.params.id!).eq("archived", false).maybeSingle();
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t read that saved dish.");
  if (!dish) return notFound("Saved dish");
  const asked = new URL(ctx.req.url).searchParams.get("version");
  const version = asked === null ? dish.current_version : Number(asked);
  if (!Number.isSafeInteger(version) || version < 1) throw new ApiError(422, "INVALID_VERSION", "Choose a saved recipe version.");
  const result = await ctx.db.from("saved_dish_versions").select("ingredients,confirmed")
    .eq("user_id", ctx.userId).eq("dish_id", dish.id).eq("version", version).maybeSingle();
  if (result.error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t read that recipe.");
  if (!result.data) return notFound("Saved recipe");
  return ok({ dish: { ...dish, version, ...result.data } });
});
