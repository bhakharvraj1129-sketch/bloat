import { describe, expect, it } from "vitest";
import { asUser, at, BASE, call, exact, legacyHealthRecords, NY, onboarded, proUser, srvRpc } from "./helpers";

// v4.6 amendment, P0 (owner's brief of 9 Dec 2026): the new bowel scale, family history and tests no
// longer collected, the breath test removed from collection, and an optional health note. Earlier
// records are never converted or dropped silently.
const D = "2026-11-10";
const now = at(D, "20:00", NY);

describe("v4.6 bowel scale (BW-05 to BW-07)", () => {
  it("a new entry uses the new scale: consistency, rush and relief are optional, and 'not sure' stays 'not sure'", async () => {
    const u = await proUser();
    const full = await call(u, "POST", "/v1/bowel", { occurred: exact(D, "08:00"), consistency: "usual_for_me", urgency: "not_sure", relief_after: "yes", strain: "no", complete: "yes" }, { now });
    expect(full.status, JSON.stringify(full.body)).toBe(201);
    expect(full.body.bowel_movement).toMatchObject({ scale_version: 2, stool_type: null, consistency: "usual_for_me", urgency: "not_sure", relief_after: "yes" });
    const bare = await call(u, "POST", "/v1/bowel", { occurred: exact(D, "12:00") }, { now });
    expect(bare.status).toBe(201);
    // Nothing answered stays unknown: never turned into "No".
    expect(bare.body.bowel_movement).toMatchObject({ scale_version: 2, consistency: null, urgency: null, relief_after: null });
    const notSure = await call(u, "POST", "/v1/bowel", { occurred: exact(D, "13:00"), consistency: "not_sure" }, { now });
    expect(notSure.body.bowel_movement.consistency).toBe("not_sure");
  });

  it("the earlier description field and unknown answers are refused for new entries", async () => {
    const u = await proUser();
    for (const body of [
      { occurred: exact(D, "08:00"), stool_type: "watery_no_solid_pieces" },
      { occurred: exact(D, "08:00"), consistency: "normal" },
      { occurred: exact(D, "08:00"), consistency: "skip" },
      { occurred: exact(D, "08:00"), urgency: "maybe" },
    ]) {
      const r = await call(u, "POST", "/v1/bowel", body, { now });
      expect(r.status, JSON.stringify(body)).toBe(422);
    }
    const { data } = await asUser(u).from("bowel_movements").select("id");
    expect(data).toEqual([]);
  });

  it("a record saved before v4.6 keeps its earlier description; a new one replaces it only when the person chooses", async () => {
    const u = await proUser();
    const [row] = await srvRpc<Array<{ row: { id: string } }>>("srv_tx", { p_user: u.id, p_ops: [{ op: "insert", table: "bowel_movements", row: {
      occurred_at: "2026-11-10T13:00:00Z", zone: "America/New_York", offset_min: -300, time_precision: "exact", scale_version: 1, stool_type: "lumpy_and_sausage_shaped", strain: "yes", complete: "yes",
    } }] });
    const id = row!.row.id;
    // An edit to other answers leaves the description and the scale alone.
    const e1 = await call(u, "PATCH", `/v1/bowel/${id}`, { strain: "no", urgency: "no" }, { now, ifMatch: 1 });
    expect(e1.status, JSON.stringify(e1.body)).toBe(200);
    let read = (await asUser(u).from("bowel_movements").select("*").eq("id", id).single()).data!;
    expect(read).toMatchObject({ scale_version: 1, stool_type: "lumpy_and_sausage_shaped", consistency: null, strain: "no", urgency: "no" });
    // A new description without removing the earlier one is refused, so nothing is merged silently.
    const e2 = await call(u, "PATCH", `/v1/bowel/${id}`, { consistency: "loose" }, { now, ifMatch: 2 });
    expect(e2.status).toBe(422);
    expect(e2.body.error.code).toBe("LEGACY_SCALE");
    // Removing the earlier description and choosing a new one moves the record to the new scale.
    const e3 = await call(u, "PATCH", `/v1/bowel/${id}`, { consistency: "loose", stool_type: null }, { now, ifMatch: 2 });
    expect(e3.status, JSON.stringify(e3.body)).toBe(200);
    read = (await asUser(u).from("bowel_movements").select("*").eq("id", id).single()).data!;
    expect(read).toMatchObject({ scale_version: 2, stool_type: null, consistency: "loose", strain: "no", revision: 3 });
  });

  it("the doctor report lists the two scales apart and never merges them", async () => {
    const u = await proUser();
    await srvRpc("srv_tx", { p_user: u.id, p_ops: [{ op: "insert", table: "bowel_movements", row: {
      occurred_at: "2026-11-09T13:00:00Z", zone: "America/New_York", offset_min: -300, time_precision: "exact", scale_version: 1, stool_type: "lumpy_and_sausage_shaped",
    } }] });
    // Both on the day before: the report covers finished days only.
    await call(u, "POST", "/v1/bowel", { occurred: exact("2026-11-09", "10:00"), consistency: "soft", urgency: "yes", relief_after: "yes" }, { now });
    const r = await call(u, "POST", "/v1/reports", { kind: "doctor", from: "2026-11-09", to: D }, { now });
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    expect(r.body.snapshot.sections.bowel).toMatchObject({
      entries: 2, rushed: 1, relief: 1,
      descriptions: [{ label: "Soft", times: 1 }],
      earlier_descriptions: [{ label: "Lumpy and sausage-shaped", times: 1 }],
    });
  });
});

