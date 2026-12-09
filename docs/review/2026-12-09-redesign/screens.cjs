// Every screen of Bloat Buddy, for the full redesign review of 9 Dec 2026. The same made-up diary as every earlier
// review (Alex, India, 21 Oct to 29 Nov 2026, Pro), then today, Mon 30 Nov 2026:
//   2:35 pm  two meals, an activity, bloating since 1:40 pm at 5, then 7 at 2:20 pm (ongoing)
//   3:40 pm  the bloating was ended at 3:10 pm (ended)
//   Tue 1 Dec 9:00 am: nothing logged yet (empty), then 1:30 pm after one meal and no bloating (meal only)
// One disposable synthetic account on the LOCAL stack, made through the real API with a fixed clock
// (BLOAT_TEST_LOGIN=1 locally only). Never a participant account, never the hosted project.
// Usage: node screens.cjs <base url> <out dir> [set...]   sets: phone dark desktop large states (default: all)
const { chromium } = require("playwright");
const { createClient } = require("@supabase/supabase-js");
const { randomUUID } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");

const [base = "http://127.0.0.1:3100", out = "after", ...sets] = process.argv.slice(2);
const want = (s) => sets.length === 0 || sets.includes(s);
const root = path.resolve(__dirname, "../../..");
const SUPA = "http://127.0.0.1:54321";
const ANON = fs.readFileSync(path.join(root, ".env.local"), "utf8").match(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=(.*)/)?.[1]?.trim();
const ZONE = "Asia/Kolkata", OFF = "+05:30";
const T = "2026-11-30", NEXT = "2026-12-01", PAST = "2026-11-27";
const AT = { ongoing: `${T}T14:35:00${OFF}`, ended: `${T}T15:40:00${OFF}`, empty: `${NEXT}T09:00:00${OFF}`, meal: `${NEXT}T13:30:00${OFF}` };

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

