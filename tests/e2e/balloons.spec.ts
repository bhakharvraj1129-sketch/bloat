import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";

// Diary comparisons. Real synthetic-account records exercise the engine; response fixtures cover display edge cases.

const HELP_VERSION = "nhs-bloating-2026-11-07";
const PASSWORD = "synthetic-password-1";
type Api = (method: string, url: string, body?: unknown, at?: string) => Promise<{ status: number; body: any }>;
type Ctx = { page: Page; api: Api; today: string };

const sql = (q: string) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-tAc", q], { encoding: "utf8" }).trim();
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const atNY = (date: string, time: string) => new Date(`${date}T${time}:00-05:00`).toISOString();

async function account(context: BrowserContext, pro = true): Promise<Ctx> {
  const page = await context.newPage();
  await page.goto("/");
  const email = `balloons-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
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
    answers: [], medicines: [], followed: ["ACT-01", "ACT-02", "ACT-08"],
  })).status).toBe(201);
  if (pro) expect((await api("POST", "/v1/billing/mock-purchase", { interval: "three_month" })).status).toBe(200);
  sql(`update public.profiles set created_at = now() - interval '30 days' where user_id = (select id from auth.users where email = '${email}')`);
  const today = (await api("GET", "/v1/me/state")).body.today.date as string;
  return { page, api, today };
}

async function logDay(c: Ctx, date: string, score: number, habits: Record<string, boolean>) {
  const evening = atNY(date, "23:30");
  const s = await c.api("POST", "/v1/episodes", { strength: score, started: { mode: "exact", local: `${date}T13:10`, zone: "America/New_York" } }, evening);
  expect(s.status, JSON.stringify(s.body)).toBe(201);
  expect((await c.api("POST", `/v1/episodes/${s.body.episode.id}/end`, { ended: { mode: "exact", local: `${date}T14:40`, zone: "America/New_York" } }, evening)).status).toBe(200);
  const answers = Object.fromEntries(Object.entries(habits).map(([k, v]) => [k, v ? "yes" : "no"]));
  const r = await c.api("PUT", `/v1/days/${date}/review`, { worst: score, whole_day: "yes", food_coverage: "all", habits: answers }, atNY(addDays(date, 1), "08:00"));
  expect(r.status, JSON.stringify(r.body)).toBe(200);
}

test("real diary comparisons show the actual averages, counts and review details", async ({ context }) => {
  test.setTimeout(120_000);
  const c = await account(context);
  for (let days = 14; days >= 1; days--) {
    const withHabit = days % 2 === 1;
    await logDay(c, addDays(c.today, -days), withHabit ? 7 : 2, { "ACT-01": withHabit, "ACT-02": withHabit, "ACT-08": !withHabit });
  }
  const { page } = c;
  await page.goto("/insights/observations");
  const finding = page.getByRole("article", { name: "Ate quickly", exact: true });
  await expect(finding.getByText(/5.0 points higher/)).toBeVisible();
  const groups = finding.getByRole("list", { name: "Score by comparison group" });
  await expect(groups.getByRole("listitem").filter({ hasText: "7.0" })).toContainText("7 days");
  await expect(groups.getByRole("listitem").filter({ hasText: "2.0" })).toContainText("7 days");
  const details = finding.getByText("View details", { exact: true });
  await details.focus();
  await page.keyboard.press("Enter");
  await expect(finding.getByText(/Both halves point the same way/)).toBeVisible();
  await expect(finding.getByRole("link", { name: "Open diary" })).toHaveAttribute("href", "/history");
  await page.getByRole("button", { name: "Show as a table" }).click();
  await expect(page.getByRole("table", { name: "Average Bloat Score with and without each item" }).getByRole("row").filter({ hasText: "Ate quickly" })).toContainText("7.0");
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(finding).toBeVisible();
});

test("a Free account can open Patterns and sees an honest empty state", async ({ context }) => {
  const c = await account(context, false);
  await c.page.goto("/insights");
  await expect(c.page.getByText("Not enough records yet", { exact: true })).toBeVisible();
  expect((await c.api("GET", "/v1/insights/triggers")).status).toBe(200);
});

test("a recorded zero, a missing average and a long label stay distinct on a narrow phone", async ({ context }) => {
  const c = await account(context);
  const { page } = c;
  const base = (await c.api("GET", "/v1/insights/triggers")).body;
  const long = "Caramelized onion and slow-roasted garlic in homemade lentil soup";
  const result = (id: string, label: string, withMean: number, withoutMean: number | null) => ({
    target: { id, kind: "habit", label }, state: "DESCRIPTIVE_COMPARISON",
    with_days: 7, without_days: withoutMean === null ? 0 : 9, mean_with: withMean, mean_without: withoutMean,
    difference: withoutMean === null ? null : withMean - withoutMean, first_half: 1, second_half: null,
    needed_with: 0, needed_without: 0, mostly_days: 0, recalled_days: 0, confounding_note: null, your_suspicion: false, experiment: null,
  });
  await page.route("**/v1/insights/triggers", (route) => route.fulfill({ json: {
    ...base, worth_watching: [result("ACT-01", long, 10, 0), result("ACT-22", "A second comparison", 0.4, null)], no_clear_difference: [],
  } }));
  await page.setViewportSize({ width: 320, height: 690 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/insights/observations");
  const full = page.getByRole("article", { name: long });
  await expect(full.getByText("0.0", { exact: true })).toBeVisible();
  await expect.poll(() => full.locator(".journal-meter > span").evaluateAll((bars) => bars.map((bar) => (bar as HTMLElement).style.width))).toEqual(["100%", "0%"]);
  const partial = page.getByRole("article", { name: "A second comparison" });
  await expect(partial.getByText("No average")).toBeVisible();
  await expect(partial.locator(".journal-meter > span")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("a record count does not imply there is enough data for a comparison", async ({ context }) => {
  const c = await account(context);
  const base = (await c.api("GET", "/v1/insights/triggers")).body;
  await c.page.route("**/v1/insights/triggers", (route) => route.fulfill({ json: {
    ...base, progress: { confirmed_days: 16, confirmed_needed: 14 }, worth_watching: [], no_clear_difference: [],
  } }));
  await c.page.goto("/insights/observations");
  await expect(c.page.getByText("Not enough records to compare yet")).toBeVisible();
  await expect(c.page.getByText(/^16 confirmed days/)).toBeVisible();
  await expect(c.page.getByRole("region", { name: "Diary comparisons" })).toHaveCount(0);
});

test("the food comparison opens on a group with records, not on the first group in the list", async ({ context }) => {
  // Before 9 Dec 2026 it opened on the first group (Alcohol) even when Alcohol had no records at all.
  const c = await account(context);
  const base = (await c.api("GET", "/v1/insights/triggers")).body;
  const food = (id: string, label: string, withDays: number, withoutDays: number) => ({
    target: { id, kind: "food", label }, state: withDays + withoutDays ? "SPARSE" : "NO_ELIGIBLE_DATA", section: "not_enough_data",
    with_days: withDays, without_days: withoutDays, mean_with: null, mean_without: null, difference: null, first_half: null, second_half: null,
    needed_with: Math.max(0, 5 - withDays), needed_without: Math.max(0, 5 - withoutDays), mostly_days: 0, recalled_days: 0,
    confounding_note: null, conflict_dates: [], with_dates: [], without_dates: [], your_suspicion: false, experiment: null,
  });
  await c.page.route("**/v1/insights/triggers", (route) => route.fulfill({ json: {
    ...base, worth_watching: [], no_clear_difference: [], daily_food: [],
    not_enough_data: [food("TAG-12", "Alcohol", 0, 0), food("TAG-04", "Beans, peas and lentils", 1, 0), food("TAG-03", "Onion and garlic", 3, 2)],
  } }));
  await c.page.goto("/insights");
  const picker = c.page.getByRole("combobox", { name: "Food group" });
  await expect(picker).toHaveValue("TAG-03");
  await expect(c.page.getByRole("heading", { name: "Onion and garlic" })).toBeVisible();
  await expect(c.page.getByRole("button", { name: /^Days with it · 3 records/ })).toBeVisible(); // the Silver pair rows (choice 54)
  // Every group stays in the list, and the person's own choice wins.
  await expect(picker.getByRole("option")).toHaveText(["Alcohol", "Beans, peas and lentils", "Onion and garlic"]);
  await picker.selectOption("TAG-12");
  await expect(c.page.getByRole("heading", { name: "Alcohol" })).toBeVisible();
});
