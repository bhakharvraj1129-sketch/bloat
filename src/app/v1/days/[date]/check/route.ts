import { z } from "zod";
import { ApiError, ok, route } from "@/server/http";
import { loadUser } from "@/server/userdata";
import type { Op } from "@/server/db";
import { optionValues } from "@/lib/registry";
import { diffDays, isDate } from "@/lib/time";
import { staleReportOps } from "@/server/meals";
import { featureOff } from "@/server/availability";

// Optional daily check (v4.6 amendment, DC-01 to DC-03): hours of sleep, mood and energy, the
// lifestyle details no habit tap or food group already records. Pro, like the sleep and stress taps
// (ACT-11, ACT-12). A field not sent is kept; null clears it; a blank day stays unknown, never "No".
const mood = optionValues("DC-02") as [string, ...string[]];
const energy = optionValues("DC-03") as [string, ...string[]];
const body = z.strictObject({
  sleep_hours: z.number().min(0).max(16).refine((h) => Number.isInteger(h * 2), { message: "Use whole or half hours." }).nullable().optional(),
  mood: z.enum(mood).nullable().optional(),
  energy: z.enum(energy).nullable().optional(),
}).refine((b) => Object.keys(b).length > 0, { message: "Send at least one answer." });

type Check = { sleep_hours: number | null; mood: string | null; energy: string | null; revision: number };
const FIELDS = ["sleep_hours", "mood", "energy"] as const;

function validDay(date: string, today: string) {
  if (!isDate(date) || date > today || diffDays(today, date) > 92) throw new ApiError(422, "VALIDATION", "That date is not valid.");
}

async function current(ctx: { db: import("@/server/supabase").Db; userId: string }, date: string): Promise<Check | null> {
  const { data, error } = await ctx.db.from("daily_checks").select("sleep_hours,mood,energy,revision").eq("user_id", ctx.userId).eq("date", date).maybeSingle();
  // A failed read must never look like "nothing saved": a save would then blank the other answers.
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load these answers. Nothing was changed.");
  return data ? { ...data, sleep_hours: data.sleep_hours === null ? null : Number(data.sleep_hours) } as Check : null;
}

export const GET = route({ feature: "habit_taps_context" }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const date = ctx.params.date!;
  validDay(date, u.today);
  return ok({ date, check: await current(ctx, date) });
});

// Saving an answer is Pro; clearing one is open to every plan, as removing a Pro habit tap is, so
// someone who moved back to Free can still delete what they saved.
export const PUT = route({ capability: "recording", body, mutation: true }, async (ctx) => {
  if (featureOff("habit_taps_context")) throw new ApiError(404, "NOT_AVAILABLE", "This isn't part of this version of Bloat Buddy.");
  if (FIELDS.some((f) => ctx.body[f] !== undefined && ctx.body[f] !== null) && ctx.plan !== "pro") throw new ApiError(403, "PLAN_REQUIRED", "This is part of Bloat Buddy Pro.");
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const date = ctx.params.date!;
  validDay(date, u.today);
  const prior = await current(ctx, date);
  const next = { sleep_hours: prior?.sleep_hours ?? null, mood: prior?.mood ?? null, energy: prior?.energy ?? null };
  for (const f of FIELDS) if (ctx.body[f] !== undefined) (next as Record<string, unknown>)[f] = ctx.body[f];
  const changed = FIELDS.filter((f) => (prior?.[f] ?? null) !== next[f]);
  const empty = FIELDS.every((f) => next[f] === null);
  if (!changed.length) return ctx.commit([], 200, { date, check: prior });

  const ops: Op[] = [];
  if (empty) ops.push({ op: "delete", table: "daily_checks", match: { date } });
  else ops.push({
    op: "upsert", table: "daily_checks", conflict: ["user_id", "date"],
    row: { date, ...next, revision: (prior?.revision ?? 0) + 1, updated_at: new Date(ctx.now).toISOString() },
  });
  // Changing or clearing an earlier answer corrects the day: reports covering it are flagged (plan B05).
  if (prior && changed.some((f) => prior[f] !== null)) ops.push(...(await staleReportOps(ctx.db, ctx.userId, date)));
  ops.push({ op: "insert", table: "product_events", row: { name: "daily_check_saved", props: { count: FIELDS.filter((f) => next[f] !== null).length } } });
  return ctx.commit(ops, 200, { date, check: empty ? null : { ...next, revision: (prior?.revision ?? 0) + 1 } });
});
