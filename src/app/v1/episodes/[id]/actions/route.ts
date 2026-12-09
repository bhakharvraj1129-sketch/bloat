import { randomUUID } from "node:crypto";
import { z } from "zod";
import { ACTIONS, FEELINGS, RECORD_ONLY_ACTIONS, actionSummary, type EpisodeAction, type ActionFollowup } from "@/lib/domain/action-outcomes";
import { getEpisode } from "@/server/episodes";
import { ApiError, notFound, ok, route, type Ctx } from "@/server/http";
import { ifMatch, timeInput } from "@/server/schemas";
import { loadUser, resolveTime } from "@/server/userdata";
import { DbError, type Op } from "@/server/db";

const actionFields = {
  kind: z.enum(Object.keys(ACTIONS) as [keyof typeof ACTIONS, ...(keyof typeof ACTIONS)[]]),
  duration_minutes: z.number().int().min(1).max(1440).nullable().optional(),
  note: z.string().trim().max(500).nullable().optional(),
};
const followupFields = {
  action_id: z.uuid(),
  feeling: z.enum(Object.keys(FEELINGS) as [keyof typeof FEELINGS, ...(keyof typeof FEELINGS)[]]),
  rating: z.number().int().min(0).max(10).nullable().optional(),
};
const fields = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("action"), id: z.uuid().optional(), at: timeInput.optional(), ...actionFields }),
  z.strictObject({ type: z.literal("followup"), id: z.uuid().optional(), at: timeInput.optional(), ...followupFields }),
]);
type Input = z.infer<typeof fields>;
const tableFor = (type: Input["type"]) => type === "action" ? "episode_actions" : "episode_action_followups";

async function records(ctx: Ctx<unknown>, episodes: string[]) {
  const [actions, followups] = await Promise.all([
    ctx.db.from("episode_actions").select("id,episode_id,kind,tried_at,zone,offset_min,precision,duration_minutes,note,revision")
      .eq("user_id", ctx.userId).in("episode_id", episodes).order("tried_at").order("id"),
    ctx.db.from("episode_action_followups").select("id,episode_id,action_id,checked_at,zone,offset_min,precision,feeling,rating,revision")
      .eq("user_id", ctx.userId).in("episode_id", episodes).order("checked_at").order("id"),
  ]);
  if (actions.error || followups.error || actions.data?.length === 1000 || followups.data?.length === 1000) {
    throw new ApiError(503, "UNAVAILABLE", "Couldn’t load these episode records. Try again.");
  }
  return { actions: (actions.data ?? []) as EpisodeAction[], followups: (followups.data ?? []).filter((row) => actions.data?.some((action) => action.id === row.action_id)) as ActionFollowup[] };
}

