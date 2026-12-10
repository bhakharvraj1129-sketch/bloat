import { randomUUID } from "node:crypto";
import { ApiError, ok, route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import { checkWaterDate, toMl, waterInput, waterTime } from "@/server/water";
import { isDate } from "@/lib/time";

const COLUMNS = "id,date,drank_at,zone,offset_min,amount_ml,entered_unit,revision";

// Water records for one date (Free). Listed in the order they were added; no total against a target.
export const GET = route({}, async (ctx) => {
  const date = new URL(ctx.req.url).searchParams.get("date");
  if (!date || !isDate(date)) throw new ApiError(422, "VALIDATION", "Choose a date.");
  const { data, error } = await ctx.db.from("water_records").select(COLUMNS).eq("user_id", ctx.userId).eq("date", date).order("created_at");
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load your water records.");
  return ok({ date, water: data ?? [] });
});

export const POST = route({ capability: "recording", body: waterInput, mutation: true }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const b = ctx.body;
  checkWaterDate(b.date, u.today);
  const row = {
    id: randomUUID(), date: b.date, ...waterTime(b.time, b.date, u, ctx.now),
    amount_ml: toMl(b.amount, b.unit), entered_unit: b.unit, revision: 1,
  };
  // The event says only that a record was added: never the amount.
  return ctx.commit([
    { op: "insert", table: "water_records", row },
    { op: "insert", table: "product_events", row: { name: "water_record_saved", props: {} } },
  ], 201, { water: row });
});
