// Today on a phone, light mode, for the visual review of 8 Dec 2026. The same made-up diary as every earlier
// review (Alex, India, 21 Oct to 29 Nov 2026), then three states of one day:
//   ongoing  Mon 30 Nov, 2:35 pm: two meals, an activity, bloating since 1:40 pm at 5, then 7 at 2:20 pm
//   ended    the same day at 3:40 pm, after the bloating was ended at 3:10 pm
//   empty    Tue 1 Dec, 9:00 am: nothing logged yet
// One disposable synthetic account on the LOCAL stack, made through the real API with a fixed clock
// (BLOAT_TEST_LOGIN=1 locally only). Never a participant account, never the hosted project.
// Usage: node today-states.cjs <base url> <out dir>
const { chromium } = require("playwright");
const { createClient } = require("@supabase/supabase-js");
const { randomUUID } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");

const [base = "http://127.0.0.1:3100", out = "today"] = process.argv.slice(2);
const root = path.resolve(__dirname, "../../..");
const SUPA = "http://127.0.0.1:54321";
const ANON = fs.readFileSync(path.join(root, ".env.local"), "utf8").match(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=(.*)/)?.[1]?.trim();
const ZONE = "Asia/Kolkata", OFF = "+05:30";

function loadDiary() {
  const req = createRequire(path.join(root, "package.json"));
  let esbuild;
  try { esbuild = req("esbuild"); } catch {
    const store = path.join(root, "node_modules/.pnpm");
    const dir = fs.readdirSync(store).filter((d) => d.startsWith("esbuild@")).sort().pop();
    esbuild = createRequire(path.join(store, dir, "node_modules/esbuild/package.json"))("esbuild");
  }
  const r = esbuild.buildSync({ entryPoints: [path.join(root, "docs/review/2026-11-30-prototype/src/data.ts")], bundle: true, write: false, format: "cjs", platform: "node",
    alias: { "@data": path.join(root, "docs/data"), "@": path.join(root, "src") }, loader: { ".json": "json" } });
  const m = { exports: {} };
  new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require);
  return m.exports;
}
const toHM = (t) => { const x = /^(\d{1,2}):(\d{2}) (am|pm)$/.exec(t); return `${String((Number(x[1]) % 12) + (x[3] === "pm" ? 12 : 0)).padStart(2, "0")}:${x[2]}`; };
const exact = (date, hm) => ({ mode: "exact", local: `${date}T${hm}`, zone: ZONE });
const addDays = (d, n) => new Date(new Date(`${d}T12:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);
const HABIT = { ate_quickly: "ACT-01", talked_while_eating: "ACT-02", walked_after_meal: "ACT-08" };
const T = "2026-11-30", NEXT = "2026-12-01";

/** Seeds the Alex diary and today's entries; returns the sign-in details and a caller for later API steps. */
async function seed() {
  const { pastDays } = loadDiary();
  const days = pastDays("full");
  const email = `alex-today-${Date.now()}@example.com`, password = "synthetic-password-1";
  const { data, error } = await createClient(SUPA, ANON, { auth: { persistSession: false } }).auth.signUp({ email, password });
  if (error) throw error;
  const token = data.session.access_token;
  const call = async (method, p, body, now) => {
    const r = await fetch(`${base}${p}`, { method, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Idempotency-Key": randomUUID(), ...(now ? { "x-bloat-test-now": now } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => null);
    if (r.status >= 300) throw new Error(`${method} ${p} ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
    return j;
  };
  const start = `${days[0].date}T07:00:00${OFF}`;
  await call("POST", "/v1/onboarding/commit", { age_18_or_older: "yes", country: "IN", time_zone: ZONE, units: "metric", help: { viewed_at: new Date(start).toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: ["ACT-01", "ACT-02", "ACT-08"] }, start);
  await call("POST", "/v1/billing/mock-purchase", { interval: "three_month" }, start);
  // Local synthetic account only: the app never shows days from before an account existed, so its start is moved
  // back to 21 Oct and the same 40-day diary shows, exactly as in the prototype.
  execFileSync("psql", ["postgresql://postgres:postgres@127.0.0.1:54322/postgres", "-c", `update public.profiles set created_at = '${days[0].date}T01:30:00Z' where user_id = '${data.user.id}'`]);
  for (const d of days) {
    if (d.status === "none") continue;
    const evening = `${d.date}T23:30:00${OFF}`;
    for (const e of d.entries) {
      if (e.kind === "meal") await call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: e.text, eaten: exact(d.date, toHM(e.time)) }, evening);
      if (e.kind === "bloating") {
        const s = await call("POST", "/v1/episodes", { strength: e.strength, started: exact(d.date, toHM(e.time)) }, evening);
        await call("POST", `/v1/episodes/${s.episode.id}/end`, { ended: exact(d.date, "16:10") }, evening);
      }
    }
    if (d.status === "unconfirmed") continue;
    const habits = Object.fromEntries(Object.entries(HABIT).map(([tag, id]) => [id, d.tags.includes(tag) ? "yes" : "no"]));
    const when = d.status === "late" ? `${addDays(d.date, 3)}T08:00:00${OFF}` : `${addDays(d.date, 1)}T08:00:00${OFF}`;
    await call("PUT", `/v1/days/${d.date}/review`, { worst: d.score, whole_day: "yes", food_coverage: "all", habits }, when);
  }
  await call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Poha with peanuts", eaten: exact(T, "08:10") }, `${T}T08:12:00${OFF}`);
  await call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Rajma chawal", eaten: exact(T, "13:10") }, `${T}T13:11:00${OFF}`);
  await call("PUT", `/v1/days/${T}/activities`, { taps: [{ activity_id: "ACT-01" }] }, `${T}T13:12:00${OFF}`);
  const ep = await call("POST", "/v1/episodes", { strength: 5, started: exact(T, "13:40") }, `${T}T13:41:00${OFF}`);
  await call("POST", `/v1/episodes/${ep.episode.id}/samples`, { strength: 7 }, `${T}T14:20:00${OFF}`);
  await call("PATCH", "/v1/me/profile", { preferred_name: "Alex" }, `${T}T14:30:00${OFF}`);
  console.log("seeded", email.replace(/@.*/, "@…"));
  return { email, password, call, episodeId: ep.episode.id };
}

