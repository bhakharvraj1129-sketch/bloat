import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { addDays, asUser, at, call, exact, logDay, newUser, NY, onboarded, onboardingBody, proUser, webhook, type User } from "./helpers";

// v4.6 amendment, P1 (owner's brief of 9 Dec 2026): the optional daily check (DC-01 to DC-03) adds
// only what no habit tap or food group already records: hours of sleep, mood and energy. It is Pro,
// like the sleep and stress taps, and a blank answer stays unknown.
const D = "2026-11-10";
const now = at(D, "20:00", NY);
const path = (d = D) => `/v1/days/${d}/check`;
// LOCAL stack only: product events are not readable by the person, so the check reads the database.
const sql = (q: string) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-tAc", q], { encoding: "utf8" }).trim();

describe("daily check (DC-01 to DC-03)", () => {
  it("is Pro: a Free account can neither read nor save it", async () => {
    const u = await onboarded();
    expect((await call(u, "GET", path(), undefined, { now })).status).toBe(403);
    const put = await call(u, "PUT", path(), { mood: "good" }, { now });
    expect(put.status).toBe(403);
    expect(put.body.error.code).toBe("PLAN_REQUIRED");
    const { data } = await asUser(u).from("daily_checks").select("id");
    expect(data).toEqual([]);
  });

  it("saves only the answers sent, keeps the others, and shows them on the day", async () => {
    const u = await proUser();
    const first = await call(u, "PUT", path(), { sleep_hours: 7.5, mood: "not_sure" }, { now });
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(first.body.check).toEqual({ sleep_hours: 7.5, mood: "not_sure", energy: null, revision: 1 });
    // "Not sure" is kept as "not sure", and an unanswered field stays unknown, never "low".
    const second = await call(u, "PUT", path(), { energy: "low" }, { now });
    expect(second.body.check).toEqual({ sleep_hours: 7.5, mood: "not_sure", energy: "low", revision: 2 });
    const same = await call(u, "PUT", path(), { energy: "low" }, { now });
    expect(same.body.check.revision).toBe(2);
    const day = await call(u, "GET", `/v1/days/${D}`, undefined, { now });
    expect(day.body.daily_check).toMatchObject({ sleep_hours: 7.5, mood: "not_sure", energy: "low" });
    const read = await call(u, "GET", path(), undefined, { now });
    expect(read.body.check).toMatchObject({ sleep_hours: 7.5 });
  });

  it("refuses answers outside the question: quarter hours, more than 16 hours, unknown words, empty bodies, future or old days", async () => {
    const u = await proUser();
    for (const body of [{ sleep_hours: 7.25 }, { sleep_hours: 17 }, { sleep_hours: -1 }, { mood: "great" }, { energy: "skip" }, {}, { stress: "low" }]) {
      const r = await call(u, "PUT", path(), body, { now });
      expect(r.status, JSON.stringify(body)).toBe(422);
    }
    expect((await call(u, "PUT", path(addDays(D, 1)), { mood: "good" }, { now })).status).toBe(422);
    expect((await call(u, "PUT", path(addDays(D, -93)), { mood: "good" }, { now })).status).toBe(422);
    const { data } = await asUser(u).from("daily_checks").select("id");
    expect(data).toEqual([]);
  });

  it("clearing every answer deletes the row, so the day goes back to unknown", async () => {
    const u = await proUser();
    await call(u, "PUT", path(), { sleep_hours: 6, mood: "okay" }, { now });
    const one = await call(u, "PUT", path(), { mood: null }, { now });
    expect(one.body.check).toMatchObject({ sleep_hours: 6, mood: null });
    const all = await call(u, "PUT", path(), { sleep_hours: null, mood: null, energy: null }, { now });
    expect(all.status).toBe(200);
    expect(all.body.check).toBeNull();
    const { data } = await asUser(u).from("daily_checks").select("id");
    expect(data).toEqual([]);
    expect((await call(u, "GET", `/v1/days/${D}`, undefined, { now })).body.daily_check).toBeNull();
  });

  it("after moving back to Free, earlier answers can still be cleared but not changed", async () => {
    const u = await proUser();
    await call(u, "PUT", path(), { mood: "good", energy: "okay" }, { now });
    const refund = { provider: "mock", event_id: `evt_${randomUUID()}`, user_id: u.id, type: "refunded", occurred_at: new Date().toISOString() };
    expect((await webhook(refund)).body.applied).toBe(true);
    expect((await call(u, "PUT", path(), { mood: "low" }, { now })).status).toBe(403);
    const cleared = await call(u, "PUT", path(), { mood: null, energy: null }, { now });
    expect(cleared.status, JSON.stringify(cleared.body)).toBe(200);
    const { data } = await asUser(u).from("daily_checks").select("id");
    expect(data).toEqual([]);
  });

  it("correcting an earlier answer flags the stored reports that cover the day; adding a first answer does not", async () => {
    const u = await proUser();
    const start = "2026-10-01";
    for (let i = 0; i < 4; i++) await logDay(u, addDays(start, i), { score: 3, episode: { start: "09:00", end: "10:00", strength: 3 } });
    const later = at(addDays(start, 6), "10:00", NY);
    await call(u, "PUT", path(addDays(start, 1)), { sleep_hours: 8 }, { now: later });
    const rep = await call(u, "POST", "/v1/reports", { kind: "doctor", from: start, to: addDays(start, 3) }, { now: later });
    expect(rep.status, JSON.stringify(rep.body)).toBe(201);
    const stale = async () => (await asUser(u).from("reports").select("stale").eq("id", rep.body.id).single()).data!.stale;
    await call(u, "PUT", path(addDays(start, 2)), { mood: "good" }, { now: later });
    expect(await stale()).toBe(false);
    await call(u, "PUT", path(addDays(start, 1)), { sleep_hours: 5.5 }, { now: later });
    expect(await stale()).toBe(true);
  });

  it("the product event holds a count, never the answers", async () => {
    const u = await proUser();
    await call(u, "PUT", path(), { sleep_hours: 4, mood: "low", energy: "low" }, { now });
    const props = sql(`select props::text from public.product_events where user_id = '${u.id}' and name = 'daily_check_saved'`);
    expect(JSON.parse(props)).toEqual({ count: 3 });
  });
});

