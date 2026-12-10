import { expect, test, type Page } from "@playwright/test";
import { chooseLog } from "./log-chooser";
import { sheetHistorySettled } from "./sheet-history";

test.skip(process.env.BLOAT_TYPED_REVIEW_E2E !== "1", "Runs against the typed-review mock server.");

const write = (page: Page, path: string, data: unknown) => page.request.post(path, {
  data, headers: { "Idempotency-Key": crypto.randomUUID() },
});

async function begin(page: Page, consent = true) {
  await page.goto("/");
  expect((await write(page, "/v1/auth/test-login", {
    email: `launch-review-${crypto.randomUUID()}@example.com`, password: "synthetic-password-1", create: true,
  })).ok()).toBe(true);
  expect((await write(page, "/v1/onboarding/commit", {
    age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us",
    help: { viewed_at: new Date().toISOString(), page_version: "nhs-bloating-2026-11-07" },
    consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: [],
  })).status()).toBe(201);
  expect((await write(page, "/v1/billing/mock-purchase", { interval: "three_month" })).ok()).toBe(true);
  if (consent) expect((await write(page, "/v1/consents", { type: "ai_meal" })).ok()).toBe(true);
  await page.goto("/today");
}

test("reviews a typed meal, reuses its recipe and keeps the action outcome after refresh", async ({ page }) => {
  await begin(page);
  const checks: string[] = [];
  // Counts AI ingredient checks only. The food-name search (D56, `/v1/food-suggestions/names`) is a local
  // look-up with no AI call, so it is left out.
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (request.method() === "POST" && path.startsWith("/v1/food-suggestions") && path !== "/v1/food-suggestions/names") checks.push(request.url());
  });
  await chooseLog(page, "Meal");
  let sheet = page.getByRole("dialog", { name: "Add meal" });
  await expect(sheet.getByText("Photo capture · Coming soon")).toBeVisible();
  await expect(sheet.getByRole("radio", { name: "Photo", exact: true })).toHaveCount(0);
  await sheet.getByRole("textbox").first().fill("Fictional burrito");
  await sheet.getByRole("button", { name: "Check ingredients" }).click();
  const review = page.getByRole("dialog", { name: "Which of these did you have?" });
  const suggestions = review.getByRole("region", { name: "Likely ingredients" });
  await expect(suggestions.getByText("rice", { exact: true })).toBeVisible();
  await expect(suggestions.getByText("May be linked to bloating for some people.", { exact: true }).first()).toBeVisible();
  await suggestions.getByRole("listitem").filter({ has: page.getByText("garlic", { exact: true }) }).getByRole("radio", { name: "Had", exact: true }).click();
  await review.getByRole("textbox", { name: "Ingredient name" }).fill("mystery spice");
  await review.getByRole("button", { name: "+ Add ingredient" }).click();
  await expect(review.getByText("Not sure about this ingredient’s identity or association.")).toBeVisible();
  await review.getByRole("checkbox", { name: "Save as one of my dishes" }).check();
  await review.getByRole("button", { name: "Save meal" }).click();
  await expect(review).toBeHidden();
  expect(checks).toHaveLength(2);
  await chooseLog(page, "Meal");
  sheet = page.getByRole("dialog", { name: "Add meal" });
  await expect(sheet.getByText("Same as last time", { exact: true })).toBeVisible();
  await sheet.getByRole("checkbox", { name: "Fictional burrito", exact: true }).click();
  await sheet.getByRole("button", { name: "Save meal", exact: true }).click();
  await expect(sheet).toBeHidden();
  expect(checks).toHaveLength(2);
  await chooseLog(page, "Bloating");
  const bloating = page.getByRole("dialog", { name: "Log bloating" });
  await bloating.getByRole("radio", { name: "5", exact: true }).click();
  await bloating.getByRole("button", { name: "Save", exact: true }).click();
  await expect(bloating).toBeHidden();
  const state = await (await page.request.get("/v1/me/state")).json();
  await sheetHistorySettled(page); // the closed sheet steps the history back; a load sent before that is cancelled
  await page.goto(`/day/${state.today.date}`);
  const diary = await (await page.request.get(`/v1/days/${state.today.date}`)).json();
  expect(diary.meals).toHaveLength(2);
  for (const meal of diary.meals) {
    expect(meal.ingredients).toContainEqual(expect.objectContaining({ name: "mystery spice", answer: "not_sure" }));
  }
  await page.getByRole("button", { name: "Log what I tried" }).click();
  await page.getByLabel("What did you try?").selectOption("walk");
  await page.getByRole("button", { name: "Save action" }).click();
  await expect(page.getByText("Follow-up pending")).toBeVisible();
  await page.getByRole("button", { name: "Add a follow-up" }).click();
  await page.getByLabel("How did you feel afterward?").selectOption("better");
  await page.getByLabel("Bloating rating (optional, 0–10)").fill("2");
  await page.getByRole("button", { name: "Save follow-up" }).click();
  await expect(page.getByText("Better · Walking · 2/10")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "View actions and follow-ups" }).click();
  await expect(page.getByText("Better · Walking · 2/10")).toBeVisible();
  await page.getByRole("button", { name: "Edit follow-up" }).click();
  await page.getByLabel("How did you feel afterward?").selectOption("same");
  await page.getByRole("button", { name: "Save follow-up" }).click();
  await expect(page.getByText("Unchanged · Walking · 2/10")).toBeVisible();
  await page.getByRole("button", { name: "Delete action" }).click();
  await page.getByRole("button", { name: "Confirm deletion" }).click();
  await expect(page.getByText("Unchanged · Walking · 2/10")).toHaveCount(0);
});

