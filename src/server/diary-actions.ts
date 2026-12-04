import { ACTIONS, FEELINGS } from "@/lib/domain/action-outcomes";
import { addDays, analysisDate } from "@/lib/time";
import type { Ctx } from "./http";
import type { UserCtx } from "./userdata";

export async function diaryActions(ctx: Pick<Ctx<unknown>, "db" | "userId">, user: UserCtx, date: string) {
  const start = `${addDays(date, -1)}T00:00:00Z`;
  const end = `${addDays(date, 2)}T00:00:00Z`;
  const [actions, replies] = await Promise.all([
    ctx.db.from("episode_actions").select("id,episode_id,kind,tried_at,precision,episodes!inner(started_at)")
      .eq("user_id", ctx.userId).gte("tried_at", start).lt("tried_at", end).neq("kind", "none"),
    ctx.db.from("episode_action_followups").select("id,episode_id,feeling,checked_at,precision,episodes!inner(started_at)")
      .eq("user_id", ctx.userId).gte("checked_at", start).lt("checked_at", end),
  ]);
  const sourceDate = (join: unknown) => analysisDate(Date.parse((join as { started_at: string }).started_at), user.periods);
  const records = [
    ...(actions.data ?? []).map(row => ({ id: String(row.id), episodeId: String(row.episode_id), episodeDate: sourceDate(row.episodes), at: String(row.tried_at),
      text: ACTIONS[row.kind as keyof typeof ACTIONS], approximate: row.precision === "approximate", followup: false })),
    ...(replies.data ?? []).map(row => ({ id: String(row.id), episodeId: String(row.episode_id), episodeDate: sourceDate(row.episodes), at: String(row.checked_at),
      text: FEELINGS[row.feeling as keyof typeof FEELINGS], approximate: row.precision === "approximate", followup: true })),
  ];
  return records.filter(row => analysisDate(Date.parse(row.at), user.periods) === date);
}