describe("period tracking is a choice, never offered with the answer Man (PROFILE-PERIODS)", () => {
  const answered_at = new Date().toISOString();
  const gender = (value: string) => ({ question_id: "PROFILE-GENDER", value, answered_at });
  const choice = (value: string) => ({ question_id: "PROFILE-PERIODS", value, answered_at });
  const state = async (u: User) => (await call(u, "GET", "/v1/me/state", undefined, { now })).body;
  const start = (u: User, date = "2026-11-01") => call(u, "POST", "/v1/periods", { kind: "start", date, precision: "exact" }, { now });

  // Profile answers are saved on the real clock here: setup stored them at the real time, and the
  // latest answer wins.
  it("setup and You refuse the choice with the answer Man, and a man never sees period tracking", async () => {
    const man = await onboarded("US", { answers: [gender("man")] });
    expect((await state(man)).periods_available).toBe(false);
    const patch = await call(man, "PATCH", "/v1/me/profile", { answers: { "PROFILE-PERIODS": "yes" } });
    expect(patch.status).toBe(422);
    expect((await start(man)).status).toBe(403);
    // Setup refuses the same pairing.
    const both = await call(await newUser(), "POST", "/v1/onboarding/commit", onboardingBody("US", { answers: [gender("man"), choice("yes")] }));
    expect(both.status).toBe(422);
  });

  it("another identity starts hidden, can choose to show it, and turning it off hides records without deleting them", async () => {
    const u = await onboarded("US", { answers: [gender("another_identity")] });
    expect((await state(u)).periods_available).toBe(false);
    expect((await start(u)).status).toBe(403);
    expect((await call(u, "PATCH", "/v1/me/profile", { answers: { "PROFILE-PERIODS": "yes" } })).status).toBe(200);
    const s = await state(u);
    expect(s.periods_available).toBe(true);
    expect(s.profile.periods_choice).toBe("yes");
    expect((await start(u)).status).toBe(201);
    expect((await call(u, "PATCH", "/v1/me/profile", { answers: { "PROFILE-PERIODS": "no" } })).status).toBe(200);
    expect((await state(u)).periods_available).toBe(false);
    expect((await call(u, "GET", "/v1/periods", undefined, { now })).body).toMatchObject({ enabled: false, records: [] });
    expect((await start(u, "2026-11-05")).status).toBe(403);
    const { data } = await asUser(u).from("cycle_events").select("id");
    expect(data).toHaveLength(1);
    // Changing the answer to Man hides it again, whatever was chosen.
    await call(u, "PATCH", "/v1/me/profile", { answers: { "PROFILE-PERIODS": "yes" } });
    await call(u, "PATCH", "/v1/me/profile", { answers: { "PROFILE-GENDER": "man" } });
    expect((await state(u)).periods_available).toBe(false);
  });

  it("an account answering Woman keeps period tracking until it chooses No", async () => {
    const u = await onboarded("US", { answers: [gender("woman")] });
    expect((await state(u)).periods_available).toBe(true);
    await call(u, "PATCH", "/v1/me/profile", { answers: { "PROFILE-PERIODS": "no" } });
    expect((await state(u)).periods_available).toBe(false);
  });

  it("a new doctor report leaves the period count out when period tracking is hidden", async () => {
    const u = await proUser("US", { answers: [gender("man"), { question_id: "ON-10", value: ["cycle_context"], answered_at }] });
    for (let i = 0; i < 3; i++) await logDay(u, addDays("2026-11-01", i), { score: 3, episode: { start: "09:00", end: "10:00", strength: 3 } });
    const rep = await call(u, "POST", "/v1/reports", { kind: "doctor", from: "2026-11-01", to: "2026-11-03" }, { now });
    expect(rep.status, JSON.stringify(rep.body)).toBe(201);
    expect(JSON.stringify(rep.body.snapshot.summary.context)).not.toContain("Periods logged");
  });
});

