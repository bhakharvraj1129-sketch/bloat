import { z } from "zod";
import { ApiError, route } from "@/server/http";
import { srv } from "@/server/db";
import type { Db } from "@/server/supabase";
import { DELETE_UNFINISHED } from "@/lib/wording";

// Delete account (free, never blocked by plan). Verify, remove kept photos, then purge every record
// and the sign-in itself. A tombstone stops a restored backup from bringing the account back.
//
// Photos first, and only the account's own sign-in can remove them: once the account is gone nothing
// could. So the account is deleted only after storage confirms the photo folder is empty. If storage
// keeps failing, the account and diary are not deleted (photos already removed stay removed), the
// person is told so and can try again, and the founder gets an alert (counts only). That way a photo
// is never left behind without an owner.
const RETRY_DELAYS_MS = [0, 250, 750, 1500];
const BUCKET = "meal-photos";

const BATCH_SIZE = 1000;

// Supabase lists folders as entries with no ID. Legacy uploads could have nested paths.
// Read one batch of actual objects and revisit the first page after deleting it.
async function listPhotoBatch(storage: ReturnType<Db["storage"]["from"]>, userId: string): Promise<string[] | null> {
  const paths: string[] = [];
  const folders = [userId];
  while (folders.length > 0 && paths.length < BATCH_SIZE) {
    const folder = folders.pop()!;
    const { data, error } = await storage.list(folder, { limit: BATCH_SIZE });
    if (error) return null;
    for (const entry of data) {
      const path = `${folder}/${entry.name}`;
      if (entry.id === null) folders.push(path);
      else paths.push(path);
      if (paths.length === BATCH_SIZE) break;
    }
  }
  return paths;
}

async function removeKeptPhotos(db: Db, userId: string): Promise<{ left: number; reason: string | null }> {
  const storage = db.storage.from(BUCKET);
  let reason: string | null = null;
  for (const wait of RETRY_DELAYS_MS) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    reason = null;
    let paths = await listPhotoBatch(storage, userId);
    for (let page = 0; page < 50 && !reason; page++) {
      if (!paths) { reason = "list_failed"; break; }
      if (!paths.length) return { left: 0, reason: null };
      const { error } = await storage.remove(paths);
      if (error) { reason = "remove_failed"; break; }
      const after = await listPhotoBatch(storage, userId);
      if (!after) { reason = "list_failed"; break; }
      const attempted = new Set(paths);
      if (after.length > 0 && after.every((path) => attempted.has(path)) && after.length === attempted.size) {
        reason = "not_removed";
      }
      paths = after;
    }
  }
  const remaining = await listPhotoBatch(storage, userId);
  return { left: remaining?.length ?? -1, reason: reason ?? "not_removed" };
}

export const POST = route({ body: z.strictObject({ confirm: z.string() }) }, async (ctx) => {
  if (ctx.body.confirm !== "DELETE") throw new ApiError(422, "CONFIRM_REQUIRED", "Type DELETE to confirm.");
  const photos = await removeKeptPhotos(ctx.db, ctx.userId);
  if (photos.left !== 0) {
    // Observable: a log line and a founder alert, with counts only (no account ID, no file names).
    const detail = { files_left: photos.left, attempts: RETRY_DELAYS_MS.length, reason: photos.reason };
    console.error(JSON.stringify({ level: "error", request_id: ctx.requestId, event: "photo_cleanup_failed", ...detail }));
    await srv("srv_alert", { p_kind: "photo_cleanup_failed", p_detail: detail }).catch(() => {});
    // Some photos may already be removed (storage can remove some files and then fail); the account and diary stay.
    throw new ApiError(503, "PHOTOS_NOT_REMOVED", DELETE_UNFINISHED);
  }
  await srv("srv_delete_account", { p_user: ctx.userId });
  await ctx.db.auth.signOut().catch(() => {});
  return { status: 200, data: { deleted: true } };
});
