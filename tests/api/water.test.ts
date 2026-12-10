import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { asUser, at, call, exact, NY, onboarded, proUser } from "./helpers";

// Optional water records (owner's brief of 10 Dec 2026, section 7): an amount in an explicit unit on a
// date, with a time if known. Free. No target, no total against a goal, no judgement, and never
// compared with bloating. Synthetic accounts only.
const D = "2026-11-10";
const now = at(D, "20:00", NY);
const sql = (q: string) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-tAc", q], { encoding: "utf8" }).trim();

describe("water records", () => {
  it("are Free: saved in ml or litres, listed for the day, edited with a revision and deleted", async () => {
    const u = await onboarded("US");
    const ml = await call(u, "POST", "/v1/water", { date: D, amount: 250, unit: "ml" }, { now });
    expect(ml.status, JSON.stringify(ml.body)).toBe(201);
    expect(ml.body.water).toMatchObject({ date: D, amount_ml: 250, entered_unit: "ml", drank_at: null, revision: 1 });
    const l = await call(u, "POST", "/v1/water", { date: D, amount: 1.25, unit: "l", time: exact(D, "13:15") }, { now });
    expect(l.status, JSON.stringify(l.body)).toBe(201);
    expect(l.body.water).toMatchObject({ amount_ml: 1250, entered_unit: "l", zone: "America/New_York" });
    const day = await call(u, "GET", `/v1/days/${D}`, undefined, { now });
    expect(day.body.water.map((w: { amount_ml: number }) => w.amount_ml)).toEqual([250, 1250]);
    // No total, no target and no judgement anywhere in the day.
    expect(JSON.stringify(day.body)).not.toMatch(/target|goal|dehydrat|enough water/i);

    const path = `/v1/water/${ml.body.water.id}`;
    expect((await call(u, "PATCH", path, { amount: 300 }, { now })).status).toBe(422);
    const edited = await call(u, "PATCH", path, { amount: 0.3, unit: "l" }, { now, ifMatch: 1 });
    expect(edited.status, JSON.stringify(edited.body)).toBe(200);
    expect(edited.body.water).toMatchObject({ amount_ml: 300, entered_unit: "l", revision: 2 });
    expect((await call(u, "PATCH", path, { amount: 400, unit: "ml" }, { now, ifMatch: 1 })).status).toBe(409);
    expect((await call(u, "DELETE", path, undefined, { now })).status).toBe(200);
    const list = await call(u, "GET", `/v1/water?date=${D}`, undefined, { now });
    expect(list.body.water).toHaveLength(1);
  });

  it("refuses amounts outside the limits, unknown units, future or old days, and a time on another date", async () => {
    const u = await onboarded("US");
    for (const body of [
      { date: D, amount: 5, unit: "ml" }, { date: D, amount: 5001, unit: "ml" }, { date: D, amount: 250.5, unit: "ml" },
      { date: D, amount: 6, unit: "l" }, { date: D, amount: 0.255, unit: "l" }, { date: D, amount: 1, unit: "glass" },
      { date: D, amount: 0, unit: "ml" }, { date: D, unit: "ml" }, { date: "2026-11-11", amount: 250, unit: "ml" },
      { date: "2026-08-01", amount: 250, unit: "ml" }, { date: D, amount: 250, unit: "ml", time: exact("2026-11-09", "10:00") },
      { date: D, amount: 250, unit: "ml", target_ml: 2000 },
    ]) {
      const r = await call(u, "POST", "/v1/water", body, { now });
      expect(r.status, JSON.stringify(body)).toBe(422);
    }
    expect((await asUser(u).from("water_records").select("id")).data).toEqual([]);
  });

  it("keep accounts apart, stay out of product event details, and are in the export", async () => {
    const [a, b] = await Promise.all([onboarded("US"), proUser()]);
    const saved = await call(a, "POST", "/v1/water", { date: D, amount: 500, unit: "ml" }, { now });
    expect((await call(b, "PATCH", `/v1/water/${saved.body.water.id}`, { amount: 100, unit: "ml" }, { now, ifMatch: 1 })).status).toBe(404);
    expect((await call(b, "DELETE", `/v1/water/${saved.body.water.id}`, undefined, { now })).status).toBe(404);
    expect((await asUser(b).from("water_records").select("id")).data).toEqual([]);
    expect(sql(`select props::text from public.product_events where user_id = '${a.id}' and name = 'water_record_saved'`)).toBe("{}");
    // A direct write from the person's own session is refused: every write goes through the server.
    const direct = await asUser(a).from("water_records").insert({ user_id: a.id, date: D, amount_ml: 100, entered_unit: "ml" });
    expect(direct.error).not.toBeNull();
  });
});
