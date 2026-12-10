import "server-only";
import { z } from "zod";
import type { Db } from "./supabase";
import { ApiError, notFound } from "./http";
import type { Op } from "./db";
import { checkAnswer } from "@/lib/registry";
import type { Episode, Sample } from "@/lib/domain/types";

export const detailSchema = {
  warning_signs: z.array(z.string()).max(10).optional(),
  feel: z.array(z.string()).max(4).optional(),
  symptoms: z.array(z.string()).max(12).optional(),
  suspicion: z.strictObject({
    kind: z.enum(["meal", "activity", "not_sure"]),
    meal_id: z.uuid().optional(),
    activity_id: z.string().regex(/^ACT-\d{2}$/).optional(),
  }).optional(),
};

export function validate(id: string, value: unknown) {
  const c = checkAnswer(id, value);
  if (!c.ok) throw new ApiError(422, "VALIDATION", c.reason);
}

export async function getEpisode(db: Db, userId: string, id: string): Promise<Episode> {
  const { data } = await db.from("episodes").select("*").eq("user_id", userId).eq("id", id).maybeSingle();
  if (!data) notFound("Bloating record");
  return data as Episode;
}

export async function openEpisode(db: Db, userId: string): Promise<Episode | null> {
  const { data } = await db.from("episodes").select("*").eq("user_id", userId).eq("state", "OPEN").maybeSingle();
  return (data as Episode | null) ?? null;
}

export async function samplesOf(db: Db, userId: string, episodeId: string): Promise<Sample[]> {
  const { data } = await db.from("strength_samples").select("*").eq("user_id", userId).eq("episode_id", episodeId).order("observed_at");
  return (data ?? []) as Sample[];
}

/** A new start must not fall inside a closed episode. Closed-vs-closed overlap is a database constraint. */
export async function assertStartFree(db: Db, userId: string, startIso: string, exceptId?: string) {
  let q = db.from("episodes").select("id").eq("user_id", userId).lte("started_at", startIso).gt("ended_at", startIso);
  if (exceptId) q = q.neq("id", exceptId);
  const { data } = await q.limit(1);
  if (data && data.length) throw new ApiError(422, "OVERLAP", "This overlaps another bloating record.");
}

export function warningOps(episodeId: string, codes: string[] | undefined): Op[] {
  if (!codes) return [];
  validate("EP-08a", codes);
  return codes.filter((c) => c !== "none").map((code) => ({
    op: "upsert" as const, table: "warning_signs", row: { episode_id: episodeId, code }, conflict: ["episode_id", "code"],
  }));
}

export function symptomOps(episodeId: string, codes: string[] | undefined): Op[] {
  if (!codes) return [];
  validate("EP-08", codes);
  return codes.filter((c) => c !== "none" && c !== "skip").map((code) => ({
    op: "upsert" as const, table: "episode_symptoms", row: { episode_id: episodeId, code }, conflict: ["episode_id", "code"],
  }));
}

export function proDetailRequested(body: { feel?: unknown; symptoms?: unknown; suspicion?: unknown; eased?: unknown }): boolean {
  return body.feel !== undefined || body.symptoms !== undefined || body.suspicion !== undefined || body.eased !== undefined;
}

export function requirePro(plan: string) {
  if (plan !== "pro") throw new ApiError(403, "PLAN_REQUIRED", "This is part of Bloat Buddy Pro.");
}
