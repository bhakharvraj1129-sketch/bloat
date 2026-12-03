import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";

// The chart system (owner, 28 Nov 2026: "master my app in charts and graphs and all patterns diagrams";
// DECISIONS.md choice 36). Charts show only what the server already works out, every chart has its
// numbers in text or a table twin, Hide charts hides them, and charts are Pro. LOCAL stack, synthetic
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
  test("Patterns and Your journey: balloons with and without, the halves check, the trend and coverage; Hide charts keeps the numbers", async ({ context }) => {
    test.setTimeout(120_000);
    const c = await account(context);
    for (let k = 14; k >= 1; k--) await logDay(c, addDays(c.today, -k), k % 2 ? 7 : 2, k % 2 === 1);

    // The observation has both groups. The original balloons and halves are available under evidence.
    await c.page.goto("/insights");
    const card = c.page.locator('[aria-roledescription="slide"]:not([aria-hidden="true"])').getByRole("article", { name: "Ate quickly", exact: true });
    await expect(card).toBeVisible({ timeout: 20000 });
    const groups = card.getByRole("list", { name: "Score by comparison group" });
    await expect(groups.getByText("7.0", { exact: true })).toBeVisible();
    await expect(groups.getByText("2.0", { exact: true })).toBeVisible();
    await card.getByText("View evidence", { exact: true }).click();
    await expect(card.getByRole("img", { name: /^Average Bloat Score 7\.0 on 7 days with it, 2\.0 on 7 days without\. Difference \+5\.0\.$/ })).toBeVisible();
    await expect(card.locator('[data-balloon="With it"]')).toContainText("7.0");
    await expect(card.locator('[data-balloon="Without"]')).toContainText("2.0");
    await expect(card.getByText("Same in both halves")).toBeVisible();

    await c.page.goto("/journey");
    await expect(c.page.getByRole("img", { name: /Weekly average Bloat Score/ })).toBeVisible({ timeout: 20000 });
    // The doughnut: three groups that never overlap and add up to the stated total, with the period named.
    const donut = c.page.getByRole("img", { name: /^Your finished days, .+ to .+: \d+ days\. Confirmed 14, Late review 0, No score yet \d+\.$/ });
    await expect(donut).toBeVisible();
    const [, total, none] = (await donut.getAttribute("aria-label"))!.match(/: (\d+) days\..*No score yet (\d+)\.$/)!;
    expect(14 + 0 + Number(none)).toBe(Number(total));
    // Worth watching as small balloon rows: the exact numbers in words beside the balloons.
    await expect(c.page.getByRole("list", { name: "Patterns worth watching" })).toContainText("7.0 on 7 days with, 2.0 on 7 days without");
    await c.page.getByRole("button", { name: "Show as a table" }).first().click();
    await expect(c.page.getByRole("table", { name: "Weekly average Bloat Score" })).toBeVisible();

    // Hide charts (You): the charts go, every number stays as text.
    expect((await c.api("PATCH", "/v1/me/profile", { hide_charts: true })).status).toBeLessThan(300);
    await c.page.goto("/insights");
    await expect(c.page.getByText(/Average 7\.0 on 7 days with, 2\.0 on 7 days without/)).toBeVisible({ timeout: 20000 });
    await expect(c.page.locator("[data-balloon]")).toHaveCount(0);
    await expect(c.page.getByText("Both halves point the same way.").first()).toBeVisible();
    await c.page.goto("/journey");
    await expect(c.page.getByText("Days tracked")).toBeVisible({ timeout: 20000 });
    await expect(c.page.getByRole("img", { name: /Weekly average Bloat Score/ })).toHaveCount(0);
    await expect(c.page.getByRole("img", { name: /^Your finished days/ })).toHaveCount(0);
    await expect(c.page.getByText(/^Of \d+ finished days: 14 confirmed, 0 late review, \d+ with no score yet/)).toBeVisible();
    await expect(c.page.getByText(/Weekly average Bloat Score: week of /)).toBeVisible();
    await expect(c.page.getByRole("list", { name: "Patterns worth watching" })).toContainText("7.0 on 7 days with, 2.0 on 7 days without");
  });

  test("History: the month calendar prints each day's number, rings today and marks a late review; the table twin and the chart's details work", async ({ context }) => {
    const c = await account(context);
    await logDay(c, addDays(c.today, -6), 6, true);
    await logDay(c, addDays(c.today, -5), 3, false, 3); // reviewed three days later: a late review
    await c.page.goto("/history");
    // One switch shows the chart or the calendar (approved 29 Nov 2026); the chart comes first.
    const view = c.page.getByRole("radiogroup", { name: "Show your days as" });
    await expect(view.getByRole("radio", { name: "Chart" })).toHaveAttribute("aria-checked", "true", { timeout: 20000 });
    await expect(c.page.getByRole("list", { name: /^Days in / })).toHaveCount(0);
    await view.getByRole("radio", { name: "Calendar" }).click();
    await expect(c.page.getByRole("img", { name: /^Daily Bloat Score for/ })).toHaveCount(0);
    const cal = c.page.getByRole("list", { name: /^Days in / });
    await expect(cal).toBeVisible({ timeout: 20000 });
    // Early in a month the two days can sit in the month before: step back once if needed.
    if (await cal.getByRole("link", { name: /: Bloat Score 6$/ }).count() === 0) await c.page.getByRole("button", { name: "Previous month" }).click();
    await expect(cal.getByRole("link", { name: /: Bloat Score 6$/ })).toHaveCount(1);
    const late = cal.getByRole("link", { name: /: Bloat Score 3, late review$/ });
    await expect(late).toHaveCount(1);
    await expect(late.locator("svg")).toHaveCount(1); // the small clock
    // The table twin: one tap away, a real table.
    const card = cal.locator("xpath=..");
    await card.getByRole("button", { name: "Show as a table" }).click();
    await expect(card.getByRole("table")).toContainText("Late review");
    await card.getByRole("button", { name: "Hide the table" }).click();
    await expect(card.getByRole("table")).toHaveCount(0);
    // The choice is kept for this tab: back from a day, the calendar is still shown.
    await cal.getByRole("link", { name: /: Bloat Score 6$/ }).click();
    await expect(c.page).toHaveURL(/\/day\//);
    await c.page.goBack();
    await expect(c.page.getByRole("list", { name: /^Days in / })).toBeVisible({ timeout: 20000 });
    await view.getByRole("radio", { name: "Chart" }).click();
    // The daily chart: pointing at a day shows its details card.
    const plot = c.page.getByRole("img", { name: /^Daily Bloat Score for/ });
    const marks = plot.locator("[data-day-dot]");
    await expect(marks).toHaveCount(2); // the two finished days; missing days draw no point
    await expect(plot.locator("[data-selected-dot]")).toHaveCount(1);
    await marks.first().hover();
    await expect(c.page.locator(".recharts-tooltip-wrapper")).toContainText("Confirmed");
    // The selected calendar day remains selected after visiting its diary and switching to Chart.
    await expect(c.page.getByRole("status").filter({ hasText: "Bloat Score 6" })).toBeVisible();
    // Next day moves the choice; tapping a point selects its recorded day.
    await c.page.getByRole("button", { name: "Next day" }).click();
    await expect(c.page.getByRole("status").filter({ hasText: "Bloat Score 3" })).toContainText("late review");
    await c.page.getByRole("button", { name: "Previous day" }).click();
    await marks.last().click();
    await expect(c.page.getByRole("status").filter({ hasText: "Bloat Score 3" })).toBeVisible();
    await expect(c.page.getByRole("link", { name: /^Open / })).toBeVisible();
    expect((await c.api("POST", `/v1/days/${c.today}/no-bloating-so-far`)).status).toBeLessThan(300);
    await c.page.reload();
    await expect(plot.locator(`[data-day-dot="${c.today}"][data-value="0"]`)).toHaveCount(1);
    await expect(plot.locator(`[data-day-dot="${addDays(c.today, -1)}"]`)).toHaveCount(0);
  });

  test("Day: the day at a glance draws the day's entries for Pro, and is not offered on Free", async ({ context, browser }) => {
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
    await expect(f.page.getByText("The day at a glance")).toHaveCount(0);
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
