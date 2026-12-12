import { describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { anon, asUser, at, call, exact, NY, onboarded, newUser, SERVER_SECRET, srvRpc, proUser } from "./helpers";

const D = "2026-11-10";
const now = at(D, "15:00", NY);

// Every table that holds one user's records.
const TABLES = [
  "profiles", "zone_periods", "consents", "entitlements", "question_responses", "help_page_views", "episodes", "strength_samples",
  "episode_symptoms", "warning_signs", "episode_suspicions", "day_reviews", "day_marks", "weekly_impacts", "meals", "meal_ingredients",
  "meal_photos", "saved_dishes", "saved_dish_versions", "food_suggestions", "followed_activities", "activity_observations", "cycle_events",
  "exercise_records", "bowel_movements", "medicines", "medicine_changes", "health_conditions", "lactose_details", "health_tests", "reports",
  "report_shares", "focus_state", "nudge_state", "experiments", "experiment_days", "experiment_checks", "wellbeing_checks", "card_events",
  "hidden_cards", "activity_responses", "command_log", "product_events", "export_jobs",
  "health_notes", "sleep_records", "reminders", "water_records", "meal_items", "episode_actions", "episode_action_followups",
];
const SERVER_ONLY = ["billing_events", "ai_usage", "review_queue", "audit_log"];

async function seed() {
  const u = await onboarded("US", { followed: ["ACT-01"], medicines: [{ name: "Iron tablets", type: "supplement", med_group: "iron" }] });
  const ep = await call(u, "POST", "/v1/episodes", { strength: 6, started: exact(D, "13:00"), warning_signs: ["vomiting"] }, { now });
  const meal = await call(u, "POST", "/v1/meals", { save_key: randomUUID(), dish_text: "private lunch", eaten: exact(D, "12:00") }, { now });
  await call(u, "PUT", "/v1/days/2026-11-09/review", { worst: 3, whole_day: "yes" }, { now });
  // v4.6 tables: a health note, a sleep record, a reminder, a water record and a meal item, so the
  // wall is tested on real rows.
  await srvRpc("srv_tx", { p_user: u.id, p_ops: [
    { op: "insert", table: "health_notes", row: { note: "private note" } },
    { op: "insert", table: "sleep_records", row: { date: "2026-11-09", sleep_minutes: 390, sleep_quality: "poor" } },
    { op: "insert", table: "reminders", row: { kind: "evening", local_time: "21:00", enabled: true } },
    { op: "insert", table: "water_records", row: { date: "2026-11-09", amount_ml: 500, entered_unit: "ml" } },
    { op: "insert", table: "meal_items", row: { meal_id: meal.body.meal.id, position: 1, name: "private item", preparation: ["fried"] } },
  ] });
  return { u, episodeId: ep.body.episode.id as string, mealId: meal.body.meal.id as string };
}

describe("Privacy: the two-user test (plan B04)", () => {
  it("Q32 user B reads none of user A's rows in any table, directly through the database API", async () => {
    const a = await seed();
    const b = await onboarded();
    const dbB = asUser(b);
    for (const t of TABLES) {
      const { data, error } = await dbB.from(t).select("*").eq("user_id", a.u.id);
      expect(error, `${t} should be readable for own rows`).toBeNull();
      expect(data, `${t} leaked rows`).toEqual([]);
    }
    // Without a user filter B sees only B's own rows.
    for (const t of ["profiles", "episodes", "meals", "question_responses", "medicines"]) {
      const { data } = await dbB.from(t).select("user_id");
      expect((data ?? []).every((r: any) => r.user_id === b.id), t).toBe(true);
    }
    // A does see A's rows, so the empty answers above are the wall and not an empty table.
    const { data: own } = await asUser(a.u).from("episodes").select("id");
    expect(own).toHaveLength(1);
  });

  it("server-only tables cannot be read by any signed-in user, even for their own rows", async () => {
    const a = await seed();
    for (const t of SERVER_ONLY) {
      const { data, error } = await asUser(a.u).from(t).select("*");
      expect(error ?? (data?.length === 0 ? "empty" : null), t).toBeTruthy();
      expect(data ?? []).toEqual([]);
    }
  });

  it("no one can write to any table directly: inserts, updates and deletes are refused", async () => {
    const a = await seed();
    const db = asUser(a.u);
    for (const t of [...TABLES, ...SERVER_ONLY]) {
      const ins = await db.from(t).insert({ user_id: a.u.id });
      expect(ins.error, `${t} insert`).not.toBeNull();
    }
    const upd = await db.from("entitlements").update({ plan: "pro", status: "active" }).eq("user_id", a.u.id).select();
    expect(upd.error).not.toBeNull();
    const { data: ent } = await db.from("entitlements").select("plan").single();
    expect(ent!.plan).toBe("free");
    const del = await db.from("episodes").delete().eq("user_id", a.u.id).select();
    expect(del.error).not.toBeNull();
    const { data: still } = await db.from("episodes").select("id");
    expect(still).toHaveLength(1);
  });

  it("the client roles hold no effective privilege beyond reading (no write, no MAINTAIN), and signed-out visitors cannot read any personal table", () => {
    // Row-level security already refuses writes, but the privileges themselves must match the rule
    // (migrations 20261210140000 and 20261212153000). These checks ask PostgreSQL what each client role
    // can actually do (has_*_privilege counts grants to PUBLIC and to any role it belongs to), instead
    // of reading information_schema, which does not list PostgreSQL 17's MAINTAIN privilege.
    const sql = (q: string) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-tAc", q], { encoding: "utf8" }).trim();
    const CLIENTS = `(values ('anon'), ('authenticated')) v(r)`;
    const APP = `n.nspname in ('public', 'private')`;
    const list = (expr: string, from: string) => sql(`select coalesce(string_agg(${expr}, ', ' order by ${expr}), '') from ${from}`);
    // Tables, views and materialised views: nothing but SELECT, and nothing at all in private.
    const tablePrivs = list(`n.nspname || '.' || c.relname || ':' || r || ':' || p`,
      `pg_class c join pg_namespace n on n.oid = c.relnamespace cross join ${CLIENTS}
       cross join unnest(array['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN', 'SELECT']) p
       where ${APP} and c.relkind in ('r', 'p', 'v', 'm', 'f') and has_table_privilege(r, c.oid, p) and (p <> 'SELECT' or n.nspname = 'private')`);
    expect(tablePrivs).toBe("");
    // Column-level rights could allow a write even without a table-level grant.
    const columnPrivs = list(`c.relname || ':' || r || ':' || p`,
      `pg_class c join pg_namespace n on n.oid = c.relnamespace cross join ${CLIENTS} cross join unnest(array['INSERT', 'UPDATE', 'REFERENCES']) p
       where ${APP} and c.relkind in ('r', 'p', 'v', 'm', 'f') and has_any_column_privilege(r, c.oid, p)`);
    expect(columnPrivs).toBe("");
    // Sequences: no nextval (USAGE) and no setval (UPDATE).
    const sequencePrivs = list(`c.relname || ':' || r || ':' || p`,
      `pg_class c join pg_namespace n on n.oid = c.relnamespace cross join ${CLIENTS} cross join unnest(array['USAGE', 'UPDATE']) p
       where ${APP} and c.relkind = 'S' and has_sequence_privilege(r, c.oid, p)`);
    expect(sequencePrivs).toBe("");
    // No client role may create objects, or reach the private schema.
    expect(list(`s || ':' || r || ':' || p`, `unnest(array['public', 'private']) s cross join ${CLIENTS} cross join unnest(array['CREATE', 'USAGE']) p
       where has_schema_privilege(r, s, p) and not (s = 'public' and p = 'USAGE')`)).toBe("");
    // The client roles belong to no other role and carry no special attribute, so they inherit nothing.
    expect(list(`pg_get_userbyid(member) || ' in ' || pg_get_userbyid(roleid)`, `pg_auth_members where member in ('anon'::regrole, 'authenticated'::regrole)`)).toBe("");
    expect(list(`rolname`, `pg_roles where rolname in ('anon', 'authenticated') and (rolsuper or rolbypassrls or rolcreaterole or rolcreatedb or rolreplication)`)).toBe("");
    // Functions that run with their owner's rights: signed-in users can call none, signed-out callers
    // only the 14 server functions, which refuse anyone without the server secret (tested below).
    const definer = (role: string) => list(`p.proname`, `pg_proc p join pg_namespace n on n.oid = p.pronamespace where ${APP} and p.prosecdef and has_function_privilege('${role}', p.oid, 'EXECUTE')`);
    expect(definer("authenticated")).toBe("");
    expect(definer("anon")).toBe("srv_admin_read, srv_admin_set, srv_ai_gate, srv_ai_record, srv_alert, srv_billing_event, srv_capability_set, srv_delete_account, srv_export_lookup, srv_reapply_tombstones, srv_share_lookup, srv_test_user, srv_tx, srv_waitlist_add");
    // Tables, sequences and functions that postgres makes in public later give the client roles nothing
    // but SELECT by default (each migration still decides what to grant).
    expect(list(`d.defaclobjtype::text || ':' || pg_get_userbyid(a.grantee) || ':' || a.privilege_type`,
      `pg_default_acl d cross join aclexplode(d.defaclacl) a where d.defaclrole = 'postgres'::regrole and d.defaclnamespace = 'public'::regnamespace
       and a.grantee in (0, 'anon'::regrole, 'authenticated'::regrole) and a.privilege_type <> 'SELECT'`)).toBe("");
    // Signed-out visitors read no table that holds a person's records; signed-in users can read each one.
    const anonReads = list(`c.relname`, `pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'r' and has_table_privilege('anon', c.oid, 'SELECT')
       and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'user_id' and not a.attisdropped)`);
    expect(anonReads).toBe("");
    for (const t of TABLES) expect(sql(`select has_table_privilege('authenticated', 'public.${t}', 'select')`), t).toBe("t");
  });

  it("signed-out visitors can read nothing private", async () => {
    await seed();
    for (const t of TABLES) {
      const { data } = await anon().from(t).select("*").limit(1);
      expect(data ?? [], t).toEqual([]);
    }
  });

  it("all 14 server functions refuse a missing or wrong secret, and signed-in users cannot call them at all (even with the right secret)", async () => {
    const a = await seed();
    const uid = a.u.id;
    const calls: Array<[string, Record<string, unknown>]> = [
      ["srv_tx", { p_user: uid, p_ops: [{ op: "update", table: "entitlements", match: { user_id: uid }, set: { plan: "pro" } }] }],
      ["srv_ai_gate", { p_user: uid, p_local_day: "2026-11-01" }], ["srv_ai_record", { p_user: uid, p_row: {} }],
      ["srv_alert", { p_kind: "x", p_detail: {} }], ["srv_admin_set", { p_what: "monthly_limit_micros", p_value: 1 }], ["srv_admin_read", {}],
      ["srv_billing_event", { p_event: {} }], ["srv_delete_account", { p_user: uid }], ["srv_reapply_tombstones", {}],
      ["srv_share_lookup", { p_token_hash: "x" }], ["srv_export_lookup", { p_token_hash: "x" }], ["srv_waitlist_add", { p_email: "x@example.com", p_country: "GB" }],
      ["srv_test_user", { p_email: "intruder@example.com", p_password: "intruder-password" }], ["srv_capability_set", { p_country: "US", p_feature: "recording", p_status: "suspended" }],
    ];
    for (const [fn, args] of calls) {
      for (const secret of ["", "wrong", null]) {
        expect((await anon().rpc(fn, { p_secret: secret, ...args })).error, `${fn} anon ${secret}`).not.toBeNull();
        expect((await asUser(a.u).rpc(fn, { p_secret: secret, ...args })).error, `${fn} user ${secret}`).not.toBeNull();
      }
      const withSecret = await asUser(a.u).rpc(fn, { p_secret: SERVER_SECRET, ...args });
      expect(withSecret.error?.code, `${fn} signed-in with the right secret`).toBe("42501"); // permission denied
    }
    const { data } = await asUser(a.u).from("entitlements").select("plan").single();
    expect(data!.plan).toBe("free");
    expect((await anon().from("country_capabilities").select("status").eq("country", "US").eq("feature", "recording").single()).data!.status).not.toBe("suspended");
    expect(SERVER_SECRET.length).toBeGreaterThan(20);
  });

  it("Q32 and Q60: other users' IDs answer 404 on every route, including related records", async () => {
    const a = await seed();
    const b = await proUser();
    const id = a.episodeId;
    const checks: Array<[string, string, unknown]> = [
      ["POST", `/v1/episodes/${id}/samples`, { strength: 5 }],
      ["POST", `/v1/episodes/${id}/end`, { ended: { mode: "now" } }],
      ["POST", `/v1/episodes/${id}/still-happening`, { answer: "yes" }],
      ["POST", `/v1/episodes/${id}/warning-signs`, { codes: ["vomiting"] }],
      ["POST", `/v1/episodes/${id}/symptoms`, { symptoms: ["gas"] }],
      ["PATCH", `/v1/episodes/${id}`, { ended: { mode: "unknown" } }],
      ["DELETE", `/v1/episodes/${id}`, undefined],
      ["PATCH", `/v1/meals/${a.mealId}`, { dish_text: "mine now" }],
      ["DELETE", `/v1/meals/${a.mealId}`, undefined],
      ["PUT", `/v1/meals/${a.mealId}/ingredients`, { mode: "dont_know" }],
    ];
    for (const [method, path, body] of checks) {
      const r = await call(b, method, path, body, { now, ifMatch: 1 });
      expect(r.status, `${method} ${path}`).toBe(404);
    }
    // B starts an episode and tries to attach A's meal as a suspicion: rejected (cross-user child ID).
    const mine = await call(b, "POST", "/v1/episodes", { strength: 5, started: { mode: "now" } }, { now });
    const sus = await call(b, "POST", `/v1/episodes/${mine.body.episode.id}/suspicions`, { kind: "meal", meal_id: a.mealId }, { now });
    expect(sus.status).toBe(404);
    const { data } = await asUser(a.u).from("meals").select("dish_text").single();
    expect(data!.dish_text).toBe("private lunch");
  });

  it("the database itself refuses a cross-user parent reference, even from the server", async () => {
    const a = await seed();
    const b = await onboarded();
    await expect(srvRpc("srv_tx", { p_user: b.id, p_ops: [{ op: "insert", table: "strength_samples", row: { episode_id: a.episodeId, strength: 9, observed_at: new Date().toISOString() } }] })).rejects.toThrow();
    const { data } = await asUser(a.u).from("strength_samples").select("strength");
    expect(data!.map((s) => s.strength)).toEqual([6]);
  });

  it("a signed-in account with no profile cannot use private routes", async () => {
    const u = await newUser();
    const r = await call(u, "POST", "/v1/episodes", { strength: 5, started: { mode: "now" } }, { now });
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe("ONBOARDING_PENDING");
  });

  it("a made-up or tampered token is refused", async () => {
    const r = await call(null, "GET", "/v1/me/state", undefined, { token: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.invalid" });
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHENTICATED");
  });
});
