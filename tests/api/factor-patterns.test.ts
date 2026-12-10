import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { addDays, at, call, exact, logDay, NY, onboarded, proUser, type Res, type User } from "./helpers";

// P2 factor comparisons (analytical spec D, section 3): bowel records and sleep records, compared with
// the Possible triggers rules. Off unless BLOAT_EXPLORATORY_PATTERNS=1, so the full checks need a SECOND
// local server from the same build:
//   BLOAT_EXPLORATORY_PATTERNS=1 pnpm exec next start -p 3300
//   BLOAT_EXPLORATORY_BASE_URL=http://127.0.0.1:3300 pnpm exec vitest run --project api tests/api/factor-patterns.test.ts
// Without it only the "switched off" checks run. Synthetic accounts only.

const ON = process.env.BLOAT_EXPLORATORY_BASE_URL;
const START = "2026-09-01";
const day = (i: number) => addDays(START, i);
const NOW = at(day(16), "10:00", NY);

async function on<T = any>(u: User, path: string, now = NOW): Promise<Res<T>> {
  const res = await fetch(`${ON}${path}`, { headers: { Authorization: `Bearer ${u.token}`, "x-bloat-test-now": now, "Idempotency-Key": randomUUID() } });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null } as Res<T>;
}

describe("factor comparisons, switched off (the preview's setting)", () => {
  it("are Pro, and not available while the switch is off", async () => {
    const free = await onboarded();
    expect((await call(free, "GET", "/v1/insights/factors")).body.error.code).toBe("PLAN_REQUIRED");
    const pro = await proUser();
    const r = await call(pro, "GET", "/v1/insights/factors");
    expect(r.status).toBe(404);
    expect(r.body.error.code).toBe("NOT_AVAILABLE");
  });
});

describe.skipIf(!ON)("meal timing, switched on", () => {
  it("answers on the switched-on server with not enough records, and stays unavailable on the preview's setting", async () => {
    const pro = await proUser();
    const path = "/v1/insights/meal-timing?kind=group&value=TAG-01";
    const r = await on(pro, path);
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body).toMatchObject({ method: "meal-lag-v1-exploratory", state: "not_enough" });
    expect(JSON.stringify(r.body)).not.toMatch(/trigger confirmed|cause of your bloating|diagnos/i);
    expect((await call(pro, "GET", path)).status).toBe(404);
  });
});

describe.skipIf(!ON)("factor comparisons, switched on", () => {
  it("compare loose-movement days with other fully recorded days, and leave unknown days out", async () => {
    const u = await proUser();
    for (let i = 0; i < 16; i++) {
      const date = day(i);
      const evening = at(date, "23:00", NY);
      const b = await call(u, "POST", "/v1/bowel", { occurred: exact(date, "09:00"), consistency: i % 2 ? "usual_for_me" : "loose" }, { now: evening });
      expect(b.status, JSON.stringify(b.body)).toBe(201);
      if (i < 2) expect((await call(u, "PUT", `/v1/days/${date}/sleep`, { quality: i ? "good" : "poor" }, { now: evening })).status).toBe(200);
      await logDay(u, date, { score: i % 2 ? 2 : 6, bowel: "all" });
    }
    const r = await on(u, "/v1/insights/factors");
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body.metric_version).toBe("factor_patterns_v2");
    expect(r.body.worth_watching.map((c: { target: { id: string } }) => c.target.id)).toEqual(["bowel_loose"]);
    expect(r.body.worth_watching[0]).toMatchObject({ with_days: 8, without_days: 8, mean_with: 6, mean_without: 2, difference: 4, first_half: 4, second_half: 4 });
    const waiting = Object.fromEntries(r.body.not_enough_data.map((c: { target: { id: string }; state: string }) => [c.target.id, c.state]));
    expect(waiting).toMatchObject({ bowel_movement: "ONE_GROUP_ONLY", sleep_poor: "SPARSE", sleep_shorter: "NO_ELIGIBLE_DATA", bowel_urgency: "NO_ELIGIBLE_DATA" });
    expect(JSON.stringify(r.body)).not.toMatch(/mood|energy/);
    expect(r.body.bowel_conflicts).toEqual([]);
    expect(r.body.sleep_baseline).toEqual({ records: 0, median_minutes: null, ready: false });
    expect(r.body.note).toMatch(/can follow bloating as well as come before it/);
    expect(JSON.stringify(r.body)).not.toMatch(/trigger confirmed|cause of your bloating|diagnos/i);

    // Someone else's records never appear, and a Free account is refused on this server too.
    const other = await proUser();
    const theirs = await on(other, "/v1/insights/factors");
    expect(theirs.body.worth_watching).toEqual([]);
    expect(theirs.body.no_clear_difference).toEqual([]);
    expect((await on(await onboarded(), "/v1/insights/factors")).body.error.code).toBe("PLAN_REQUIRED");
  });

  it("without complete coverage the same records show no loose-free days, and a contradicting review is listed and left out", async () => {
    const u = await proUser();
    for (let i = 0; i < 16; i++) {
      const date = day(i);
      const evening = at(date, "23:00", NY);
      expect((await call(u, "POST", "/v1/bowel", { occurred: exact(date, "09:00"), consistency: i % 2 ? "usual_for_me" : "loose" }, { now: evening })).status).toBe(201);
      // Some days say only part was recorded, one day says none happened although one was recorded.
      await logDay(u, date, { score: i % 2 ? 2 : 6, bowel: i === 3 ? "no_movements" : "some" });
    }
    const r = await on(u, "/v1/insights/factors");
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body.worth_watching).toEqual([]);
    const loose = r.body.not_enough_data.find((c: { target: { id: string } }) => c.target.id === "bowel_loose");
    expect([loose.with_days, loose.without_days, loose.state]).toEqual([8, 0, "ONE_GROUP_ONLY"]);
    expect(r.body.bowel_conflicts).toEqual([{ date: day(3), reason: "said_none_but_recorded" }]);
    expect(r.body.bowel_conflict_note).toMatch(/don't match/);
  });
});
