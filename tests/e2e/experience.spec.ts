import { expect, test, type BrowserContext, type Page } from "@playwright/test";

// The integrated app-experience candidate (owner's request of 29 Nov 2026): Reduce motion in You, themes
// and their first paint, the once-per-visit logo reveal, the bottom bar at 200% zoom, the update notice,
// the offline line, the install card and the weekly report's dates. LOCAL stack, synthetic accounts only.

const HELP_VERSION = "nhs-bloating-2026-11-07";

async function account(context: BrowserContext, opts: { country?: "US" | "IN"; pro?: boolean } = {}): Promise<Page> {
  const page = await context.newPage();
  await page.goto("/");
  const email = `experience-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  expect((await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } })).ok()).toBe(true);
  const country = opts.country ?? "US";
  const commit = await page.request.post("/v1/onboarding/commit", {
    headers: { "idempotency-key": crypto.randomUUID() },
    data: {
      age_18_or_older: "yes", country, time_zone: country === "IN" ? "Asia/Kolkata" : "America/New_York", units: country === "US" ? "us" : "metric",
      help: { viewed_at: new Date().toISOString(), page_version: HELP_VERSION }, consents: ["terms_privacy", "health_data", "wellness_ack"],
      answers: [], medicines: [], followed: [],
    },
  });
  expect(commit.status()).toBe(201);
  if (opts.pro) expect((await page.request.post("/v1/billing/mock-purchase", { headers: { "idempotency-key": crypto.randomUUID() }, data: { interval: "three_month" } })).status()).toBe(200);
  return page;
}

const animationOf = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).animationName);

test.describe("app experience", () => {
  test.use({ reducedMotion: "no-preference" });

  test("Reduce motion in You turns animation off on this device, survives a reload, and can be turned back on", async ({ context }) => {
    const page = await account(context);
    await page.goto("/me");
    const box = page.getByRole("checkbox", { name: "Reduce motion" });
    await expect(box).not.toBeChecked({ timeout: 20000 });
    await expect(page.getByText("Turns off animations in Bloat Buddy on this device. Nothing else changes.")).toBeVisible();
    // The active tab's pill animates while motion is allowed.
    expect(await animationOf(page, ".tab-pill")).not.toBe("none");
    await box.check();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "How are you feeling?" })).toBeVisible({ timeout: 20000 });
    expect(await animationOf(page, ".tab-pill")).toBe("none");
    // Set before the first paint: the attribute is there as soon as the document is parsed.
    await page.reload({ waitUntil: "domcontentloaded" });
    expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBe("reduce");
    await page.goto("/me");
    await page.getByRole("checkbox", { name: "Reduce motion" }).uncheck();
    await expect(page.locator("html")).not.toHaveAttribute("data-motion", "reduce");
    expect(await page.evaluate(() => localStorage.getItem("bb-motion"))).toBeNull();
  });

  test("the device's own Reduce motion keeps animation off whatever the app setting says", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await account(context);
    await page.goto("/me");
    await expect(page.getByText("Your device is set to reduce motion, so animations are already off.")).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole("checkbox", { name: "Reduce motion" })).not.toBeChecked();
    expect(await animationOf(page, ".tab-pill")).toBe("none");
    await context.close();
  });

  test("themes: Dark is applied before the first paint and kept; Same as device follows the device; blocked storage still works", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await account(context);
    await page.goto("/me");
    await page.getByRole("radio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload({ waitUntil: "domcontentloaded" });
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
    await page.getByRole("radio", { name: "Same as device" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
    const ground = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const light = await ground();
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(ground).not.toBe(light);
    await context.close();

    // A private window that refuses storage: the page still opens and the theme still changes for the visit.
    const locked = await browser.newContext({ colorScheme: "light" });
    const p2 = await account(locked);
    await p2.addInitScript(() => {
      const no = () => { throw new DOMException("blocked", "SecurityError"); };
      Object.defineProperty(window, "localStorage", { get: no });
      Object.defineProperty(window, "sessionStorage", { get: no });
    });
    const errors: string[] = [];
    p2.on("pageerror", (e) => errors.push(e.message));
    await p2.goto("/me");
    await p2.getByRole("radio", { name: "Dark" }).click({ timeout: 20000 });
    await expect(p2.locator("html")).toHaveAttribute("data-theme", "dark");
    await p2.getByRole("checkbox", { name: "Reduce motion" }).check();
    await expect(p2.locator("html")).toHaveAttribute("data-motion", "reduce");
    expect(errors).toEqual([]);
    await locked.close();
  });

  test("opening: the logo reveal plays on the first screen of a visit only, never on later screens or a reload", async ({ context }) => {
    const page = await account(context); // its first page (the start page) used up this tab's reveal
    expect(await page.evaluate(() => sessionStorage.getItem("bb-opened"))).toBe("1");
    await page.goto("/today", { waitUntil: "domcontentloaded" });
    expect(await page.evaluate(() => document.documentElement.dataset.opening)).toBeUndefined();

    const fresh = await context.newPage(); // a new tab is a new visit
    await fresh.goto("/today", { waitUntil: "domcontentloaded" });
    expect(await fresh.evaluate(() => document.documentElement.dataset.opening)).toBe("1");
    // Content is not held back: Today's own content appears while (or before) the reveal runs.
    await expect(fresh.getByRole("heading", { name: "Today", level: 1 })).toBeVisible();
    expect(await animationOf(fresh, ".logo-tile")).toBe("logo-tile");
    // It ends by itself and does not come back on the next screen.
    await expect.poll(() => fresh.evaluate(() => document.documentElement.dataset.opening ?? null), { timeout: 3000 }).toBeNull();
    await fresh.getByRole("link", { name: "History" }).first().click();
    await expect(fresh).toHaveURL(/\/history/);
    expect(await fresh.evaluate(() => document.documentElement.dataset.opening ?? null)).toBeNull();
    await fresh.reload({ waitUntil: "domcontentloaded" });
    expect(await fresh.evaluate(() => document.documentElement.dataset.opening ?? null)).toBeNull();
  });

  test("bottom bar at 200% zoom (195 px): every tab keeps its name, only the current one shows its word, nothing overlaps", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 195, height: 422 }, isMobile: true, hasTouch: true });
    const page = await account(context);
    await page.goto("/today");
    const bar = page.getByRole("navigation", { name: "Main" });
    await expect(bar).toBeVisible({ timeout: 20000 });
    for (const name of ["Today", "History", "Patterns", "You", "Log bloating"]) await expect(bar.getByRole("link", { name })).toBeVisible();
    const boxes = await bar.getByRole("link").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width, h: r.height }; }));
    for (const b of boxes) { expect(b.w).toBeGreaterThanOrEqual(24); expect(b.h).toBeGreaterThanOrEqual(44); }
    for (let i = 1; i < boxes.length; i++) expect(boxes[i]!.l).toBeGreaterThanOrEqual(boxes[i - 1]!.r - 1);
    // Visible words: only "Today".
    const visibleWords = await bar.locator("a span.whitespace-nowrap").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 1).map((e) => e.textContent));
    expect(visibleWords).toEqual(["Today"]);
    expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= innerWidth + 1)).toBe(true);
    await context.close();
  });

  test("200% zoom on a phone (195 px, no phone emulation, which would widen the page to fit): no screen is wider than the screen", async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({ viewport: { width: 195, height: 422 } });
    const page = await account(context, { pro: true });
    const day = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
    const at = (date: string, time: string) => new Date(`${date}T${time}:00-05:00`).toISOString();
    for (const n of [3, 2]) {
      const d = day(n);
      const ep = await page.request.post("/v1/episodes", { headers: { "idempotency-key": crypto.randomUUID(), "x-bloat-test-now": at(d, "23:30") }, data: { strength: 5 + n, started: { mode: "exact", local: `${d}T13:10`, zone: "America/New_York" } } });
      expect(ep.status()).toBe(201);
      const id = (await ep.json()).episode.id;
      expect((await page.request.post(`/v1/episodes/${id}/end`, { headers: { "idempotency-key": crypto.randomUUID(), "x-bloat-test-now": at(d, "23:30") }, data: { ended: { mode: "exact", local: `${d}T14:40`, zone: "America/New_York" } } })).status()).toBe(200);
      await page.request.put(`/v1/days/${d}/review`, { headers: { "idempotency-key": crypto.randomUUID(), "x-bloat-test-now": at(day(n - 1), "08:00") }, data: { worst: 5 + n, whole_day: "yes", food_coverage: "all", habits: {} } });
    }
    const wide: string[] = [];
    for (const [path, view] of [["/today"], ["/history"], ["/history", "Calendar"], ["/insights"], ["/journey"], ["/report"], ["/me"], ["/doctor"], [`/day/${day(2)}`]] as const) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 20000 });
      if (view) await page.getByRole("radio", { name: view }).click();
      const [sw, w] = await page.evaluate(() => [document.scrollingElement!.scrollWidth, document.documentElement.clientWidth]);
      if (sw > w + 1) wide.push(`${path}${view ? ` (${view})` : ""}: ${sw} > ${w}`);
    }
    expect(wide).toEqual([]);
    await context.close();
  });

  test("a newer build is offered once as a reload, never while something is unsaved, and never reloads by itself", async ({ context }) => {
    const page = await account(context);
    await page.route("**/v1/version", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ build: "newer-build" }) }));
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "How are you feeling?" })).toBeVisible({ timeout: 20000 });
    // Open a sheet first: the notice must wait while it is open.
    await page.getByRole("button", { name: "I feel bloated" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await page.waitForTimeout(800);
    await expect(page.getByText("A newer version of Bloat Buddy is ready.")).toHaveCount(0);
    await page.keyboard.press("Escape");
    const discard = page.getByRole("button", { name: "Close without saving" });
    if (await discard.isVisible().catch(() => false)) await discard.click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    // Once nothing is open, the waiting notice appears (it is re-checked every few seconds).
    await expect(page.getByText("A newer version of Bloat Buddy is ready.")).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("button", { name: "Reload" })).toBeVisible();
    // It never reloads on its own.
    const marker = await page.evaluate(() => { (window as unknown as { __stay: number }).__stay = 1; return 1; });
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => (window as unknown as { __stay?: number }).__stay)).toBe(marker);
  });

  test("offline: a quiet line says saving needs a connection, and Back online when it returns", async ({ context }) => {
    const page = await account(context);
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "How are you feeling?" })).toBeVisible({ timeout: 20000 });
    await context.setOffline(true);
    await expect(page.getByText("You're offline. Saving needs a connection; nothing you saved is lost.")).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByText("Back online.")).toBeVisible();
    await expect(page.getByText("Back online.")).toHaveCount(0, { timeout: 6000 });
  });

  test("install card in You: explains how, and Not now hides it on this device for good", async ({ context }) => {
    const page = await account(context);
    await page.goto("/me");
    const card = page.getByText("Keep Bloat Buddy on your home screen");
    await expect(card).toBeVisible({ timeout: 20000 });
    await page.getByRole("button", { name: "Not now" }).click();
    await expect(card).toHaveCount(0);
    await page.reload();
    await expect(page.getByText("Appearance")).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Keep Bloat Buddy on your home screen")).toHaveCount(0);
  });

  test("weekly report dates follow the account's date format (day first in India, month first in the US)", async ({ browser }) => {
    for (const [country, pattern] of [["IN", /\b\d{1,2} [A-Z][a-z]{2} to \d{1,2} [A-Z][a-z]{2}\b/], ["US", /\b[A-Z][a-z]{2} \d{1,2} to [A-Z][a-z]{2} \d{1,2}\b/]] as const) {
      const context = await browser.newContext();
      const page = await account(context, { country, pro: true });
      await page.goto("/report");
      await expect(page.getByText("7-day average").first()).toBeVisible({ timeout: 20000 });
      await expect(page.getByText(pattern).first()).toBeVisible();
      await context.close();
    }
  });
});
