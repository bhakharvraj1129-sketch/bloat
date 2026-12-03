import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";

// Balloons on Possible triggers (owner's choice from the design canvas, 29 Nov 2026). LOCAL stack, synthetic
// accounts only. The first test uses real records logged through the API with the test clock; the others feed
// the screen synthetic results (the server's own shapes) to check edge cases that are slow to build from days.

const HELP_VERSION = "nhs-bloating-2026-11-07";
const PASSWORD = "synthetic-password-1";
const MAX = 136; // BALLOON_MAX in src/lib/balloons.ts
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

/** Balloon widths on the page: each is the fixed square-root mapping of its printed average. */
async function balloonsMatchTheirAverages(page: Page, scope = page.locator("main")) {
  const rows = await scope.locator("[data-balloon]").evaluateAll((els) => els.map((e) => ({ avg: e.getAttribute("data-average"), w: e.getAttribute("data-width") })));
  expect(rows.length).toBeGreaterThan(1);
  for (const r of rows) {
    if (r.avg === "") continue;
    expect(Number(r.w)).toBeCloseTo(MAX * Math.sqrt(Math.min(10, Number(r.avg)) / 10), 1);
  }
  return rows;
}

const slide = (page: Page) => page.locator('[aria-roledescription="slide"]:not([aria-hidden="true"])');

