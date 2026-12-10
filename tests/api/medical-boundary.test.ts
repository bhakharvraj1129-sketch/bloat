import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { addDays, at, BASE, call, logDay, NY, proUser, srvRpc, type User } from "./helpers";

// D47 (owner's decision, 10 Dec 2026): Bloat Buddy does not sort symptoms into urgency levels and does
// not recommend seeing a doctor from a day count, age or ovaries. These checks read every API answer a
// person can reach (including stored reports made before the decision, the PDF, the shared page and the
// data export) and fail if any removed advice comes back by a side door.
const START = "2026-09-01";
const day = (i: number) => addDays(START, i);
const SIGNS = ["sudden_severe_stomach_ache_with_a_swollen_tummy", "vomiting_blood_or_vomit_that_looks_like_ground_coffee", "severe_difficulty_breathing",
  "vomiting", "fever_or_feeling_hot_cold_or_shivery", "swelling_or_lump_in_my_tummy", "can_t_pee_poo_or_pass_gas", "blood_in_poo", "weight_loss_without_trying"];
const REMOVED = /NHS suggests|seeing a doctor|ovarian|cancer|go to urgent care\.|Contact a doctor today|Book an appointment with a doctor\.|nhs_level|see_doctor|"advice"|doctor_line|ovarianSentence|"level"\s*:\s*"(emergency|urgent)"/i;

function pdfText(bytes: Buffer): string {
  const dir = mkdtempSync(path.join(tmpdir(), "bloat-pdf-"));
  const file = path.join(dir, "report.pdf");
  writeFileSync(file, bytes);
  return execFileSync("pdftotext", ["-layout", file, "-"], { encoding: "utf8" }).replace(/\s+/g, " ");
}

/** An older account: 60+, said yes to "Do you have ovaries?" before it was retired, bloating on 14 days. */
async function olderAccount(): Promise<{ u: User; now: string }> {
  const answered_at = new Date().toISOString();
  const u = await proUser("US", { answers: [{ question_id: "ON-14", value: "60", answered_at }] });
  await srvRpc("srv_tx", { p_user: u.id, p_ops: [{ op: "insert", table: "question_responses", row: { question_id: "ON-15", question_version: "4.3", value: "yes", status: "answered", answered_at } }] });
  for (let i = 0; i < 14; i++) await logDay(u, day(i), { score: 7, episode: { start: "13:00", end: "15:00", strength: 7 }, meals: [{ time: "12:30", text: "toast" }] });
  return { u, now: at(day(14), "10:00", NY) };
}