test("keeps typed text after cancellation and provider failure", async ({ page }) => {
  await begin(page);
  await chooseLog(page, "Meal");
  const typed = page.getByRole("textbox").first();
  await typed.fill("Fictional curry [mock-timeout]");
  await page.getByRole("button", { name: "Check ingredients" }).click();
  await expect(page.getByText("Finding likely ingredients…")).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(typed).toHaveValue("Fictional curry [mock-timeout]");
  await page.getByRole("button", { name: "Check ingredients" }).click();
  await expect(page.getByText("Couldn’t find likely ingredients. Try again or add ingredients by hand.")).toBeVisible();
  await expect(typed).toHaveValue("Fictional curry [mock-timeout]");
  await page.getByRole("button", { name: "Save without checking" }).click();
  await expect(page.getByRole("dialog", { name: "Add meal" })).toBeHidden();
});

test("declining ingredient consent keeps the draft available by hand", async ({ page }) => {
  await begin(page, false);
  await chooseLog(page, "Meal");
  await page.getByRole("textbox").first().fill("Fictional burrito");
  await page.getByRole("button", { name: "Check ingredients" }).click();
  await page.getByRole("button", { name: "Not now, add ingredients by hand" }).click();
  await expect(page.getByRole("textbox").first()).toHaveValue("Fictional burrito");
  await page.getByRole("button", { name: "Save meal" }).click();
  await expect(page.getByRole("dialog", { name: "Add meal" })).toBeHidden();
});

test("ignores a delayed successful response after Cancel", async ({ page }) => {
  await begin(page);
  await chooseLog(page, "Meal");
  let finish: (() => void) | undefined;
  await page.route("**/v1/food-suggestions", async (route) => {
    await new Promise<void>((resolve) => { finish = resolve; });
    await route.fulfill({ json: { status: "ok", dishes: [], items: [
      { name: "late basil", food_group: "other", source_label: "usually_in_recipe" },
    ], provider_label: "Test data (mock)" } }).catch(() => {});
  });
  const field = page.getByRole("textbox").first();
  await field.fill("Draft to keep");
  await page.getByRole("button", { name: "Check ingredients" }).click();
  await expect.poll(() => !!finish).toBe(true);
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  finish?.();
  await expect(field).toHaveValue("Draft to keep");
  await expect(page.getByText("late basil")).toHaveCount(0);
  await expect(page.getByText("Ingredient check cancelled. Your meal draft is still here.")).toBeVisible();
});
