import "server-only";
import { z } from "zod";
import { ApiError } from "./http";
import { dateStr, timeInput } from "./schemas";
import { resolveTime, type UserCtx } from "./userdata";
import { diffDays, localDate } from "@/lib/time";

// Optional water records (owner's brief of 10 Dec 2026, section 7). An amount in an explicit unit on a
// date, with a time if the person knows it. No target, no total against a goal, no dehydration
// judgement, and never compared with bloating unless the owner approves a documented comparison.
// ACT-17 "Drank less water than usual" stays a separate habit tap; neither fills the other.
export const WATER_UNITS = ["ml", "l"] as const;

export const waterInput = z.strictObject({
  date: dateStr,
  time: timeInput.optional(),
  amount: z.number().positive(),
  unit: z.enum(WATER_UNITS),
});
export const waterEdit = z.strictObject({
  date: dateStr.optional(),
  time: timeInput.nullable().optional(),
  amount: z.number().positive().optional(),
  unit: z.enum(WATER_UNITS).optional(),
}).refine((b) => Object.keys(b).length > 0, { message: "Send at least one change." });

/** Millilitres from the amount as entered: whole millilitres, or litres to two decimal places. */
export function toMl(amount: number, unit: (typeof WATER_UNITS)[number]): number {
  if (unit === "ml") {
    if (!Number.isInteger(amount) || amount < 10 || amount > 5000) throw new ApiError(422, "VALIDATION", "Use 10 to 5000 ml.");
    return amount;
  }
  if (Math.abs(Math.round(amount * 100) - amount * 100) > 1e-6 || amount < 0.01 || amount > 5) throw new ApiError(422, "VALIDATION", "Use 0.01 to 5 litres.");
  return Math.max(10, Math.round(amount * 1000));
}

export function checkWaterDate(date: string, today: string) {
  if (date > today || diffDays(today, date) > 92) throw new ApiError(422, "VALIDATION", "That date is not valid.");
}

/** The optional time must fall on the chosen date in the time zone it was entered in. */
export function waterTime(input: z.infer<typeof timeInput> | null | undefined, date: string, u: UserCtx, now: number) {
  if (!input) return { drank_at: null, zone: null, offset_min: null };
  const t = resolveTime(input, u, now);
  if (localDate(t.ms, t.zone) !== date) throw new ApiError(422, "VALIDATION", "That time isn't on the chosen date.");
  return { drank_at: t.iso, zone: t.zone, offset_min: t.offset_min };
}