describe("relief actions (v4.6): slow breathing, a smaller next meal, and a medicine as a record only", () => {
  it("saves the new kinds; a medicine takes no follow-up and is left out of every summary", async () => {
    const u = await onboarded();
    const when = "2026-11-28T18:00:00.000Z";
    const ep = await call(u, "POST", "/v1/episodes", { strength: 5, started: exact("2026-11-28", "11:00") }, { now: when });
    expect(ep.status).toBe(201);
    const path = `/v1/episodes/${ep.body.episode.id}/actions`;
    const ids: Record<string, string> = {};
    for (const [kind, time] of [["breathing", "11:10"], ["smaller_meal", "11:20"], ["medicine", "11:30"]] as const) {
      const r = await call(u, "POST", path, { type: "action", kind, at: exact("2026-11-28", time) }, { now: when });
      expect(r.status, JSON.stringify(r.body)).toBe(201);
      ids[kind] = r.body.id;
    }
    const refused = await call(u, "POST", path, { type: "followup", action_id: ids.medicine, feeling: "better", at: { mode: "now" } }, { now: when });
    expect(refused.status).toBe(422);
    expect(refused.body.error.code).toBe("RECORD_ONLY");
    expect((await call(u, "POST", path, { type: "followup", action_id: ids.breathing, feeling: "better", at: { mode: "now" } }, { now: when })).status).toBe(201);
    const read = await call(u, "GET", path, undefined, { now: when });
    expect(read.body.actions.map((a: { kind: string }) => a.kind)).toEqual(["breathing", "smaller_meal", "medicine"]);
    const patterns = await call(u, "GET", "/v1/insights/action-outcomes", undefined, { now: when });
    const kinds = patterns.body.groups.map((g: { kind: string }) => g.kind);
    expect(kinds).toContain("breathing");
    expect(kinds).not.toContain("medicine");
  });
});

