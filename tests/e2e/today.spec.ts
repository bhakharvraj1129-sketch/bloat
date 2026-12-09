import { chooseLog } from "./log-chooser";
import { expect, test, type BrowserContext, type Locator, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { sheetHistorySettled } from "./sheet-history";

// Today and logging review (26 Nov 2026). LOCAL stack, synthetic accounts only.
//
// T1  A save on Today said nothing: the sheet closed and, on a phone, the new entry was below the fold.
//     The plan's wording is "Meal saved." and "Noted: no bloating so far today.". Each save started on
//     Today now says what was saved, next to where it was started, in a status line screen readers announce.
// T2  "No bloating so far today", an experiment answer and "Not useful" remove their own button once
//     saved, and keyboard focus fell back to the page (the same kind of defect as K1). Focus now moves to
//     the control that takes its place.
// T3  After "No bloating so far today" the score read "0 / 10" on screen but "Nothing logged yet" to a
//     screen reader.
// T4  With "Earlier" or "Choose time" picked and the date field emptied, Save stayed on and the server
//     answered only "Some answers were not valid.". Save now waits for a time and the field says why.

const HELP_VERSION = "nhs-bloating-2026-11-07";
const PASSWORD = "synthetic-password-1";
type Api = (method: string, url: string, body?: unknown, at?: string) => Promise<{ status: number; body: any }>;
type Ctx = { page: Page; api: Api; email: string; today: string };

function sql(query: string): string {
  return execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-tAc", query], { encoding: "utf8" }).trim();
}

async function account(context: BrowserContext, pro = false): Promise<Ctx> {
  const page = await context.newPage();
  await page.goto("/");
  const email = `today-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  expect((await page.request.post("/v1/auth/test-login", { data: { email, password: PASSWORD, create: true } })).ok()).toBe(true);
  const api: Api = (method, url, body, at) => page.evaluate(async ({ method, url, body, at }) => {
    const headers: Record<string, string> = { "content-type": "application/json", "idempotency-key": crypto.randomUUID() };
    if (at) headers["x-bloat-test-now"] = at;
    const r = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store" });
    return { status: r.status, body: await r.json().catch(() => null) };
  }, { method, url, body, at });
  expect((await api("POST", "/v1/onboarding/commit", {
    age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us",
    help: { viewed_at: new Date().toISOString(), page_version: HELP_VERSION }, consents: ["terms_privacy", "health_data", "wellness_ack"],
    answers: [], medicines: [], followed: [],
  })).status).toBe(201);
  if (pro) expect((await api("POST", "/v1/billing/mock-purchase", { interval: "three_month" })).status).toBe(200);
  const today = (await api("GET", "/v1/me/state")).body.today.date as string;
  return { page, api, email, today };
}

const userId = (c: Ctx) => sql(`select id from auth.users where email = '${c.email}'`);
const pastDay = (c: Ctx, k: number) => new Date(Date.parse(`${c.today}T12:00:00Z`) - k * 86_400_000).toISOString().slice(0, 10);

// Since 27 Nov 2026 (the owner's motion spec) every save on Today answers with a toast and a tick
// (Sonner, announced through its polite live region), wherever the person has scrolled. The newest
// toast is the one in front. `where` only says which control started the save.
const notice = (page: Page, _where: "bloating" | "add") => page.locator('[data-sonner-toast][data-front="true"]');

/** Press Tab (or Shift+Tab) until the target has focus. */
async function tabTo(page: Page, target: Locator, max = 80) {
  await expect(target).toHaveCount(1);
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let i = 0; i < max; i++) {
      if (await target.evaluate((el) => el === document.activeElement)) return;
      await page.keyboard.press(key);
    }
  }
  throw new Error(`Not reachable with Tab or Shift+Tab: ${target}`);
}
const focusedName = async (page: Page) => page.evaluate(() => { const el = document.activeElement as HTMLElement | null; return el && el !== document.body ? (el.getAttribute("aria-label") ?? el.textContent ?? "").trim() : "BODY"; });

test.describe("T1: every save started on Today says what was saved", () => {
  test("Free: bloating, a strength reading, a meal and an activity", async ({ context }) => {
    const c = await account(context);
    const { page } = c;
    await page.goto("/today");
    await chooseLog(page, /^(Bloating|I feel bloated again)$/);
    const log = page.getByRole("dialog", { name: "Log bloating" });
    await log.getByRole("radio", { name: "5", exact: true }).click();
    await log.getByRole("button", { name: "Save" }).click();
    await expect(log).toBeHidden({ timeout: 20000 });
    await expect(notice(page, "bloating")).toHaveText("Bloating saved.");

    // A new reading: "Saved" stays in the sheet after the reading form closes.
    await chooseLog(page, "Bloating now");
    const now = page.getByRole("dialog", { name: "Bloating ongoing" });
    await now.getByRole("button", { name: "Change strength" }).click();
    await now.getByRole("radio", { name: "7", exact: true }).click();
    await now.getByRole("button", { name: "Save strength" }).click();
    await expect(now.getByRole("button", { name: "Change strength" })).toBeVisible({ timeout: 20000 });
    await expect(now.getByText("Saved", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(now).toBeHidden();

    // Opening another sheet clears the earlier message, so it never describes the wrong save.
    await chooseLog(page, "Meal");
    const meal = page.getByRole("dialog", { name: "Add meal" });
    await meal.getByLabel("What did you have?").fill("toast with butter");
    await meal.getByRole("button", { name: "Save meal" }).click();
    await expect(meal).toBeHidden({ timeout: 20000 });
    await expect(notice(page, "add")).toHaveText("Meal saved.");

    await chooseLog(page, "Activity");
    const act = page.getByRole("dialog", { name: "Add activity" });
    await expect(act.getByRole("button", { name: "Save", exact: true })).toBeInViewport();
    await act.getByRole("checkbox", { name: "Ate quickly" }).click();
    await act.getByRole("button", { name: "Save", exact: true }).click();
    await expect(act).toBeHidden({ timeout: 20000 });
    await expect(notice(page, "add")).toHaveText("Activity saved.");
    // The message is not shown before the server confirms: reload shows the saved records, no message.
    await sheetHistorySettled(page); // the closed sheet steps the history back; a load sent before that is cancelled
    await page.reload();
    await expect(page.getByText("toast with butter")).toBeVisible();
  });

  test("Pro: a bowel movement and exercise", async ({ context }) => {
    const { page } = await account(context, true);
    await page.goto("/today");
    await chooseLog(page, "Bowel movement");
    const bowel = page.getByRole("dialog", { name: "Log bowel movement" });
    await expect(bowel.getByRole("button", { name: "Save", exact: true })).toBeInViewport();
    await bowel.getByRole("radio", { name: "Choose time" }).click();
    await bowel.getByRole("button", { name: "Close", exact: true }).click();
    await expect(bowel.getByRole("alert")).toHaveText(/Close without saving/);
    await bowel.getByRole("button", { name: "Keep editing" }).click();
    await bowel.getByRole("radio", { name: "Now", exact: true }).click();
    await bowel.getByRole("button", { name: "Save" }).click();
    await expect(bowel).toBeHidden({ timeout: 20000 });
    await expect(notice(page, "add")).toHaveText("Bowel movement saved.");

    await chooseLog(page, "Activity");
    await page.getByRole("dialog", { name: "Add activity" }).getByRole("button", { name: "Log a walk or exercise in detail" }).click();
    const ex = page.getByRole("dialog", { name: "Log exercise" });
    await expect(ex.getByRole("button", { name: "Save", exact: true })).toBeInViewport();
    await ex.getByRole("radio", { name: "Walking", exact: true }).click(); // EX-01
    await ex.getByRole("radio", { name: "20 min", exact: true }).click(); // EX-03
    await ex.getByRole("button", { name: "Save" }).click();
    await expect(ex).toBeHidden({ timeout: 20000 });
    await expect(notice(page, "add")).toHaveText("Exercise saved.");
  });
});

test.describe("T2 and T3: inline saves on Today keep keyboard focus; the score reads the same to everyone", () => {
  test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false });

  test("No bloating so far today: focus moves to I feel bloated, the save is announced, and the day reads the same to everyone", async ({ context }) => {
    const { page } = await account(context, true);
    await page.goto("/today");
    await expect(page.getByText("No bloating entry yet.")).toBeVisible();
    await expect(page.getByRole("img", { name: /out of 10/ })).toHaveCount(0);
    await expect(page.getByText("?", { exact: true })).toHaveCount(0);
    await tabTo(page, page.getByRole("button", { name: "Log something", exact: true }));
    await page.keyboard.press("Enter");
    await tabTo(page, page.getByRole("button", { name: "No bloating so far today" }));
    await page.keyboard.press("Enter");
    await expect(page.getByRole("region", { name: "Bloating now" }).getByText(/^No bloating so far/)).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole("button", { name: "Log something", exact: true })).toBeFocused();
    await expect(notice(page, "bloating")).toHaveText("Noted: no bloating so far today.");
    // A recorded zero is different from the empty state. The ribbon also explains it in words.
    await expect(page.getByRole("region", { name: "Bloating now" })).toContainText("0 / 10");
    // Today pass: the ribbon sits in the card itself, no extra tap needed.
    await expect(page.getByRole("region", { name: "Bloating now" }).getByRole("img", { name: /^Today: No bloating noted up to / })).toBeVisible();
    await expect(page.getByText("?", { exact: true })).toHaveCount(0);
    await expect(page.getByText("No bloating entry yet.")).toHaveCount(0);
  });

  test("experiment answer: focus moves to Open experiment", async ({ context }) => {
    const c = await account(context, true);
    // Local fixture: the account started 10 days ago and the last 4 days have confirmed reviews.
    sql(`update public.profiles set created_at = now() - interval '10 days' where user_id = '${userId(c)}'`);
    for (let k = 1; k <= 4; k++) {
      const d = pastDay(c, k);
      const nextNoon = new Date(Date.parse(`${d}T12:00:00Z`) + 86_400_000 + 4 * 3_600_000).toISOString();
      expect((await c.api("PUT", `/v1/days/${d}/review`, { worst: 0, whole_day: "yes" }, nextNoon)).status).toBeLessThan(300);
    }
    expect((await c.api("POST", "/v1/experiments", { key: "eat_more_slowly" })).status).toBeLessThan(300);
    await c.page.goto("/today");
    await c.page.getByText("Day details", { exact: true }).click();
    await tabTo(c.page, c.page.getByRole("button", { name: "Partly", exact: true }));
    await c.page.keyboard.press("Enter");
    await expect(c.page.getByText("Today's answer is saved.")).toBeVisible({ timeout: 20000 });
    await expect(c.page.getByRole("link", { name: "Open experiment" })).toBeFocused();
  });

  test("Not useful: focus never falls back to the page", async ({ context }) => {
    const c = await account(context, true);
    // Local fixture: a habit that is not followed, tapped on 6 days, so Today suggests following it.
    sql(`update public.profiles set created_at = now() - interval '10 days' where user_id = '${userId(c)}'`);
    for (let k = 1; k <= 6; k++) {
      const d = pastDay(c, k);
      expect((await c.api("PUT", `/v1/days/${d}/activities`, { taps: [{ activity_id: "ACT-03" }] }, new Date(`${d}T20:00:00-05:00`).toISOString())).status).toBeLessThan(300);
    }
    await c.page.goto("/today");
    await c.page.getByText("Day details", { exact: true }).click();
    await expect(c.page.getByText("Next best log")).toBeVisible();
    await tabTo(c.page, c.page.getByRole("button", { name: "Not useful" }));
    await c.page.keyboard.press("Enter");
    await expect(c.page.getByText("Next best log")).toHaveCount(0, { timeout: 20000 });
    await c.page.waitForTimeout(2500); // the replacement never comes: the section's title takes focus
    expect(await focusedName(c.page)).not.toBe("BODY");
    await expect(c.page.getByRole("heading", { level: 1 })).toBeFocused();
  });
});

test.describe("T4: a typed time that is empty cannot be sent, and the field says why", () => {
  test("Log bloating, Add meal and editing a meal on the day screen", async ({ context }) => {
    const c = await account(context);
    const { page } = c;
    await page.goto("/today");
    await chooseLog(page, /^(Bloating|I feel bloated again)$/);
    const log = page.getByRole("dialog", { name: "Log bloating" });
    await log.getByRole("radio", { name: "4", exact: true }).click();
    await log.getByRole("radio", { name: "Earlier" }).click();
    await log.locator('input[type="datetime-local"]').fill("");
    await expect(log.getByText("Enter a date and time.")).toBeVisible();
    await expect(log.getByRole("button", { name: "Save" })).toBeDisabled();
    await log.getByRole("radio", { name: "Now" }).click();
    await expect(log.getByRole("button", { name: "Save" })).toBeEnabled();
    await log.getByRole("button", { name: "Close", exact: true }).click();
    await page.getByRole("button", { name: "Close without saving" }).click();
    await expect(log).toBeHidden();

    await chooseLog(page, "Meal");
    const meal = page.getByRole("dialog", { name: "Add meal" });
    await meal.getByLabel("What did you have?").fill("soup");
    await meal.getByRole("radio", { name: "Choose time" }).click();
    await meal.locator('input[type="datetime-local"]').fill("");
    await expect(meal.getByText("Enter a date and time.")).toBeVisible();
    await expect(meal.getByRole("button", { name: "Save meal" })).toBeDisabled();
    await meal.getByRole("radio", { name: "Now", exact: true }).click();
    await meal.getByRole("button", { name: "Save meal" }).click();
    await expect(meal).toBeHidden({ timeout: 20000 });

    await sheetHistorySettled(page); // the closed sheet steps the history back; a load sent before that is cancelled
    await page.goto(`/day/${c.today}`);
    await page.getByRole("button", { name: "Edit", exact: true }).click();
    const edit = page.getByRole("dialog", { name: "Edit meal" });
    await edit.getByRole("radio", { name: "Choose time" }).click();
    await edit.locator('input[type="datetime-local"]').fill("");
    await expect(edit.getByText("Enter a date and time.")).toBeVisible();
    await expect(edit.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });
});

test.describe("Today ribbon access and pending-sheet safety", () => {
  test("the ribbon is available to Free and Pro despite the legacy preference", async ({ context }) => {
    const free = await account(context);
    expect((await free.api("POST", `/v1/days/${free.today}/no-bloating-so-far`)).status).toBeLessThan(300);
    await free.page.goto("/today");
    await expect(free.page.getByRole("region", { name: "Bloating now" }).getByText(/^No bloating so far/)).toBeVisible();
    await expect(free.page.getByRole("region", { name: "Bloating now" }).getByRole("img", { name: /^Today:/ })).toBeVisible();

    const pro = await account(context, true);
    expect((await pro.api("POST", `/v1/days/${pro.today}/no-bloating-so-far`)).status).toBeLessThan(300);
    await pro.page.goto("/today");
    await expect(pro.page.getByRole("img", { name: /^Today: No bloating noted up to / })).toBeVisible();
    expect((await pro.api("PATCH", "/v1/me/profile", { hide_charts: true })).status).toBeLessThan(300);
    await pro.page.reload();
    await expect(pro.page.getByRole("img", { name: /^Today: No bloating noted up to / })).toBeVisible();
    await pro.page.getByRole("button", { name: "Show as a table" }).click();
    await expect(pro.page.getByRole("table", { name: "Today: logged times and strength" })).toContainText("No bloating so far");
  });

  test("Add meal cannot close while its save is pending, and a failed save keeps the entry", async ({ context }) => {
    const c = await account(context);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    let writes = 0;
    await c.page.route("**/v1/meals", async (route) => {
      if (route.request().method() !== "POST") return route.continue();
      writes++;
      await gate;
      await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: { code: "UNAVAILABLE", message: "Try again." } }) });
    });
    await c.page.goto("/today");
    await chooseLog(c.page, "Meal");
    const meal = c.page.getByRole("dialog", { name: "Add meal" });
    await meal.getByLabel("What did you have?").fill("Synthetic lunch");
    await meal.getByRole("button", { name: "Save meal" }).click();
    await expect.poll(() => writes).toBe(1);
    await c.page.keyboard.press("Escape");
    await expect(meal).toBeVisible();
    await expect(meal.getByRole("button", { name: "Close", exact: true })).toBeDisabled();
    release();
    await expect(meal.getByText("Couldn’t save. Try again.", { exact: true })).toBeVisible();
    await expect(meal.getByRole("button", { name: "Retry" })).toBeEnabled();
    await expect(meal.getByLabel("What did you have?")).toHaveValue("Synthetic lunch");
    await expect(meal.getByRole("button", { name: "Close", exact: true })).toBeEnabled();
  });
});

// Redesign (27 Nov 2026, owner's design canvas): the log button in the bottom bar, the week strip,
// the theme switch and the Patterns card shown before anything can be compared.
test.describe("Redesign: log button, week strip, theme and Patterns progress", () => {
  test("the log button opens the log chooser from another screen: Bloating, then Bloating now once one is open", async ({ context }) => {
    const c = await account(context);
    const { page } = c;
    await page.goto("/history");
    // Design v3: the log button opens "What do you want to log?"; Bloating is the first choice.
    await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Log something" }).click();
    await page.getByRole("dialog", { name: "What do you want to log?" }).getByRole("button", { name: "Bloating", exact: true }).click();
    const log = page.getByRole("dialog", { name: "Log bloating" });
    await expect(log).toBeVisible();
    await expect(page).toHaveURL(/\/history$/); // the shared drawer opens in place
    await log.getByRole("radio", { name: "4", exact: true }).click();
    await log.getByRole("button", { name: "Save" }).click();
    await expect(log).toBeHidden({ timeout: 20000 });
    await expect(notice(page, "bloating")).toHaveText("Bloating saved.");

    await sheetHistorySettled(page); // the closed sheet steps the history back; a load sent before that is cancelled
    await page.goto("/today");
    // The week strip names today for screen readers; today never shows a score.
    const week = page.getByRole("navigation", { name: "This week" });
    await expect(week.getByRole("link", { name: /, today$/ })).toHaveCount(1);
    await expect(week.getByRole("link", { name: /Bloat Score/ })).toHaveCount(0);

    await page.goto("/me/profile");
    await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Log something" }).click();
    await page.getByRole("dialog", { name: "What do you want to log?" }).getByRole("button", { name: "Bloating now" }).click();
    await expect(page.getByRole("dialog", { name: "Bloating ongoing" })).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Log bloating" })).toHaveCount(0);
  });

  test("It's gone on Today goes straight to Bloating ended", async ({ context }) => {
    const c = await account(context);
    const { page } = c;
    await page.goto("/today");
    await chooseLog(page, /^(Bloating|I feel bloated again)$/);
    const log = page.getByRole("dialog", { name: "Log bloating" });
    await log.getByRole("radio", { name: "3", exact: true }).click();
    await log.getByRole("button", { name: "Save" }).click();
    await expect(log).toBeHidden({ timeout: 20000 });
    await chooseLog(page, "Bloating now");
    await page.getByRole("dialog", { name: "Bloating ongoing" }).getByRole("button", { name: "It's gone" }).click();
    const end = page.getByRole("dialog", { name: "Bloating ended" });
    await end.getByRole("button", { name: "Save" }).click();
    await expect(end.getByRole("button", { name: "Done" })).toBeVisible({ timeout: 20000 });
    await end.getByRole("button", { name: "Done" }).click();
    await expect(page.getByRole("button", { name: /Bloating ongoing/ })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Today’s entries" }).getByLabel("Strongest 3")).toBeVisible();
  });

  test("Appearance in You switches to dark or light at once, is kept after a reload, and Same as device clears it", async ({ context }) => {
    const { page } = await account(context);
    await page.goto("/me/preferences");
    const group = page.getByRole("radiogroup", { name: "Appearance" });
    await expect(group.getByRole("radio", { name: "Same as device" })).toHaveAttribute("aria-checked", "true");
    await group.getByRole("radio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("radiogroup", { name: "Appearance" }).getByRole("radio", { name: "Dark" })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("radiogroup", { name: "Appearance" }).getByRole("radio", { name: "Same as device" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
    await page.reload();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
  });

  test("Patterns before anything is compared: real progress, and the waiting list is folded", async ({ context }) => {
    const { page } = await account(context, true);
    await page.goto("/insights/observations");
    await expect(page.getByText("Not enough records to compare yet")).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(/^0 confirmed days/)).toBeVisible();
    const fold = page.locator("details").filter({ has: page.locator("summary").filter({ hasText: /waits? for more days/ }) });
    await expect(fold).not.toHaveAttribute("open", "");
    await fold.locator("summary").click();
    await expect(fold).toHaveAttribute("open", "");
    await expect(fold.getByRole("listitem").first()).toBeVisible();
  });
});

// D33 (owner, 27 Nov 2026): the two consent sentences that name the app now say Bloat Buddy. An account
// that agreed to the old wording confirms them once on Today; logging is never blocked meanwhile.
test("D33: an account set up before the rename confirms the two renamed sentences once, and can log meanwhile", async ({ context }) => {
  const c = await account(context);
  const { page } = c;
  sql(`update public.consents set version = '2026-11-16' where user_id = '${userId(c)}'`);
  await page.goto("/today");
  const card = page.getByRole("region", { name: "Bloat is now Bloat Buddy" });
  await expect(card).toBeVisible();
  await expect(card.getByText("I consent to Bloat Buddy storing my health information to show me my own records.")).toBeVisible();
  await expect(card.getByText("I understand Bloat Buddy is a wellness tracker, not medical advice, and not for emergencies.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Log something", exact: true })).toBeEnabled(); // logging is not blocked
  const confirm = card.getByRole("button", { name: "Confirm" });
  await expect(confirm).toBeDisabled();
  await card.getByRole("checkbox").first().check();
  await expect(confirm).toBeDisabled();
  await card.getByRole("checkbox").last().check();
  await confirm.click();
  await expect(card).toHaveCount(0, { timeout: 20000 });
  await expect(page.getByText("Confirmed. Thank you.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("region", { name: "Bloat is now Bloat Buddy" })).toHaveCount(0);
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`Today date navigation keeps the latest selection and supports keyboard and scroll (${reducedMotion})`, async ({ context }) => {
    const { page } = await account(context);
    await page.emulateMedia({ reducedMotion });
    await page.route("**/v1/me/state", async (route) => {
      const response = await route.fetch();
      const state = await response.json();
      await route.fulfill({ response, json: { ...state, today: { ...state.today, date: "2026-12-01" }, today_overview: { started: "2026-11-01", days: [], seven_day_average: null } } });
    });
    let release!: () => void;
    const older = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/v1/days/*", async (route) => {
      const date = new URL(route.request().url()).pathname.split("/").pop();
      if (date === "2026-11-30") await older;
      await route.fulfill({ json: { date, today: "2026-12-01", date_format: "MM/DD", units: "us", zone: "America/New_York", plan: "free", status: "UNKNOWN", score: null, highest_logged: null,
        episodes: [], meals: [], activities: [], bowel: [], exercise: [] } });
    });
    try {
      await page.goto("/today");
      const strip = page.getByRole("navigation", { name: "This week" });
      const list = strip.getByRole("list");
      await expect.poll(() => list.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
      const initial = await list.evaluate((node) => ({ left: node.scrollLeft, width: node.scrollWidth, view: node.clientWidth }));
      expect(initial.width).toBeGreaterThan(initial.view);
      await list.hover();
      await page.mouse.wheel(-95, 0);
      await expect.poll(() => list.evaluate((node) => node.scrollLeft)).toBeLessThan(initial.left);
      const selected = strip.locator('[aria-current="date"]');
      await selected.focus();
      await page.keyboard.press("ArrowLeft");
      await expect(strip.getByRole("link", { name: /Nov 30/ })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(strip.locator("time")).toHaveText(/Nov 30/);
      await strip.getByRole("button", { name: "Previous day" }).click();
      await expect(strip.locator("time")).toHaveText(/Nov 29/);
      await expect(page.getByText("Nothing logged on this day")).toBeVisible();
      release();
      await expect(selected).toHaveAttribute("data-date", "2026-11-29");
      await expect(selected).toBeInViewport();
      await strip.getByRole("button", { name: "Next day" }).click();
      await expect(strip.locator("time")).toHaveText(/Nov 30/);
      await strip.getByRole("link", { name: "Back to Today" }).click();
      await expect(page).toHaveURL(/\/today$/);
      await expect(page.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
  await expect(page.getByText("Hi, Alex", { exact: true })).toHaveCount(0);
      await strip.getByRole("link", { name: /Nov 30/ }).tap();
      await expect(strip.locator("time")).toHaveText(/Nov 30/);
      await expect(selected).toHaveAttribute("data-date", "2026-11-30");
    } finally {
      release();
    }
  });
}

test("preferred name can recover from a failed save, persists through sign-in, and can be cleared", async ({ context }) => {
  const { page, api, email } = await account(context);
  await page.goto("/me/profile");
  const name = page.getByRole("textbox", { name: "Preferred name (optional)" });
  await name.fill("Alex");
  let reject = true;
  await page.route("**/v1/me/profile", async (route) => {
    if (reject && route.request().method() === "PATCH") {
      reject = false;
      return route.fulfill({ status: 422, json: { error: { code: "VALIDATION", message: "Synthetic save rejected. Try again." } } });
    }
    await route.continue();
  });
  await name.press("Enter");
  await expect(page.getByText("Synthetic save rejected. Try again.")).toBeVisible();
  await expect(name).toHaveValue("Alex");
  await name.press("Enter");
  await expect.poll(async () => (await api("GET", "/v1/me/state")).body.profile.preferred_name).toBe("Alex");
  await page.reload();
  await expect(name).toHaveValue("Alex");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
  expect((await page.request.post("/v1/auth/test-login", { data: { email, password: PASSWORD, create: false } })).ok()).toBe(true);
  await page.goto("/today");
  await expect(page.getByText("Hi, Alex", { exact: true })).toBeVisible();
  await page.goto("/me/profile");
  await page.getByRole("button", { name: "Clear name" }).click();
  await name.press("Enter");
  await expect.poll(async () => (await api("GET", "/v1/me/state")).body.profile.preferred_name).toBeNull();
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
  await expect(page.getByText("Hi, Alex", { exact: true })).toHaveCount(0);
});
