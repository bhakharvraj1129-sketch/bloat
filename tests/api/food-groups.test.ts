// D30 (owner's 30 Nov 2026 message): food groups marked by hand, without the AI check. Unknown stays unknown.
import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { asUser, at, call, NY, onboarded, proUser } from "./helpers";

const now = at("2026-11-10", "13:00", NY);
const meal = (extra: Record<string, unknown> = {}) => ({ save_key: randomUUID(), dish_text: "chole bhature", eaten: { mode: "now" }, origin: "home", ...extra });
const rowsOf = async (u: Awaited<ReturnType<typeof proUser>>, mealId: string) =>
  ((await asUser(u).from("meal_ingredients").select("name,food_group,answer,source,ai_listed").eq("meal_id", mealId)).data ?? []);

describe("Food groups by hand (D30)", () => {
  it("stores only the groups answered, as the person's own, and marks the meal manual", async () => {
    const u = await proUser();
    const r = await call(u, "POST", "/v1/meals", meal({ food_groups: [{ food_group: "TAG-04", answer: "had" }, { food_group: "TAG-07", answer: "not_sure" }] }), { now });
    expect(r.status).toBe(201);
    expect(r.body.meal.ai_check_status).toBe("manual");
    const rows = await rowsOf(u, r.body.meal.id);
    expect(rows).toHaveLength(2);
    expect(rows.every((x: any) => x.source === "user_added" && x.ai_listed === false)).toBe(true);
    expect(rows.find((x: any) => x.food_group === "TAG-04")).toMatchObject({ name: "Beans, peas and lentils", answer: "had" });
    expect(rows.some((x: any) => x.food_group === "TAG-01")).toBe(false); // left alone: unknown, not "didn't have"
  });

  it("rejects unknown groups, repeated groups and an 'unknown' answer", async () => {
    const u = await proUser();
    for (const groups of [[{ food_group: "TAG-13", answer: "had" }], [{ food_group: "TAG-01", answer: "had" }, { food_group: "TAG-01", answer: "didnt_have" }], [{ food_group: "TAG-02", answer: "unknown" }]]) {
      const r = await call(u, "POST", "/v1/meals", meal({ food_groups: groups }), { now });
      expect(r.status).toBe(422);
    }
    expect(((await asUser(u).from("meals").select("id")).data ?? [])).toHaveLength(0);
  });

  it("is not mixed with the ingredient check's answers", async () => {
    const u = await proUser();
    const r = await call(u, "POST", "/v1/meals", meal({ food_groups: [{ food_group: "TAG-04", answer: "had" }], mode: "dont_know" }), { now });
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe("FOOD_GROUPS_CONFLICT");
  });

  it("follows the plan's Pro rule (every beta tester has Pro switched on)", async () => {
    const u = await onboarded();
    const r = await call(u, "POST", "/v1/meals", meal({ food_groups: [{ food_group: "TAG-04", answer: "had" }] }), { now });
    expect(r.status).toBe(403);
    expect(r.body.error.code).toBe("PLAN_REQUIRED");
  });

  it("a repeated save with the same key saves once", async () => {
    const u = await proUser();
    const body = meal({ food_groups: [{ food_group: "TAG-03", answer: "had" }] });
    const a = await call(u, "POST", "/v1/meals", body, { now });
    const b = await call(u, "POST", "/v1/meals", body, { now });
    expect(a.status).toBe(201);
    expect([200, 201, 409]).toContain(b.status);
    expect(((await asUser(u).from("meals").select("id")).data ?? [])).toHaveLength(1);
    expect(await rowsOf(u, a.body.meal.id)).toHaveLength(1);
  });

  it("can be corrected later: replace, clear, stale revision and other people's meals", async () => {
    const u = await proUser();
    const other = await proUser();
    const r = await call(u, "POST", "/v1/meals", meal({ food_groups: [{ food_group: "TAG-04", answer: "had" }] }), { now });
    const id = r.body.meal.id;
    expect((await call(u, "PUT", `/v1/meals/${id}/food-groups`, { groups: [{ food_group: "TAG-03", answer: "didnt_have" }] }, { now })).status).toBe(422); // no If-Match
    const ok = await call(u, "PUT", `/v1/meals/${id}/food-groups`, { groups: [{ food_group: "TAG-03", answer: "didnt_have" }] }, { now, ifMatch: 1 });
    expect(ok.status).toBe(200);
    expect(await rowsOf(u, id)).toEqual([expect.objectContaining({ food_group: "TAG-03", answer: "didnt_have", source: "user_added" })]);
    expect((await call(u, "PUT", `/v1/meals/${id}/food-groups`, { groups: [] }, { now, ifMatch: 1 })).status).toBe(409);
    const cleared = await call(u, "PUT", `/v1/meals/${id}/food-groups`, { groups: [] }, { now, ifMatch: 2 });
    expect(cleared.status).toBe(200);
    expect(cleared.body.ai_check_status).toBe("not_requested");
    expect(await rowsOf(u, id)).toHaveLength(0);
    const theirs = await call(other, "PUT", `/v1/meals/${id}/food-groups`, { groups: [{ food_group: "TAG-01", answer: "had" }] }, { now, ifMatch: 3 });
    expect(theirs.status).toBe(404);
  });
});
