// D21 (owner's 30 Nov 2026 message): EP-04 is the person's own suspicion, saved with the episode, never a cause.
import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { asUser, at, call, NY, onboarded, proUser } from "./helpers";

const now = at("2026-11-10", "15:00", NY);
const mealBy = async (u: Awaited<ReturnType<typeof proUser>>) =>
  (await call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "rajma chawal", eaten: { mode: "now" } }, { now: at("2026-11-10", "13:00", NY) })).body.meal.id as string;

describe("Suspected meal or activity (D21, EP-04)", () => {
  it("saves the person's own meal as a suspicion with the episode", async () => {
    const u = await proUser();
    const mealId = await mealBy(u);
    const r = await call(u, "POST", "/v1/episodes", { strength: 5, started: { mode: "now" }, suspicion: { kind: "meal", meal_id: mealId } }, { now });
    expect(r.status).toBe(201);
    const { data } = await asUser(u).from("episode_suspicions").select("kind,meal_id,activity_id");
    expect(data).toEqual([{ kind: "meal", meal_id: mealId, activity_id: null }]);
  });

  it("another person's meal answers like a missing one, and nothing is saved", async () => {
    const owner = await proUser();
    const other = await proUser();
    const mealId = await mealBy(owner);
    const r = await call(other, "POST", "/v1/episodes", { strength: 5, started: { mode: "now" }, suspicion: { kind: "meal", meal_id: mealId } }, { now });
    expect(r.status).toBe(404);
    expect(((await asUser(other).from("episodes").select("id")).data ?? [])).toHaveLength(0);
  });

  it("a habit needs its ID; Not sure needs nothing more", async () => {
    const u = await proUser();
    expect((await call(u, "POST", "/v1/episodes", { strength: 4, started: { mode: "now" }, suspicion: { kind: "activity" } }, { now })).status).toBe(422);
    const ok = await call(u, "POST", "/v1/episodes", { strength: 4, started: { mode: "now" }, suspicion: { kind: "not_sure" } }, { now });
    expect(ok.status).toBe(201);
  });

  it("follows the plan's Pro rule", async () => {
    const u = await onboarded();
    const r = await call(u, "POST", "/v1/episodes", { strength: 4, started: { mode: "now" }, suspicion: { kind: "not_sure" } }, { now });
    expect(r.status).toBe(403);
  });
});
