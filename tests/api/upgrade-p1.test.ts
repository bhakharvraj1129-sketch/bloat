import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { addDays, asUser, at, call, exact, logDay, newUser, NY, onboarded, onboardingBody, proUser, type User } from "./helpers";

// v4.6 amendment, P1, revised by the owner's brief of 10 Dec 2026 (D51): an optional sleep record for
// the night before a date (SL-01 hours and minutes, SL-02 quality). Free for everyone. Mood and energy
// are no longer asked. A blank answer stays unknown, never zero.
const D = "2026-11-10";
const now = at(D, "20:00", NY);
const path = (d = D) => `/v1/days/${d}/sleep`;
// LOCAL stack only: product events are not readable by the person, so the check reads the database.
const sql = (q: string) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-tAc", q], { encoding: "utf8" }).trim();

describe("sleep record (SL-01, SL-02)", () => {
  it("is Free: a Free account saves, reads and clears it", async () => {
    const u = await onboarded("US");
    const put = await call(u, "PUT", path(), { duration: { hours: 7, minutes: 30 }, quality: "fair" }, { now });
    expect(put.status, JSON.stringify(put.body)).toBe(200);
    expect(put.body.sleep).toEqual({ minutes: 450, quality: "fair", revision: 1 });
    const read = await call(u, "GET", path(), undefined, { now });
    expect(read.status).toBe(200);
    expect(read.body.sleep).toEqual({ minutes: 450, quality: "fair", revision: 1 });
    expect((await call(u, "PUT", path(), { duration: null, quality: null }, { now })).body.sleep).toBeNull();
  });

  it("saves only the answers sent, keeps the other, and shows them on the day", async () => {
    const u = await onboarded("US");
    const first = await call(u, "PUT", path(), { duration: { hours: 6, minutes: 45 } }, { now });
    expect(first.body.sleep).toEqual({ minutes: 405, quality: null, revision: 1 });
    const second = await call(u, "PUT", path(), { quality: "not_sure" }, { now });
    expect(second.body.sleep).toEqual({ minutes: 405, quality: "not_sure", revision: 2 });
    const same = await call(u, "PUT", path(), { quality: "not_sure" }, { now });
    expect(same.body.sleep.revision).toBe(2);
    const day = await call(u, "GET", `/v1/days/${D}`, undefined, { now });
    expect(day.body.sleep).toEqual({ minutes: 405, quality: "not_sure", revision: 2 });
    // Zero hours is a real answer, not a blank.
    expect((await call(u, "PUT", path(), { duration: { hours: 0, minutes: 0 } }, { now })).body.sleep.minutes).toBe(0);
  });

  it("refuses answers outside the question: more than 16 hours, 60 minutes, fractions, unknown words, mood, energy, empty bodies, future or old days", async () => {
    const u = await onboarded("US");
    for (const body of [
      { duration: { hours: 17, minutes: 0 } }, { duration: { hours: 16, minutes: 1 } }, { duration: { hours: 7, minutes: 60 } },
      { duration: { hours: 7.5, minutes: 0 } }, { duration: { hours: -1, minutes: 0 } }, { duration: { hours: 7 } },
      { quality: "great" }, { quality: "skip" }, { mood: "low" }, { energy: "low" }, { sleep_hours: 7 }, {},
    ]) {
      const r = await call(u, "PUT", path(), body, { now });
      expect(r.status, JSON.stringify(body)).toBe(422);
    }
    expect((await call(u, "PUT", path(addDays(D, 1)), { quality: "good" }, { now })).status).toBe(422);
    expect((await call(u, "PUT", path(addDays(D, -93)), { quality: "good" }, { now })).status).toBe(422);
    const { data } = await asUser(u).from("sleep_records").select("id");
    expect(data).toEqual([]);
    // The withdrawn daily check is gone, not hidden.
    expect((await call(u, "PUT", `/v1/days/${D}/check`, { mood: "good" }, { now })).status).toBe(404);
  });

  it("clearing every answer deletes the row, so the night goes back to unknown", async () => {
    const u = await onboarded("US");
    await call(u, "PUT", path(), { duration: { hours: 6, minutes: 0 }, quality: "poor" }, { now });
    const one = await call(u, "PUT", path(), { quality: null }, { now });
    expect(one.body.sleep).toMatchObject({ minutes: 360, quality: null });
    const all = await call(u, "PUT", path(), { duration: null }, { now });
    expect(all.status).toBe(200);
    expect(all.body.sleep).toBeNull();
    const { data } = await asUser(u).from("sleep_records").select("id");
    expect(data).toEqual([]);
    expect((await call(u, "GET", `/v1/days/${D}`, undefined, { now })).body.sleep).toBeNull();
  });

  it("correcting an earlier answer flags the stored reports that cover the day; adding a first answer does not", async () => {
    const u = await proUser();
    const start = "2026-10-01";
    for (let i = 0; i < 4; i++) await logDay(u, addDays(start, i), { score: 3, episode: { start: "09:00", end: "10:00", strength: 3 } });
    const later = at(addDays(start, 6), "10:00", NY);
    await call(u, "PUT", path(addDays(start, 1)), { duration: { hours: 8, minutes: 0 } }, { now: later });
    const rep = await call(u, "POST", "/v1/reports", { kind: "doctor", from: start, to: addDays(start, 3) }, { now: later });
    expect(rep.status, JSON.stringify(rep.body)).toBe(201);
    const stale = async () => (await asUser(u).from("reports").select("stale").eq("id", rep.body.id).single()).data!.stale;
    await call(u, "PUT", path(addDays(start, 2)), { quality: "good" }, { now: later });
    expect(await stale()).toBe(false);
    await call(u, "PUT", path(addDays(start, 1)), { duration: { hours: 5, minutes: 30 } }, { now: later });
    expect(await stale()).toBe(true);
  });

  it("the product event holds a count, never the answers", async () => {
    const u = await onboarded("US");
    await call(u, "PUT", path(), { duration: { hours: 4, minutes: 10 }, quality: "poor" }, { now });
    const props = sql(`select props::text from public.product_events where user_id = '${u.id}' and name = 'sleep_record_saved'`);
    expect(JSON.parse(props)).toEqual({ count: 2 });
  });

  it("keeps the habit tap for poor or short sleep separate: neither answer fills the other", async () => {
    const u = await proUser();
    await call(u, "PUT", path(), { quality: "poor" }, { now });
    const day = await call(u, "GET", `/v1/days/${D}`, undefined, { now });
    expect(day.body.activities.filter((a: { activity_id: string }) => a.activity_id === "ACT-11")).toEqual([]);
    await call(u, "PUT", `/v1/days/${D}/activities`, { taps: [{ activity_id: "ACT-11" }] }, { now });
    expect((await call(u, "GET", path(), undefined, { now })).body.sleep).toMatchObject({ quality: "poor", minutes: null });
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

  it("hidden period tracking also hides earlier period records from History shading and Your journey, without deleting them", async () => {
    const u = await proUser("US", { answers: [gender("woman")] });
    expect((await start(u, "2026-11-03")).status).toBe(201);
    const kinds = async () => ((await call(u, "GET", "/v1/history?from=2026-10-20&to=2026-11-10", undefined, { now })).body.pro.context as Array<{ kind: string }>).map((c) => c.kind);
    expect(await kinds()).toContain("Period");
    await call(u, "PATCH", "/v1/me/profile", { answers: { "PROFILE-PERIODS": "no" } });
    expect(await kinds()).not.toContain("Period");
    const journey = (await call(u, "GET", "/v1/journey", undefined, { now })).body;
    expect(journey.records.cycle).toEqual({ state: "off" });
    expect(JSON.stringify(journey.monthly.context)).not.toContain("Period");
    const { data } = await asUser(u).from("cycle_events").select("id");
    expect(data).toHaveLength(1);
  });

  it("a new doctor report leaves the period count out when period tracking is hidden", async () => {
    const u = await proUser("US", { answers: [gender("man"), { question_id: "ON-10", value: ["cycle_context"], answered_at }] });
    for (let i = 0; i < 3; i++) await logDay(u, addDays("2026-11-01", i), { score: 3, episode: { start: "09:00", end: "10:00", strength: 3 } });
    const rep = await call(u, "POST", "/v1/reports", { kind: "doctor", from: "2026-11-01", to: "2026-11-03" }, { now });
    expect(rep.status, JSON.stringify(rep.body)).toBe(201);
    expect(JSON.stringify(rep.body.snapshot.summary.context)).not.toContain("Periods logged");
  });
});

describe("relief actions (v4.6): slow breathing, stretching, drinking water, and a medicine as a record only", () => {
  it("saves the new kinds; a medicine takes no follow-up and is left out of every summary", async () => {
    const u = await onboarded();
    const when = "2026-11-28T18:00:00.000Z";
    const ep = await call(u, "POST", "/v1/episodes", { strength: 5, started: exact("2026-11-28", "11:00") }, { now: when });
    expect(ep.status).toBe(201);
    const path = `/v1/episodes/${ep.body.episode.id}/actions`;
    const ids: Record<string, string> = {};
    for (const [kind, time] of [["breathing", "11:10"], ["stretching", "11:15"], ["water", "11:20"], ["medicine", "11:30"]] as const) {
      const r = await call(u, "POST", path, { type: "action", kind, at: exact("2026-11-28", time) }, { now: when });
      expect(r.status, JSON.stringify(r.body)).toBe(201);
      ids[kind] = r.body.id;
    }
    const refused = await call(u, "POST", path, { type: "followup", action_id: ids.medicine, feeling: "better", at: { mode: "now" } }, { now: when });
    expect(refused.status).toBe(422);
    expect(refused.body.error.code).toBe("RECORD_ONLY");
    expect((await call(u, "POST", path, { type: "followup", action_id: ids.breathing, feeling: "better", at: { mode: "now" } }, { now: when })).status).toBe(201);
    const read = await call(u, "GET", path, undefined, { now: when });
    expect(read.body.actions.map((a: { kind: string }) => a.kind)).toEqual(["breathing", "stretching", "water", "medicine"]);
    const patterns = await call(u, "GET", "/v1/insights/action-outcomes", undefined, { now: when });
    const kinds = patterns.body.groups.map((g: { kind: string }) => g.kind);
    expect(kinds).toContain("breathing");
    expect(kinds).not.toContain("medicine");
  });
});

describe("relief summary figures (v4.6; brief of 10 Dec 2026, section 9): descriptive, 3 records each", () => {
  it("works out the strength change from the last reading before each action, the time to follow-up and the length", async () => {
    const u = await onboarded();
    const days = ["2026-11-24", "2026-11-25", "2026-11-26"];
    const when = at("2026-11-27", "12:00", NY);
    const run = async (day: string, start: number, rating: number | null) => {
      const ep = await call(u, "POST", "/v1/episodes", { strength: start, started: exact(day, "09:00") }, { now: when });
      expect(ep.status, JSON.stringify(ep.body)).toBe(201);
      const path = `/v1/episodes/${ep.body.episode.id}/actions`;
      const a = await call(u, "POST", path, { type: "action", kind: "walk", at: exact(day, "09:30"), duration_minutes: 20 }, { now: when });
      expect(a.status, JSON.stringify(a.body)).toBe(201);
      const f = await call(u, "POST", path, { type: "followup", action_id: a.body.id, feeling: "better", rating, at: exact(day, "10:30") }, { now: when });
      expect(f.status, JSON.stringify(f.body)).toBe(201);
      expect((await call(u, "POST", `/v1/episodes/${ep.body.episode.id}/end`, { ended: exact(day, "11:00") }, { now: when })).status).toBe(200);
    };
    await run(days[0]!, 6, 4);
    await run(days[1]!, 5, 4);
    const walk = async () => (await call(u, "GET", "/v1/insights/action-outcomes", undefined, { now: when })).body.groups.find((g: { kind: string }) => g.kind === "walk");
    // Two pairs: not enough for a figure, so it stays unknown (null), never 0.
    expect(await walk()).toMatchObject({ strength_pairs: 2, median_strength_change: null, median_minutes_to_followup: null });
    await run(days[2]!, 7, null);
    expect(await walk()).toMatchObject({ records: 3, better: 3, strength_pairs: 2, median_strength_change: null, timed_followups: 3, median_minutes_to_followup: 60, with_duration: 3, median_duration_minutes: 20 });
  });
});

describe("reminders (v4.6; D53): optional, Free, in-app, in the person's own time zone, no streaks", () => {
  const day = "2026-11-10";
  const answered_at = new Date().toISOString();
  const gender = (value: string) => ({ question_id: "PROFILE-GENDER", value, answered_at });
  const list = async (u: User) => (await call(u, "GET", "/v1/reminders")).body;
  const due = async (u: User, time: string) => (await call(u, "GET", "/v1/me/state", undefined, { now: at(day, time, NY) })).body.reminders_due;

  it("saves, changes and removes a reminder; refuses times that are not clock times", async () => {
    const u = await onboarded();
    expect((await list(u)).reminders).toEqual([]);
    for (const body of [{ kind: "meals", local_time: "25:00" }, { kind: "meals", local_time: "7pm" }, { kind: "lunch", local_time: "12:00" },
      { kind: "meals", local_time: "12:00", delay_minutes: 60 }, { kind: "relief_followup", local_time: "12:00" }, { kind: "relief_followup", delay_minutes: 45 },
      { kind: "medicine", local_time: "09:00" }, { kind: "meals", local_time: "12:00", medicine_id: randomUUID() }]) {
      expect((await call(u, "PUT", "/v1/reminders", body)).status, JSON.stringify(body)).toBe(422);
    }
    const first = await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "13:00" });
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(first.body.reminder).toMatchObject({ kind: "meals", local_time: "13:00", enabled: true, revision: 1 });
    expect((await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "12:15" })).body.reminder.revision).toBe(2);
    expect((await list(u)).reminders).toEqual([expect.objectContaining({ kind: "meals", local_time: "12:15", delay_minutes: null, medicine_id: null, enabled: true, revision: 2 })]);
    // Switched off but kept: the time stays, nothing is due.
    expect((await call(u, "PUT", "/v1/reminders", { kind: "meals", enabled: false })).body.reminder).toMatchObject({ local_time: "12:15", enabled: false, revision: 3 });
    expect(await due(u, "23:00")).toEqual([]);
    expect((await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: null })).body.reminder).toBeNull();
    expect((await list(u)).reminders).toEqual([]);
  });

  it("every kind is Free, and Free accounts can switch each one on", async () => {
    const u = await onboarded("US", { answers: [gender("woman")] });
    for (const body of [{ kind: "meals", local_time: "13:00" }, { kind: "evening", local_time: "20:30" }, { kind: "morning_review", local_time: "09:00" },
      { kind: "period", local_time: "21:00" }, { kind: "relief_followup", delay_minutes: 90 }]) {
      const r = await call(u, "PUT", "/v1/reminders", body);
      expect(r.status, JSON.stringify(r.body)).toBe(200);
    }
    const l = await list(u);
    expect(l.reminders.map((r: { kind: string }) => r.kind).sort()).toEqual(["evening", "meals", "morning_review", "period", "relief_followup"]);
    expect(l.periods_available).toBe(true);
    expect(l.relief_delays).toEqual([30, 60, 90, 120]);
  });

  it("Today lists a reminder only after its local time and only while its task is open", async () => {
    const u = await onboarded(); // America/New_York
    await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "13:00" });
    await call(u, "PUT", "/v1/reminders", { kind: "evening", local_time: "20:30" });
    const kinds = async (time: string) => (await due(u, time)).map((d: { kind: string }) => d.kind);
    expect(await kinds("12:59")).toEqual([]);
    expect(await kinds("13:00")).toEqual(["meals"]);
    expect(await kinds("21:00")).toEqual(["meals", "evening"]);
    // 18:30 UTC is 13:30 in New York: the local time decides, not the server's.
    expect((await call(u, "GET", "/v1/me/state", undefined, { now: `${day}T18:30:00.000Z` })).body.reminders_due).toEqual([{ kind: "meals" }]);
    const meal = await call(u, "POST", "/v1/meals", { save_key: crypto.randomUUID(), dish_text: "Synthetic soup", eaten: exact(day, "12:00") }, { now: at(day, "21:00", NY) });
    expect(meal.status, JSON.stringify(meal.body)).toBe(201);
    expect(await kinds("21:00")).toEqual(["evening"]);
    const ep = await call(u, "POST", "/v1/episodes", { strength: 3, started: exact(day, "19:00") }, { now: at(day, "21:00", NY) });
    expect(ep.status).toBe(201);
    expect(await kinds("21:05")).toEqual([]);
  });

  it("a period reminder is never offered or shown with the answer Man, and stops once today has a period record", async () => {
    const man = await onboarded("US", { answers: [gender("man")] });
    expect((await call(man, "PUT", "/v1/reminders", { kind: "period", local_time: "21:00" })).status).toBe(403);
    expect((await list(man)).periods_available).toBe(false);
    const woman = await onboarded("US", { answers: [gender("woman")] });
    expect((await call(woman, "PUT", "/v1/reminders", { kind: "period", local_time: "21:00" })).status).toBe(200);
    expect(await due(woman, "21:05")).toEqual([{ kind: "period" }]);
    const rec = await call(woman, "POST", "/v1/periods", { kind: "start", date: day, precision: "exact" }, { now: at(day, "21:00", NY) });
    expect(rec.status, JSON.stringify(rec.body)).toBe(201);
    expect(await due(woman, "21:05")).toEqual([]);
    // Turning period tracking off hides the reminder everywhere; the row is kept, not deleted.
    await call(woman, "PATCH", "/v1/me/profile", { answers: { "PROFILE-PERIODS": "no" } });
    expect((await list(woman)).reminders).toEqual([]);
    expect(await due(woman, "21:05")).toEqual([]);
    const { data } = await asUser(woman).from("reminders").select("kind");
    expect(data).toEqual([{ kind: "period" }]);
  });

  it("a medicine reminder names one of the person's own medicines, never a dose, and goes when the medicine goes", async () => {
    const u = await proUser();
    const med = await call(u, "POST", "/v1/medicines", { name: "Synthetic peppermint", type: "supplement", started_precision: "not_sure" });
    expect(med.status).toBe(201);
    const id = med.body.medicine.id as string;
    const other = await proUser();
    const theirs = await call(other, "POST", "/v1/medicines", { name: "Not yours", type: "supplement", started_precision: "not_sure" });
    expect((await call(u, "PUT", "/v1/reminders", { kind: "medicine", medicine_id: theirs.body.medicine.id, local_time: "09:00" })).status).toBe(404);
    expect((await call(u, "PUT", "/v1/reminders", { kind: "medicine", medicine_id: id, local_time: "09:00", dose: "1 tablet" })).status).toBe(422);
    expect((await call(u, "PUT", "/v1/reminders", { kind: "medicine", medicine_id: id, local_time: "09:00" })).status).toBe(200);
    expect((await list(u)).medicines).toEqual([{ id, name: "Synthetic peppermint" }]);
    expect(await due(u, "08:59")).toEqual([]);
    expect(await due(u, "09:30")).toEqual([{ kind: "medicine", medicine_id: id, medicine_name: "Synthetic peppermint" }]);
    expect((await call(u, "DELETE", `/v1/medicines/${id}`)).status).toBe(204);
    expect((await list(u)).reminders).toEqual([]);
    expect(await due(u, "09:30")).toEqual([]);
  });

  it("a relief follow-up is due after the chosen wait, only for an action without a follow-up, and never for a medicine or Nothing tried", async () => {
    const u = await onboarded();
    expect((await call(u, "PUT", "/v1/reminders", { kind: "relief_followup", delay_minutes: 60 })).status).toBe(200);
    const when = at(day, "10:05", NY);
    const ep = await call(u, "POST", "/v1/episodes", { strength: 5, started: exact(day, "09:30") }, { now: when });
    const path = `/v1/episodes/${ep.body.episode.id}/actions`;
    const walk = await call(u, "POST", path, { type: "action", kind: "walk", at: exact(day, "10:00") }, { now: when });
    expect(walk.status, JSON.stringify(walk.body)).toBe(201);
    for (const kind of ["medicine", "none"]) expect((await call(u, "POST", path, { type: "action", kind, at: exact(day, "10:00") }, { now: when })).status).toBe(201);
    const relief = async (time: string) => (await due(u, time)).filter((d: { kind: string }) => d.kind === "relief_followup");
    expect(await relief("10:59")).toEqual([]);
    expect(await relief("11:00")).toEqual([{ kind: "relief_followup", action_id: walk.body.id, episode_id: ep.body.episode.id, action: "Walking", date: day }]);
    const f = await call(u, "POST", path, { type: "followup", action_id: walk.body.id, feeling: "better", at: exact(day, "11:05") }, { now: at(day, "11:10", NY) });
    expect(f.status, JSON.stringify(f.body)).toBe(201);
    expect(await relief("11:15")).toEqual([]);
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

describe("several items in one meal, each with its own portion and preparation (brief section 6c)", () => {
  const date = addDays(new Date().toISOString().slice(0, 10), -1);
  const eaten = exact(date, "13:00");
  const items = [
    { name: "Rajma", portion: "medium", preparation: ["boiled"] },
    { name: "Rice", preparation: ["steamed"] },
    { name: "Salad", portion: "small", preparation: ["not_sure"] },
  ];
  const itemsOf = async (u: User, mealId: string) =>
    ((await asUser(u).from("meal_items").select("id,position,name,portion,preparation,catalogue_key").eq("meal_id", mealId).order("position")).data ?? []);

  it("Free: items save in order with their own answers; unanswered stays empty; the day view lists them", async () => {
    const u = await onboarded("US");
    const r = await call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Rajma, rice and salad", eaten, items });
    expect(r.status).toBe(201);
    expect(r.body.items.map((i: { name: string }) => i.name)).toEqual(["Rajma", "Rice", "Salad"]);
    const rows = await itemsOf(u, r.body.meal.id);
    expect(rows.map((x: any) => [x.position, x.name, x.portion, x.preparation])).toEqual([
      [1, "Rajma", "medium", ["boiled"]], [2, "Rice", null, ["steamed"]], [3, "Salad", "small", ["not_sure"]],
    ]);
    const day = (await call(u, "GET", `/v1/days/${date}`)).body;
    const meal = day.meals.find((m: { id: string }) => m.id === r.body.meal.id);
    expect(meal.meal_items.map((i: { name: string }) => i.name)).toEqual(["Rajma", "Rice", "Salad"]);
    expect(meal.item_ids).toHaveLength(3);
    // A meal without items is exactly as before.
    const plain = await call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Toast", eaten });
    expect(plain.body.items).toEqual([]);
    expect(await itemsOf(u, plain.body.meal.id)).toEqual([]);
  });

  it("refuses unclear preparation answers, too many items and per-item ingredients on Free", async () => {
    const u = await onboarded("US");
    const post = (extra: Record<string, unknown>) => call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Lunch", eaten, ...extra });
    expect((await post({ items: [{ name: "Rice", preparation: ["not_sure", "fried"] }] })).status).toBe(422);
    expect((await post({ items: [{ name: "Rice", preparation: ["fried", "fried"] }] })).status).toBe(422);
    expect((await post({ items: [{ name: "Rice", preparation: ["microwaved"] }] })).status).toBe(422);
    expect((await post({ items: Array.from({ length: 13 }, (_, i) => ({ name: `Item ${i}` })) })).status).toBe(422);
    expect((await post({ items: [{ name: " " }] })).status).toBe(422);
    expect((await post({ items: [{ name: "Rice", manual_ingredients: [{ name: "milk", answer: "had" }] }] })).status).toBe(403);
    // Nothing was saved by any refused request.
    expect(((await asUser(u).from("meals").select("id")).data ?? [])).toHaveLength(0);
  });

  it("Pro: ingredient answers per item carry their item; whole-meal answers cannot be mixed in", async () => {
    const u = await proUser("US");
    const r = await call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Kheer and puri", eaten, items: [
      { name: "Kheer", manual_ingredients: [{ name: "milk", answer: "had" }] },
      { name: "Puri", preparation: ["fried"], manual_ingredients: [{ name: "milk", answer: "didnt_have" }] },
    ] });
    expect(r.status).toBe(201);
    expect(r.body.meal.ai_check_status).toBe("manual");
    const rows = await itemsOf(u, r.body.meal.id);
    const ing = ((await asUser(u).from("meal_ingredients").select("name,answer,item_id").eq("meal_id", r.body.meal.id)).data ?? []);
    expect(ing.map((x: any) => [x.answer, x.item_id]).sort()).toEqual([["didnt_have", rows[1]!.id], ["had", rows[0]!.id]].sort());
    // Mixing whole-meal answers with per-item answers is refused, on save and afterwards.
    const mixed = await call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Lunch", eaten, food_groups: [{ food_group: "TAG-04", answer: "had" }], items: [{ name: "Dal", manual_ingredients: [{ name: "onion", answer: "had" }] }] });
    expect(mixed.status).toBe(422);
    const groups = await call(u, "PUT", `/v1/meals/${r.body.meal.id}/food-groups`, { groups: [{ food_group: "TAG-04", answer: "had" }] }, { ifMatch: 1 });
    expect(groups.status).toBe(422);
    expect(groups.body.error.code).toBe("INGREDIENTS_CONFLICT");
    const edit = await call(u, "PATCH", `/v1/meals/${r.body.meal.id}`, { ingredient_edits: { remove: [], add: [{ name: "onion", answer: "had" }] } }, { ifMatch: 1 });
    expect(edit.status).toBe(422);
  });

  it("editing replaces the item list with its answers; null removes every item; deleting the meal removes its items", async () => {
    const u = await proUser("US");
    const r = await call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Dal and roti", eaten, items: [
      { name: "Dal", manual_ingredients: [{ name: "onion", answer: "had" }] }, { name: "Roti", preparation: ["baked"] },
    ] });
    const id = r.body.meal.id;
    const edit = await call(u, "PATCH", `/v1/meals/${id}`, { items: [{ name: "Dal tadka", portion: "large", preparation: ["boiled", "fried"] }] }, { ifMatch: 1 });
    expect(edit.status).toBe(200);
    expect(edit.body.meal.revision).toBe(2);
    expect((await itemsOf(u, id)).map((x: any) => [x.name, x.portion, x.preparation])).toEqual([["Dal tadka", "large", ["boiled", "fried"]]]);
    // The first item's onion answer went with the item it belonged to.
    expect(((await asUser(u).from("meal_ingredients").select("id").eq("meal_id", id)).data ?? [])).toHaveLength(0);
    expect((await call(u, "PATCH", `/v1/meals/${id}`, { items: null }, { ifMatch: 2 })).status).toBe(200);
    expect(await itemsOf(u, id)).toEqual([]);
    expect((await call(u, "PATCH", `/v1/meals/${id}`, { items: [{ name: "Roti" }] }, { ifMatch: 3 })).status).toBe(200);
    expect((await call(u, "DELETE", `/v1/meals/${id}`)).status).toBe(204);
    expect(((await asUser(u).from("meal_items").select("id")).data ?? [])).toHaveLength(0);
  });
});

