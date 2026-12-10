import { chooseLog } from "./log-chooser";
import { expect, test, type BrowserContext } from "@playwright/test";

// v4.6 amendment, P1: the optional daily check (hours of sleep, mood, energy) in Add activity and on
// the day page. Synthetic accounts only.
const HELP_VERSION = "nhs-bloating-2026-11-07";

async function account(context: BrowserContext, pro: boolean, gender?: string) {
  const page = await context.newPage();
  await page.goto("/");
  const email = `p1-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  expect((await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } })).ok()).toBe(true);
  const api = (method: string, url: string, body?: unknown) => page.evaluate(async ({ method, url, body }) => {
    const r = await fetch(url, { method, headers: { "content-type": "application/json", "idempotency-key": crypto.randomUUID() }, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store" });
    const text = await r.text();
    return { status: r.status, body: text ? JSON.parse(text) : null };
  }, { method, url, body });
  expect((await api("POST", "/v1/onboarding/commit", {
    age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us",
    help: { viewed_at: new Date().toISOString(), page_version: HELP_VERSION }, consents: ["terms_privacy", "health_data", "wellness_ack"],
    answers: gender ? [{ question_id: "PROFILE-GENDER", value: gender, answered_at: new Date().toISOString() }] : [], medicines: [], followed: [],
  })).status).toBe(201);
  if (pro) expect((await api("POST", "/v1/billing/mock-purchase", { interval: "three_month" })).status).toBe(200);
  const today = (await api("GET", "/v1/me/state")).body.today.date as string;
  return { page, api, today };
}

test("Pro: sleep, mood and energy save from Add activity, show on the day and can be deleted", async ({ context }) => {
  const { page, api, today } = await account(context, true);
  await page.goto("/today");
  await chooseLog(page, "Activity");
  const sheet = page.getByRole("dialog", { name: "Add activity" });
  const sleep = sheet.getByLabel("Hours of sleep last night");
  await sleep.fill("7.3");
  await expect(sheet.getByText("Use whole or half hours, from 0 to 16.")).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Save", exact: true })).toBeDisabled();
  await sleep.fill("7.5");
  await expect(sheet.getByText("Use whole or half hours, from 0 to 16.")).toHaveCount(0);
  await sheet.getByRole("radiogroup", { name: "Your mood today" }).getByRole("radio", { name: "Not sure" }).click();
  // Nothing else is chosen: the check alone saves, and energy stays unknown.
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await expect(sheet).toBeHidden();
  const saved = await api("GET", `/v1/days/${today}/check`);
  expect(saved.body.check).toMatchObject({ sleep_hours: 7.5, mood: "not_sure", energy: null });

  await page.goto(`/day/${today}`);
  const section = page.getByRole("region", { name: "Sleep, mood and energy" });
  await expect(section.getByText("7.5 h")).toBeVisible();
  await expect(section.getByText("Not sure", { exact: true })).toBeVisible();
  await expect(section.getByText("Your energy today")).toHaveCount(0);
  await section.getByRole("button", { name: "Delete these answers" }).click();
  const confirm = page.getByRole("dialog", { name: "Delete this?" });
  await expect(confirm.getByText("They become unknown.")).toBeVisible();
  await confirm.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(confirm).toBeHidden();
  await expect(page.getByRole("region", { name: "Sleep, mood and energy" })).toHaveCount(0);
  expect((await api("GET", `/v1/days/${today}/check`)).body.check).toBeNull();
});

test("Free: the daily check is a locked row and the sheet has no sleep field", async ({ context }) => {
  const { page } = await account(context, false);
  await page.goto("/today");
  await chooseLog(page, "Activity");
  const sheet = page.getByRole("dialog", { name: "Add activity" });
  await expect(sheet.getByText("Sleep, mood and energy", { exact: true })).toBeVisible();
  await expect(sheet.getByLabel("Hours of sleep last night")).toHaveCount(0);
});

test("You: period tracking is a choice for anyone not answering Man, and is never offered to Man", async ({ context, browser }) => {
  const { page } = await account(context, false, "another_identity");
  await page.goto("/me/profile");
  const box = page.getByRole("checkbox", { name: /Show period tracking/ });
  await expect(box).not.toBeChecked();
  const saved = () => page.waitForResponse((r) => r.url().endsWith("/v1/me/profile") && r.request().method() === "PATCH" && r.ok());
  await Promise.all([saved(), box.check()]);
  await expect(box).toBeChecked();
  await page.goto("/periods");
  await expect(page).toHaveURL(/\/periods$/);
  await page.goto("/me/profile");
  await Promise.all([saved(), page.getByRole("checkbox", { name: /Show period tracking/ }).uncheck()]);
  await expect(page.getByRole("checkbox", { name: /Show period tracking/ })).not.toBeChecked();
  await page.goto("/periods");
  await expect(page).toHaveURL(/\/insights/);

  const other = await browser.newContext();
  const man = await account(other, false, "man");
  await man.page.goto("/me/profile");
  await expect(man.page.getByLabel("Gender (optional)")).toHaveValue("man");
  await expect(man.page.getByRole("checkbox", { name: /Show period tracking/ })).toHaveCount(0);
  await other.close();
});

test("Reminders: switched on in You, shown on Today after their time while the task is open, hidden for the day on request", async ({ context }) => {
  const { page } = await account(context, false);
  await page.goto("/me/tracking");
  const time = page.getByLabel("Meals time");
  await time.fill("00:00");
  const saved = page.waitForResponse((r) => r.url().endsWith("/v1/reminders") && r.request().method() === "PUT" && r.ok());
  await page.getByRole("checkbox", { name: "Meals" }).check();
  await saved;
  await expect(page.getByRole("checkbox", { name: "Meals" })).toBeChecked();
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Your reminders" });
  await expect(card.getByText("No meals logged yet today.")).toBeVisible();
  await expect(card.getByRole("button", { name: "Add meal" })).toBeVisible();
  await card.getByRole("button", { name: "Hide for today" }).click();
  await expect(page.getByRole("region", { name: "Your reminders" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Today" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Your reminders" })).toHaveCount(0);
});

test("Add meal suggests a dish name from a Hinglish spelling or a typo, and saves the chosen name", async ({ context }) => {
  const { page, api, today } = await account(context, false);
  await page.goto("/today");
  await chooseLog(page, "Meal");
  const meal = page.getByRole("dialog", { name: "Add meal" });
  const name = meal.getByLabel("What did you have?");
  const suggestions = meal.getByLabel("Dish name suggestions");
  await name.fill("pancaks");
  await expect(suggestions.getByRole("checkbox", { name: "Pancakes" })).toBeVisible();
  await name.fill("daal chaawal");
  await suggestions.getByRole("checkbox", { name: "Dal chawal" }).click();
  await expect(name).toHaveValue("Dal chawal");
  await expect(meal.getByLabel("Dish name suggestions")).toHaveCount(0);
  await meal.getByRole("radio", { name: "Medium" }).click();
  await meal.getByRole("button", { name: "Save meal" }).click();
  await expect(meal).toHaveCount(0);
  await expect(page.getByText("Dal chawal")).toBeVisible();
  const day = (await api("GET", `/v1/days/${today}`)).body;
  expect(JSON.stringify(day)).toContain("Dal chawal");
});
