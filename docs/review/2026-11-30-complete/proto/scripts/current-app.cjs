// Screenshots of the CURRENT app (the tested candidate) showing the same made-up diary as the prototype:
// Alex, India, 21 Oct to 29 Nov 2026 plus today (Mon 30 Nov, 2:35 pm, strength 5 then 7). One disposable
// synthetic account is made on the LOCAL stack through the real API with a fixed clock (BLOAT_TEST_LOGIN=1
// locally only). Never a participant account, never the hosted project.
// Usage: node current-app.cjs <base url> <out dir>
const { chromium } = require("@playwright/test");
const { createClient } = require("@supabase/supabase-js");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");

const [base = "http://127.0.0.1:3100", out = "current"] = process.argv.slice(2);
const root = path.resolve(__dirname, "../../../../..");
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

(async () => {
  const { pastDays } = loadDiary();
  const days = pastDays("full");
  const email = `alex-current-${Date.now()}@example.com`, password = "synthetic-password-1";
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
  // Local synthetic account only: it was created today, and the app never shows days from before an account
  // existed. Its start is moved back to 21 Oct so the same 40-day diary shows, exactly as in the prototype.
  require("node:child_process").execFileSync("docker", [
    "exec", "supabase_db_bloat", "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-c",
    `update public.profiles set created_at = '${days[0].date}T01:30:00Z' where user_id = '${data.user.id}'`,
  ]);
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
  const T = "2026-11-30";
  await call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Poha with peanuts", eaten: exact(T, "08:10") }, `${T}T08:12:00${OFF}`);
  await call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: "Rajma chawal", eaten: exact(T, "13:10") }, `${T}T13:11:00${OFF}`);
  await call("PUT", `/v1/days/${T}/activities`, { taps: [{ activity_id: "ACT-01" }] }, `${T}T13:12:00${OFF}`);
  const ep = await call("POST", "/v1/episodes", { strength: 5, started: exact(T, "13:40") }, `${T}T13:41:00${OFF}`);
  await call("POST", `/v1/episodes/${ep.episode.id}/samples`, { strength: 7 }, `${T}T14:20:00${OFF}`);
  await call("PATCH", "/v1/me/profile", { preferred_name: "Alex" }, `${T}T14:30:00${OFF}`);
  console.log("seeded", email);

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, baseURL: base, extraHTTPHeaders: { "x-bloat-test-now": `${T}T14:35:00${OFF}` } });
  const page = await ctx.newPage();
  // The page's own clock matches the server's fixed test time, so the greeting and the ribbon's "Now" agree.
  await page.clock.setFixedTime(new Date(`${T}T14:35:00${OFF}`));
  await page.goto("/");
  const login = await page.request.post("/v1/auth/test-login", { data: { email, password } });
  if (!login.ok()) throw new Error(`test sign-in refused: ${login.status()}`);
  fs.mkdirSync(out, { recursive: true });
  const shot = async (url, name, act) => {
    await page.goto(url); await page.waitForLoadState("networkidle"); await page.waitForTimeout(1200);
    if (act) { await act(); await page.waitForTimeout(900); }
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    console.log("shot", name);
  };
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dialog = (name) => page.getByRole("dialog", { name });
  await shot("/today", "today");
  await shot("/history", "history");
  await shot("/insights", "patterns");
  await shot("/journey", "journey");
  await shot("/me", "you");
  await shot("/today", "meal", async () => { await page.getByRole("button", { name: /^Add meal/ }).click(); });
  await shot("/today", "meal-manual", async () => { await page.getByRole("button", { name: /^Add meal/ }).click(); await dialog("Add meal").getByRole("radio", { name: "By hand" }).click(); await dialog("Add meal").getByRole("button", { name: "Add food groups (optional)" }).click(); });
  await shot("/today", "meal-photo", async () => { await page.getByRole("button", { name: /^Add meal/ }).click(); await dialog("Add meal").getByRole("radio", { name: "Photo" }).click(); });
  await shot("/today", "bloat", async () => { await page.getByRole("button", { name: /Bloating ongoing/ }).first().click(); });
  await shot("/today", "chooser", async () => { await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Log something" }).click(); });
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [u, n] of [["/today", "today-desk"], ["/history", "history-desk"], ["/insights", "patterns-desk"], ["/me", "you-desk"]]) await shot(u, n);
  await shot("/today", "meal-desk", async () => { await page.getByRole("button", { name: /^Add meal/ }).click(); });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [u, n] of [["/today", "today-dark"], ["/history", "history-dark"], ["/insights", "patterns-dark"], ["/me", "you-dark"]]) await shot(u, n);
  await shot("/today", "meal-dark", async () => { await page.getByRole("button", { name: /^Add meal/ }).click(); });
  await shot("/today", "bloat-dark", async () => { await page.getByRole("button", { name: /Bloating ongoing/ }).first().click(); });
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [u, n] of [["/today", "today-desk-dark"], ["/history", "history-desk-dark"]]) await shot(u, n);
  // Data check on the same diary: what History's chosen-day card and the first balloon show against the API's own
  // numbers (written to verify.json beside the screenshots). Skipped on builds without those parts.
  {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    const hist = await (await page.request.get("/v1/history")).json();
    const trig = await (await page.request.get("/v1/insights/triggers")).json();
    await page.goto("/history"); await page.waitForLoadState("networkidle"); await page.waitForTimeout(800);
    const card = page.locator("[data-day-details]");
    const latest = hist.days.find((d) => d.status !== "UNKNOWN");
    const cardText = (await card.count()) ? (await card.innerText()).replace(/\s+/g, " ") : null;
    const wantDay = latest.score !== null ? `Bloat Score ${latest.score}` : `Highest logged ${latest.highest_logged}`;
    await page.goto("/insights"); await page.waitForLoadState("networkidle"); await page.waitForTimeout(800);
    const first = [...(trig.worth_watching ?? []), ...(trig.no_clear_difference ?? [])][0];
    const slide = page.locator('[aria-roledescription="slide"]:not([aria-hidden="true"])').first();
    const slideText = (await slide.count()) ? (await slide.innerText()).replace(/\s+/g, " ") : "";
    const result = {
      history: { api_latest_day: latest.date, expected: wantDay, card: cardText, match: !!cardText && cardText.includes(wantDay) && cardText.includes(`${latest.episodes} bloating`) },
      balloons: first ? { api_first: first.target.label, mean_with: first.mean_with, with_days: first.with_days, mean_without: first.mean_without, without_days: first.without_days,
        match: slideText.includes(first.target.label) && slideText.includes(first.mean_with.toFixed(1)) && slideText.includes(`${first.with_days} days`) && slideText.includes(first.mean_without.toFixed(1)) && slideText.includes(`${first.without_days} days`) } : null,
    };
    fs.writeFileSync(path.join(out, "verify.json"), JSON.stringify(result, null, 2));
    console.log("verify", JSON.stringify({ history: result.history.match, balloons: result.balloons?.match }));
  }
  // Optional walkthrough frames (WALK_OUT=<dir>): Today, History and Balloons on the same diary, phone, light, every
  // step a real tap or key press on the local app. The last frame ticks "Hide charts" in You, a real save on this
  // disposable account, so it comes after every other screenshot.
  const walk = process.env.WALK_OUT;
  if (walk) {
    fs.mkdirSync(walk, { recursive: true });
    const frame = async (name) => { await page.waitForTimeout(600); await page.screenshot({ path: path.join(walk, `${name}.png`) }); console.log("frame", name); };
    const scrollTo = (loc, gap) => loc.evaluate((el, g) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - g), gap);
    const open = async (url) => { await page.goto(url); await page.waitForLoadState("networkidle"); await page.waitForTimeout(1000); };
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await open("/today");
    await frame("h1-today");
    await open("/history");
    const view = page.getByRole("radiogroup", { name: "Show your days as" });
    await scrollTo(view, 24);
    await frame("h2-history-chosen-day");
    await page.locator("[data-day-details]").getByRole("button", { name: "Previous day" }).click();
    await frame("h3-history-previous-day");
    await view.getByRole("radio", { name: "Chart" }).focus();
    await page.keyboard.press("ArrowRight");
    await frame("h4-history-calendar-by-keyboard");
    await open("/insights");
    const slide = () => page.locator('[aria-roledescription="slide"]:not([aria-hidden="true"])').first();
    await scrollTo(slide(), 150);
    await frame("h5-balloons-first");
    await page.getByRole("button", { name: "Next item" }).click();
    await scrollTo(slide(), 150);
    await frame("h6-balloons-next");
    await open("/me");
    const hide = page.getByRole("checkbox", { name: "Hide charts" });
    await hide.scrollIntoViewIfNeeded();
    const saved = page.waitForResponse((r) => r.url().includes("/v1/me/profile") && r.request().method() === "PATCH");
    await hide.check();
    if ((await saved).status() >= 300) throw new Error("Hide charts did not save");
    const firstLabel = (await (await page.request.get("/v1/insights/triggers")).json()).worth_watching?.[0]?.target.label ?? "Ate quickly";
    await open("/insights");
    await scrollTo(page.getByText(firstLabel).first(), 150);
    await frame("h7-balloons-hide-charts-text");
  }
  // Signed-out screens, phone and computer.
  const out2 =await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, baseURL: base });
  const p2 = await out2.newPage(); await p2.emulateMedia({ reducedMotion: "reduce" });
  await p2.goto("/sign-in"); await p2.waitForLoadState("networkidle"); await p2.waitForTimeout(800); await p2.screenshot({ path: path.join(out, "signin.png") }); console.log("shot signin");
  await p2.setViewportSize({ width: 1280, height: 800 }); await p2.waitForTimeout(500); await p2.screenshot({ path: path.join(out, "signin-desk.png") }); console.log("shot signin-desk");
  await browser.close();
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
