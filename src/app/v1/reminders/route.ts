import { z } from "zod";
import { ApiError, ok, route } from "@/server/http";
import type { Op } from "@/server/db";
import { isClock, REMINDER_KINDS, type Reminder } from "@/lib/domain/reminders";

// Optional in-app reminders (v4.6). A time of day for each kind; null removes it. Times are local
// clock times in the person's own time zone, so they follow a time zone change.
const body = z.strictObject({
  kind: z.enum(REMINDER_KINDS),
  local_time: z.string().refine(isClock, { message: "Use a time such as 20:30." }).nullable(),
  enabled: z.boolean().optional(),
});

async function list(ctx: { db: import("@/server/supabase").Db; userId: string }): Promise<Array<Reminder & { revision: number }>> {
  const { data, error } = await ctx.db.from("reminders").select("kind,local_time,enabled,revision").eq("user_id", ctx.userId);
  if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load your reminders. Nothing was changed.");
  return ((data ?? []) as Array<Reminder & { revision: number }>).map((r) => ({ ...r, local_time: r.local_time.slice(0, 5) }));
}

export const GET = route({}, async (ctx) => ok({ reminders: await list(ctx) }));

export const PUT = route({ body, mutation: true }, async (ctx) => {
  const { kind, local_time, enabled } = ctx.body;
  const prior = (await list(ctx)).find((r) => r.kind === kind);
  const ops: Op[] = [];
  if (local_time === null) {
    if (!prior) return ctx.commit([], 200, { reminder: null });
    ops.push({ op: "delete", table: "reminders", match: { kind } });
    return ctx.commit(ops, 200, { reminder: null });
  }
  const next = { kind, local_time, enabled: enabled ?? prior?.enabled ?? true, revision: (prior?.revision ?? 0) + 1 };
  ops.push({ op: "upsert", table: "reminders", conflict: ["user_id", "kind"], row: { ...next, updated_at: new Date(ctx.now).toISOString() } });
  return ctx.commit(ops, 200, { reminder: next });
});