export const GET = route({}, async (ctx) => {
  const episode = await getEpisode(ctx.db, ctx.userId, ctx.params.id!);
  const history = new URL(ctx.req.url).searchParams.get("history") === "1";
  if (!history) return ok(await records(ctx, [episode.id]));
  let query = ctx.db.from("episodes").select("id,started_at,ended_at").eq("user_id", ctx.userId)
    .lt("started_at", episode.started_at).order("started_at", { ascending: false }).limit(20);
  if (episode.feel.length) query = query.overlaps("feel", episode.feel);
  const prior = await query;
  if (prior.error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load past episodes. Try again.");
  const earlier = (prior.data ?? []) as Array<{ id: string; started_at: string; ended_at: string | null }>;
  const data = earlier.length ? await records(ctx, earlier.map((row) => row.id)) : { actions: [], followups: [] };
  const eligible = data.actions.filter((action) => {
    const source = earlier.find((row) => row.id === action.episode_id);
    return source && inEpisode(action.tried_at, source, action.precision);
  });
  return ok({ ...data, earlier, matched_feelings: episode.feel.length > 0, summary: actionSummary(eligible, data.followups) });
});

function inEpisode(iso: string, episode: { started_at: string; ended_at: string | null }, precision: string) {
  const tolerance = precision === "approximate" ? 60_000 : 0;
  const time = Date.parse(iso);
  return time + tolerance >= Date.parse(episode.started_at) && (!episode.ended_at || time - tolerance <= Date.parse(episode.ended_at));
}

async function write(ctx: Ctx<Input>, editing: boolean) {
  const episode = await getEpisode(ctx.db, ctx.userId, ctx.params.id!);
  const body = ctx.body;
  if (editing !== Boolean(body.id) || (!editing && !body.at)) {
    throw new ApiError(422, "VALIDATION", "Choose a record or provide a time for the new entry.");
  }
  const { actions, followups } = await records(ctx, [episode.id]);
  const table = tableFor(body.type);
  const current = body.type === "action" ? actions.find((row) => row.id === body.id) : followups.find((row) => row.id === body.id);
  if (editing && !current) notFound("Entry");
  if (current && ifMatch(ctx.req) !== current.revision) throw new ApiError(409, "REVISION_CONFLICT", "This entry changed. Reload and try again.");
  const time = body.at ? resolveTime(body.at, await loadUser(ctx.db, ctx.userId, ctx.now), ctx.now) : null;
  const action = body.type === "followup" ? actions.find((row) => row.id === body.action_id) : null;
  if (body.type === "followup" && !action) notFound("Action");
  // A medicine is a record only: no "how did you feel afterward" is asked or stored for it.
  if (!editing && action && RECORD_ONLY_ACTIONS.has(action.kind)) throw new ApiError(422, "RECORD_ONLY", "A medicine is kept as a record only, without a follow-up.");
  if (current && "action_id" in current && current.action_id !== action?.id) throw new ApiError(422, "VALIDATION", "A follow-up stays with the action it was recorded for.");
  const iso = time?.iso ?? (current && ("tried_at" in current ? current.tried_at : current.checked_at));
  if (!iso) throw new ApiError(422, "VALIDATION", "Choose a time.");
  const at = Date.parse(iso);
  if (body.type === "action" && (!inEpisode(iso, episode, time?.precision ?? current?.precision ?? "exact") ||
      followups.some((row) => row.action_id === body.id && Date.parse(row.checked_at) < at))) {
    throw new ApiError(422, "ACTION_TIME", "Choose a time within the episode and before its follow-ups.");
  }
  if (action && at < Date.parse(action.tried_at)) throw new ApiError(422, "FOLLOWUP_TIME", "Choose a time on or after the action.");
  const id = current?.id ?? randomUUID();
  const set = {
    revision: (current?.revision ?? 0) + 1,
    ...(time ? { zone: time.zone, offset_min: time.offset_min, precision: time.precision } : {}),
    ...(body.type === "action"
      ? { kind: body.kind, tried_at: iso, duration_minutes: body.duration_minutes ?? null, note: body.note || null }
      : { action_id: body.action_id, checked_at: iso, feeling: body.feeling, rating: body.rating ?? null }),
  };
  try {
    const ops: Op[] = [];
    if (action) {
      // Serialize against changes to the action time while validating this follow-up.
      ops.push({ op: "update", table: "episode_actions", match: { id: action.id, revision: action.revision },
        set: { revision: action.revision + 1 }, require: true });
    }
    ops.push(current
      ? { op: "update", table, match: { id, revision: current.revision, episode_id: episode.id }, set, require: true }
      : { op: "insert", table, row: { ...set, id, episode_id: episode.id } });
    return await ctx.commit(ops, current ? 200 : 201, { id, ...set });
  } catch (error) {
    if (error instanceof DbError && error.isNoMatch) throw new ApiError(409, "REVISION_CONFLICT", "This entry changed. Reload and try again.");
    throw error;
  }
}

export const POST = route({ body: fields, mutation: true, capability: "recording" }, (ctx) => write(ctx, false));
export const PATCH = route({ body: fields, mutation: true }, (ctx) => write(ctx, true));

const deletion = z.strictObject({ type: z.enum(["action", "followup"]), id: z.uuid() });

export const DELETE = route({ body: deletion, mutation: true }, async (ctx) => {
  const episode = await getEpisode(ctx.db, ctx.userId, ctx.params.id!);
  const { type, id } = ctx.body;
  const table = tableFor(type);
  const result = await ctx.db.from(table).select("id,revision").eq("user_id", ctx.userId).eq("episode_id", episode.id).eq("id", id).maybeSingle();
  if (result.error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load the entry to delete.");
  if (!result.data) notFound("Entry");
  if (ifMatch(ctx.req) !== result.data.revision) throw new ApiError(409, "REVISION_CONFLICT", "This entry changed. Reload and try again.");
  try {
    return await ctx.commit([{ op: "delete", table, match: { id, episode_id: episode.id, revision: result.data.revision }, require: true }], 200, { deleted: true });
  } catch (error) {
    if (error instanceof DbError && error.isNoMatch) throw new ApiError(409, "REVISION_CONFLICT", "This entry changed. Reload and try again.");
    throw error;
  }
});
