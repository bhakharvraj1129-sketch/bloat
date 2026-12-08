// Walkthrough frames for the first redesign pass, on the LOCAL app and LOCAL Supabase with a disposable synthetic
// account. Real saves are real; the failure and lost-reply frames are SIMULATED in the browser (Playwright routes)
// and labelled so in their file names. Usage: node walkthrough.cjs <base url> <out dir>
const { chromium, devices } = require("playwright");
const path = require("node:path");
const fs = require("node:fs");
const [base = "http://127.0.0.1:3100", out = "walkthrough"] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices["Pixel 7"], baseURL: base, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  const email = `walk-${Date.now()}@example.com`;
  await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } });
  const api = (m, u, body) => page.evaluate(async ({ m, u, body }) => { const r = await fetch(u, { method: m, headers: { "content-type": "application/json", "idempotency-key": crypto.randomUUID() }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, body: await r.json().catch(() => null) }; }, { m, u, body });
  await api("POST", "/v1/onboarding/commit", { age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us", help: { viewed_at: new Date().toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: [] });
  await api("POST", "/v1/meals", { save_key: crypto.randomUUID(), dish_text: "Oat porridge", eaten: { mode: "now" } });
  const shot = async (name) => { await page.waitForTimeout(350); await page.screenshot({ path: path.join(out, `${name}.png`) }); console.log("frame", name); };

  // 1. Logging, real: choose a strength, see Save in reach at the bottom; the request is held for a moment so the
  // working face can be seen, then the server's real answer arrives.
  await page.goto("/today"); await page.waitForLoadState("networkidle");
  await shot("01-today");
  await page.getByRole("button", { name: "I feel bloated" }).click();
  const sheet = page.getByRole("dialog", { name: "Log bloating" });
  await sheet.getByRole("radio", { name: "6", exact: true }).click();
  await shot("02-log-bloating-ready");
  await page.route("**/v1/episodes", async (r) => { await new Promise((ok) => setTimeout(ok, 2500)); await r.continue(); });
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await shot("03-log-bloating-saving-real");
  await page.waitForResponse((r) => r.url().endsWith("/v1/episodes") && r.request().method() === "POST");
  await page.unroute("**/v1/episodes");
  await shot("04-saved-real");

  // 2. Failure recovery on Add meal: a SIMULATED server failure, then a SIMULATED lost reply recovered by asking.
  await page.goto("/today"); await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Add meal" }).click();
  const meal = page.getByRole("dialog", { name: "Add meal" });
  await meal.getByLabel("What did you have?").fill("Rajma chawal");
  await page.route("**/v1/meals", (r) => r.request().method() === "POST" ? r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "That didn't save. Nothing was stored. Try again." } }) }) : r.continue());
  await meal.getByRole("button", { name: "Save meal" }).click();
  await page.waitForTimeout(400);
  await meal.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await shot("05-meal-error-simulated");
  await page.unroute("**/v1/meals");
  await page.route("**/v1/meals", async (r) => { if (r.request().method() !== "POST") return r.continue(); await r.fetch(); await r.abort(); });
  await meal.getByRole("button", { name: "Save meal" }).click();
  await meal.getByRole("button", { name: "Check save status" }).waitFor();
  await meal.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await shot("06-meal-lost-reply-simulated");
  await page.unroute("**/v1/meals");
  await meal.getByRole("button", { name: "Check save status" }).click();
  await meal.waitFor({ state: "hidden" });
  await shot("07-meal-recovered-real");
  const day = await api("GET", `/v1/days/${(await api("GET", "/v1/me/state")).body.today.date}`);
  console.log("meals stored:", day.body.meals.map((m) => m.dish_text).join(", "));
  await b.close();
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
