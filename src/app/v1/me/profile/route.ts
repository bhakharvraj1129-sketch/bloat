import { z } from "zod";
import { staleDoctorReportOps } from "@/server/meals";
import { ApiError, ok, route } from "@/server/http";
import { loadAnswers, loadUser } from "@/server/userdata";
import { ifMatch } from "@/server/schemas";
import type { Op } from "@/server/db";
import { addDays, isValidZone, localDate } from "@/lib/time";
import { checkAnswer, question, REGISTRY_VERSION } from "@/lib/registry";
import { PERIOD_CHOICE_QUESTION, PERIOD_PROFILE_QUESTION, periodChoiceOffered } from "@/lib/domain/periods";
import { periodsAvailable } from "@/server/periods";
import { regionName } from "@/lib/regions";

const body = z.strictObject({
  // Preferred name for the greeting on Today. null or "" removes it. Never used anywhere else.
  preferred_name: z.string().trim().max(40).regex(/^[^\p{Cc}]*$/u, "Use letters, spaces and ordinary punctuation.").nullable().optional(),
  units: z.enum(["us", "metric"]).optional(),
  date_format: z.enum(["MM/DD", "DD/MM"]).optional(),
  region: z.string().trim().max(80).nullable().optional(),
  // Zone change: send preview=true first to see when it takes effect; history never moves.
  analysis_time_zone: z.string().max(64).optional(),
  preview: z.boolean().optional(),
  goals: z.array(z.string()).max(2).optional(),
  cuisines: z.array(z.string()).max(11).optional(),
  food_preferences: z.array(z.string()).max(6).optional(),
  keep_meal_photos: z.boolean().optional(),
  hide_charts: z.boolean().optional(),
  // Optional context answers changeable in You (ON-10, ON-14). null deletes the answer. ON-15 is no
  // longer asked (D47); an earlier answer can be removed (null) but not changed.
  // PROFILE-PERIODS is the voluntary choice to show period tracking (v4.6).
  answers: z.partialRecord(z.enum(["ON-10", "ON-14", "ON-15", PERIOD_PROFILE_QUESTION, PERIOD_CHOICE_QUESTION]), z.unknown()).optional(),
});

// Identity details for You, drawn from this request's verified session.
export const GET = route({}, async (ctx) => {
  if (new URL(ctx.req.url).searchParams.get("periods") === "1") {
    return ok({ periods_available: periodsAvailable(await loadAnswers(ctx.db, ctx.userId)) });
  }
  return ok({ email: ctx.email });
});

export const PATCH = route({ body, mutation: true }, async (ctx) => {
  const u = await loadUser(ctx.db, ctx.userId, ctx.now);
  const b = ctx.body;
  const rev = ifMatch(ctx.req);
  if (rev !== null && rev !== u.profile.revision) throw new ApiError(409, "REVISION_CONFLICT", "Your settings changed somewhere else. Reload and try again.");
  const set: Record<string, unknown> = {};
  const ops: Op[] = [];
  if (b.units) set.units = b.units;
  if (b.date_format) set.date_format = b.date_format;
  if (b.preferred_name !== undefined) {
    // Before the preferred-name column is added to this database (D44) a name can't be stored: say so plainly.
    if (!("preferred_name" in u.profile)) throw new ApiError(409, "NAME_NOT_AVAILABLE", "Saving a name isn't available yet.");
    set.preferred_name = b.preferred_name ? b.preferred_name : null;
  }
  if (b.region !== undefined) {
    // A state or province from the country's list (or none), saved as listed.
    const region = b.region ? regionName(u.profile.residence_country, b.region) : null;
    if (b.region && !region) throw new ApiError(422, "VALIDATION", "Choose your state or province from the list.");
    set.region = region;
  }
  if (b.keep_meal_photos !== undefined) {
    if (b.keep_meal_photos && ctx.plan !== "pro") throw new ApiError(403, "PLAN_REQUIRED", "This is part of Bloat Buddy Pro.");
    set.keep_meal_photos = b.keep_meal_photos;
  }
  if (b.hide_charts !== undefined) set.hide_charts = b.hide_charts;
  for (const [key, id] of [["goals", "ON-16"], ["cuisines", "ON-04"], ["food_preferences", "ON-05"]] as const) {
    const v = b[key];
    if (v === undefined) continue;
    const c = checkAnswer(id, v);
    if (!c.ok) throw new ApiError(422, "VALIDATION", c.reason);
    set[key] = v;
  }
  const answers = await loadAnswers(ctx.db, ctx.userId);
  if (b.answers?.[PERIOD_CHOICE_QUESTION] === "yes" && !periodChoiceOffered({ ...answers, ...b.answers })) {
    throw new ApiError(422, "VALIDATION", "Period tracking isn't offered with that profile answer.");
  }
  if ((b.goals ?? []).includes("whether_my_cycle_plays_a_part") && !periodsAvailable({ ...answers, ...b.answers })) {
    throw new ApiError(422, "VALIDATION", "That goal is available when Periods is shown in your profile.");
  }
  let corrected = false;
  for (const [id, value] of Object.entries(b.answers ?? {})) {
    // ON-15 is no longer asked (D47): an earlier answer can only be removed.
    if (id === "ON-15" && value !== null) throw new ApiError(422, "VALIDATION", "This question is no longer asked. You can only remove an earlier answer.");
    if (value !== null) {
      const c = checkAnswer(id, value);
      if (!c.ok) throw new ApiError(422, "VALIDATION", c.reason);
    }
    // ON-10, ON-14 and ON-15 appear in the doctor report: changing an earlier answer is a correction.
    if (id !== PERIOD_PROFILE_QUESTION && id !== PERIOD_CHOICE_QUESTION && answers[id] !== undefined && answers[id] !== null && JSON.stringify(answers[id]) !== JSON.stringify(value)) corrected = true;
    ops.push({
      op: "insert", table: "question_responses",
      row: { question_id: id, question_version: question(id).version ?? REGISTRY_VERSION, value, status: value === null ? "skipped" : "answered", answered_at: new Date(ctx.now).toISOString() },
    });
  }
  let zonePreview = null;
  if (b.analysis_time_zone && b.analysis_time_zone !== u.profile.analysis_time_zone) {
    if (!isValidZone(b.analysis_time_zone)) throw new ApiError(422, "VALIDATION", "That time zone is not valid.");
    // The new zone starts with tomorrow's day in that zone. Days already recorded keep their dates.
    const effective = addDays(localDate(ctx.now, b.analysis_time_zone), 1);
    zonePreview = { from: u.profile.analysis_time_zone, to: b.analysis_time_zone, effective_from: effective, history_moves: false };
    if (b.preview) return { status: 200, data: { preview: zonePreview } };
    set.analysis_time_zone = b.analysis_time_zone;
    set.time_zone = b.analysis_time_zone;
    ops.push({ op: "upsert", table: "zone_periods", row: { effective_from: effective, zone: b.analysis_time_zone }, conflict: ["user_id", "effective_from"] });
  }
  set.revision = u.profile.revision + 1;
  set.updated_at = new Date(ctx.now).toISOString();
  ops.unshift({ op: "update", table: "profiles", match: { user_id: ctx.userId }, set });
  // Stored doctor reports that show the corrected answer are flagged and their share links revoked (plan B05).
  if (corrected) ops.push(...(await staleDoctorReportOps(ctx.db, ctx.userId)));
  return ctx.commit(ops, 200, { profile: { ...u.profile, ...set }, zone_change: zonePreview });
});
