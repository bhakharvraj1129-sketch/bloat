import { z } from "zod";
import { ApiError, ok, route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import type { Op } from "@/server/db";
import { optionValues } from "@/lib/registry";
import { diffDays, isDate } from "@/lib/time";
import { staleReportOps } from "@/server/meals";

// Optional sleep record for the night before the given date (v4.6 amendment SL-01 and SL-02, D51).
// Free for everyone: basic recording is never Pro. Duration comes in as explicit hours and minutes
// and is stored as whole minutes. Self-reported, never clinical. A field not sent is kept; null
// clears it; a blank stays unknown and is never read as "No" or as zero. ACT-11 "Poor or short
// sleep" stays a separate habit tap: neither answer is derived from the other.
const quality = optionValues("SL-02") as [string, ...string[]];
const duration = z.strictObject({
  hours: z.number().int().min(0).max(16),
  minutes: z.number().int().min(0).max(59),
}).refine((d) => d.hours * 60 + d.minutes <= 960, { message: "Use 16 hours or less." });
const body = z.strictObject({
  duration: duration.nullable().optional(),
  quality: z.enum(quality).nullable().optional(),
}).refine((b) => Object.keys(b).length > 0, { message: "Send at least one answer." });

type Row = { sleep_minutes: number | null; sleep_quality: string | null; revision: number };
export type SleepRecord = { minutes: number | null; quality: string | null; revision: number };

function validDay(date: string, today: string) {
  if (!isDate(date) || date > today || diffDays(today, date) > 92) throw new ApiError(422, "VALIDATION", "That date is not valid.");
}

const shape = (r: Row): SleepRecord => ({ minutes: r.sleep_minutes, quality: r.sleep_quality, revision: r.revision });

async function current(ctx: { db: import("@/server/supabase").Db; userId: string }, date: string): Promise<Row | null> {
  const { data, error } = await ctx.db.from("sleep_records").select("sleep_minutes,sleep_quality,revision").eq("user_id", ctx.userId).eq("date", date).maybeSingle();
  // A failed read must never look like "nothing saved": a save would then blank the other answer.
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load your sleep record. Nothing was changed.");
  return (data as Row | null) ?? null;
}

export const GET = route({}, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const date = ctx.params.date!;
  validDay(date, u.today);
  const row = await current(ctx, date);
  return ok({ date, sleep: row ? shape(row) : null });
});

export const PUT = route({ capability: "recording", body, mutation: true }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const date = ctx.params.date!;
  validDay(date, u.today);
  const prior = await current(ctx, date);
  const next = { sleep_minutes: prior?.sleep_minutes ?? null, sleep_quality: prior?.sleep_quality ?? null };
  if (ctx.body.duration !== undefined) next.sleep_minutes = ctx.body.duration === null ? null : ctx.body.duration.hours * 60 + ctx.body.duration.minutes;
  if (ctx.body.quality !== undefined) next.sleep_quality = ctx.body.quality;
  const fields = ["sleep_minutes", "sleep_quality"] as const;
  const changed = fields.filter((f) => (prior?.[f] ?? null) !== next[f]);
  const empty = fields.every((f) => next[f] === null);
  if (!changed.length) return ctx.commit([], 200, { date, sleep: prior ? shape(prior) : null });

  const revision = (prior?.revision ?? 0) + 1;
  const ops: Op[] = [];
  if (empty) ops.push({ op: "delete", table: "sleep_records", match: { date } });
  else ops.push({
    op: "upsert", table: "sleep_records", conflict: ["user_id", "date"],
    row: { date, ...next, revision, updated_at: new Date(ctx.now).toISOString() },
  });
  // Changing or clearing an earlier answer corrects the day: reports covering it are flagged (plan B05).
  if (prior && changed.some((f) => prior[f] !== null)) ops.push(...(await staleReportOps(ctx.db, ctx.userId, date)));
  ops.push({ op: "insert", table: "product_events", row: { name: "sleep_record_saved", props: { count: fields.filter((f) => next[f] !== null).length } } });
  return ctx.commit(ops, 200, { date, sleep: empty ? null : shape({ ...next, revision }) });
});