test.describe("Balloons on Possible triggers", () => {
  test("real records: one card at a time, arrows, swipe, the list, the table, the grid on a computer, and Hide charts keeps every number", async ({ context, page: _unused }) => {
    test.setTimeout(180_000);
    const c = await account(context);
    // 16 finished days. Ate quickly (ACT-01) on 9, high scores; Talked a lot (ACT-02) on 8 of those 9; Walked after a meal (ACT-08) spread evenly.
    const a1 = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0];
    const a2 = [1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
    const a8 = [1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1];
    for (let k = 0; k < 16; k++) {
      const score = a1[k] ? 6 + (k % 3) : 1 + (k % 3);
      await logDay(c, addDays(c.today, -(16 - k)), score, { "ACT-01": !!a1[k], "ACT-02": !!a2[k], "ACT-08": !!a8[k] });
    }
    const t = (await c.api("GET", "/v1/insights/triggers")).body;
    const worth = t.worth_watching.map((i: any) => i.target.label);
    const quiet = t.no_clear_difference.map((i: any) => i.target.label);
    expect(worth.length + quiet.length).toBeGreaterThan(1);
    const deck = [...worth, ...quiet];

    const { page } = c;
    await page.goto("/insights");
    const carousel = page.getByRole("region", { name: "Possible triggers, one at a time" });
    await expect(carousel).toBeVisible({ timeout: 20000 });
    await expect(slide(page)).toHaveCount(1);
    await expect(slide(page)).toHaveAttribute("aria-label", `1 of ${deck.length}: ${deck[0]}`);
    // The first card shows both exact averages and the day counts from the server.
    const first = [...t.worth_watching, ...t.no_clear_difference][0];
    const scores = slide(page).getByRole("list", { name: "Score by comparison group" });
    await expect(scores.getByText(first.mean_with.toFixed(1), { exact: true })).toBeVisible();
    await expect(scores.getByText(`${first.with_days} days`, { exact: true })).toBeVisible();
    await slide(page).getByText("View evidence", { exact: true }).click();
    await expect(slide(page).getByRole("img", { name: new RegExp(`^Average Bloat Score ${first.mean_with.toFixed(1)} on ${first.with_days} days with it`) })).toBeVisible();
    await slide(page).getByText("View evidence", { exact: true }).click();
    await balloonsMatchTheirAverages(page);

    // "Usually with" appears only for the pair the server lists.
    for (const p of t.co_occurrence) {
      const card = page.locator(`article[aria-label="${p.a}"]`).first();
      await expect(card.getByText(new RegExp(`^Usually with ${p.b.charAt(0).toLowerCase()}${p.b.slice(1)} · ${p.both} days$`))).toBeAttached();
    }

    // Arrows and the position.
    await page.getByRole("button", { name: "Next item" }).click();
    await expect(slide(page)).toHaveAttribute("aria-label", `2 of ${deck.length}: ${deck[1]}`);
    await expect(page.getByText(`2 of ${deck.length}`, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Previous item" }).click();
    await expect(slide(page)).toHaveAttribute("aria-label", `1 of ${deck.length}: ${deck[0]}`);
    await expect(page.getByRole("button", { name: "Previous item" })).toBeDisabled();
    // Keyboard: the arrow keys move between cards; focus stays visible on the control.
    await page.getByRole("button", { name: "Next item" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(slide(page)).toHaveAttribute("aria-label", `2 of ${deck.length}: ${deck[1]}`);
    const outline = await page.getByRole("button", { name: "Next item" }).evaluate((e) => getComputedStyle(e).outlineStyle);
    expect(outline).not.toBe("none");
    await page.keyboard.press("ArrowLeft");
    await expect(slide(page)).toHaveAttribute("aria-label", `1 of ${deck.length}: ${deck[0]}`);

    // Touch: a sideways swipe moves to the next card; an up-and-down swipe scrolls the page and keeps the card.
    const cdp = await context.newCDPSession(page);
    // The card in the middle of the screen, clear of the floating tab bar, as a finger would find it.
    await slide(page).evaluate((e) => e.scrollIntoView({ block: "center" }));
    // Let the last move finish (180ms) before measuring where the card is.
    await expect.poll(async () => (await slide(page).boundingBox())!.x).toBeGreaterThanOrEqual(0);
    const box = (await slide(page).boundingBox())!;
    const touch = async (from: [number, number], to: [number, number]) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from[0], y: from[1] }] });
      // A finger moves over about 200ms, one step per screen refresh (an instant jump is not a swipe).
      for (let s = 1; s <= 12; s++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from[0] + ((to[0] - from[0]) * s) / 12, y: from[1] + ((to[1] - from[1]) * s) / 12 }] });
        await page.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const mid: [number, number] = [box.x + box.width / 2, box.y + 120];
    await touch(mid, [mid[0] - box.width * 0.6, mid[1]]);
    await expect(slide(page)).toHaveAttribute("aria-label", `2 of ${deck.length}: ${deck[1]}`);
    await expect.poll(async () => (await slide(page).boundingBox())!.x).toBeGreaterThanOrEqual(0);
    const before = await page.evaluate(() => scrollY);
    await touch([mid[0], mid[1] + 200], [mid[0], mid[1] - 100]);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
    await expect(slide(page)).toHaveAttribute("aria-label", `2 of ${deck.length}: ${deck[1]}`);

    // The list picks a card (and says which one is showing).
    const last = deck[deck.length - 1];
    await page.getByRole("button", { name: new RegExp(`^${last}: average .* Show this card\\.$`) }).click();
    await expect(slide(page)).toHaveAttribute("aria-label", `${deck.length} of ${deck.length}: ${last}`);
    await expect(page.getByRole("button", { name: new RegExp(`^${last}: average`) })).toHaveAttribute("aria-current", "true");

    // The table twin has every item and its exact numbers.
    await page.getByRole("button", { name: "Show as a table" }).click();
    const table = page.getByRole("table", { name: "Average Bloat Score with and without each item" });
    await expect(table.getByRole("row")).toHaveCount(deck.length + 1);
    await expect(table.getByRole("rowheader", { name: deck[0] })).toBeVisible();

    // A computer: every card at once, no deck.
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(carousel).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Worth watching", exact: true })).toBeVisible();
    for (const label of worth) await expect(page.locator(`article[aria-label="${label}"]`)).toBeVisible();
    await balloonsMatchTheirAverages(page);
    await page.setViewportSize({ width: 412, height: 915 });

    // Hide charts: no balloons, the same numbers as text.
    expect((await c.api("PATCH", "/v1/me/profile", { hide_charts: true })).status).toBeLessThan(300);
    await page.goto("/insights");
    await expect(page.getByText("Charts are hidden in You. Every number is still here.")).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(new RegExp(`Average ${first.mean_with.toFixed(1)} on ${first.with_days} days with, ${first.mean_without.toFixed(1)} on ${first.without_days} days without`))).toBeVisible();
    await expect(page.locator("[data-balloon]")).toHaveCount(0);
  });

  test("a Free account sees the Pro screen and no balloon or result", async ({ context }) => {
    const c = await account(context, false);
    await c.page.goto("/insights");
    await expect(c.page.getByRole("status").filter({ hasText: "This is part of Bloat Buddy Pro." })).toBeVisible({ timeout: 20000 });
    await expect(c.page.locator("[data-balloon]")).toHaveCount(0);
    expect((await c.api("GET", "/v1/insights/triggers")).status).toBe(403);
  });

  test("edge cases from synthetic results: zero, ten, equal and fractional averages, small balloons, every halves result", async ({ context }) => {
    const c = await account(context);
    const base = (await c.api("GET", "/v1/insights/triggers")).body;
    const cmp = (id: string, label: string, w: number, o: number, h1: number | null, h2: number | null, extra: object = {}) => ({
      target: { id, kind: "habit", label }, state: "DESCRIPTIVE_COMPARISON", with_days: 7, without_days: 9, mean_with: w, mean_without: o,
      difference: Math.round((w - o) * 10) / 10, first_half: h1, second_half: h2, needed_with: 0, needed_without: 0, mostly_days: 0, recalled_days: 0,
      confounding_note: null, your_suspicion: false, experiment: null, ...extra,
    });
    const fixture = {
      ...base, progress: { confirmed_days: 16, confirmed_needed: 14 },
      worth_watching: [cmp("ACT-01", "Ate quickly", 10, 0, 9.8, 10.2), cmp("ACT-22", "Alcohol", 6.4, 2.4, 3.9, 4.1)],
      no_clear_difference: [cmp("ACT-08", "Walked after a meal", 4.3, 4.3, 0, 0), cmp("ACT-24", "Tea or coffee", 0.4, 1.0, null, -0.4), cmp("ACT-02", "Talked a lot while eating", 4.3, 4.0, 0, 0.6)],
      co_occurrence: [],
    };
    await c.page.route("**/v1/insights/triggers", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(fixture) }));
    await c.page.goto("/insights");
    await expect(c.page.getByRole("region", { name: "Possible triggers, one at a time" })).toBeVisible({ timeout: 20000 });
    const rows = await balloonsMatchTheirAverages(c.page);
    const widthOf = (avg: string) => rows.filter((r) => r.avg === avg).map((r) => Number(r.w));
    expect(widthOf("10")[0]).toBeCloseTo(MAX, 1); // the widest balloon
    expect(widthOf("0")[0]).toBe(0); // zero has no area...
    const ten = c.page.locator('article[aria-label="Ate quickly"]');
    await expect(ten.getByRole("list", { name: "Score by comparison group" }).getByText("0.0", { exact: true })).toBeVisible();
    await ten.getByText("View evidence", { exact: true }).click();
    await expect(ten.locator('[data-average="0"]').getByText("0.0", { exact: true })).toBeVisible(); // ...and is labelled
    // Equal averages are equal balloons, on the same card and across cards.
    expect(new Set(widthOf("4.3")).size).toBe(1);
    // Small averages keep their true size; the number sits above the balloon.
    const small = c.page.locator('article[aria-label="Tea or coffee"] [data-average="0.4"]');
    await expect(small.getByText("0.4", { exact: true })).toBeAttached();
    expect(Number(await small.getAttribute("data-width"))).toBeLessThan(56);
    // Every halves result says what it is.
    await expect(c.page.locator('article[aria-label="Alcohol"]').getByText("Same in both halves")).toBeAttached();
    await expect(c.page.locator('article[aria-label="Walked after a meal"]').getByText("No difference in either half")).toBeAttached();
    await expect(c.page.locator('article[aria-label="Tea or coffee"]').getByText("One half is short of days")).toBeAttached();
    await expect(c.page.locator('article[aria-label="Talked a lot while eating"]').getByText("No difference in one half")).toBeAttached();
  });

  test("before anything is compared: 16 confirmed days is shown as days, never as a promised comparison", async ({ context }) => {
    const c = await account(context);
    const base = (await c.api("GET", "/v1/insights/triggers")).body;
    await c.page.route("**/v1/insights/triggers", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ...base, progress: { confirmed_days: 16, confirmed_needed: 14 }, worth_watching: [], no_clear_difference: [] }) }));
    await c.page.goto("/insights");
    await expect(c.page.getByRole("img", { name: "16 confirmed days" })).toBeVisible({ timeout: 20000 });
    await expect(c.page.getByText(/Each item still needs 7 confirmed days with it and 7 without/)).toBeVisible();
  });

  test("reduce motion: a new card is in place at once", async ({ context }) => {
    const c = await account(context);
    const base = (await c.api("GET", "/v1/insights/triggers")).body;
    const cmp = (id: string, label: string, w: number, o: number) => ({ target: { id, kind: "habit", label }, state: "DESCRIPTIVE_COMPARISON", with_days: 7, without_days: 7, mean_with: w, mean_without: o, difference: Math.round((w - o) * 10) / 10, first_half: 1, second_half: 1, needed_with: 0, needed_without: 0, mostly_days: 0, recalled_days: 0, confounding_note: null, your_suspicion: false, experiment: null });
    await c.page.route("**/v1/insights/triggers", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ...base, worth_watching: [cmp("ACT-01", "Ate quickly", 6, 3), cmp("ACT-02", "Talked a lot while eating", 5, 3)], no_clear_difference: [], co_occurrence: [] }) }));
    await c.page.emulateMedia({ reducedMotion: "reduce" });
    await c.page.goto("/insights");
    await expect(slide(c.page)).toBeVisible({ timeout: 20000 });
    const track = c.page.locator('[aria-roledescription="carousel"] [aria-roledescription="slide"]').first().locator("..");
    await c.page.getByRole("button", { name: "Next item" }).click();
    const width = (await slide(c.page).boundingBox())!.width;
    const x = await track.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41);
    expect(x).toBeCloseTo(-(width + 12), 0);
  });
});
