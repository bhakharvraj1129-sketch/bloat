import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { at, call, NY, onboarded, proUser, type User } from "./helpers";

// Failed reads before a save (owner's brief of 10 Dec 2026, section 13). Each test makes a real read
// fail inside the local database: a temporary restrictive select policy on one table, whose check
// raises an error for one test account only. Nothing is mocked in the app. The save must answer 503
// with a plain message, change nothing, record nothing, and, once reads work again, a retry with the
// same idempotency key must save exactly the change that was asked for. Other accounts carry on.
const sql = (q: string) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-tAc", q], { encoding: "utf8" }).trim();
const D = "2026-11-10";
const now = at(D, "20:00", NY);

async function withFailedReads<T>(table: string, user: User, during: () => Promise<T>): Promise<T> {
  const name = `test_failed_read_${table}_${user.id.slice(0, 8)}`;
  sql(`create function public.${name}() returns boolean language plpgsql stable as $f$
    begin if auth.uid() = '${user.id}'::uuid then raise exception 'synthetic read failure for a test'; end if; return true; end $f$;
    grant execute on function public.${name}() to authenticated;
    create policy ${name} on public.${table} as restrictive for select to authenticated using (public.${name}());`);
  try {
    return await during();
  } finally {
    sql(`drop policy if exists ${name} on public.${table}; drop function if exists public.${name}();`);
  }
}

const events = (u: User) => Number(sql(`select count(*) from public.product_events where user_id = '${u.id}'`));
const logged = (u: User, key: string) => Number(sql(`select count(*) from public.command_log where user_id = '${u.id}' and key = '${key}'`));

describe("a failed read before a save changes nothing, and a retry saves only the intended change", () => {
  it("sleep record (Free)", async () => {
    const u = await onboarded();
    const other = await onboarded();
    const path = `/v1/days/${D}/sleep`;
    expect((await call(u, "PUT", path, { duration: { hours: 7, minutes: 30 }, quality: "fair" }, { now })).status).toBe(200);
    const row = () => sql(`select sleep_minutes, sleep_quality, revision from public.sleep_records where user_id = '${u.id}'`);
    expect(row()).toBe("450|fair|1");
    const before = events(u);
    const key = randomUUID();
    await withFailedReads("sleep_records", u, async () => {
      const failed = await call(u, "PUT", path, { quality: "poor" }, { now, key });
      expect([failed.status, failed.body.error.code, failed.body.error.message]).toEqual([503, "UNAVAILABLE", "Couldn’t load your sleep record. Nothing was changed."]);
      expect((await call(u, "GET", path, undefined, { now })).status).toBe(503);
      // Another account is not affected.
      expect((await call(other, "PUT", path, { quality: "good" }, { now })).status).toBe(200);
    });
    expect(row()).toBe("450|fair|1");
    expect(events(u)).toBe(before);
    expect(logged(u, key)).toBe(0);
    const retry = await call(u, "PUT", path, { quality: "poor" }, { now, key });
    expect(retry.status, JSON.stringify(retry.body)).toBe(200);
    expect(retry.body.sleep).toEqual({ minutes: 450, quality: "poor", revision: 2 });
    expect(row()).toBe("450|poor|2");
    // The same key again replays the stored answer and writes nothing more.
    const replay = await call(u, "PUT", path, { quality: "poor" }, { now, key });
    expect([replay.status, replay.body.sleep]).toEqual([200, retry.body.sleep]);
    expect(row()).toBe("450|poor|2");
    expect(sql(`select sleep_quality from public.sleep_records where user_id = '${other.id}'`)).toBe("good");
  });

  it("reminders (Free)", async () => {
    const u = await onboarded();
    expect((await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "13:00" })).status).toBe(200);
    const rows = () => sql(`select kind || ' ' || local_time || ' ' || enabled || ' ' || revision from public.reminders where user_id = '${u.id}' order by kind`);
    expect(rows()).toBe("meals 13:00:00 true 1");
    const key = randomUUID();
    await withFailedReads("reminders", u, async () => {
      const failed = await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "12:00" }, { key });
      expect([failed.status, failed.body.error.code, failed.body.error.message]).toEqual([503, "UNAVAILABLE", "Couldn’t load your reminders. Nothing was changed."]);
      expect((await call(u, "GET", "/v1/reminders")).status).toBe(503);
      // Switching one off must not delete it either.
      expect((await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: null })).status).toBe(503);
    });
    expect(rows()).toBe("meals 13:00:00 true 1");
    expect(logged(u, key)).toBe(0);
    const retry = await call(u, "PUT", "/v1/reminders", { kind: "meals", local_time: "12:00" }, { key });
    expect(retry.status, JSON.stringify(retry.body)).toBe(200);
    expect(rows()).toBe("meals 12:00:00 true 2");
  });

  it("health note (Pro)", async () => {
    const u = await proUser();
    expect((await call(u, "PUT", "/v1/health/notes", { note: "Synthetic note one" })).status).toBe(200);
    const row = () => sql(`select note || ' ' || revision from public.health_notes where user_id = '${u.id}'`);
    expect(row()).toBe("Synthetic note one 1");
    const key = randomUUID();
    await withFailedReads("health_notes", u, async () => {
      const failed = await call(u, "PUT", "/v1/health/notes", { note: "Synthetic note two" }, { key });
      expect([failed.status, failed.body.error.code, failed.body.error.message]).toEqual([503, "UNAVAILABLE", "Couldn’t load your note. Nothing was changed."]);
      expect((await call(u, "PUT", "/v1/health/notes", { note: null })).status).toBe(503);
    });
    expect(row()).toBe("Synthetic note one 1");
    expect(logged(u, key)).toBe(0);
    const retry = await call(u, "PUT", "/v1/health/notes", { note: "Synthetic note two" }, { key });
    expect(retry.status, JSON.stringify(retry.body)).toBe(200);
    expect(row()).toBe("Synthetic note two 2");
  });

  it("day review (the earlier answers it builds on)", async () => {
    const u = await onboarded();
    const path = `/v1/days/${D}/review`;
    const next = at("2026-11-11", "08:00", NY);
    expect((await call(u, "PUT", path, { worst: 3, whole_day: "yes", food_coverage: "all" }, { now: next })).status).toBe(200);
    const row = () => sql(`select worst || ' ' || food_coverage || ' ' || revision from public.day_reviews where user_id = '${u.id}' and date = '${D}'`);
    expect(row()).toBe("3 all 1");
    const key = randomUUID();
    await withFailedReads("day_reviews", u, async () => {
      const failed = await call(u, "PUT", path, { worst: 5, whole_day: "yes", food_coverage: "some" }, { now: next, key });
      expect(failed.status, JSON.stringify(failed.body)).toBe(503);
      expect(failed.body.error.message).toMatch(/Nothing was changed\.$/);
    });
    expect(row()).toBe("3 all 1");
    expect(logged(u, key)).toBe(0);
    const retry = await call(u, "PUT", path, { worst: 5, whole_day: "yes", food_coverage: "some" }, { now: next, key });
    expect(retry.status, JSON.stringify(retry.body)).toBe(200);
    expect(row()).toBe("5 some 2");
  });
});
