import { ApiError, ok, route } from "@/server/http";
import { getMeal, hasAiConsent } from "@/server/meals";
import { loadUser } from "@/server/userdata";
import { DbError, tx } from "@/server/db";
import { preparePhoto } from "@/server/photo";

export const runtime = "nodejs";

export const GET = route({ feature: "meal_photos" }, async (ctx) => {
  const meal = await getMeal(ctx.db, ctx.userId, ctx.params.id!);
  const found = await ctx.db.from("meal_photos").select("path").eq("user_id", ctx.userId).eq("meal_id", meal.id)
    .eq("kept", true).is("deleted_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (found.error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load the saved photo.");
  const path = found.data?.path as string | undefined;
  if (!path?.startsWith(`${ctx.userId}/`)) return ok({ url: null });
  const { data, error } = await ctx.db.storage.from("meal-photos").createSignedUrl(path, 60);
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t open the saved photo. Try again.");
  return ok({ url: data.signedUrl });
});

export const POST = route({ capability: "recording", feature: "meal_photos" }, async (ctx) => {
  const [meal, user] = await Promise.all([
    getMeal(ctx.db, ctx.userId, ctx.params.id!),
    loadUser(ctx.db, ctx.userId, ctx.now),
  ]);
  if (meal.source !== "photo" || !user.profile.keep_meal_photos || !(await hasAiConsent(ctx.db, ctx.userId))) {
    throw new ApiError(403, "RETENTION_OFF", "Photo retention is off for this meal.");
  }
  const form = await ctx.req.formData().catch(() => null);
  const photo = form?.get("photo");
  if (!(photo instanceof File) || !photo.size || photo.size > 12 * 1024 * 1024) {
    throw new ApiError(422, "PHOTO_UNREADABLE", "Choose a readable image under 12 MB.");
  }
  const image = await preparePhoto(Buffer.from(await photo.arrayBuffer())).catch(() => null);
  if (!image) throw new ApiError(422, "PHOTO_UNREADABLE", "That photo couldn’t be opened.");
  const path = `${ctx.userId}/meal-${meal.id}.jpg`;
  const existing = await ctx.db.from("meal_photos").select("id").eq("user_id", ctx.userId).eq("meal_id", meal.id)
    .eq("path", path).limit(1).maybeSingle();
  if (existing.error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t check this meal’s photo. Try again.");
  if (existing.data) return ok({ kept: true });
  const storage = ctx.db.storage.from("meal-photos");
  const result = await storage.upload(path, image, { contentType: "image/jpeg", upsert: false });
  if (result.error) throw new ApiError(503, "UNAVAILABLE", "The meal is saved. Try keeping its photo again.");
  try {
    await tx(ctx.userId, [{ op: "insert", table: "meal_photos", row: { meal_id: meal.id, path, kept: true } }]);
  } catch (error) {
    if (error instanceof DbError && error.isUnique) return ok({ kept: true });
    await storage.remove([path]);
    throw error;
  }
  return ok({ kept: true });
});
