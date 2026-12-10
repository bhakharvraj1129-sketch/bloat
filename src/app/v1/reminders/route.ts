import { z } from "zod";
import { ApiError, ok, route, type Ctx } from "@/server/http";
import type { Op } from "@/server/db";
import { periodOptions } from "@/server/periods";
import { isClock, RELIEF_DELAYS, REMINDER_KINDS, type Reminder } from "@/lib/domain/reminders";

// Optional in-app reminders (v4.6; D53). Free, off until switched on, in-app only. Clock times are
// local times in the person's own time zone, so they follow a time zone change. A relief follow-up
// uses a wait after a recorded relief action. A medicine reminder belongs to one medicine the
// person added; it never holds a schedule or a dose.
const body = z.strictObject({
  kind: z.enum(REMINDER_KINDS),
  medicine_id: z.uuid().nullable().optional(),
  // null removes the reminder (kept for the first v4.6 client).
  local_time: z.string().refine(isClock, { message: "Use a time such as 20:30." }).nullable().optional(),
  delay_minutes: z.number().int().refine((d) => (RELIEF_DELAYS as readonly number[]).includes(d), { message: "Choose 30, 60, 90 or 120 minutes." }).optional(),
  enabled: z.boolean().optional(),
});

type Row = Reminder & { id: string; revision: number };

async function list(ctx: Pick<Ctx<unknown>, "db" | "userId">): Promise<Row[]> {
  const { data, error } = await ctx.db.from("reminders").select("id,kind,local_time,delay_minutes,medicine_id,enabled,revision").eq("user_id", ctx.userId).order("kind").order("id");
  // A failed read must never look like "no reminders": a save would then lose the revision.
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load your reminders. Nothing was changed.");
  return ((data ?? []) as Row[]).map((r) => ({ ...r, local_time: r.local_time ? r.local_time.slice(0, 5) : null }));
}

async function medicines(ctx: Pick<Ctx<unknown>, "db" | "userId">) {
  const { data, error } = await ctx.db.from("medicines").select("id,name").eq("user_id", ctx.userId).order("name");
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load your reminders. Nothing was changed.");
  return (data ?? []) as Array<{ id: string; name: string }>;
}

export const GET = route({}, async (ctx) => {
  const [rows, meds, periods] = await Promise.all([list(ctx), medicines(ctx), periodOptions(ctx)]);
  // With period tracking hidden, its reminder is neither shown nor offered. The row is kept, never deleted.
  return ok({ reminders: rows.filter((r) => r.kind !== "period" || periods.enabled), medicines: meds, periods_available: periods.enabled, relief_delays: RELIEF_DELAYS });
});

export const PUT = route({ body, mutation: true }, async (ctx) => {
  const { kind, local_time, delay_minutes } = ctx.body;
  const medicine_id = ctx.body.medicine_id ?? null;
  if ((kind === "medicine") !== (medicine_id !== null)) throw new ApiError(422, "VALIDATION", kind === "medicine" ? "Choose a medicine." : "Only a medicine reminder names a medicine.");
  if (kind === "relief_followup" && local_time) throw new ApiError(422, "VALIDATION", "This reminder uses a wait after something you tried, not a time.");
  if (kind !== "relief_followup" && delay_minutes !== undefined) throw new ApiError(422, "VALIDATION", "Only the follow-up reminder uses a wait.");
  if (kind === "period" && local_time !== null && !(await periodOptions(ctx)).enabled) throw new ApiError(403, "CAPABILITY_OFF", "Period tracking is not shown for this profile.");
  if (medicine_id && !(await medicines(ctx)).some((m) => m.id === medicine_id)) throw new ApiError(404, "NOT_FOUND", "Medicine not found.");

  const prior = (await list(ctx)).find((r) => r.kind === kind && r.medicine_id === medicine_id);
  if (local_time === null) {
    if (!prior) return ctx.commit([], 200, { reminder: null });
    return ctx.commit([{ op: "delete", table: "reminders", match: { id: prior.id } }], 200, { reminder: null });
  }
  const timing = kind === "relief_followup"
    ? { local_time: null, delay_minutes: delay_minutes ?? prior?.delay_minutes ?? 60 }
    : { local_time: local_time ?? prior?.local_time ?? null, delay_minutes: null };
  if (kind !== "relief_followup" && !timing.local_time) throw new ApiError(422, "VALIDATION", "Choose a time.");
  // A reminder is off until the person turns it on. A save without "enabled" turns it on, as switching
  // it on in You does; enabled: false keeps the time and switches it off.
  const enabled = ctx.body.enabled ?? true;
  if (prior && prior.enabled === enabled && prior.local_time === timing.local_time && prior.delay_minutes === timing.delay_minutes) {
    return ctx.commit([], 200, { reminder: prior });
  }
  const next = { kind, medicine_id, ...timing, enabled, revision: (prior?.revision ?? 0) + 1 };
  const ops: Op[] = [{ op: "upsert", table: "reminders", conflict: ["user_id", "kind", "medicine_id"], row: { ...next, updated_at: new Date(ctx.now).toISOString() } }];
  return ctx.commit(ops, 200, { reminder: { ...(prior ? { id: prior.id } : {}), ...next } });
});
