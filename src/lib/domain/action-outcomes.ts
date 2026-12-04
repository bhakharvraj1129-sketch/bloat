export const ACTIONS = {
  walk: "Walking", rest: "Resting", position: "Changing position", warmth: "Applying warmth", other: "Other", none: "Nothing tried",
} as const;
export const FEELINGS = { better: "Better", same: "About the same", worse: "Worse", not_sure: "Not sure" } as const;

type Timed = { id: string; episode_id: string; zone: string; offset_min: number; precision: "exact" | "approximate"; revision: number };
export type EpisodeAction = Timed & { kind: keyof typeof ACTIONS; tried_at: string; duration_minutes: number | null; note: string | null };
export type ActionFollowup = Timed & { action_id: string; checked_at: string; feeling: keyof typeof FEELINGS; rating: number | null };

export function eligibleFollowups(action: EpisodeAction, followups: ActionFollowup[]) {
  return followups.filter((row) => row.action_id === action.id && Date.parse(row.checked_at) >= Date.parse(action.tried_at))
    .sort((a, b) => b.checked_at.localeCompare(a.checked_at) || b.id.localeCompare(a.id));
}

export function actionSummary(actions: EpisodeAction[], followups: ActionFollowup[]) {
  return Object.keys(ACTIONS).flatMap((kind) => {
    const records = actions.filter((action) => action.kind === kind);
    let better = 0, same = 0, worse = 0, answered = 0, uncertain = 0, missing = 0, overlap = 0, followupCount = 0;
    for (const action of records) {
      const started = Date.parse(action.tried_at);
      const replies = eligibleFollowups(action, followups);
      followupCount += replies.length;
      const latest = replies[0];
      if (!latest) { missing++; continue; }
      if (actions.some((other) => other.id !== action.id && other.kind !== "none" && other.episode_id === action.episode_id &&
        Date.parse(other.tried_at) <= Date.parse(latest.checked_at) &&
        (Date.parse(other.tried_at) + (other.duration_minutes ?? 0) * 60_000 >= started ||
          other.precision === "approximate" || action.precision === "approximate" || latest.precision === "approximate"))) overlap++;
      if (latest.feeling === "not_sure") { uncertain++; continue; }
      answered++;
      if (latest.feeling === "better") better++;
      if (latest.feeling === "same") same++;
      if (latest.feeling === "worse") worse++;
    }
    return records.length ? [{ kind: kind as keyof typeof ACTIONS, records: records.length, better, same, worse, answered, uncertain, missing, overlap, followupCount }] : [];
  });
}