describe("D47 medical boundary: no urgency level and no threshold advice through any API path", () => {
  it("episode endpoints answer with one fixed safety note, whatever signs or symptoms are chosen", async () => {
    const { u } = await olderAccount();
    const each: unknown[] = [];
    let episodeId = "";
    for (const [i, sign] of [...SIGNS, null].entries()) {
      // Each record gets its own ten minutes on day 14, ended after five.
      const clock = (m: number) => at(day(14), `${String(11 + Math.floor((i * 10 + m) / 60)).padStart(2, "0")}:${String((i * 10 + m) % 60).padStart(2, "0")}`, NY);
      const body = { strength: 8, started: { mode: "now" }, ...(sign ? { warning_signs: [sign] } : {}) };
      const r = await call(u, "POST", "/v1/episodes", body, { now: clock(0) });
      expect(r.status, JSON.stringify(r.body)).toBe(201);
      expect(JSON.stringify(r.body), String(sign)).not.toMatch(REMOVED);
      each.push(r.body.safety);
      episodeId = r.body.episode.id;
      if (sign) expect((await call(u, "POST", `/v1/episodes/${episodeId}/end`, { ended: { mode: "now" } }, { now: clock(5) })).status).toBeLessThan(300);
    }
    const late = at(day(14), "13:00", NY);
    const later = await call(u, "POST", `/v1/episodes/${episodeId}/warning-signs`, { codes: SIGNS }, { now: late });
    const symptoms = await call(u, "POST", `/v1/episodes/${episodeId}/symptoms`, { symptoms: ["abdominal_pain", "constipation", "diarrhoea", "heartburn_or_reflux"] }, { now: late });
    for (const r of [later, symptoms]) {
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      expect(JSON.stringify(r.body)).not.toMatch(REMOVED);
      each.push(r.body.safety);
    }
    // Ten answers, one note: nothing in it depends on what was chosen.
    expect(new Set(each.map((x) => JSON.stringify(x))).size).toBe(1);
    expect(each[0]).toMatchObject({ emergency: "In an emergency, call 911 to contact your local emergency services.", help_path: "/help" });
  }, 180000);

  it("screens, reports, stored reports, the PDF, the shared page and the export carry no removed advice", async () => {
    const { u, now } = await olderAccount();
    const ep = await call(u, "POST", "/v1/episodes", { strength: 9, started: { mode: "now" }, warning_signs: SIGNS, symptoms: ["abdominal_pain"] }, { now });
    expect(ep.status).toBe(201);

    // Reports stored before D47 kept the doctor line (with the cancer sentence) inside the snapshot.
    const legacyLine = { show: true, days: 14, window: 30, sentence: "The NHS suggests seeing a doctor if you feel bloated regularly.", ovarianSentence: "Sometimes, bloating that does not go away can be a sign of something more serious such as ovarian cancer.", shortened: false, source: "Adapted from NHS, Bloating", sourceUrl: "https://www.nhs.uk/symptoms/bloating/" };
    const doctor = await call(u, "POST", "/v1/reports", { kind: "doctor", from: day(0), to: day(13) }, { now });
    expect(doctor.status, JSON.stringify(doctor.body)).toBe(201);
    const oldDoctor = structuredClone(doctor.body.snapshot);
    oldDoctor.summary.doctor_line = { sentence: legacyLine.sentence, ovarian: legacyLine.ovarianSentence, source: legacyLine.source, days: 14 };
    const stored = await srvRpc<Array<{ row: { id: string } }>>("srv_tx", { p_user: u.id, p_ops: [
      { op: "insert", table: "reports", row: { kind: "doctor", range_from: day(0), range_to: day(13), snapshot: oldDoctor, versions: doctor.body.snapshot.versions } },
      { op: "insert", table: "reports", row: { kind: "pattern", range_from: "2026-08-24", range_to: "2026-08-30", snapshot: { kind: "pattern", from: "2026-08-24", to: "2026-08-30", days: [], doctor_line: legacyLine }, versions: doctor.body.snapshot.versions } },
      { op: "insert", table: "reports", row: { kind: "journey", range_from: "2026-08-01", range_to: "2026-08-31", snapshot: { kind: "journey", doctor_line: legacyLine }, versions: doctor.body.snapshot.versions } },
    ] });
    const pattern = await call(u, "POST", "/v1/reports", { kind: "pattern", week_of: "2026-09-07" }, { now });
    expect(pattern.status, JSON.stringify(pattern.body)).toBeLessThan(300);
    expect(pattern.body.snapshot.records_note).toMatchObject({ window: 30, general: "Symptoms that keep coming back or that worry you may need attention from a health professional." });

    const reads: Array<[string, string]> = [];
    const get = async (p: string) => { const r = await call(u, "GET", p, undefined, { now }); expect(r.status, `${p} ${JSON.stringify(r.body)}`).toBe(200); reads.push([p, JSON.stringify(r.body)]); return r; };
    const history = await get("/v1/history");
    expect(history.body.records_note.days).toBeGreaterThanOrEqual(13);
    await get(`/v1/days/${day(13)}`);
    await get("/v1/me/state");
    await get("/v1/journey");
    reads.push(["POST /v1/reports doctor", JSON.stringify(doctor.body)], ["POST /v1/reports pattern", JSON.stringify(pattern.body)]);
    for (const { row } of stored) await get(`/v1/reports/${row.id}`);

    // The stored doctor report as a PDF and as a shared page.
    const oldId = stored[0]!.row.id;
    const pdf = await fetch(`${BASE}/v1/reports/${oldId}/pdf`, { headers: { Authorization: `Bearer ${u.token}` } });
    expect(pdf.status).toBe(200);
    reads.push(["pdf", pdfText(Buffer.from(await pdf.arrayBuffer()))]);
    const share = await call(u, "POST", `/v1/reports/${oldId}/shares`, { recipient: "Test GP", purpose: "boundary test", expires_in_days: 1, consent: true });
    expect(share.status).toBe(201);
    reads.push(["shared page", await (await fetch(`${BASE}${share.body.url}`)).text()]);

    // The data export.
    const job = await call(u, "POST", "/v1/export", { format: "json" });
    expect(job.status).toBe(201);
    const file = await fetch(`${BASE}${job.body.download_url}`, { headers: { Authorization: `Bearer ${u.token}` } });
    expect(file.status).toBe(200);
    const exported = await file.text();
    expect(JSON.parse(exported).tables.reports.length).toBeGreaterThanOrEqual(4);
    reads.push(["export", exported]);

    for (const [where, text] of reads) expect(text, where).not.toMatch(REMOVED);
  }, 240000);
});
