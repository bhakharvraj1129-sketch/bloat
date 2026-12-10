import { actionSummary, eligibleFollowups, type ActionFollowup, type EpisodeAction, type StrengthSample } from "@/lib/domain/action-outcomes";
import { addDays, analysisDate, dayStartUtc, zoneForDate } from "@/lib/time";
import { ApiError, ok, route } from "@/server/http";
import { loadUser } from "@/server/userdata";

export const GET = route({}, async (ctx) => {
  const user = await loadUser(ctx.db, ctx.userId, ctx.now);
  const from = addDays(user.today, -89);
  const start = new Date(dayStartUtc(from, zoneForDate(from, user.periods))).toISOString();
  const end = new Date(ctx.now).toISOString();
  const [actions, replies] = await Promise.all([
    ctx.db.from("episode_actions").select("id,episode_id,kind,tried_at,zone,offset_min,precision,duration_minutes,note,revision,episodes!inner(started_at,ended_at)")
      .eq("user_id", ctx.userId).gte("tried_at", start).lte("tried_at", end).order("tried_at", { ascending: false }),
    ctx.db.from("episode_action_followups").select("id,action_id,episode_id,feeling,rating,checked_at,zone,offset_min,precision,revision")
      .eq("user_id", ctx.userId).gte("checked_at", start).lte("checked_at", end).order("checked_at"),
  ]);
  if (actions.error || replies.error || actions.data?.length === 1000 || replies.data?.length === 1000) {
    throw new ApiError(503, "UNAVAILABLE", "Couldn’t load action outcomes. Try again.");
  }
  const records = (actions.data as unknown as (EpisodeAction & { episodes: { started_at: string; ended_at: string | null } })[]).filter(action => {
    const at = Date.parse(action.tried_at);
    const tolerance = action.precision === "approximate" ? 60_000 : 0;
    return at + tolerance >= Date.parse(action.episodes.started_at) &&
      (!action.episodes.ended_at || at - tolerance <= Date.parse(action.episodes.ended_at));
  });
  const followups = replies.data as ActionFollowup[];
  // Strength readings of the episodes these actions belong to: the reading before each action.
  const episodeIds = [...new Set(records.map((row) => row.episode_id))];
  const samples = episodeIds.length ? await ctx.db.from("strength_samples").select("episode_id,strength,observed_at").eq("user_id", ctx.userId).in("episode_id", episodeIds) : { data: [], error: null };
  if (samples.error) throw new ApiError(503, "UNAVAILABLE", "Couldn’t load action outcomes. Try again.");
  // "Nothing tried" stays in: how bloating changed when no action was recorded.
  const groups = actionSummary(records, followups, (samples.data ?? []) as StrengthSample[]).map(group => ({
    ...group,
    sources: records.filter(row => row.kind === group.kind).flatMap(row => {
      const followup = eligibleFollowups(row, followups)[0];
      if (!followup) return [];
      const episodeDate = analysisDate(Date.parse(row.episodes.started_at), user.periods);
      return [{ id: row.id, date: analysisDate(Date.parse(row.tried_at), user.periods),
        href: `/day/${episodeDate}#entry-${row.episode_id}`, feeling: followup.feeling }];
    }),
  }));
  return ok({ from, to: user.today, date_format: user.profile.date_format, groups });
});