/** A signed-in phone page whose clock (server header and browser clock) is fixed at `at`. */
async function phone(browser, account, at, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, baseURL: base, extraHTTPHeaders: { "x-bloat-test-now": at }, ...opts.context });
  // Larger text: the root size doubled, as the phone's largest text setting does. Added once the page's head exists.
  if (opts.largeText) await ctx.addInitScript(() => document.addEventListener("DOMContentLoaded", () => {
    const s = document.createElement("style"); s.textContent = "html{font-size:200% !important}"; document.head.appendChild(s);
  }));
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(at));
  await page.emulateMedia({ colorScheme: opts.dark ? "dark" : "light", reducedMotion: "reduce" });
  await page.goto("/");
  const login = await page.request.post("/v1/auth/test-login", { data: { email: account.email, password: account.password } });
  if (!login.ok()) throw new Error(`test sign-in refused: ${login.status()}`);
  return { ctx, page };
}

async function shoot(page, name) {
  await page.goto("/today"); await page.waitForLoadState("networkidle"); await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  // The whole card on its own, however tall it grows (with larger text it runs past the first screen).
  if (await page.locator(".today-card").count()) await page.locator(".today-card").screenshot({ path: path.join(out, `${name}-card.png`), style: "nav[aria-label=Main]{visibility:hidden}" });
  // The end of the page, scrolled as far as it goes: what the floating bottom bar leaves in view.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, `${name}-end.png`) });
  const state = await (await page.request.get("/v1/me/state")).json();
  const facts = { open_episode: !!state.open_episode, current: state.open_episode?.current_strength ?? null, highest_logged: state.today.highest_logged, entries: state.timeline.length };
  console.log("shot", name, JSON.stringify(facts));
  return facts;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const account = await seed();
  const browser = await chromium.launch();
  const facts = {};
  {
    const { ctx, page } = await phone(browser, account, `${T}T14:35:00${OFF}`);
    facts.ongoing = await shoot(page, "ongoing");
    await ctx.close();
  }
  if (process.env.LARGE_TEXT) {
    const { ctx, page } = await phone(browser, account, `${T}T14:35:00${OFF}`, { largeText: true });
    facts.large_text = await shoot(page, "ongoing-large-text");
    await ctx.close();
  }
  if (process.env.DARK) {
    const { ctx, page } = await phone(browser, account, `${T}T14:35:00${OFF}`, { dark: true });
    facts.dark = await shoot(page, "ongoing-dark");
    await ctx.close();
  }
  await account.call("POST", `/v1/episodes/${account.episodeId}/end`, { ended: exact(T, "15:10") }, `${T}T15:11:00${OFF}`);
  {
    const { ctx, page } = await phone(browser, account, `${T}T15:40:00${OFF}`);
    facts.ended = await shoot(page, "ended");
    await ctx.close();
  }
  {
    const { ctx, page } = await phone(browser, account, `${NEXT}T09:00:00${OFF}`);
    facts.empty = await shoot(page, "empty");
    await ctx.close();
  }
  fs.writeFileSync(path.join(out, "facts.json"), JSON.stringify(facts, null, 2));
  await browser.close();
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
