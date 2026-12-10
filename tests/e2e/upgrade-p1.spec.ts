import { chooseLog } from "./log-chooser";
import { expect, test, type BrowserContext } from "@playwright/test";

// v4.6 amendment, P1, revised 10 Dec 2026 (D51): the optional sleep record (hours and minutes, and
// quality) in Add activity and on the day page, Free for everyone. Synthetic accounts only.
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

test("Free: sleep from last night saves from Add activity in hours and minutes, shows on the day and can be deleted", async ({ context }) => {
  const { page, api, today } = await account(context, false);
  await page.goto("/today");
  await chooseLog(page, "Activity");
  const sheet = page.getByRole("dialog", { name: "Add activity" });
  // Mood and energy are no longer asked (D51).
  await expect(sheet.getByText(/mood|energy/i)).toHaveCount(0);
  await sheet.getByLabel("Hours", { exact: true }).fill("7");
  await sheet.getByLabel("Minutes", { exact: true }).fill("75");
  await expect(sheet.getByText("Use up to 16 hours, and 0 to 59 minutes.")).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Save", exact: true })).toBeDisabled();
  await sheet.getByLabel("Minutes", { exact: true }).fill("30");
  await expect(sheet.getByText("Use up to 16 hours, and 0 to 59 minutes.")).toHaveCount(0);
  await sheet.getByRole("radiogroup", { name: "How did you sleep?" }).getByRole("radio", { name: "Fair" }).click();
  // Nothing else is chosen: the sleep record alone saves.
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await expect(sheet).toBeHidden();
  const saved = await api("GET", `/v1/days/${today}/sleep`);
  expect(saved.body.sleep).toMatchObject({ minutes: 450, quality: "fair" });

  await page.goto(`/day/${today}`);
  const section = page.getByRole("region", { name: "Sleep the night before" });
  await expect(section.getByText("7 h 30 min")).toBeVisible();
  await expect(section.getByText("Fair", { exact: true })).toBeVisible();
  await section.getByRole("button", { name: "Delete sleep record" }).click();
  const confirm = page.getByRole("dialog", { name: "Delete this?" });
  await expect(confirm.getByText("It becomes unknown.")).toBeVisible();
  await confirm.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(confirm).toBeHidden();
  await expect(page.getByRole("region", { name: "Sleep the night before" })).toHaveCount(0);
  expect((await api("GET", `/v1/days/${today}/sleep`)).body.sleep).toBeNull();
});

test("Sleep quality alone saves, and a blank duration stays unknown", async ({ context }) => {
  const { page, api, today } = await account(context, true);
  await page.goto("/today");
  await chooseLog(page, "Activity");
  const sheet = page.getByRole("dialog", { name: "Add activity" });
  await sheet.getByRole("radiogroup", { name: "How did you sleep?" }).getByRole("radio", { name: "Not sure" }).click();
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await expect(sheet).toBeHidden();
  expect((await api("GET", `/v1/days/${today}/sleep`)).body.sleep).toMatchObject({ minutes: null, quality: "not_sure" });
});

