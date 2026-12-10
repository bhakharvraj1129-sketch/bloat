import { z } from "zod";
import { ApiError, route } from "@/server/http";
import { ifMatch } from "@/server/schemas";
import { foodGroupRows, foodGroupInput, getMeal, MANUAL_GROUP_NAMES, refuseIfItemAnswers } from "@/server/meals";
import type { Op } from "@/server/db";

// Replace a meal's hand-marked food groups (D30). An empty list clears them. Answers from the ingredient
// check, saved dishes and recalled meals are left as they are. Unanswered groups stay unknown.
const body = z.strictObject({
  groups: z.array(foodGroupInput).max(12).refine((g) => new Set(g.map((x) => x.food_group)).size === g.length, { message: "Each food group can be answered once." }),
});

const KEEP = new Set(["checked", "recalled", "dont_know"]);

export const PUT = route({ capability: "recording", body, mutation: true, feature: "meals_basic" }, async (ctx) => {
  if (ctx.plan !== "pro") throw new ApiError(403, "PLAN_REQUIRED", "This is part of Bloat Buddy Pro.");
  const m = await getMeal(ctx.db, ctx.userId, ctx.params.id!);
  const rev = ifMatch(ctx.req);
  if (rev === null) throw new ApiError(422, "IF_MATCH_REQUIRED", "Send the record's revision in If-Match.");
  if (rev !== m.revision) throw new ApiError(409, "REVISION_CONFLICT", "This record changed somewhere else. Reload and try again.", { revision: m.revision });
  const rows = foodGroupRows(m.id, ctx.body.groups);
  if (rows.length) await refuseIfItemAnswers(ctx.db, ctx.userId, m.id);
  const status = KEEP.has(m.ai_check_status) ? m.ai_check_status : rows.length ? "manual" : m.ai_check_status === "manual" ? "not_requested" : m.ai_check_status;
  const ops: Op[] = [
    ...MANUAL_GROUP_NAMES.map((name) => ({ op: "delete" as const, table: "meal_ingredients", match: { meal_id: m.id, source: "user_added", ai_listed: false, name } })),
    ...rows.map((row) => ({ op: "insert" as const, table: "meal_ingredients", row })),
    { op: "update", table: "meals", match: { id: m.id }, set: { ai_check_status: status, revision: m.revision + 1 } },
  ];
  return ctx.commit(ops, 200, { meal_id: m.id, ai_check_status: status, revision: m.revision + 1, food_groups: rows.map((r) => ({ food_group: r.food_group, answer: r.answer })) });
});
