import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const password = "synthetic-password-1";

async function request(page: Page, method: string, path: string, data?: unknown) {
  return page.request.fetch(path, { method, data, headers: { "Idempotency-Key": crypto.randomUUID() } });
}

async function account(context: BrowserContext, pro = false) {
  const page = await context.newPage();
  const email = `mobile-review-${crypto.randomUUID()}@example.com`;
  await page.goto("/");
  expect((await request(page, "POST", "/v1/auth/test-login", { email, password, create: true })).ok()).toBe(true);
  expect((await request(page, "POST", "/v1/onboarding/commit", {
    age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us",
    help: { viewed_at: new Date().toISOString(), page_version: "nhs-bloating-2026-11-07" },
    consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: [],
  })).status()).toBe(201);
  if (pro) expect((await request(page, "POST", "/v1/billing/mock-purchase", { interval: "three_month" })).ok()).toBe(true);
  return { page, email };
}

test("Today shows missing, recorded and ended bloating without an animated control", async ({ context }) => {
  const { page } = await account(context);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Bloating now" });
  await expect(card).toContainText("No bloating entry yet");
  await expect(card.getByRole("button")).toHaveCount(0);
  const log = page.getByRole("button", { name: "Log", exact: true });
  await expect(log).toHaveCount(1);
  await log.click();
  await page.getByRole("button", { name: "Bloating", exact: true }).click();
  const entry = page.getByRole("dialog", { name: "Log bloating" });
  await entry.getByRole("radio", { name: "5", exact: true }).click();
  await entry.getByRole("button", { name: "Save", exact: true }).click();
  await expect(card).toContainText("Ongoing");
  await expect(card).toContainText("5 / 10");
  const state = await (await request(page, "GET", "/v1/me/state")).json();
  const initial = state.open_episode.samples[0];
  await expect(card.locator("time")).toHaveAttribute("datetime", initial.observed_at);
  await log.click();
  await page.getByRole("button", { name: "Bloating now" }).click();
  const ongoing = page.getByRole("dialog", { name: "Bloating ongoing" });
  await ongoing.getByRole("button", { name: "Change strength" }).click();
  await ongoing.getByRole("radio", { name: "3", exact: true }).click();
  await ongoing.getByRole("button", { name: "Save strength" }).click();
  await page.keyboard.press("Escape");
  await expect(card).toContainText("3 / 10");
  await log.click();
  await page.getByRole("button", { name: "Bloating now" }).click();
  await ongoing.getByRole("button", { name: "It's gone" }).click();
  const end = page.getByRole("dialog", { name: /bloating ended/i });
  await end.getByRole("button", { name: "Save", exact: true }).click();
  await end.getByRole("button", { name: "Done" }).click();
  await expect(card).toContainText("Ended at");
  await expect(card.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Day summary" })).toContainText("Bloat Score");
});

test("Profile confirms writes, preserves a failed draft, and isolates two accounts", async ({ browser }) => {
  const a = await browser.newContext();
  const b = await browser.newContext();
  try {
    const first = await account(a);
    const second = await account(b);
    const { page } = first;
    await page.goto("/me");
    await expect(page.getByText(first.email, { exact: true })).toBeVisible();
    await expect(page.getByRole("textbox", { name: /preferred name/i })).toHaveCount(0);
    await page.getByRole("link", { name: "Edit profile" }).click();
    const field = page.getByRole("textbox", { name: /preferred name/i });
    await field.fill("Alex");
    await page.route("**/v1/me/profile", async (route) => {
      if (route.request().method() === "PATCH") await route.fulfill({ status: 422, json: { error: { code: "VALIDATION", message: "Try saving again." } } });
      else await route.continue();
    });
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Try saving again.")).toBeVisible();
    await expect(field).toHaveValue("Alex");
    await expect(page.getByText("Preferred name saved.")).toHaveCount(0);
    await page.unroute("**/v1/me/profile");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Preferred name saved.")).toBeVisible();
    await page.reload();
    await expect(field).toHaveValue("Alex");
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    expect((await request(page, "GET", "/v1/me/profile")).status()).toBe(401);
    expect((await request(page, "POST", "/v1/auth/test-login", { email: first.email, password })).ok()).toBe(true);
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "Hey, Alex" })).toBeVisible();
    await page.goto("/me/profile");
    await expect(field).toHaveValue("Alex");
    const otherState = await (await request(second.page, "GET", "/v1/me/state")).json();
    expect(otherState.profile.preferred_name).toBeNull();
    const otherProfile = await (await request(second.page, "GET", "/v1/me/profile")).json();
    expect(otherProfile).toEqual({ email: second.email });
    await field.fill("Sam");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect.poll(async () => (await (await request(page, "GET", "/v1/me/state")).json()).profile.preferred_name).toBe("Sam");
    await page.getByRole("button", { name: "Clear name" }).click();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect.poll(async () => (await (await request(page, "GET", "/v1/me/state")).json()).profile.preferred_name).toBeNull();
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "Hey there" })).toBeVisible();
  } finally { await a.close(); await b.close(); }
});