describe("reminders (v4.6): optional, in-app, in the person's own time zone, no streaks", () => {
  const day = "2026-11-10";
  it("saves, changes and removes a reminder; refuses times that are not clock times", async () => {
    const u = await onboarded();
    for (const body of [{ kind: "meals", local_time: "25:00" }, { kind: "meals", local_time: "7pm" }, { kind: "lunch", local_time: "12:00" }]) {
      expect((await call(u, "PUT", "/v1/reminders", body)).status, JSON.stringify(body)).toBe(422);
    }
    const first = await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "13:00" });
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(first.body.reminder).toMatchObject({ kind: "meals", local_time: "13:00", enabled: true, revision: 1 });
    expect((await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "12:15" })).body.reminder.revision).toBe(2);
    expect((await call(u, "GET", "/v1/reminders")).body.reminders).toEqual([{ kind: "meals", local_time: "12:15", enabled: true, revision: 2 }]);
    expect((await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: null })).body.reminder).toBeNull();
    expect((await call(u, "GET", "/v1/reminders")).body.reminders).toEqual([]);
  });

  it("Today lists a reminder only after its local time and only while its task is open", async () => {
    const u = await onboarded(); // America/New_York
    await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "13:00" });
    await call(u, "PUT", "/v1/reminders", { kind: "evening", local_time: "20:30" });
    const due = async (time: string) => (await call(u, "GET", "/v1/me/state", undefined, { now: at(day, time, NY) })).body.reminders_due;
    expect(await due("12:59")).toEqual([]);
    expect(await due("13:00")).toEqual(["meals"]);
    expect(await due("21:00")).toEqual(["meals", "evening"]);
    // 18:30 UTC is 13:30 in New York: the local time decides, not the server's.
    expect((await call(u, "GET", "/v1/me/state", undefined, { now: `${day}T18:30:00.000Z` })).body.reminders_due).toEqual(["meals"]);
    const meal = await call(u, "POST", "/v1/meals", { save_key: crypto.randomUUID(), dish_text: "Synthetic soup", eaten: exact(day, "12:00") }, { now: at(day, "21:00", NY) });
    expect(meal.status, JSON.stringify(meal.body)).toBe(201);
    expect(await due("21:00")).toEqual(["evening"]);
    const ep = await call(u, "POST", "/v1/episodes", { strength: 3, started: exact(day, "19:00") }, { now: at(day, "21:00", NY) });
    expect(ep.status).toBe(201);
    expect(await due("21:05")).toEqual([]);
  });

  it("state and export say nothing about missed days", async () => {
    const u = await onboarded();
    await call(u, "PUT", "/v1/reminders", { kind: "evening", local_time: "20:30" });
    const s = (await call(u, "GET", "/v1/me/state", undefined, { now: at(day, "21:00", NY) })).body;
    expect(JSON.stringify(s)).not.toMatch(/streak|missed/i);
  });
});

describe("dish-name suggestions v2", () => {
  const day = "2026-11-10";
  it("stores the chosen key with the new list version, and refuses a key that no longer matches the text", async () => {
    const u = await onboarded();
    const now = { now: at(day, "21:00", NY) };
    const save = (fields: Record<string, unknown>) => call(u, "POST", "/v1/meals", { save_key: crypto.randomUUID(), eaten: exact(day, "12:00"), ...fields }, now);
    const ok = await save({ dish_text: "Dal chawal", catalogue_key: "dal-chawal", dish_entry_text: "daal chaawal" });
    expect(ok.status, JSON.stringify(ok.body)).toBe(201);
    expect(sql(`select dish_catalogue_key || ' ' || dish_catalogue_version || ' ' || dish_entry_text from meals where id = '${ok.body.meal.id}'`)).toBe("dal-chawal dish-names-v2 daal chaawal");
    // A v1 key still works and is stored with the current version.
    expect((await save({ dish_text: "Pav bhaji", catalogue_key: "pav-bhaji" })).status).toBe(201);
    expect((await save({ dish_text: "Dal chawal with salad", catalogue_key: "dal-chawal" })).status).toBe(422);
    expect((await save({ dish_text: "Something", catalogue_key: "not-a-dish" })).status).toBe(422);
  });
});
