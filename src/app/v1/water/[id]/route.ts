import { ApiError, notFound, route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import { DbError } from "@/server/db";
import { ifMatch } from "@/server/schemas";
import { checkWaterDate, toMl, waterEdit, waterTime } from "@/server/water";

type Row = { id: string; date: string; drank_at: string | null; zone: string | null; offset_min: number | null; amount_ml: number; entered_unit: "ml" | "l"; revision: number };

async function current(ctx: { db: import("@/server/supabase").Db; userId: string; params: Record<string, string | undefined> }): Promise<Row> {
  const { data, error } = await ctx.db.from("water_records").select("id,date,drank_at,zone,offset_min,amount_ml,entered_unit,revision")
    .eq("user_id", ctx.userId).eq("id", ctx.params.id!).maybeSingle();
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load that water record. Nothing was changed.");
  if (!data) notFound("Water record");
  return data as Row;
}

const conflict = () => new ApiError(409, "REVISION_CONFLICT", "This record changed. Reload this day and try again.");

export const PATCH = route({ capability: "recording", body: waterEdit, mutation: true }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const row = await current(ctx);
  const revision = ifMatch(ctx.req);
  if (revision === null) throw new ApiError(422, "IF_MATCH_REQUIRED", "Send the record’s revision in If-Match.");
  if (revision !== row.revision) throw conflict();
  const b = ctx.body;
  const date = b.date ?? row.date;
  checkWaterDate(date, u.today);
  // A new amount needs its unit; a new unit alone re-reads the stored amount in that unit.
  const unit = b.unit ?? row.entered_unit;
  const amount_ml = b.amount !== undefined ? toMl(b.amount, unit) : row.amount_ml;
  // Moving the date without a new time clears a time that would no longer fall on it.
  const time = b.time !== undefined ? waterTime(b.time, date, u, ctx.now)
    : date !== row.date ? { drank_at: null, zone: null, offset_min: null } : { drank_at: row.drank_at, zone: row.zone, offset_min: row.offset_min };
  const set = { date, ...time, amount_ml, entered_unit: unit, revision: revision + 1 };
  try {
    return await ctx.commit([{ op: "update", table: "water_records", match: { id: row.id, revision }, set, require: true }], 200, { water: { ...row, ...set } });
  } catch (error) {
    if (error instanceof DbError && error.isNoMatch) throw conflict();
    throw error;
  }
});

export const DELETE = route({ mutation: true }, async (ctx) => {
  const row = await current(ctx);
  return ctx.commit([{ op: "delete", table: "water_records", match: { id: row.id }, require: true }], 200, { deleted: true });
});