test("Plan & billing separates access from the payment status and recovers an entitlement error", async ({ context }) => {
  const { page } = await account(context);
  await page.goto("/me/plan");
  await expect(page.getByText("Bloat Buddy Free", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "See what Pro adds" })).toBeVisible();
  const scenarios = [
    { state: { plan: "pro", status: "active", test_access: true }, access: "Bloat Buddy Pro", text: /Switched on for testing/ },
    { state: { plan: "pro", status: "active", interval: "annual", can_manage: true }, access: "Bloat Buddy Pro", text: /Renews on/ },
    { state: { plan: "pro", status: "cancelled" }, access: "Bloat Buddy Pro", text: /Pro ends on/ },
    { state: { plan: "free", status: "paused", paused: true, can_manage: true, pause_until: "2026-12-31T16:00:00Z" }, access: "Bloat Buddy Free", text: /Pro paused until/ },
    { state: { plan: "pro", status: "grace" }, access: "Bloat Buddy Pro", text: /grace period/ },
    { state: { plan: "free", status: "pending" }, access: "Bloat Buddy Free", text: /Payment pending/ },
    { state: { plan: "free", status: "failed" }, access: "Bloat Buddy Free", text: /Payment failed/ },
    { state: { plan: "free", status: "active", access_expired: true }, access: "Bloat Buddy Free", text: /Pro access ended/ },
  ];
  for (const scenario of scenarios) {
    await page.route("**/v1/billing/entitlement", (route) => route.fulfill({ json: { renews_or_ends_at: "2026-12-31T16:00:00Z", ...scenario.state } }), { times: 1 });
    await page.reload();
    await expect(page.getByText(scenario.access, { exact: true })).toBeVisible();
    await expect(page.getByText(scenario.text)).toBeVisible();
    await expect(page.getByRole("button", { name: "Pause Pro", exact: true })).toHaveCount(Number(scenario.state.can_manage && scenario.state.status === "active") || 0);
    await expect(page.getByRole("button", { name: "Resume Pro", exact: true })).toHaveCount(Number(scenario.state.paused) || 0);
  }
  await page.route("**/v1/billing/entitlement", (route) => route.fulfill({
    status: 503, json: { error: { code: "UNAVAILABLE", message: "Couldn’t load your plan. Try again." } },
  }), { times: 1 });
  await page.reload();
  await expect(page.getByText("Couldn’t load your plan. Try again.")).toBeVisible();
  await expect(page.getByText("Bloat Buddy Free", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Bloat Buddy Free", { exact: true })).toBeVisible();
  await page.route("**/v1/billing/entitlement", (route) => route.fulfill({
    status: 503, json: { error: { code: "UNAVAILABLE", message: "Couldn’t load your plan. Try again." } },
  }), { times: 1 });
  await page.goto("/me");
  const access = page.getByRole("link", { name: /Plan & billing/ });
  await expect(access).toContainText("Access unavailable");
  await expect(access).not.toContainText("Bloat Buddy Free");
});

test("Tracking setup and Preferences show saved choices after refresh", async ({ context }) => {
  const { page } = await account(context);
  await page.goto("/me/preferences");
  await page.getByRole("radio", { name: "Day first" }).click();
  await expect.poll(async () => (await (await request(page, "GET", "/v1/me/state")).json()).profile.date_format).toBe("DD/MM");
  await page.reload();
  await expect(page.getByRole("radio", { name: "Day first" })).toHaveAttribute("aria-checked", "true");
  await page.goto("/me/tracking");
  await page.getByRole("button", { name: "Edit food preferences" }).click();
  const sheet = page.getByRole("dialog", { name: "Food preferences" });
  const fields = sheet.getByRole("checkbox");
  const first = fields.first();
  const value = (await first.innerText()).trim();
  await first.click();
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await expect(sheet).toBeHidden();
  await page.reload();
  await expect(page.getByText(value, { exact: false }).first()).toBeVisible();
  await page.getByRole("button", { name: "Edit food preferences" }).click();
  await expect(first).toHaveAttribute("aria-checked", "true");
});

test("Report share metadata survives refresh and is revocable only by its owner", async ({ browser }) => {
  const owner = await browser.newContext();
  const other = await browser.newContext();
  try {
    const { page } = await account(owner, true);
    const outsider = await account(other);
    const state = await (await request(page, "GET", "/v1/me/state")).json();
    const yesterday = new Date(Date.parse(state.today.date) - 86_400_000).toISOString().slice(0, 10);
    const report = await request(page, "POST", "/v1/reports", { kind: "doctor", from: yesterday, to: yesterday });
    expect(report.status()).toBe(201);
    const { id } = await report.json();
    const made = await request(page, "POST", `/v1/reports/${id}/shares`, {
      recipient: "Fictional clinician", purpose: "Review diary", expires_in_days: 7, consent: true,
    });
    expect(made.status()).toBe(201);
    const link = await made.json();
    expect((await request(outsider.page, "GET", "/v1/reports/shares")).ok()).toBe(true);
    expect(await (await request(outsider.page, "GET", "/v1/reports/shares")).json()).toEqual({ shares: [] });
    expect((await request(outsider.page, "DELETE", `/v1/reports/${id}/shares?share=${link.share_id}`)).status()).toBe(404);
    await page.goto("/reports");
    await page.reload();
    await expect(page.getByText("Fictional clinician")).toBeVisible();
    await expect(page.getByText(link.url, { exact: false })).toHaveCount(0);
    await page.getByRole("button", { name: "Revoke link", exact: true }).click();
    await page.getByRole("button", { name: "Confirm revoke" }).click();
    await expect(page.getByText("No active shared links.")).toBeVisible();
    await outsider.page.goto(link.url);
    await expect(outsider.page.getByText("This link no longer works", { exact: false })).toBeVisible();
  } finally { await owner.close(); await other.close(); }
});

test("Camera and picker inputs preview files and a failed photo check keeps manual logging available", async ({ context }) => {
  const { page } = await account(context, true);
  const sharp = (await import("sharp")).default;
  const photo = await sharp({ create: { width: 96, height: 64, channels: 3, background: "#b1a479" } }).jpeg().toBuffer();
  await page.goto("/today");
  await page.getByRole("button", { name: "Log", exact: true }).click();
  await page.getByRole("button", { name: "Meal", exact: true }).click();
  const meal = page.getByRole("dialog", { name: "Add meal" });
  await meal.getByRole("radio", { name: "Photo", exact: true }).click();
  for (const control of ["Choose photo", "Retake photo", "Take a photo"]) {
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser"),
      meal.getByRole("button", { name: control, exact: true }).click(),
    ]);
    await chooser.setFiles({ name: "fictional-meal.jpg", mimeType: "image/jpeg", buffer: photo });
    await expect(meal.getByRole("img", { name: "Meal photo preview" })).toBeVisible();
    if (control === "Retake photo") {
      await meal.getByRole("button", { name: "Remove photo" }).click();
      await expect(meal.getByRole("img", { name: "Meal photo preview" })).toHaveCount(0);
    }
  }
  await page.route("**/v1/meal-photos", (route) => route.fulfill({ status: 503, json: { error: { code: "UNAVAILABLE", message: "Photo check unavailable." } } }));
  if (!(await request(page, "POST", "/v1/consents", { type: "ai_meal" })).ok()) throw Error("Could not create fictional consent");
  await meal.getByRole("button", { name: "Check photo", exact: true }).click();
  await expect(meal.getByText("Photo check unavailable.")).toBeVisible();
  await meal.getByRole("radio", { name: "By hand", exact: true }).click();
  await meal.getByRole("textbox").first().fill("Fictional oats");
  await meal.getByRole("button", { name: "Save meal", exact: true }).click();
  await expect(page.getByText("Fictional oats")).toBeVisible();
});
