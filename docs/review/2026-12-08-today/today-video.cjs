// A short review video of the Today card (8 Dec 2026): open the strength sheet from the card, save a new strength,
// and the card and day ribbon update once the server has confirmed the save; then the same with the phone's
// "reduce motion" setting on. One disposable synthetic account on the LOCAL stack, made through the real API with
// a fixed clock (BLOAT_TEST_LOGIN=1 locally only). Never a participant account, never the hosted project.
// Usage: node today-video.cjs <base url> <out dir>   (needs ffmpeg for the final .mp4)
const { chromium } = require("playwright");
const { createClient } = require("@supabase/supabase-js");
const { randomUUID } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const [base = "http://127.0.0.1:3100", out = "video"] = process.argv.slice(2);
const root = path.resolve(__dirname, "../../..");
const SUPA = "http://127.0.0.1:54321";
const ANON = fs.readFileSync(path.join(root, ".env.local"), "utf8").match(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=(.*)/)?.[1]?.trim();
const ZONE = "Asia/Kolkata", OFF = "+05:30", T = "2026-11-30";
const exact = (hm) => ({ mode: "exact", local: `${T}T${hm}`, zone: ZONE });

async function seed() {
  const email = `alex-video-${Date.now()}@example.com`, password = "synthetic-password-1";
  const { data, error } = await createClient(SUPA, ANON, { auth: { persistSession: false } }).auth.signUp({ email, password });
  if (error) throw error;
  const call = async (method, p, body, now) => {
    const r = await fetch(`${base}${p}`, { method, headers: { Authorization: `Bearer ${data.session.access_token}`, "Content-Type": "application/json", "Idempotency-Key": randomUUID(), "x-bloat-test-now": now }, body: body ? JSON.stringify(body) : undefined });
    if (r.status >= 300) throw new Error(`${method} ${p} ${r.status}`);
    return r.json().catch(() => null);
  };
  const start = `${T}T07:00:00${OFF}`;
  await call("POST", "/v1/onboarding/commit", { age_18_or_older: "yes", country: "IN", time_zone: ZONE, units: "metric", help: { viewed_at: new Date(start).toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: [] }, start);
  execFileSync("psql", ["postgresql://postgres:postgres@127.0.0.1:54322/postgres", "-qc", `update public.profiles set created_at = '${T}T01:30:00Z' where user_id = '${data.user.id}'`]);
  await call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Poha with peanuts", eaten: exact("08:10") }, `${T}T08:12:00${OFF}`);
  await call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Rajma chawal", eaten: exact("13:10") }, `${T}T13:11:00${OFF}`);
  await call("PUT", `/v1/days/${T}/activities`, { taps: [{ activity_id: "ACT-01" }] }, `${T}T13:12:00${OFF}`);
  await call("POST", "/v1/episodes", { strength: 5, started: exact("13:40") }, `${T}T13:41:00${OFF}`);
  await call("PATCH", "/v1/me/profile", { preferred_name: "Alex" }, `${T}T13:42:00${OFF}`);
  return { email, password };
}

/** One recorded take: open the sheet from the card, pick a strength, save, and hold on the confirmed card. */
async function take(browser, account, { at, strength, reduce, label, dir }) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, baseURL: base, extraHTTPHeaders: { "x-bloat-test-now": at }, recordVideo: { dir, size: { width: 390, height: 844 } } });
  // A small label at the very top says which take this is (review aid only; it never takes a tap).
  await ctx.addInitScript((text) => document.addEventListener("DOMContentLoaded", () => {
    const tag = document.createElement("div");
    tag.textContent = text;
    tag.setAttribute("style", "position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:9999;pointer-events:none;font:600 12px/1 system-ui,sans-serif;padding:5px 10px;border-radius:999px;background:rgba(20,40,32,.82);color:#fff");
    document.body.appendChild(tag);
  }), label);
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(at));
  await page.emulateMedia({ colorScheme: "light", reducedMotion: reduce ? "reduce" : "no-preference" });
  await page.goto("/");
  const login = await page.request.post("/v1/auth/test-login", { data: { email: account.email, password: account.password } });
  if (!login.ok()) throw new Error(`test sign-in refused: ${login.status()}`);
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Bloating now" });
  await card.getByRole("button", { name: "Change strength" }).waitFor();
  await page.evaluate(() => window.scrollTo({ top: 230 }));
  await page.waitForTimeout(1400);
  await card.getByRole("button", { name: "Change strength" }).click();
  const sheet = page.getByRole("dialog", { name: "Bloating ongoing" });
  await sheet.getByRole("radio", { name: String(strength), exact: true }).waitFor();
  await page.waitForTimeout(1000);
  await sheet.getByRole("radio", { name: String(strength), exact: true }).click();
  await page.waitForTimeout(900);
  const reply = page.waitForResponse((r) => r.request().method() === "POST" && /\/samples$/.test(new URL(r.url()).pathname));
  await sheet.getByRole("button", { name: "Save strength" }).click();
  const res = await reply;
  await page.getByRole("region", { name: "Bloating now" }).getByText(`${strength} / 10`).waitFor();
  await page.waitForTimeout(2600);
  const video = page.video();
  await ctx.close();
  console.log("take", label, "save", res.status());
  return video.path();
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const raw = path.join(out, "raw");
  fs.rmSync(raw, { recursive: true, force: true });
  const account = await seed();
  const browser = await chromium.launch({ slowMo: 120 });
  const one = await take(browser, account, { at: `${T}T14:20:00${OFF}`, strength: 7, reduce: false, label: "Motion on", dir: raw });
  const two = await take(browser, account, { at: `${T}T14:50:00${OFF}`, strength: 4, reduce: true, label: "Reduce motion on", dir: raw });
  await browser.close();
  const mp4 = path.join(out, "today-change-strength.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", one, "-i", two, "-filter_complex", "[0:v][1:v]concat=n=2:v=1[v]", "-map", "[v]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "26", "-movflags", "+faststart", mp4]);
  fs.rmSync(raw, { recursive: true, force: true });
  console.log("video", mp4);
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