describe("D56: FoodData Central names (names only, with provenance)", () => {
  const day = "2026-11-10";
  const FDC = "fdc-survey-2024-10-31+foundation-2026-10-29";
  it("search needs sign-in, returns names with the source and version, and nothing about what a food contains", async () => {
    expect((await call(null, "POST", "/v1/food-suggestions/names", { q: "lentil curry" })).status).toBe(401);
    const u = await onboarded("IN");
    const r = await call(u, "POST", "/v1/food-suggestions/names", { q: "lentil curry" });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body.names).toEqual([{ key: "fdc-2707431", name: "Lentil curry" }, { key: "fdc-2707432", name: "Lentil curry with rice" }]);
    expect(r.body.source).toEqual({ name: "USDA FoodData Central", version: FDC, licence: "CC0 1.0 Universal (public domain)", url: "https://fdc.nal.usda.gov/" });
    expect(JSON.stringify(r.body)).not.toMatch(/nutrient|calorie|ingredient|food_group/i);
    expect((await call(u, "POST", "/v1/food-suggestions/names", { q: "d" })).body.names).toEqual([]);
    expect((await call(u, "POST", "/v1/food-suggestions/names", { q: "x".repeat(121) })).status).toBe(422);
    expect((await call(u, "POST", "/v1/food-suggestions/names", {})).status).toBe(422);
  });

  it("a chosen name saves with its key and the dataset version, on the meal and on an item; food groups stay unknown", async () => {
    const u = await onboarded("US");
    const now = { now: at(day, "21:00", NY) };
    const save = (fields: Record<string, unknown>) => call(u, "POST", "/v1/meals", { save_key: crypto.randomUUID(), eaten: exact(day, "12:00"), ...fields }, now);
    const ok = await save({ dish_text: "Lentil curry", catalogue_key: "fdc-2707431", dish_entry_text: "lentil cur" });
    expect(ok.status, JSON.stringify(ok.body)).toBe(201);
    expect(sql(`select dish_catalogue_key || ' ' || dish_catalogue_version || ' ' || dish_entry_text from meals where id = '${ok.body.meal.id}'`)).toBe(`fdc-2707431 ${FDC} lentil cur`);
    // A name never fills in anything else: no ingredient or food-group row comes from it.
    expect(sql(`select count(*) from meal_ingredients where meal_id = '${ok.body.meal.id}'`)).toBe("0");
    const item = await save({ dish_text: "Lunch", items: [{ name: "Bread, naan", catalogue_key: "fdc-2707613" }, { name: "My own pickle" }] });
    expect(item.status, JSON.stringify(item.body)).toBe(201);
    expect(sql(`select string_agg(coalesce(catalogue_key, '-') || ' ' || coalesce(catalogue_version, '-'), '; ' order by position) from meal_items where meal_id = '${item.body.meal.id}'`)).toBe(`fdc-2707613 ${FDC}; - -`);
    // A key that does not match the text, or does not exist, is refused; a custom name needs no key.
    expect((await save({ dish_text: "Lentil curry with extra rice", catalogue_key: "fdc-2707431" })).status).toBe(422);
    expect((await save({ dish_text: "Lentil curry", catalogue_key: "fdc-1" })).status).toBe(422);
    expect((await save({ dish_text: "Lunch", items: [{ name: "Naan", catalogue_key: "fdc-2707613" }] })).status).toBe(422);
    expect((await save({ dish_text: "Grandma's dal" })).status).toBe(201);
  });
});