describe("bowel coverage in the day review (BW-08, brief of 10 Dec 2026)", () => {
  const day = "2026-11-09";
  const review = (u: Awaited<ReturnType<typeof proUser>>, body: Record<string, unknown>) =>
    call(u, "PUT", `/v1/days/${day}/review`, { worst: 2, whole_day: "yes", ...body }, { now });
  const stored = async (u: Awaited<ReturnType<typeof proUser>>) =>
    (await asUser(u).from("day_reviews").select("bowel_answer,bowel_coverage").eq("date", day).single()).data;

  it("stores the coverage answer and the yes or no answer that follows from it", async () => {
    const u = await proUser();
    for (const [coverage, answer] of [["all", "yes"], ["some", "yes"], ["none_recorded", "yes"], ["no_movements", "no"], ["not_sure", "not_sure"]]) {
      const r = await review(u, { bowel_coverage: coverage });
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      expect(await stored(u)).toEqual({ bowel_answer: answer, bowel_coverage: coverage });
    }
  });

  it("a review that skips it keeps the earlier answer; a blank never becomes 'no'", async () => {
    const u = await proUser();
    await review(u, {});
    expect(await stored(u)).toEqual({ bowel_answer: null, bowel_coverage: null });
    await review(u, { bowel_coverage: "some" });
    await review(u, {});
    expect(await stored(u)).toEqual({ bowel_answer: "yes", bowel_coverage: "some" });
  });

  it("refuses two answers that disagree, values outside the question, and a Free account", async () => {
    const u = await proUser();
    expect((await review(u, { bowel_coverage: "no_movements", bowel: "yes" })).status).toBe(422);
    expect((await review(u, { bowel_coverage: "most" })).status).toBe(422);
    expect((await review(u, { bowel_coverage: "all", bowel: "yes" })).status).toBe(200);
    const free = await onboarded();
    expect((await call(free, "PUT", `/v1/days/${day}/review`, { worst: 2, whole_day: "yes", bowel_coverage: "all" }, { now })).body.error.code).toBe("PLAN_REQUIRED");
  });

  it("an earlier client sending only yes or no clears a coverage answer it contradicts, and keeps one it agrees with", async () => {
    const u = await proUser();
    await review(u, { bowel_coverage: "all" });
    await review(u, { bowel: "yes" });
    expect(await stored(u)).toEqual({ bowel_answer: "yes", bowel_coverage: "all" });
    await review(u, { bowel: "no" });
    expect(await stored(u)).toEqual({ bowel_answer: "no", bowel_coverage: null });
  });
});

