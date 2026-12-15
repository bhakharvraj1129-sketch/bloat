import { expect, test, type Browser, type Page } from "@playwright/test";

const HELP_VERSION = "nhs-bloating-2026-11-07";
const PASSWORD = "synthetic-password-1";
const PASSWORD_SERVER = process.env.E2E_SIGN_IN === "password";

async function makeAccount(browser: Browser, opts: { pro: boolean; hide: boolean }) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/");
  const email = `chartpref-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  expect((await page.request.post("/v1/auth/test-login", { data: { email, password: PASSWORD, create: true } })).ok()).toBe(true);
  const api = (method: string, url: string, body?: unknown) => page.evaluate(async ({ method, url, body }) => {
    const r = await fetch(url, { method, headers: { "content-type": "application/json", "idempotency-key": crypto.randomUUID() }, body: body === undefined ? undefined : JSON.stringify(body) });
    return r.status;
  }, { method, url, body });
  expect(await api("POST", "/v1/onboarding/commit", {
    age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us",
    help: { viewed_at: new Date().toISOString(), page_version: HELP_VERSION }, consents: ["terms_privacy", "health_data", "wellness_ack"],
    answers: [], medicines: [], followed: [],
  })).toBe(201);
  if (opts.pro) expect(await api("POST", "/v1/billing/mock-purchase", { interval: "three_month" })).toBe(200);
  if (opts.hide) expect(await api("PATCH", "/v1/me/profile", { hide_charts: true })).toBeLessThan(300);
  await ctx.close();
  return { email };
}

async function signInByForm(page: Page, email: string) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/today$/, { timeout: 20000 });
}

for (const pro of [false, true]) {
  test(`charts stay visible for ${pro ? "Pro" : "Free"} with a legacy hidden preference`, async ({ page, browser }) => {
    test.skip(!PASSWORD_SERVER, "uses the password sign-in form");
    const account = await makeAccount(browser, { pro, hide: true });
    await page.goto("/sign-in");
    await signInByForm(page, account.email);
    await page.goto("/history");
    await expect(page.getByRole("group", { name: "Daily Bloat Score" })).toBeVisible(); // the Silver History chart (choice 54)
    await page.goto("/insights");
    await expect(page.getByText("Not enough records yet", { exact: true })).toBeVisible();
    await page.getByRole("radiogroup", { name: "Pattern views" }).getByRole("radio", { name: "Actions", exact: true }).click();
    await expect(page.getByText("Not enough records yet", { exact: true })).toBeVisible();
    await page.goto("/me/preferences");
    await expect(page.getByRole("checkbox", { name: "Hide charts" })).toHaveCount(0);
  });
}
