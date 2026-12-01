import "server-only";
import { z } from "zod";
import { optionValues } from "@/lib/registry";
import { timeInput, yesNoNotSure } from "./schemas";
import type { Db } from "./supabase";

const looks = optionValues("BW-02").filter((value) => value !== "skip") as [string, ...string[]];
export const bowelRecord = z.strictObject({
  occurred: timeInput,
  stool_type: z.enum(looks).nullable().optional(),
  strain: yesNoNotSure.nullable().optional(),
  complete: yesNoNotSure.nullable().optional(),
});

export const exerciseRecord = z.strictObject({
  type: z.enum(optionValues("EX-01") as [string, ...string[]]),
  started: timeInput,
  minutes: z.number().int().min(1).max(1440),
  intensity: z.enum(["light", "moderate", "vigorous", "not_sure"]).nullable().optional(),
  meal_relation: z.enum(["before_a_meal", "after_a_meal", "not_near_a_meal", "not_sure"]).nullable().optional(),
});

export async function exerciseMealOffsets(db: Db, userId: string, startedAt: string, minutes: number) {
  const start = Date.parse(startedAt);
  const end = start + minutes * 60_000;
  const [{ data: before }, { data: after }] = await Promise.all([
    db.from("meals").select("eaten_at").eq("user_id", userId).lte("eaten_at", startedAt).order("eaten_at", { ascending: false }).limit(1),
    db.from("meals").select("eaten_at").eq("user_id", userId).gte("eaten_at", new Date(end).toISOString()).order("eaten_at").limit(1),
  ]);
  const fromLast = before?.[0] ? Math.round((start - Date.parse(before[0].eaten_at)) / 60_000) : null;
  const toNext = after?.[0] ? Math.round((Date.parse(after[0].eaten_at) - end) / 60_000) : null;
  return {
    minutes_from_last_meal: fromLast !== null && fromLast <= 1440 ? fromLast : null,
    minutes_to_next_meal: toNext !== null && toNext <= 1440 ? toNext : null,
  };
}
