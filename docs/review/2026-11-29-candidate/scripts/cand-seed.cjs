// Synthetic account for the integrated candidate's screenshots (local stack only, disposable, never a participant).
// 40 days: a 10-day gap with nothing logged (an empty week in the trend), late reviews, a provisional today,
// meals, varied start hours. Saves the signed-in state to <out>/state.json.
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const OUT = process.argv[2];
const sql = (q) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-tAc", q], { encoding: "utf8" }).trim();
const addDays = (d, n) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const atNY = (date, time) => new Date(`${date}T${time}:00-05:00`).toISOString();
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ baseURL: "http://127.0.0.1:3100" });
  const page = await ctx.newPage();
  await page.goto("/");
  const email = `cand-${Date.now()}@example.com`;
  await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } });
  const api = (method, url, body, at) => page.evaluate(async ({ method, url, body, at }) => { const h = { "content-type": "application/json", "idempotency-key": crypto.randomUUID() }; if (at) h["x-bloat-test-now"] = at; const r = await fetch(url, { method, headers: h, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, body: await r.json().catch(() => null) }; }, { method, url, body, at });
  await api("POST", "/v1/onboarding/commit", { age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us", help: { viewed_at: new Date().toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: ["ACT-01", "ACT-02", "ACT-08"] });
  await api("POST", "/v1/billing/mock-purchase", { interval: "three_month" });
  sql(`update public.profiles set created_at = now() - interval '45 days' where user_id = (select id from auth.users where email = '${email}')`);
  const today = (await api("GET", "/v1/me/state")).body.today.date;
  const N = 40;
  for (let k = 0; k < N; k++) {
    const back = N - k; const date = addDays(today, -back);
    if (back >= 22 && back <= 34) continue; // a gap: nothing logged for 13 days (one whole empty week)
    const a1 = k % 2 === 0, a2 = (k % 2 === 1) !== (k % 5 === 0), a8 = k % 3 === 0;
    const score = a1 ? 6 + (k % 3) : 1 + (k % 3);
    const hour = ["08:10", "13:10", "13:40", "19:20"][k % 4];
    const ev = atNY(date, "23:30");
    const s = await api("POST", "/v1/episodes", { strength: score, started: { mode: "exact", local: `${date}T${hour}`, zone: "America/New_York" } }, ev);
    if (s.status !== 201) { console.log("episode", s.status, JSON.stringify(s.body)); continue; }
    await api("POST", `/v1/episodes/${s.body.episode.id}/end`, { ended: { mode: "exact", local: `${date}T${hour.replace(/^(\d\d)/, (h) => String(Number(h) + 1).padStart(2, "0"))}`, zone: "America/New_York" } }, ev);
    if (k % 5 === 0) await api("POST", "/v1/meals", { save_key: crypto.randomUUID(), dish_text: "Sample lunch", eaten: { mode: "exact", local: `${date}T12:30`, zone: "America/New_York" } }, atNY(date, "22:00"));
    if (back === 3) continue; // left unreviewed: not confirmed
    const late = k % 9 === 4 ? 3 : 1; // some reviews come three days later: late review
    if (back - late < 0) continue;
    await api("PUT", `/v1/days/${date}/review`, { worst: score, whole_day: "yes", food_coverage: "all", habits: { "ACT-01": a1 ? "yes" : "no", "ACT-02": a2 ? "yes" : "no", "ACT-08": a8 ? "yes" : "no" } }, atNY(addDays(date, late), "08:00"));
  }
  // Today: one bloating record, not yet reviewed (provisional).
  await api("POST", "/v1/episodes", { strength: 4, started: { mode: "exact", local: `${today}T09:00`, zone: "America/New_York" } });
  require("fs").writeFileSync(`${OUT}/state.json`, JSON.stringify(await ctx.storageState()));
  const j = (await api("GET", "/v1/journey")).body;
  console.log("trend:", JSON.stringify(j.since?.trend), "coverage:", JSON.stringify(j.monthly?.coverage), "worth:", (j.records?.worth_watching ?? []).map((p) => p.label).join(", "));
  await b.close();
})();
