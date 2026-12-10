import { expect, it } from "vitest";
import { actionSummary, type ActionFollowup, type EpisodeAction } from "@/lib/domain/action-outcomes";

it("uses the latest follow-up per action and separates missing, uncertain and overlapping records", () => {
  const time = (minute: number) => new Date(Date.UTC(2026, 11, 3, 12, minute)).toISOString();
  const common = { zone: "UTC", offset_min: 0, revision: 1, precision: "exact" as const };
  const action = (id: string, episode_id: string, minute: number, kind: EpisodeAction["kind"] = "walk"): EpisodeAction =>
    ({ ...common, id, episode_id, kind, tried_at: time(minute), duration_minutes: null, note: null });
  const follow = (id: string, action_id: string, episode_id: string, minute: number, feeling: ActionFollowup["feeling"]): ActionFollowup =>
    ({ ...common, id, action_id, episode_id, feeling, checked_at: time(minute), rating: null });
  const actions = [action("a", "one", 0), action("b", "two", 0), action("c", "three", 0), action("d", "one", 2, "rest")];
  const replies = [follow("x", "a", "one", 1, "worse"), follow("y", "a", "one", 8, "better"), follow("z", "b", "two", 9, "not_sure")];
  expect(actionSummary(actions, replies).find((row) => row.kind === "walk")).toEqual({
    kind: "walk", records: 3, better: 1, same: 0, worse: 0, answered: 1, missing: 1, uncertain: 1, overlap: 1, followupCount: 3,
    // Relief figures (v4.6): two exact waits until the latest follow-up, fewer than 3, so no typical value.
    strength_pairs: 0, median_strength_change: null, timed_followups: 2, median_minutes_to_followup: null,
    with_duration: 0, median_duration_minutes: null,
  });
});
