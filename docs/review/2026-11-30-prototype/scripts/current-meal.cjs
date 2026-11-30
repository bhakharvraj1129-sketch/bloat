// Screenshot of the CURRENT candidate's Add meal sheet, for the side-by-side comparison.
// Local stack only (pnpm db:start, the candidate served on port 3100 with test sign-in on), one disposable
// synthetic account made here. Never a participant account. Usage: node current-meal.cjs <out.png>
const { chromium, devices } = require("playwright");

(async () => {
  const out = process.argv[2];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 13"], baseURL: "http://127.0.0.1:3100" });
  const page = await ctx.newPage();
  await page.goto("/");
  const email = `proto-cmp-${Date.now()}@example.com`;
  const login = await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } });
  if (!login.ok()) throw new Error(`test sign-in refused: ${login.status()}`);
  const api = (method, url, body) => page.evaluate(async ({ method, url, body }) => {
    const r = await fetch(url, { method, headers: { "content-type": "application/json", "idempotency-key": crypto.randomUUID() }, body: body ? JSON.stringify(body) : undefined });
    return r.status;
  }, { method, url, body });
  await api("POST", "/v1/onboarding/commit", { age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us", help: { viewed_at: new Date().toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: ["ACT-01", "ACT-02", "ACT-08"] });
  await api("POST", "/v1/billing/mock-purchase", { interval: "three_month" });
  await page.goto("/today");
  await page.getByRole("button", { name: /Add meal/ }).first().click();
  await page.getByRole("dialog").waitFor();
  await page.waitForTimeout(700);
  await page.screenshot({ path: out });
  console.log("saved", out);
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