describe("v4.6: family history, tests and the breath test are no longer collected", () => {
  it("new answers are refused with a plain reason, and nothing is written", async () => {
    const u = await proUser();
    const fam = await call(u, "PUT", "/v1/health/family", { value: ["coeliac_disease"] }, { now });
    expect(fam.status).toBe(410);
    expect(fam.body.error).toMatchObject({ code: "NO_LONGER_COLLECTED", message: "Family history is no longer collected. You can remove an earlier answer." });
    const test = await call(u, "POST", "/v1/health/tests", { test: "anaemia_found" }, { now });
    expect(test.status).toBe(410);
    expect(test.body.error.code).toBe("NO_LONGER_COLLECTED");
    const breath = await call(u, "PUT", "/v1/health/lactose", { breath_test: "positive", after_dairy: ["gas"] }, { now });
    expect(breath.status).toBe(422);
    const db = asUser(u);
    expect((await db.from("question_responses").select("id").eq("question_id", "FH-01")).data).toEqual([]);
    expect((await db.from("health_tests").select("id")).data).toEqual([]);
    expect((await db.from("lactose_details").select("user_id")).data).toEqual([]);
  });

  it("earlier records are shown to the person, stay in the export, and can each be removed", async () => {
    const u = await proUser();
    await legacyHealthRecords(u, { family: ["coeliac_disease"], test: { test: "anaemia_found", result_text: "Synthetic result" }, breath_test: "positive", after_dairy: ["gas"] });
    const got = (await call(u, "GET", "/v1/health/conditions", undefined, { now })).body;
    expect(got.lactose).toEqual({ after_dairy: ["gas"] });
    expect(got.earlier).toMatchObject({ breath_test: "positive", family_history: ["coeliac_disease"] });
    expect(got.earlier.tests).toHaveLength(1);

    const job = await call(u, "POST", "/v1/export", { format: "json" });
    const file = await (await fetch(`${BASE}${job.body.download_url}`, { headers: { Authorization: `Bearer ${u.token}` } })).json();
    expect(file.tables.health_tests).toHaveLength(1);
    expect(file.tables.question_responses.some((r: { question_id: string }) => r.question_id === "FH-01")).toBe(true);
    expect(file.tables.lactose_details[0].breath_test).toBe("positive");
    for (const t of ["health_notes", "sleep_records", "reminders", "water_records", "meal_items"]) expect(file.tables, t).toHaveProperty(t);

    expect((await call(u, "DELETE", "/v1/health/family", undefined, { now })).status).toBe(204);
    expect((await call(u, "DELETE", `/v1/health/tests?id=${got.earlier.tests[0].id}`, undefined, { now })).status).toBe(204);
    expect((await call(u, "PUT", "/v1/health/lactose", { breath_test: null, after_dairy: ["gas"] }, { now })).status).toBe(200);
    const after = (await call(u, "GET", "/v1/health/conditions", undefined, { now })).body;
    expect(after.earlier).toEqual({ breath_test: null, tests: [], family_history: null });
    // The after-dairy answer the person kept is still there.
    expect(after.lactose).toEqual({ after_dairy: ["gas"] });
    // Removing again is harmless.
    expect((await call(u, "DELETE", "/v1/health/family", undefined, { now })).status).toBe(204);
  });

  it("removal stays a Pro feature like the rest of Health background, and a Free account writes nothing", async () => {
    const u = await onboarded("US");
    expect((await call(u, "DELETE", "/v1/health/family", undefined, { now })).status).toBe(403);
    expect((await call(u, "PUT", "/v1/health/notes", { note: "x" }, { now })).status).toBe(403);
    expect((await asUser(u).from("health_notes").select("note")).data).toEqual([]);
  });
});

describe("v4.6: an optional health note in the person's own words", () => {
  it("saves, reads back, rejects an over-long note, and null removes it", async () => {
    const u = await proUser();
    expect((await call(u, "PUT", "/v1/health/notes", { note: "  Synthetic note  " }, { now })).body).toEqual({ note: "Synthetic note" });
    expect((await call(u, "GET", "/v1/health/conditions", undefined, { now })).body.notes).toBe("Synthetic note");
    expect((await call(u, "PUT", "/v1/health/notes", { note: "x".repeat(501) }, { now })).status).toBe(422);
    expect((await call(u, "PUT", "/v1/health/notes", { note: "" }, { now })).status).toBe(422);
    const { data: rev } = await asUser(u).from("health_notes").select("revision").single();
    expect(rev!.revision).toBe(1);
    expect((await call(u, "PUT", "/v1/health/notes", { note: null }, { now })).body).toEqual({ note: null });
    expect((await asUser(u).from("health_notes").select("note")).data).toEqual([]);
  });

  it("the note is never sent into product events", async () => {
    const u = await proUser();
    await call(u, "PUT", "/v1/health/notes", { note: "Zq-private-note" }, { now });
    const { data } = await asUser(u).from("product_events").select("name,props");
    expect(JSON.stringify(data)).not.toContain("Zq-private-note");
  });
});
