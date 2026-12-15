import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";

// The chart system (owner, 28 Nov 2026: "master my app in charts and graphs and all patterns diagrams";
// DECISIONS.md choice 36). Charts show only what the server already works out, every chart has its
// numbers in text or a table twin. LOCAL stack, synthetic
// accounts only; past days are logged through the real API with the test clock.

const HELP_VERSION = "nhs-bloating-2026-11-07";
const PASSWORD = "synthetic-password-1";
type Api = (method: string, url: string, body?: unknown, at?: string) => Promise<{ status: number; body: any }>;
type Ctx = { page: Page; api: Api; email: string; today: string };

const sql = (q: string) => execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-tAc", q], { encoding: "utf8" }).trim();
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const atNY = (date: string, time: string) => new Date(`${date}T${time}:00-05:00`).toISOString();

async function account(context: BrowserContext, pro = true): Promise<Ctx> {
  const page = await context.newPage();
  await page.goto("/");
  const email = `charts-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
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
    answers: [], medicines: [], followed: ["ACT-01"],
  })).status).toBe(201);
  if (pro) expect((await api("POST", "/v1/billing/mock-purchase", { interval: "three_month" })).status).toBe(200);
  sql(`update public.profiles set created_at = now() - interval '30 days' where user_id = (select id from auth.users where email = '${email}')`);
  const today = (await api("GET", "/v1/me/state")).body.today.date as string;
  return { page, api, email, today };
}

/** One finished day: bloating with a strength, the habit answered, and the next morning's review. */
async function logDay(c: Ctx, date: string, score: number, ateQuickly: boolean, reviewDaysLater = 1) {
  const evening = atNY(date, "23:30");
  const s = await c.api("POST", "/v1/episodes", { strength: score, started: { mode: "exact", local: `${date}T13:10`, zone: "America/New_York" } }, evening);
  expect(s.status, JSON.stringify(s.body)).toBe(201);
  expect((await c.api("POST", `/v1/episodes/${s.body.episode.id}/end`, { ended: { mode: "exact", local: `${date}T14:40`, zone: "America/New_York" } }, evening)).status).toBe(200);
  const r = await c.api("PUT", `/v1/days/${date}/review`, { worst: score, whole_day: "yes", food_coverage: "all", habits: { "ACT-01": ateQuickly ? "yes" : "no" } }, atNY(addDays(date, reviewDaysLater), "08:00"));
  expect(r.status, JSON.stringify(r.body)).toBe(200);
}

test.describe("charts", () => {
  test("Patterns and Your journey: comparisons with and without, the halves check, the trend and coverage; legacy chart preference leaves the charts visible", async ({ context }) => {
    test.setTimeout(120_000);
    const c = await account(context);
    for (let k = 14; k >= 1; k--) await logDay(c, addDays(c.today, -k), k % 2 ? 7 : 2, k % 2 === 1);

    // Group counts and values remain visible while supporting details stay folded.
    await c.page.goto("/insights/observations");
    const card = c.page.getByRole("article", { name: "Ate quickly", exact: true });
    await expect(card).toBeVisible({ timeout: 20000 });
    const groups = card.getByRole("list", { name: "Score by comparison group" });
    await expect(groups.getByText("7.0", { exact: true })).toBeVisible();
    await expect(groups.getByText("2.0", { exact: true })).toBeVisible();
    await card.getByText("View details", { exact: true }).click();
    await expect(card.getByText(/Both halves point the same way/)).toBeVisible();
    await expect(groups.getByRole("listitem").filter({ hasText: "7.0" })).toContainText("7 days");
    await expect(groups.getByRole("listitem").filter({ hasText: "2.0" })).toContainText("7 days");

    await c.page.goto("/journey");
    await expect(c.page.getByRole("img", { name: /^Weekly average Bloat Score/ })).toBeVisible({ timeout: 20000 });
    // Silver (choice 54): the doughnut became comparison bars. Three groups that never overlap and add up to the
    // stated total, each with its numbers in words.
    const ended = c.page.getByRole("region", { name: "How your finished days ended" });
    await expect(ended.getByRole("img", { name: /^Confirmed: 14 of \d+ finished days$/ })).toBeVisible();
    await expect(ended.getByRole("img", { name: /^Late review: 0 of \d+ finished days$/ })).toBeVisible();
    const total = Number((await ended.getByRole("img", { name: /^Confirmed:/ }).getAttribute("aria-label"))!.match(/ of (\d+) /)![1]);
    const none = Number((await ended.getByRole("img", { name: /^No score yet:/ }).getAttribute("aria-label"))!.match(/: (\d+) of /)![1]);
    expect(14 + 0 + none).toBe(total);
    // Worth watching as comparison bars: the exact numbers in words beside each bar.
    const watch = c.page.getByRole("region", { name: "Ate quickly" });
    await expect(watch.getByRole("img", { name: "Days with Ate quickly, 7 days, average score 7 out of 10" })).toBeVisible();
    await expect(watch.getByRole("img", { name: "Days without Ate quickly, 7 days, average score 2 out of 10" })).toBeVisible();
    await expect(watch).toContainText("7 days with");
    await c.page.getByRole("button", { name: "Show as a table" }).first().click();
    await expect(c.page.getByRole("table", { name: "Weekly average Bloat Score" })).toBeVisible();

    // A previously saved preference no longer suppresses charts.
    expect((await c.api("PATCH", "/v1/me/profile", { hide_charts: true })).status).toBeLessThan(300);
    await c.page.goto("/insights/observations");
    await expect(groups.getByText("7.0", { exact: true })).toBeVisible({ timeout: 20000 });
    await expect(groups.getByText("2.0", { exact: true })).toBeVisible();
    await expect(c.page.locator(".journal-meter").first()).toBeVisible();
    await c.page.goto("/journey");
    await expect(c.page.getByText("Days tracked")).toBeVisible({ timeout: 20000 });
    await expect(c.page.getByRole("img", { name: /^Weekly average Bloat Score/ })).toBeVisible();
    await expect(c.page.getByRole("region", { name: "How your finished days ended" })).toBeVisible();
    await expect(watch.getByRole("img", { name: "Days with Ate quickly, 7 days, average score 7 out of 10" })).toBeVisible();
  });

  test("History: keyboard selection keeps a recorded zero distinct from a gap", async ({ context }) => {
    const c = await account(context);
    const date = addDays(c.today, -2);
    expect((await c.api("PUT", `/v1/days/${date}/review`, { worst: 0, whole_day: "yes", food_coverage: "all" }, atNY(addDays(date, 1), "08:00"))).status).toBe(200);
    await c.page.goto("/history");
    // Silver (choice 54): the reference's bar chart, one focusable bar per day.
    const plot = c.page.getByRole("group", { name: "Daily Bloat Score" });
    await expect(plot).toBeVisible({ timeout: 20000 });
    const day = (d: string) => plot.locator(`g[data-date="${d}"]`);
    // A recorded zero has its bar (of no height) and a printed 0; the day after, with nothing logged, has no bar and a dash.
    await expect(plot.locator(`rect[data-day="${date}"]`)).toHaveCount(1);
    await expect(day(date).locator(".s-printed")).toHaveText("0");
    await expect(plot.locator(`rect[data-day="${addDays(date, 1)}"]`)).toHaveCount(0);
    await expect(day(addDays(date, 1)).locator(".s-printed")).toHaveText("–");
    // Keyboard: today's bar takes Tab, the arrows move the selection, and the status line under the chart follows.
    const status = c.page.locator(".s-daystatus");
    await day(c.today).focus();
    await c.page.keyboard.press("ArrowLeft");
    await expect(day(addDays(date, 1))).toBeFocused();
    await expect(day(addDays(date, 1))).toHaveAttribute("aria-pressed", "true");
    await expect(day(addDays(date, 1))).not.toHaveAttribute("aria-label", /out of 10/);
    await expect(status.locator("b")).toHaveText("–");
    await c.page.keyboard.press("ArrowLeft");
    await expect(day(date)).toBeFocused();
    await expect(day(date)).toHaveAttribute("aria-label", /· 0 out of 10 · /);
    await expect(status.locator("b")).toHaveText("0");
    // The month keeps the same distinction.
    await c.page.getByRole("radio", { name: "Month" }).click();
    await expect(plot.locator(`rect[data-day="${date}"]`)).toHaveCount(1);
    await expect(plot.locator(`rect[data-day="${addDays(date, 1)}"]`)).toHaveCount(0);
    await c.page.getByText("Show as a table", { exact: true }).click();
    const table = c.page.getByRole("table", { name: "Daily Bloat Scores" });
    await expect(table.getByRole("row").filter({ hasText: "No score" }).first()).toBeVisible();
    await expect(c.page.getByRole("table", { name: "Daily Bloat Scores" })).toBeVisible();
  });

  test("Day: the day at a glance draws the day's entries for Free and Pro", async ({ context, browser }) => {
    const c = await account(context);
    const y = addDays(c.today, -1);
    await logDay(c, y, 5, true);
    expect((await c.api("POST", "/v1/meals", { save_key: crypto.randomUUID(), dish_text: "Sample lunch", eaten: { mode: "exact", local: `${y}T12:30`, zone: "America/New_York" } }, atNY(y, "23:00"))).status).toBe(201);
    await c.page.goto(`/day/${y}`);
    const glance = c.page.getByRole("img", { name: /^The day from midnight to midnight: Bloating 1, Meals 1/ });
    await expect(glance).toBeVisible({ timeout: 20000 });
    await c.page.getByRole("region", { name: "The day at a glance" }).getByRole("button", { name: "Show as a table" }).click();
    await expect(c.page.getByRole("table", { name: "This day's entries in time order" })).toContainText("Sample lunch");

    const freeCtx = await browser.newContext();
    const f = await account(freeCtx, false);
    await logDay(f, y, 5, true);
    await f.page.goto(`/day/${y}`);
    await expect(f.page.getByRole("heading", { name: "Bloating", exact: true })).toBeVisible({ timeout: 20000 });
    await expect(f.page.getByRole("region", { name: "The day at a glance" })).toBeVisible();
    await freeCtx.close();
  });

  test("How it works: the comparison diagram's sample numbers are exact", async ({ page }) => {
    await page.goto("/how-bloat-works");
    const fig = page.getByRole("figure").filter({ hasText: "How a comparison works" });
    await expect(fig).toBeVisible();
    await expect(fig.getByRole("list", { name: "14 sample days" }).getByRole("listitem")).toHaveCount(14);
    await expect(fig).toContainText("6.0 − 3.0 = +3.0");
    await expect(fig).toContainText("First half +3.0 · second half +3.0");
    await expect(fig).toContainText("not proof that the habit caused anything");
  });
});

// The day picture is drawn to real time (review of 28 Nov 2026, finding 4): a day can have 23 or 25
// hours when the clocks change, and a record's marks must sit where its instants fall within the
// day's real start and end. Times in an hour that happened twice say which one they were.
type Geom = { track: { x: number; w: number }; bars: Array<{ x: number; w: number }>; dots: number[] };
const geom = (page: Page) => page.evaluate((): Geom => {
  const bars = [...document.querySelectorAll<HTMLElement>('[title^="Bloating from"]')];
  const track = bars[0]!.offsetParent!.getBoundingClientRect();
  return {
    track: { x: track.x, w: track.width },
    bars: bars.map((b) => { const r = b.getBoundingClientRect(); return { x: r.x, w: r.width }; }),
    dots: [...document.querySelectorAll<HTMLElement>('[title^="Strength"]')].map((d) => { const r = d.getBoundingClientRect(); return r.x + r.width / 2; }),
  };
});
const NYZ = "America/New_York";
const local = (when: string, offset_min?: number) => ({ mode: "exact", local: when, zone: NYZ, ...(offset_min === undefined ? {} : { offset_min }) });

test.describe("day picture across clock changes", () => {
  test("autumn: a 20-minute record in the repeated hour (01:50 before, 01:10 after the change) runs forwards, its reading sits inside it, and the times say which hour", async ({ context }) => {
    const c = await account(context);
    const s = await c.api("POST", "/v1/episodes", { strength: 5, started: local("2026-11-01T01:50", -240) }, "2026-11-01T05:51:00Z");
    expect(s.status, JSON.stringify(s.body)).toBe(201);
    expect(s.body.episode.started_at).toBe("2026-11-01T05:50:00.000Z");
    expect((await c.api("POST", `/v1/episodes/${s.body.episode.id}/samples`, { strength: 7 }, "2026-11-01T06:05:00Z")).status).toBe(201);
    const e = await c.api("POST", `/v1/episodes/${s.body.episode.id}/end`, { ended: local("2026-11-01T01:10", -300) }, "2026-11-01T06:15:00Z");
    expect(e.status, JSON.stringify(e.body)).toBe(200);
    await c.page.goto("/day/2026-11-01");
    await expect(c.page.getByRole("img", { name: /^The day from midnight to midnight/ })).toBeVisible({ timeout: 20000 });
    const g = await geom(c.page);
    const bar = g.bars[0]!;
    // Real position: 1 h 50 min after midnight in a 25-hour day.
    expect((bar.x - g.track.x) / g.track.w).toBeCloseTo(110 / 1500, 2);
    expect(g.dots.length).toBeGreaterThan(0);
    for (const d of g.dots) {
      expect(d, "a reading sits inside its record").toBeGreaterThanOrEqual(bar.x - 1);
      expect(d, "a reading sits inside its record").toBeLessThanOrEqual(bar.x + bar.w + 1);
    }
    await expect(c.page.getByText("The clocks went back this day")).toBeVisible();
    const glance = c.page.getByRole("region", { name: "The day at a glance" });
    await glance.getByRole("button", { name: "Show as a table" }).click();
    const table = glance.getByRole("table");
    await expect(table).toContainText("1:50 am (before the clocks went back)");
    await expect(table).toContainText("ended 1:10 am (after the clocks went back)");
    await expect(table).toContainText("1:05 am (after the clocks went back)");
  });

  test("spring: a record from 01:30 to 03:30 on the 23-hour day lasted one hour and is drawn one hour long", async ({ context }) => {
    const c = await account(context);
    const s = await c.api("POST", "/v1/episodes", { strength: 5, started: local("2026-03-08T01:30") }, "2026-03-08T06:31:00Z");
    expect(s.status, JSON.stringify(s.body)).toBe(201);
    expect((await c.api("POST", `/v1/episodes/${s.body.episode.id}/end`, { ended: local("2026-03-08T03:30") }, "2026-03-08T07:31:00Z")).status).toBe(200);
    await c.page.goto("/day/2026-03-08");
    await expect(c.page.getByRole("img", { name: /^The day from midnight to midnight/ })).toBeVisible({ timeout: 20000 });
    const g = await geom(c.page);
    expect(g.bars[0]!.w / g.track.w).toBeCloseTo(60 / (23 * 60), 2);
    expect((g.bars[0]!.x - g.track.x) / g.track.w).toBeCloseTo(90 / (23 * 60), 2);
    await expect(c.page.getByText("The clocks went forward this day")).toBeVisible();
  });

  test("a record from Monday night to Wednesday morning: Tuesday lists it with both dates and draws it across the whole day; Monday draws it to the end of the day", async ({ context }) => {
    const c = await account(context);
    const s = await c.api("POST", "/v1/episodes", { strength: 5, started: local("2026-11-09T22:00") }, "2026-11-10T03:01:00Z");
    expect(s.status, JSON.stringify(s.body)).toBe(201);
    expect((await c.api("POST", `/v1/episodes/${s.body.episode.id}/end`, { ended: local("2026-11-11T02:00") }, "2026-11-11T07:01:00Z")).status).toBe(200);
    await c.page.goto("/day/2026-11-10");
    await expect(c.page.getByText("Mon Nov 9, 10:00 pm – Wed Nov 11, 2:00 am")).toBeVisible({ timeout: 20000 });
    await expect(c.page.getByRole("img", { name: /^The day from midnight to midnight: Bloating 1/ })).toBeVisible();
    let g = await geom(c.page);
    expect((g.bars[0]!.x - g.track.x) / g.track.w).toBeCloseTo(0, 2);
    expect(g.bars[0]!.w / g.track.w).toBeCloseTo(1, 2);
    await expect(c.page.getByText(/clocks went/)).toHaveCount(0);
    await c.page.goto("/day/2026-11-09");
    await expect(c.page.getByText("10:00 pm – Wed Nov 11, 2:00 am")).toBeVisible({ timeout: 20000 });
    await expect(c.page.getByRole("img", { name: /^The day from midnight to midnight: Bloating 1/ })).toBeVisible();
    g = await geom(c.page);
    expect((g.bars[0]!.x - g.track.x) / g.track.w).toBeCloseTo(22 / 24, 2);
    expect((g.bars[0]!.x + g.bars[0]!.w - g.track.x) / g.track.w).toBeCloseTo(1, 2);
  });
});
