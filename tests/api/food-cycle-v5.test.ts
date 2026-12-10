import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { asUser, at, call, exact, onboarded, proUser } from "./helpers";

const now = at("2026-11-29", "12:00", "-05:00");
// LOCAL stack only: writes a record as an earlier version of the app would have saved it.
const sqlLocal = (q: string) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-tAc", q], { encoding: "utf8" }).trim();
const cycle = { answers: [{ question_id: "PROFILE-GENDER", value: "woman", answered_at: now }] };

describe("Meal and period records v5", () => {
  it.each(["free", "pro"] as const)("uses the explicit profile choice on a new %s account", async (plan) => {
    const answer = (value: string) => ({ question_id: "PROFILE-GENDER", value, answered_at: now });
    const make = plan === "pro" ? proUser : onboarded;
    const [woman, man] = await Promise.all([
      make("US", { answers: [answer("woman")] }),
      make("US", { answers: [answer("man"), { question_id: "ON-10", value: ["cycle_context"], answered_at: now }] }),
    ]);
    const options = { now };
    expect((await call(woman, "GET", "/v1/me/state", undefined, options)).body).toMatchObject({ plan, periods_available: true });
    expect((await call(woman, "GET", "/v1/periods?compare=1", undefined, options)).body).toMatchObject({
      enabled: true, records: [], comparison: { state: "not_enough", completedPeriods: 0 },
    });
    expect((await call(man, "GET", "/v1/me/state", undefined, options)).body).toMatchObject({ plan, periods_available: false });
    expect((await call(man, "GET", "/v1/periods?compare=1", undefined, options)).body).toMatchObject({ enabled: false, records: [], comparison: null });
    expect((await call(woman, "GET", "/v1/me/profile?periods=1", undefined, options)).body).toEqual({ periods_available: true });
    expect((await call(man, "GET", `/v1/me/profile?periods=1&user_id=${woman.id}`, undefined, options)).body).toEqual({ periods_available: false });
    expect((await call(man, "POST", "/v1/periods", { kind: "start", date: "2026-11-28", precision: "exact" }, options)).status).toBe(403);
  });

  it("creates, corrects, exports and deletes private period rows, with revisions and orphan protection", async () => {
    const [owner, stranger, optedOut] = await Promise.all([proUser("US", cycle), onboarded("US", cycle), onboarded()]);
    const opts = { now };
    const start = { kind: "start", date: "2026-11-18", precision: "exact" };
    const end = { kind: "end", date: "2026-11-21", precision: "exact" };
    const day = { kind: "daily", date: "2026-11-19", precision: "approximate", flow: "spotting", observations: { cramps: "mild", sleep: "prefer_not_to_say" } };
    expect((await call(optedOut, "POST", "/v1/periods", day, opts)).status).toBe(403);
    expect((await call(owner, "POST", "/v1/periods", end, opts)).status).toBe(422);
    const begun = await call(owner, "POST", "/v1/periods", start, opts);
    expect(begun.status).toBe(201);
    const ended = await call(owner, "POST", "/v1/periods", end, opts);
    expect(ended.status).toBe(201);
    const created = await call(owner, "POST", "/v1/periods", day, opts);
    expect(created.status).toBe(201);
    const path = `/v1/periods/${created.body.record.id}`;
    const patch = { ...day, date: "2026-11-20", flow: "heavy" };
    expect((await call(stranger, "PATCH", path, patch, { now, ifMatch: 1 })).status).toBe(404);
    const rls = await asUser(stranger).from("cycle_events").select("id").eq("id", created.body.record.id);
    expect(rls.error).toBeNull();
    expect(rls.data).toEqual([]);
    expect((await call(owner, "PATCH", path, patch, { now, ifMatch: 1 })).body.record).toMatchObject({ revision: 2, date: patch.date, zone: "America/New_York" });
    expect((await call(owner, "PATCH", path, day, { now, ifMatch: 1 })).status).toBe(409);
    expect((await call(owner, "GET", "/v1/periods?export=1", undefined, opts)).body.cycle_events).toHaveLength(3);
    expect((await call(owner, "GET", "/v1/periods?month=2026-11&compare=1", undefined, opts)).body.comparison).toMatchObject({ state: "not_enough", completedPeriods: 1 });
    expect((await call(owner, "PATCH", `/v1/periods/${ended.body.record.id}`, { ...end, date: "2026-11-15" }, { now, ifMatch: 1 })).status).toBe(422);
    expect((await call(owner, "DELETE", path, undefined, { now, ifMatch: 2 })).status).toBe(200);
    expect((await call(owner, "GET", "/v1/periods?month=2026-11", undefined, opts)).body.records).toHaveLength(2);
  });

  it("no longer asks about low mood or low energy, and keeps earlier answers through an edit (D51)", async () => {
    const owner = await proUser("US", cycle);
    const opts = { now };
    for (const observations of [{ mood: "mild" }, { energy: "strong" }]) {
      expect((await call(owner, "POST", "/v1/periods", { kind: "daily", date: "2026-11-19", precision: "exact", observations }, opts)).status).toBe(422);
    }
    const created = await call(owner, "POST", "/v1/periods", { kind: "daily", date: "2026-11-19", precision: "exact", observations: { cramps: "mild" } }, opts);
    expect(created.status).toBe(201);
    // An answer saved before the change (written here straight to the local database) stays as it was.
    sqlLocal(`update public.cycle_events set observations = observations || '{"mood":"moderate"}'::jsonb where id = '${created.body.record.id}'`);
    const edited = await call(owner, "PATCH", `/v1/periods/${created.body.record.id}`, { kind: "daily", date: "2026-11-19", precision: "exact", observations: { cramps: "strong" } }, { now, ifMatch: 1 });
    expect(edited.status, JSON.stringify(edited.body)).toBe(200);
    expect(edited.body.record.observations).toEqual({ mood: "moderate", cramps: "strong" });
    const { data } = await asUser(owner).from("cycle_events").select("observations").eq("id", created.body.record.id).single();
    expect(data!.observations).toEqual({ mood: "moderate", cramps: "strong" });
  });

  it("links immutable recipe versions, excludes changed serving from the old recipe, and scopes reads to owners", async () => {
    const [owner, stranger] = await Promise.all([proUser(), proUser()]);
    const opts = { now };
    const save = (fields: Record<string, unknown>) => call(owner, "POST", "/v1/meals", {
      save_key: randomUUID(), dish_text: "Tomato stew", eaten: exact("2026-11-28", "19:15"), ...fields,
    }, opts);
    const original = await save({ manual_ingredients: [{ name: "onion", answer: "had" }], save_as_dish: {} });
    expect(original.status).toBe(201);
    const dish = original.body.saved_dish_id;
    const remembered = await call(owner, "GET", `/v1/dishes/${dish}?version=1`);
    expect(remembered.body.dish.ingredients).toMatchObject([{ name: "onion", answer: "had" }]);
    expect((await call(stranger, "GET", `/v1/dishes/${dish}?version=1`)).status).toBe(404);
    const repeated = await save({ saved_dish_id: dish, saved_dish_version: 1 });
    expect(repeated.status).toBe(201);
    const changed = await save({ manual_ingredients: [{ name: "onion", answer: "didnt_have" }], save_as_dish: { replace: dish, revision: 1 } });
    expect(changed.status).toBe(201);
    const conflict = await save({ manual_ingredients: [{ name: "onion", answer: "had" }], save_as_dish: { replace: dish, revision: 1 } });
    expect(conflict.status).toBe(409);
    const historical = await call(owner, "GET", "/v1/days/2026-11-28", undefined, opts);
    expect(historical.body.meals.find((m: { id: string }) => m.id === repeated.body.meal.id)).toMatchObject({
      saved_dish_version: 1, ingredients: [{ name: "onion", answer: "had" }],
    });
    const ingredient = historical.body.meals.find((m: { id: string }) => m.id === repeated.body.meal.id).ingredients[0];
    const corrected = await call(owner, "PATCH", `/v1/meals/${repeated.body.meal.id}`, {
      ingredient_edits: { remove: [ingredient.id], add: [{ name: "onion", answer: "not_sure" }] }, eaten: { mode: "unknown" }, portion: "small",
    }, { now, ifMatch: 1 });
    expect(corrected.status).toBe(200);
    expect(corrected.body.meal).toMatchObject({ saved_dish_version: null, time_precision: "unknown", portion: "small" });
    expect((await call(owner, "GET", `/v1/dishes/${dish}?version=1`)).body.dish.ingredients[0].answer).toBe("had");
    expect((await call(stranger, "GET", "/v1/days/2026-11-28", undefined, opts)).body.meals).toEqual([]);
    const lag = await call(owner, "GET", "/v1/insights/meal-timing?kind=ingredient&value=onion&dish=" + dish + "&version=1", undefined, opts);
    if (lag.status !== 404) expect(lag.body).toMatchObject({ method: "meal-lag-v1-exploratory", had: { occasions: 1, observed: 0 }, comparison: { occasions: 0 }, state: "not_enough" });
  });
});
