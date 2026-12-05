import "server-only";
import { z } from "zod";
import { canSeePeriods, PERIOD_FLOW, PERIOD_LEVELS, PERIOD_OBSERVATIONS, periodPairs, type PeriodRecord } from "@/lib/domain/periods";
import { addDays, diffDays, isDate } from "@/lib/time";
import { ApiError, type Ctx, type Result } from "./http";
import { DbError, type Op } from "./db";
import { loadAnswers, type UserCtx } from "./userdata";
import { featureOff } from "./availability";
import { staleReportOps } from "./meals";

const observations = z.partialRecord(z.enum(Object.keys(PERIOD_OBSERVATIONS) as [keyof typeof PERIOD_OBSERVATIONS, ...(keyof typeof PERIOD_OBSERVATIONS)[]]), z.enum(PERIOD_LEVELS));

export const periodInput = z.strictObject({
  kind: z.enum(["start", "end", "daily"]),
  date: z.string().refine(isDate),
  precision: z.enum(["exact", "approximate"]),
  flow: z.enum(PERIOD_FLOW).nullable().optional(),
  observations: observations.optional(),
}).refine((r) => r.kind === "daily" ? !!r.flow || Object.keys(r.observations ?? {}).length > 0 : !r.flow && !Object.keys(r.observations ?? {}).length, {
  message: "Choose flow or an observation for a daily entry. Start and end marks only need a date.",
});

export function periodsAvailable(answers: Readonly<Record<string, unknown>>) {
  return canSeePeriods(answers) && !featureOff("cycle_logging");
}

export async function periodOptions(ctx: Pick<Ctx<unknown>, "db" | "userId">) {
  const answers = await loadAnswers(ctx.db, ctx.userId);
  const context = (answers["ON-10"] ?? []) as string[];
  return { enabled: periodsAvailable(answers), trackingOnly: context.includes("perimenopause_or_menopause") };
}

export async function periodRecords(ctx: Pick<Ctx<unknown>, "db" | "userId">, options: { from?: string; to?: string; boundaries?: boolean } = {}): Promise<PeriodRecord[]> {
  const rows: PeriodRecord[] = [];
  const pageSize = 500;
  for (let offset = 0;; offset += pageSize) {
    let query = ctx.db.from("cycle_events").select("id,kind,date,date_precision,revision,zone,flow,observations")
      .eq("user_id", ctx.userId).order("date").order("id");
    if (options.from) query = query.gte("date", options.from);
    if (options.to) query = query.lte("date", options.to);
    if (options.boundaries) query = query.neq("kind", "daily");
    const { data, error } = await query.range(offset, offset + pageSize - 1);
    if (error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load your period records. Try again.");
    const page = data as PeriodRecord[];
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}

export function checkPeriodDate(date: string, today: string) {
  if (!isDate(date) || date > today || diffDays(today, date) > 3650) {
    throw new ApiError(422, "VALIDATION", "Choose a past date or today within the diary’s ten-year range.");
  }
}

export async function prepareBoundaries(ctx: Pick<Ctx<unknown>, "db" | "userId">, u: UserCtx, remove: readonly string[], add: readonly PeriodRecord[]): Promise<Op[]> {
  const current = await periodRecords(ctx, { boundaries: true });
  const revised = [...current.filter((r) => !remove.includes(r.id)), ...add];
  const existingOrphans = new Set(periodPairs(current).unmatched.filter((r) => r.kind === "end").map((r) => r.id));
  if (periodPairs(revised).unmatched.some((r) => r.kind === "end" && !existingOrphans.has(r.id))) {
    throw new ApiError(422, "PERIOD_DATES", "An end date needs a start on or before it. Check the dates or remove the end mark first.");
  }
  return [{ op: "update", table: "profiles", match: { revision: u.profile.revision }, set: { revision: u.profile.revision + 1 }, require: true }];
}

export async function periodCorrection(ctx: Pick<Ctx<unknown>, "db" | "userId">, ...changed: string[]) {
  const records = await periodRecords(ctx, { boundaries: true });
  const dates = [...records.map((record) => record.date), ...changed].sort();
  if (!dates.length) return [];
  return staleReportOps(ctx.db, ctx.userId, addDays(dates[0]!, -5), addDays(dates[dates.length - 1]!, 5));
}

export async function commitPeriod<B>(ctx: Ctx<B>, ops: Op[], status: number, data: unknown): Promise<Result> {
  try {
    return await ctx.commit(ops, status, data);
  } catch (error) {
    if (error instanceof DbError && (error.isNoMatch || error.isUnique)) {
      throw new ApiError(409, "REVISION_CONFLICT", "That date or entry changed. Reload your period records and try again.");
    }
    throw error;
  }
}