test("Water: an amount saves from Add activity, shows on the day page, and can be edited and deleted", async ({ context }) => {
  const { page, api, today } = await account(context, false);
  await page.goto("/today");
  await chooseLog(page, "Activity");
  const sheet = page.getByRole("dialog", { name: "Add activity" });
  const amount = sheet.getByLabel("Amount");
  await amount.fill("9000");
  await expect(sheet.getByRole("button", { name: "Save", exact: true })).toBeDisabled();
  await amount.fill("500");
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await expect(sheet).toBeHidden();
  expect((await api("GET", `/v1/water?date=${today}`)).body.water).toEqual([expect.objectContaining({ amount_ml: 500, entered_unit: "ml" })]);

  await page.goto(`/day/${today}`);
  const section = page.getByRole("region", { name: "Water" });
  await expect(section.getByText("500 ml")).toBeVisible();
  await section.getByRole("button", { name: "Edit water 500 ml" }).click();
  const edit = page.getByRole("dialog", { name: "Edit water" });
  await edit.getByRole("radiogroup", { name: "Unit" }).getByRole("radio", { name: "Litres" }).click();
  await edit.getByLabel("Amount").fill("0.75");
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(edit).toBeHidden();
  await expect(section.getByText("0.75 l")).toBeVisible();
  await section.getByRole("button", { name: "Delete water 0.75 l" }).click();
  const confirm = page.getByRole("dialog", { name: "Delete this?" });
  await confirm.getByRole("button", { name: "Delete", exact: true }).click();
  // The sheet closes only once the server confirms the delete. While it is open the page behind it is
  // hidden from assistive technology, so wait for it to close before checking the page and the server.
  await expect(confirm).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Water" })).toHaveCount(0);
  expect((await api("GET", `/v1/water?date=${today}`)).body.water).toEqual([]);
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

test("D56: Add meal offers FoodData Central names after the dish names, says where they come from, and saves the chosen name with its source", async ({ context }) => {
  const { page, api, today } = await account(context, false);
  await page.goto("/today");
  await chooseLog(page, "Meal");
  const meal = page.getByRole("dialog", { name: "Add meal" });
  const name = meal.getByLabel("What did you have?");
  const more = meal.getByLabel("More food names");
  await name.fill("lentil cur");
  await expect(more.getByRole("checkbox", { name: "Lentil curry", exact: true })).toBeVisible();
  await expect(more.getByRole("checkbox", { name: "Lentil curry with rice" })).toBeVisible();
  await expect(meal.getByText("Food names from USDA FoodData Central, public domain (CC0 1.0).")).toBeVisible();
  // Bloat Buddy's own dish names come first; the same name is never offered twice.
  await name.fill("pancake");
  await expect(meal.getByLabel("Dish name suggestions").getByRole("checkbox", { name: "Pancakes", exact: true })).toBeVisible();
  await expect(more.getByRole("checkbox", { name: "Pancakes", exact: true })).toHaveCount(0);
  await expect(more.getByRole("checkbox", { name: "Pancakes, plain" })).toBeVisible();
  await name.fill("lentil cur");
  await more.getByRole("checkbox", { name: "Lentil curry", exact: true }).click();
  await expect(name).toHaveValue("Lentil curry");
  await expect(meal.getByLabel("More food names")).toHaveCount(0);
  await meal.getByRole("button", { name: "Save meal" }).click();
  await expect(meal).toHaveCount(0);
  await expect(page.getByText("Lentil curry")).toBeVisible();
  const day = (await api("GET", `/v1/days/${today}`)).body;
  const saved = day.meals.find((m: { dish_text: string }) => m.dish_text === "Lentil curry");
  expect(saved, JSON.stringify(day.meals)).toBeTruthy();
  // A name fills in nothing else: food groups stay unknown until the person records ingredients.
  expect(JSON.stringify(saved)).not.toMatch(/"answer":"(had|didnt_have)"/);
});

test("Add meal: separate items with their own portion and preparation save, show on the day page and can be edited", async ({ context }) => {
  const { page, api, today } = await account(context, false);
  await page.goto("/today");
  await chooseLog(page, "Meal");
  const meal = page.getByRole("dialog", { name: "Add meal" });
  await meal.getByLabel("What did you have?").fill("Rajma chawal");
  await meal.getByRole("button", { name: "Add items separately" }).click();
  await expect(meal.getByLabel("Item 1 name")).toHaveValue("Rajma chawal");
  await meal.getByLabel("Item 1 name").fill("Rajma");
  await meal.getByLabel("Item 2 name").fill("Rice");
  await meal.getByRole("radiogroup", { name: "Portion of Rajma" }).getByRole("radio", { name: "Medium" }).click();
  await meal.getByRole("group", { name: "How was it made? Rajma" }).getByRole("checkbox", { name: "Boiled" }).click();
  const rice = meal.getByRole("group", { name: "How was it made? Rice" });
  await rice.getByRole("checkbox", { name: "Steamed" }).click();
  // Not sure stands alone: it clears the other answer.
  await rice.getByRole("checkbox", { name: "Not sure" }).click();
  await expect(rice.getByRole("checkbox", { name: "Steamed" })).toHaveAttribute("aria-checked", "false");
  await meal.getByRole("button", { name: "Add another item" }).click();
  await expect(meal.getByLabel("Item 3 name")).toBeVisible();
  // An empty item is left out, never saved as a blank answer.
  await meal.getByRole("button", { name: "Save meal" }).click();
  await expect(meal).toHaveCount(0);
  const saved = (await api("GET", `/v1/days/${today}`)).body.meals[0];
  expect(saved.meal_items.map((i: { name: string; portion: string | null; preparation: string[] }) => [i.name, i.portion, i.preparation]))
    .toEqual([["Rajma", "medium", ["boiled"]], ["Rice", null, ["not_sure"]]]);

  await page.goto(`/day/${today}`);
  const items = page.getByRole("list", { name: "Items" });
  await expect(items.getByText("Rajma · Medium · Boiled")).toBeVisible();
  await expect(items.getByText("Rice · Not sure")).toBeVisible();
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  const edit = page.getByRole("dialog", { name: "Edit meal" });
  await edit.getByRole("button", { name: "Remove Rice" }).click();
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(edit).toHaveCount(0);
  await expect.poll(async () => (await api("GET", `/v1/days/${today}`)).body.meals[0].meal_items.map((i: { name: string }) => i.name)).toEqual(["Rajma"]);
});