async function account() {
  const email = `alex-redesign-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`, password = "synthetic-password-1";
  const { data, error } = await createClient(SUPA, ANON, { auth: { persistSession: false } }).auth.signUp({ email, password });
  if (error) throw error;
  const token = data.session.access_token;
  const call = async (method, p, body, now) => {
    const r = await fetch(`${base}${p}`, { method, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Idempotency-Key": randomUUID(), ...(now ? { "x-bloat-test-now": now } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => null);
    if (r.status >= 300) throw new Error(`${method} ${p} ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
    return j;
  };
  return { email, password, call, userId: data.user.id };
}

/** Seeds the Alex diary and today's entries. */
async function seed() {
  const { pastDays } = loadDiary();
  const days = pastDays("full");
  const a = await account();
  const { call } = a;
  const start = `${days[0].date}T07:00:00${OFF}`;
  await call("POST", "/v1/onboarding/commit", { age_18_or_older: "yes", country: "IN", time_zone: ZONE, units: "metric", help: { viewed_at: new Date(start).toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: ["ACT-01", "ACT-02", "ACT-08"] }, start);
  await call("POST", "/v1/billing/mock-purchase", { interval: "three_month" }, start);
  // Local synthetic account only: the app never shows days from before an account existed, so its start is moved
  // back to 21 Oct and the same 40-day diary shows, exactly as in the prototype.
  execFileSync("psql", ["postgresql://postgres:postgres@127.0.0.1:54322/postgres", "-qc", `update public.profiles set created_at = '${days[0].date}T01:30:00Z' where user_id = '${a.userId}'`]);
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
  await call("PATCH", "/v1/me/profile", { preferred_name: "Alex" }, `${T}T14:30:00${OFF}`).catch((e) => console.log("preferred name not saved:", e.message.slice(0, 80)));
  // A doctor report with a share link, for the report and the public shared page.
  const rep = await call("POST", "/v1/reports", { kind: "doctor", from: "2026-11-01", to: "2026-11-29" }, AT.ongoing);
  const share = await call("POST", `/v1/reports/${rep.id}/shares`, { recipient: "Dr Rao", purpose: "Appointment on 4 Dec", expires_in_days: 30, consent: true }, AT.ongoing);
  console.log("seeded", a.email.replace(/@.*/, "@…"));
  return { ...a, episodeId: ep.episode.id, reportId: rep.id, shareUrl: share.url };
}

const PHONE = { viewport: { width: 390, height: 844 } };
const DESKTOP = { viewport: { width: 1280, height: 800 } };

/** A page whose clock (server header and browser clock) is fixed at `at`; signed in when an account is given. */
async function open(browser, acct, at, opts = {}) {
  const ctx = await browser.newContext({ ...(opts.desktop ? DESKTOP : PHONE), deviceScaleFactor: 2, baseURL: base, extraHTTPHeaders: { "x-bloat-test-now": at } });
  if (opts.largeText) await ctx.addInitScript(() => document.addEventListener("DOMContentLoaded", () => {
    const s = document.createElement("style"); s.textContent = "html{font-size:200% !important}"; document.head.appendChild(s);
  }));
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(at));
  await page.emulateMedia({ colorScheme: opts.dark ? "dark" : "light", reducedMotion: "reduce" });
  await page.goto("/");
  if (acct) {
    const login = await page.request.post("/v1/auth/test-login", { data: { email: acct.email, password: acct.password } });
    if (!login.ok()) throw new Error(`test sign-in refused: ${login.status()}`);
  }
  return { ctx, page };
}

async function settle(page) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(900);
}
async function shot(page, dir, name, { full = false } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  // A full-page capture would draw the fixed bottom bar where the phone's screen ended (mid-page); for those, the bar
  // is pinned to the foot of the page instead. Captures of one screen ("-fold") show it where a person sees it.
  const pin = full ? await page.addStyleTag({ content: "html{position:relative} .diary-tab-bar{position:absolute !important}" }) : null;
  await page.screenshot({ path: path.join(dir, `${name}.png`), fullPage: full });
  if (pin) await pin.evaluate((el) => el.remove());
  console.log("shot", path.relative(out, path.join(dir, name)));
}
// Closing a sheet removes its history entry a moment later, which cancels a page load started before then
// (the same wait as tests/e2e/sheet-history.ts).
async function sheetsSettled(page) {
  await page.getByRole("dialog").first().waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
  await page.waitForFunction(() => !(history.state && history.state.bloatSheet), null, { timeout: 5000 }).catch(() => {});
}
async function visit(page, dir, name, url, opts = {}) {
  if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return; // ONLY="05|06": shoot just those
  await sheetsSettled(page);
  await page.goto(url); await settle(page);
  if (opts.before) await opts.before(page).catch((e) => console.log("note:", name, "action not available:", e.message.split("\n")[0].slice(0, 90)));
  await shot(page, dir, name, opts);
}
const clickText = (re) => async (page) => {
  const el = page.getByRole("button", { name: re }).or(page.getByRole("radio", { name: re })).or(page.getByRole("tab", { name: re })).first();
  if (await el.count()) { await el.click(); await page.waitForTimeout(700); }
};

/** The signed-in screens at one moment, for one look (phone light is the benchmark). */
async function signedIn(browser, acct, dir, opts) {
  const { ctx, page } = await open(browser, acct, AT.ongoing, opts);
  const full = !opts.desktop;
  await visit(page, dir, "01-today", "/today", { full });
  if (!opts.desktop) {
    await page.goto("/today"); await settle(page);
    const log = page.getByRole("button", { name: /^(Log something|Log)$/ }).first();
    if (await log.count()) { await log.click(); await page.waitForTimeout(800); await shot(page, dir, "02-log-chooser"); await page.keyboard.press("Escape"); }
  }
  await visit(page, dir, "03-log-bloating", "/today?log=1");
  await visit(page, dir, "04-add-meal", "/today", { before: async (p) => { const direct = p.getByRole("button", { name: /^Add meal/ }).first();
    if (await direct.count()) await direct.click({ timeout: 5000 });
    else { await p.getByRole("button", { name: "Log something" }).click({ timeout: 5000 }); await p.waitForTimeout(600); await p.getByRole("button", { name: /meal/i }).first().click({ timeout: 5000 }); }
    await p.waitForTimeout(900); } });
  await visit(page, dir, "05-history-chart", "/history", { full });
  await visit(page, dir, "06-history-calendar", "/history", { full, before: clickText(/^Calendar$/) });
  await visit(page, dir, "07-history-list", "/history", { full, before: clickText(/^List$/) });
  await visit(page, dir, "08-day-detail", `/day/${PAST}`, { full });
  await visit(page, dir, "09-review", `/review/${PAST}`, { full });
  await visit(page, dir, "10-patterns-triggers", "/insights", { full });
  await visit(page, dir, "11-journey", "/journey", { full });
  await visit(page, dir, "12-weekly-report", "/report", { full });
  await visit(page, dir, "13-observations", "/insights/observations", { full });
  await visit(page, dir, "14-meal-timing", "/insights/meal-timing", { full });
  await visit(page, dir, "15-you", "/me", { full });
  for (const s of ["profile", "preferences", "tracking", "privacy", "plan", "help"]) await visit(page, dir, `16-you-${s}`, `/me/${s}`, { full });
  await visit(page, dir, "17-reports", "/reports", { full });
  await visit(page, dir, "18-doctor", "/doctor", { full });
  await visit(page, dir, "19-health", "/health", { full });
  await visit(page, dir, "20-periods", "/periods", { full });
  await visit(page, dir, "21-upgrade", "/upgrade", { full });
  await visit(page, dir, "22-learn", "/learn", { full });
  await visit(page, dir, "23-experiments", "/experiments", { full });
  await visit(page, dir, "24-cards", "/cards", { full });
  await visit(page, dir, "25-meal-recall", "/meal/recall", { full });
  await ctx.close();
}

/** Signed-out and public screens. */
async function publicScreens(browser, acct, dir, opts) {
  const { ctx, page } = await open(browser, null, AT.ongoing, opts);
  const full = !opts.desktop;
  await visit(page, dir, "30-start", "/start", { full });
  await visit(page, dir, "31-sign-in", "/sign-in", { full });
  await visit(page, dir, "32-sign-in-forgot", "/sign-in/forgot", { full });
  await visit(page, dir, "33-link-expired", "/sign-in/link-expired", { full });
  await visit(page, dir, "34-shared-report", acct.shareUrl, { full });
  await visit(page, dir, "35-share-unavailable", "/share/not-a-real-link", { full });
  await visit(page, dir, "36-privacy", "/privacy", { full });
  await visit(page, dir, "37-help", "/help", { full });
  await visit(page, dir, "38-how-it-works", "/how-bloat-works", { full });
  await visit(page, dir, "39-offline", "/offline", { full });
  await visit(page, dir, "40-unavailable", "/unavailable", { full });
  await ctx.close();
  // Setup: a fresh account that has not finished it.
  const fresh = await account();
  const s = await open(browser, fresh, AT.ongoing, opts);
  await visit(s.page, dir, "41-setup", "/setup", { full });
  // The steps after the country, with the step line (choosing a country only moves on; nothing is saved until the end).
  await visit(s.page, dir, "42-setup-steps", "/setup", { full, before: async (p) => {
    await p.getByText("India", { exact: true }).click(); await p.getByRole("button", { name: "Continue" }).click();
    // The country leads to When to get medical help; "I've read this" goes on to sign-in, where a person who is
    // already signed in only confirms their age before the setup steps.
    await p.getByRole("button", { name: /read this/ }).click(); await p.waitForURL(/\/(setup|sign-in)/);
    if (!/\/setup/.test(p.url())) { await p.getByLabel("I am 18 or older").check(); await p.getByRole("button", { name: "Continue" }).click(); await p.waitForURL(/\/setup/); }
    await p.getByText(/^Step \d+ of \d+$/).waitFor({ timeout: 10000 }); await p.waitForTimeout(600); } });
  await s.ctx.close();
}

/** What a person sees without scrolling on a 390 by 844 phone: the Today card's last action against the bar. */
async function fold(page, dir, name) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const bar = await page.getByRole("navigation", { name: "Main" }).boundingBox();
  const acts = await page.locator(".today-card :is(.today-actions, .today-tiles) :is(button, a)").evaluateAll((els) =>
    els.map((e) => { const r = e.getBoundingClientRect(); return { name: (e.textContent || "").trim().replace(/\s+/g, " "), bottom: Math.round(r.bottom) }; }));
  const last = acts.reduce((m, a) => Math.max(m, a.bottom), 0);
  console.log(`fold ${name}: bar top ${Math.round(bar.y)}, last card action bottom ${last}, room ${Math.round(bar.y) - last} px;`, acts.map((a) => `${a.name} ${a.bottom}`).join(", "));
  await shot(page, dir, `${name}-fold`);
}

/** Today in its four states on a phone, plus History and Patterns after the day changes. */
async function states(browser, acct, dir) {
  for (const [name, at] of [["today-ongoing", AT.ongoing]]) {
    const { ctx, page } = await open(browser, acct, at);
    await visit(page, dir, name, "/today", { full: true }); await fold(page, dir, name);
    await ctx.close();
  }
  await acct.call("POST", `/v1/episodes/${acct.episodeId}/end`, { ended: exact(T, "15:10") }, `${T}T15:11:00${OFF}`);
  { const { ctx, page } = await open(browser, acct, AT.ended); await visit(page, dir, "today-ended", "/today", { full: true }); await fold(page, dir, "today-ended"); await ctx.close(); }
  { const { ctx, page } = await open(browser, acct, AT.empty); await visit(page, dir, "today-empty", "/today", { full: true }); await fold(page, dir, "today-empty"); await ctx.close(); }
  await acct.call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Idli sambar", eaten: exact(NEXT, "12:50") }, `${NEXT}T12:52:00${OFF}`);
  await acct.call("PUT", `/v1/days/${NEXT}/activities`, { taps: [{ activity_id: "ACT-08" }] }, `${NEXT}T13:20:00${OFF}`);
  { const { ctx, page } = await open(browser, acct, AT.meal); await visit(page, dir, "today-meal-only", "/today", { full: true }); await fold(page, dir, "today-meal-only"); await ctx.close(); }
}

// follow-up.cjs reuses the diary and the page helpers; run directly, this makes every picture.
module.exports = { seed, account, open, settle, exact, addDays, AT, OFF, ZONE };
if (require.main === module) (async () => {
  fs.mkdirSync(out, { recursive: true });
  const acct = await seed();
  const browser = await chromium.launch();
  if (want("phone")) { await signedIn(browser, acct, path.join(out, "phone-light"), {}); await publicScreens(browser, acct, path.join(out, "phone-light"), {}); }
  if (want("dark")) { await signedIn(browser, acct, path.join(out, "phone-dark"), { dark: true }); await publicScreens(browser, acct, path.join(out, "phone-dark"), { dark: true }); }
  if (want("desktop")) { await signedIn(browser, acct, path.join(out, "desktop"), { desktop: true }); await publicScreens(browser, acct, path.join(out, "desktop"), { desktop: true }); }
  if (want("large")) { await signedIn(browser, acct, path.join(out, "phone-large-text"), { largeText: true }); }
  if (want("states")) await states(browser, acct, path.join(out, "states"));
  await browser.close();
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
