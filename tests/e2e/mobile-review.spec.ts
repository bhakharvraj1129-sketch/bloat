import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { anon, srvRpc } from "../api/helpers";
import { sheetHistorySettled } from "./sheet-history";

const password = "synthetic-password-1";

async function request(page: Page, method: string, path: string, data?: unknown) {
  return page.request.fetch(path, { method, data, headers: { "Idempotency-Key": crypto.randomUUID() } });
}

async function account(context: BrowserContext, pro = false, gender: "woman" | "man" | null = null) {
  const page = await context.newPage();
  const email = `mobile-review-${crypto.randomUUID()}@example.com`;
  await page.goto("/");
  expect((await request(page, "POST", "/v1/auth/test-login", { email, password, create: true })).ok()).toBe(true);
  expect((await request(page, "POST", "/v1/onboarding/commit", {
    age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us",
    help: { viewed_at: new Date().toISOString(), page_version: "nhs-bloating-2026-11-07" },
    consents: ["terms_privacy", "health_data", "wellness_ack"], answers: gender ? [{ question_id: "PROFILE-GENDER", value: gender, answered_at: new Date().toISOString() }] : [], medicines: [], followed: [],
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
  // Today pass (8 Dec 2026): on an empty day the logging actions lead the card.
  for (const name of ["Log bloating", "Add meal", "Add activity", "No bloating so far"]) await expect(card.getByRole("button", { name, exact: true })).toBeVisible();
  await expect(card.getByRole("button", { name: "Change strength" })).toHaveCount(0);
  const log = page.getByRole("button", { name: "Log something", exact: true });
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
  // The card shows when it started; a first reading taken at the start is not repeated as "Last reading".
  await expect(card.getByText(/^Started/).locator("time")).toHaveAttribute("datetime", state.open_episode.started_at);
  expect(Date.parse(initial.observed_at)).toBeGreaterThanOrEqual(Date.parse(state.open_episode.started_at));
  await log.click();
  await page.getByRole("button", { name: "Bloating now" }).click();
  const ongoing = page.getByRole("dialog", { name: "Bloating ongoing" });
  await ongoing.getByRole("button", { name: "Change strength" }).click();
  await ongoing.getByRole("radio", { name: "3", exact: true }).click();
  await ongoing.getByRole("button", { name: "Save strength" }).click();
  await expect(ongoing.getByRole("button", { name: "Change strength" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(card).toContainText("3 / 10");
  await log.click();
  await page.getByRole("button", { name: "Bloating now" }).click();
  await ongoing.getByRole("button", { name: "It's gone" }).click();
  const end = page.getByRole("dialog", { name: /bloating ended/i });
  await end.getByRole("button", { name: "Save", exact: true }).click();
  await end.getByRole("button", { name: "Done" }).click();
  await expect(card).toContainText("Ended at");
  await expect(card.getByRole("button", { name: /change strength|it's gone/i })).toHaveCount(0);
  await expect(card.getByRole("button", { name: "I feel bloated again" })).toBeVisible();
  // The day's summary now sits in the card: the highest strength and when the Bloat Score is set.
  await expect(card).toContainText("Highest today 5");
  await expect(card).toContainText("Bloat Score: set tomorrow");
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
    await page.getByRole("button", { name: "Retry", exact: true }).click();
    await expect(page.getByText("Preferred name saved.")).toBeVisible();
    await page.reload();
    await expect(field).toHaveValue("Alex");
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    expect((await request(page, "GET", "/v1/me/profile")).status()).toBe(401);
    expect((await request(page, "POST", "/v1/auth/test-login", { email: first.email, password })).ok()).toBe(true);
    await page.goto("/today");
    await expect(page.getByText("Hi, Alex", { exact: true })).toBeVisible();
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
    await expect(page.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
    await expect(page.locator(".diary-greeting")).toHaveCount(0);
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
  // A reload sent here, before the closed sheet's history step, was cancelled once (net::ERR_ABORTED, 8 Dec 2026,
  // TEST_RESULTS.md): wait for that step, as the other sheet tests do.
  await sheetHistorySettled(page);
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
  await page.getByRole("button", { name: "Log something", exact: true }).click();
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

test("Period calendar supports touch viewport, keyboard date selection and historical correction", async ({ context }) => {
  const { page } = await account(context, true, "woman");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/periods");
  await page.getByRole("button", { name: "Previous month" }).click();
  const calendar = page.getByRole("list", { name: "Period calendar" });
  const bounds = await calendar.boundingBox();
  if (!bounds) throw new Error("Period calendar was missing.");
  const input = await context.newCDPSession(page);
  const y = Math.round(bounds.y + bounds.height / 2);
  const x = Math.round(bounds.x + bounds.width - 25);
  await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (const distance of [40, 90, 140, 190]) {
    await input.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - distance, y }] });
  }
  await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => calendar.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await input.detach();
  const selected = page.locator('[aria-current="date"]');
  await selected.focus();
  await page.keyboard.press("End");
  await expect(selected).toBeFocused();
  await page.getByRole("button", { name: "Daily observations" }).click();
  await page.getByLabel("Flow").selectOption("spotting");
  await page.getByLabel("Cramps").selectOption("moderate");
  // Each save closes the form once the server has replied; Edit is pressed after that, not during the save.
  await page.getByRole("button", { name: "Save period record" }).click();
  await expect(page.getByRole("button", { name: "Close editor" })).toHaveCount(0);
  await page.getByRole("button", { name: "Edit daily observations" }).click();
  await expect(page.getByLabel("Flow")).toHaveValue("spotting");
  await page.getByLabel("Flow").selectOption("light");
  await page.getByRole("button", { name: "Save period record" }).click();
  await expect(page.getByRole("button", { name: "Close editor" })).toHaveCount(0);
  await page.getByRole("button", { name: "Edit daily observations" }).click();
  await expect(page.getByLabel("Flow")).toHaveValue("light");
});

test("Manual named meals save a recipe for reuse and keep different servings editable", async ({ context }) => {
  const { page } = await account(context, true);
  await page.goto("/today");
  const open = async () => {
    await page.getByRole("button", { name: "Log something", exact: true }).click();
    await page.getByRole("button", { name: "Meal", exact: true }).click();
    return page.getByRole("dialog", { name: "Add meal" });
  };
  let sheet = await open();
  await sheet.getByRole("radio", { name: "By hand", exact: true }).click();
  await sheet.getByRole("textbox").first().fill("Fictional tomato stew");
  await sheet.getByRole("button", { name: "Add ingredients by hand" }).click();
  await sheet.getByRole("textbox", { name: "Ingredient name" }).fill("onion");
  await sheet.getByRole("button", { name: "Add ingredient", exact: true }).click();
  await sheet.getByRole("checkbox", { name: "Save this as a usual recipe" }).check();
  await sheet.getByRole("button", { name: "Save meal", exact: true }).click();
  await expect(sheet).toBeHidden();
  sheet = await open();
  await expect(sheet.getByRole("checkbox", { name: "Fictional tomato stew" })).toHaveCount(1);
  await sheet.getByRole("checkbox", { name: "Fictional tomato stew" }).click();
  await sheet.getByRole("button", { name: "Different this time" }).click();
  await sheet.getByRole("combobox", { name: "Did you have onion?" }).selectOption("didnt_have");
  await sheet.getByRole("button", { name: "Save meal", exact: true }).click();
  await expect(sheet).toBeHidden();
  const state = await (await request(page, "GET", "/v1/me/state")).json();
  const result = await (await request(page, "GET", `/v1/days/${state.today.date}`)).json();
  expect(result.meals.map((meal: { ingredients: { answer: string }[] }) => meal.ingredients[0]?.answer).sort()).toEqual(["didnt_have", "had"]);
});

test("Mock photo review saves explicit corrections and reopens the fictional meal", async ({ context }) => {
  const { page, email } = await account(context, true);
  expect((await request(page, "POST", "/v1/consents", { type: "ai_meal" })).ok()).toBe(true);
  const auth = await anon().auth.signInWithPassword({ email, password });
  const id = auth.data.user?.id;
  if (!id) throw new Error("Disposable account couldn’t be loaded.");
  const result = {
    dishes: ["Fictional stew"], items: [
      { name: "onion", food_group: "TAG-03", source_label: "usually_in_recipe" },
      { name: "peas", food_group: "TAG-04", source_label: "seen_in_photo" },
    ], status: "ok", provider_label: "Test data (mock)", message: null,
  };
  await page.route("**/v1/meal-photos", async (route) => {
    const body = route.request().postDataBuffer()?.toString("latin1") ?? "";
    const key = body.match(/name="save_key"\r\n\r\n([0-9a-f-]+)/i)?.[1];
    if (!key) throw new Error("Photo request lost its save key.");
    await srvRpc("srv_tx", { p_user: id, p_ops: [{ op: "insert", table: "food_suggestions", row: {
      save_key: key, purpose: "DISH_RECOGNITION_FROM_PHOTO", status: "ok", input_hash: "fictional-image-fixture",
      output: result, model: "mock-ingredients-1",
    } }] });
    await route.fulfill({ json: result });
  });
  await page.goto("/today");
  await page.getByRole("button", { name: "Log something", exact: true }).click();
  await page.getByRole("button", { name: "Meal", exact: true }).click();
  await page.getByRole("radio", { name: "Photo", exact: true }).click();
  await page.locator("[data-meal-photo-picker]").setInputFiles("docs/eval/v5-fixtures/illustrated-dal.jpg");
  await page.getByRole("button", { name: "Check photo", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Is this right?" })).toContainText("Fictional stew");
  await page.getByRole("radio", { name: "Edit", exact: true }).click();
  await page.getByRole("textbox", { name: "Dish name" }).fill("Corrected photo stew");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  const review = page.getByRole("dialog", { name: "Which of these did you have?" });
  await review.getByRole("textbox", { name: "Ingredient not in this list" }).fill("cream");
  await review.getByRole("button", { name: "Add", exact: true }).click();
  await review.getByRole("button", { name: "Save meal", exact: true }).click();
  await expect(review).toBeHidden();
  const state = await (await request(page, "GET", "/v1/me/state")).json();
  const saved = await (await request(page, "GET", `/v1/days/${state.today.date}`)).json();
  expect(saved.meals).toMatchObject([{ dish_text: "Corrected photo stew", source: "photo", ingredients: expect.arrayContaining([
    expect.objectContaining({ name: "onion", answer: "not_sure" }),
    expect.objectContaining({ name: "peas", answer: "not_sure" }),
    expect.objectContaining({ name: "cream", answer: "had" }),
  ]) }]);
  await page.goto(`/day/${state.today.date}`);
  await expect(page.getByText("Corrected photo stew", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByRole("button", { name: "Open saved photo" }).click();
  await expect(page.getByText("This photo wasn’t kept.")).toBeVisible();
});

test("Desktop diary dates work with a mouse and keyboard without hiding Log", async ({ context }) => {
  const { page } = await account(context);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/today");
  const rail = page.getByRole("navigation", { name: "This week" });
  const current = rail.locator('[aria-current="date"]');
  await expect(current).toBeVisible();
  const selected = await current.getAttribute("data-date");
  const list = rail.getByRole("list");
  await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  const initial = await list.evaluate((element) => element.scrollLeft);
  const bounds = await list.boundingBox();
  if (!bounds) throw new Error("Date strip was missing");
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 150, y, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeLessThan(initial);
  await expect(current).toHaveAttribute("data-date", selected!);
  await current.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(current).not.toHaveAttribute("data-date", selected!);
  const date = await current.getAttribute("data-date");
  await page.getByRole("button", { name: "Log something", exact: true }).click();
  const chooser = page.getByRole("dialog", { name: "What do you want to log?" });
  await expect(chooser.getByText(/Log date/)).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`date=${date}$`));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Log something", exact: true })).toBeFocused();
});

test("the diary preserves the selected day through a historical meal save, detail view, edit and refresh", async ({ context }) => {
  const { page, email } = await account(context);
  execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-tAc",
    `update public.profiles set created_at = now() - interval '10 days' where user_id = (select id from auth.users where email = '${email}')`,
  ]);
  const state = await (await request(page, "GET", "/v1/me/state")).json();
  const prior = new Date(`${state.today.date}T12:00:00Z`);
  prior.setUTCDate(prior.getUTCDate() - 1);
  const date = prior.toISOString().slice(0, 10);
  await page.goto("/history");
  await expect(page.getByText("Nothing logged on this day")).toBeVisible();

  // A past diary entry is entered with an explicit wall-clock time.
  const plot = page.getByRole("slider", { name: "History chart date" });
  await plot.press("ArrowLeft");
  await expect(page).toHaveURL(new RegExp(`date=${date}$`));
  await page.getByRole("link", { name: "Add entry" }).click();
  await page.getByRole("button", { name: "Meal", exact: true }).click();
  const meal = page.getByRole("dialog", { name: "Add meal" });
  await meal.getByLabel("What did you have?").fill("Fictional soup");
  await expect(meal.getByRole("button", { name: "Save meal", exact: true })).toBeDisabled();
  await meal.getByLabel(`Time on ${date}`).fill("12:45");
  const saved = page.waitForResponse((response) => response.url().endsWith("/v1/meals") && response.request().method() === "POST");
  await meal.getByRole("button", { name: "Save meal", exact: true }).click();
  const receipt = await saved;
  expect(receipt.status()).toBe(201);
  const { meal: record } = await receipt.json();
  await expect(meal).toBeHidden();
  expect((await (await request(page, "GET", `/v1/days/${date}`)).json()).meals.map((entry: { id: string }) => entry.id)).toContain(record.id);

  for (const [index, hour] of ["07", "08", "09", "10", "11"].entries()) {
    const earlier = await request(page, "POST", "/v1/meals", {
      save_key: crypto.randomUUID(), dish_text: `Earlier meal ${index + 1}`,
      eaten: { mode: "exact", local: `${date}T${hour}:00`, zone: "America/New_York" },
    });
    expect(earlier.status()).toBe(201);
  }
  await page.setViewportSize({ width: 390, height: 620 });
  await page.goto(`/history?date=${date}`);
  const diary = page.getByRole("region", { name: "Selected day entries" });
  const view = diary.getByRole("link", { name: "View Fictional soup" });
  await view.scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => window.scrollY);
  expect(position).toBeGreaterThan(0);
  await view.click();
  await expect(page).toHaveURL(new RegExp(`/day/${date}#entry-${record.id}$`));
  await page.goBack();
  await expect(diary.getByText("Fictional soup")).toBeVisible();
  await expect.poll(async () => Math.abs(await page.evaluate(() => window.scrollY) - position)).toBeLessThan(12);
  await expect(page).toHaveURL(new RegExp(`date=${date}$`));
  await diary.getByRole("button", { name: "Edit Fictional soup" }).click();
  const edit = page.getByRole("dialog", { name: "Edit meal" });
  await edit.getByLabel("What did you have?").fill("Fictional tomato soup");
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(diary.getByText("Fictional tomato soup")).toBeVisible();
  await page.reload();
  await expect(diary.getByText("Fictional tomato soup")).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`date=${date}$`));
});


for (const pro of [false, true]) {
  test(`Periods follow the self-reported profile on ${pro ? "Pro" : "Free"}`, async ({ context }) => {
    const { page } = await account(context, pro, "woman");
    await page.goto("/insights");
    const views = page.getByRole("group", { name: "Pattern views" });
    await views.getByRole("button", { name: "Periods", exact: true }).click();
    await expect(page.getByText("Not enough records yet", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Log something", exact: true }).click();
    await page.getByRole("link", { name: "Period", exact: true }).click();
    await expect(page).toHaveURL(/\/periods$/);

    const today = (await (await request(page, "GET", "/v1/me/state")).json()).today.date;
    expect((await request(page, "POST", "/v1/periods", { kind: "daily", date: today, precision: "exact", flow: "light" })).status()).toBe(201);

    const choice = page.getByLabel("Gender (optional)");
    await page.goto("/me/profile");
    await expect(choice).toHaveValue("woman");
    const changed = page.waitForResponse(response => response.url().endsWith("/v1/me/profile") && response.request().method() === "PATCH");
    await choice.selectOption("man");
    expect((await changed).ok()).toBe(true);
    await expect(choice).toHaveValue("man");
    await page.goto("/periods");
    await expect(page).toHaveURL(/\/insights$/);
    await expect(views.getByRole("button", { name: "Periods", exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Log something", exact: true }).click();
    await expect(page.getByRole("dialog").getByRole("button", { name: "Meal", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Period", exact: true })).toHaveCount(0);
    await page.goto("/health");
    await expect(page.getByRole("link", { name: "Period records" })).toHaveCount(0);

    expect((await request(page, "PATCH", "/v1/me/profile", { answers: { "PROFILE-GENDER": "woman" } })).ok()).toBe(true);
    await page.goto("/periods");
    await expect(page.getByRole("button", { name: /Edit daily observations.*Light/i })).toBeVisible();
  });
}

test("A missing choice stays hidden even with legacy cycle context", async ({ context }) => {
  const { page } = await account(context);
  expect((await request(page, "PATCH", "/v1/me/profile", { answers: { "ON-10": ["cycle_context"] } })).ok()).toBe(true);
  await page.goto("/periods");
  await expect(page).toHaveURL(/\/insights$/);
  await expect(page.getByRole("button", { name: "Periods", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Log something", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("button", { name: "Meal", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Period", exact: true })).toHaveCount(0);
  await page.goto("/me/profile");
  await expect(page.getByLabel("Gender (optional)")).toHaveValue("");
});
