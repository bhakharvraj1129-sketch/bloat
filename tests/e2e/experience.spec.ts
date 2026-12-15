import { chooseLog } from "./log-chooser";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { sheetHistorySettled } from "./sheet-history";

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

const day = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const atNY = (date: string, time: string) => new Date(`${date}T${time}:00-05:00`).toISOString();
/** Two finished, reviewed days (strengths 8 and 7) and, if asked, a bloating record still going on today. */
async function logDays(page: Page, ongoing = false) {
  for (const n of [3, 2]) {
    const d = day(n);
    const ep = await page.request.post("/v1/episodes", { headers: { "idempotency-key": crypto.randomUUID(), "x-bloat-test-now": atNY(d, "23:30") }, data: { strength: 5 + n, started: { mode: "exact", local: `${d}T13:10`, zone: "America/New_York" } } });
    expect(ep.status()).toBe(201);
    const id = (await ep.json()).episode.id;
    expect((await page.request.post(`/v1/episodes/${id}/end`, { headers: { "idempotency-key": crypto.randomUUID(), "x-bloat-test-now": atNY(d, "23:30") }, data: { ended: { mode: "exact", local: `${d}T14:40`, zone: "America/New_York" } } })).status()).toBe(200);
    await page.request.put(`/v1/days/${d}/review`, { headers: { "idempotency-key": crypto.randomUUID(), "x-bloat-test-now": atNY(day(n - 1), "08:00") }, data: { worst: 5 + n, whole_day: "yes", food_coverage: "all", habits: {} } });
  }
  if (ongoing) expect((await page.request.post("/v1/episodes", { headers: { "idempotency-key": crypto.randomUUID() }, data: { strength: 5, started: { mode: "now" } } })).status()).toBe(201);
}
/** Larger text: the root text size doubled (simulates a larger default text setting; not the phone's own setting). */
async function largerText(context: BrowserContext) {
  await context.addInitScript(() => { document.addEventListener("DOMContentLoaded", () => { const st = document.createElement("style"); st.textContent = "html{font-size:200% !important}"; document.head.appendChild(st); }); });
}
const NOTICE = "A newer version of Bloat Buddy is ready.";

/** Counts the Web Animations the app starts (the Silver motion helpers use element.animate(); choice 54). */
async function countAnimations(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __anims: number };
    w.__anims = 0;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, ...args: Parameters<Element["animate"]>) { w.__anims++; return animate.apply(this, args); };
  });
}
/** Opens Today and returns how many animations it started while appearing. */
async function todayAnimations(page: Page) {
  await page.goto("/today");
  await expect(page.getByRole("heading", { name: "Today", exact: true, level: 1 })).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(600);
  return page.evaluate(() => (window as unknown as { __anims: number }).__anims);
}

test.describe("app experience", () => {
  test.use({ reducedMotion: "no-preference" });

  test("Reduce motion in You turns animation off on this device, survives a reload, and can be turned back on", async ({ context }) => {
    const page = await account(context);
    await page.goto("/me/preferences");
    const box = page.getByRole("checkbox", { name: "Reduce motion" });
    await expect(box).not.toBeChecked({ timeout: 20000 });
    await expect(page.getByText("Turns off animations in Bloat Buddy on this device. Nothing else changes.")).toBeVisible();
    // Today rises in and its rows stagger in while motion is allowed.
    await countAnimations(page);
    expect(await todayAnimations(page)).toBeGreaterThan(0);
    await page.goto("/me/preferences");
    await page.getByRole("checkbox", { name: "Reduce motion" }).check();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");
    expect(await todayAnimations(page)).toBe(0);
    // Set before the first paint: the attribute is there as soon as the document is parsed.
    await page.reload({ waitUntil: "domcontentloaded" });
    expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBe("reduce");
    await page.goto("/me/preferences");
    await page.getByRole("checkbox", { name: "Reduce motion" }).uncheck();
    await expect(page.locator("html")).not.toHaveAttribute("data-motion", "reduce");
    expect(await page.evaluate(() => localStorage.getItem("bb-motion"))).toBeNull();
  });

  test("the device's own Reduce motion keeps animation off whatever the app setting says", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await account(context);
    await page.goto("/me/preferences");
    await expect(page.getByText("Your device is set to reduce motion, so animations are already off.")).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole("checkbox", { name: "Reduce motion" })).not.toBeChecked();
    await countAnimations(page);
    expect(await todayAnimations(page)).toBe(0);
    await context.close();
  });

  test("themes: Dark is applied before the first paint and kept; Same as device follows the device; blocked storage still works", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await account(context);
    await page.goto("/me/preferences");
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
    await p2.goto("/me/preferences");
    await p2.getByRole("radio", { name: "Dark" }).click({ timeout: 20000 });
    await expect(p2.locator("html")).toHaveAttribute("data-theme", "dark");
    await p2.getByRole("checkbox", { name: "Reduce motion" }).check();
    await expect(p2.locator("html")).toHaveAttribute("data-motion", "reduce");
    expect(errors).toEqual([]);
    await locked.close();
  });

  test("opening: Today is interactive without a dashboard reveal", async ({ context }) => {
    await account(context);
    const fresh = await context.newPage();
    await fresh.goto("/today", { waitUntil: "domcontentloaded" });
    await expect(fresh.getByRole("heading", { name: "Today", level: 1 })).toBeVisible();
    await expect(fresh.locator(".app-shell")).toHaveCSS("animation-name", "none");
    await expect(fresh.locator("#episode")).toBeEnabled({ timeout: 20000 });
    await fresh.getByRole("link", { name: "History" }).first().click();
    await expect(fresh).toHaveURL(/\/history/);
  });

  for (const mode of ["zoom", "text"] as const) {
    test(`bottom bar, ${mode === "zoom" ? "195 px viewport (simulates 200% browser zoom)" : "larger text (root text doubled)"}: every tab shows its word and the tabs fit side by side`, async ({ browser }) => {
      const context = await browser.newContext(mode === "zoom" ? { viewport: { width: 195, height: 422 }, deviceScaleFactor: 2 } : { viewport: { width: 390, height: 844 } });
      if (mode === "text") await largerText(context);
      const page = await account(context);
      await page.goto("/history");
      const bar = page.getByRole("navigation", { name: "Main" });
      await expect(bar).toBeVisible({ timeout: 20000 });
      // A sighted person reads every destination: each tab's word is on screen, not only its icon.
      const names = ["Today", "History", "Patterns", "Journey", "You"];
      for (const name of names) {
        const tab = bar.getByRole("link", { name, exact: true });
        await expect(tab).toBeVisible();
        await expect(tab.getByText(name, { exact: true })).toBeVisible();
      }
      // The Silver dock (choice 54) has no centre log button: logging starts from Today's own buttons.
      await expect(bar.getByRole("button")).toHaveCount(0);
      const tabs = await Promise.all(names.map((n) => bar.getByRole("link", { name: n, exact: true }).boundingBox()));
      for (const t of tabs) { expect(t!.width).toBeGreaterThanOrEqual(24); expect(t!.height).toBeGreaterThanOrEqual(44); }
      for (let i = 1; i < tabs.length; i++) expect(tabs[i]!.x).toBeGreaterThanOrEqual(tabs[i - 1]!.x + tabs[i - 1]!.width - 1);
      const words = await bar.locator("a .diary-nav-label").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right }; }));
      for (let i = 1; i < words.length; i++) expect(words[i]!.l).toBeGreaterThanOrEqual(words[i - 1]!.r);
      // Every tab stays inside the bar.
      const navBox = (await bar.boundingBox())!;
      for (const t of tabs) { expect(t!.y).toBeGreaterThanOrEqual(navBox.y - 1); expect(t!.y + t!.height).toBeLessThanOrEqual(navBox.y + navBox.height + 1); }
      expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
      await context.close();
    });
  }

  for (const mode of ["zoom", "text"] as const) {
    test(`${mode === "zoom" ? "195 px viewport (simulates 200% browser zoom; not real browser zoom)" : "larger text (root text doubled; simulates a larger default text setting)"}: no screen is wider than the screen, and History lists dated readings`, async ({ browser }) => {
      test.setTimeout(120_000);
      const context = await browser.newContext(mode === "zoom" ? { viewport: { width: 195, height: 422 } } : { viewport: { width: 390, height: 844 } });
      if (mode === "text") await largerText(context);
      const page = await account(context, { pro: true });
      await logDays(page, true); // includes a record still going on today ("Bloating ongoing" on Today)
      const wide: string[] = [];
      for (const [path, view] of [["/today"], ["/history"], ["/history", "table"], ["/insights"], ["/journey"], ["/report"], ["/me"], ["/doctor"], [`/day/${day(2)}`]] as const) {
        await page.goto(path, { waitUntil: "networkidle" });
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 20000 });
        if (view) await page.getByText("Show as a table", { exact: true }).click();
        const [sw, w] = await page.evaluate(() => [document.scrollingElement!.scrollWidth, document.documentElement.clientWidth]);
        if (sw > w + 1) wide.push(`${path}${view ? ` (${view})` : ""}: ${sw} > ${w}`);
        if (view === "table") {
          const table = page.getByRole("table", { name: "Daily Bloat Scores" });
          await expect(table).toBeVisible();
          await expect(table.getByRole("rowheader")).toHaveCount(7);
          await expect(table.getByRole("rowheader").first()).toContainText(/[A-Z][a-z]{2} \d{1,2}/);
          // Each day also opens from its own row under "Daily entries".
          await expect(page.getByRole("button", { name: /\. Open this day$/ }).first()).toBeEnabled();
        }
      }
      expect(wide).toEqual([]);
      await context.close();
    });
  }

  test("at normal size History shows a selectable seven-day trend and a data table", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await account(context, { pro: true });
    await logDays(page);
    await page.goto("/history", { waitUntil: "networkidle" });
    // The Silver chart (choice 54): one selectable day per bar, moved with the arrow keys.
    const chart = page.getByRole("group", { name: "Daily Bloat Score" });
    await expect(chart).toBeVisible();
    const days = chart.getByRole("button");
    await expect(days).toHaveCount(7);
    await expect(days.last()).toHaveAttribute("aria-pressed", "true");
    await days.last().focus();
    await page.keyboard.press("ArrowLeft");
    await expect(days.nth(5)).toHaveAttribute("aria-pressed", "true");
    await expect(days.nth(5)).toBeFocused();
    await page.getByText("Show as a table", { exact: true }).click();
    await expect(page.getByRole("table", { name: "Daily Bloat Scores" }).getByRole("rowheader")).toHaveCount(7);
    await context.close();
  });

  test("page loads hold on a first visit, a repeat visit and with the offline helper unavailable; after a sheet closes, the next load waits for its history step", async ({ browser }) => {
    test.setTimeout(120_000);
    for (const serviceWorkers of ["allow", "block"] as const) {
      const context = await browser.newContext({ serviceWorkers, viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
      const page = await account(context); // a first visit: the start page, then sign-in
      await page.goto("/today", { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { name: "Today", exact: true, level: 1 })).toBeVisible({ timeout: 20000 });
      // The offline helper: on a first visit it installs and becomes active (its install fetches the public shell,
      // which can take a while on a busy machine, so the wait is generous but bounded); a page loaded after that
      // (the repeat visit below) is always controlled by it. With service workers blocked there is none.
      const activeWorker = () => page.evaluate(async () => (await navigator.serviceWorker?.getRegistration())?.active?.state ?? null);
      if (serviceWorkers === "allow") await expect.poll(activeWorker, { timeout: 30_000 }).toBe("activated");
      else expect(await activeWorker()).toBeNull();
      await page.reload({ waitUntil: "networkidle" }); // a repeat visit
      await expect(page.getByRole("heading", { name: "Today", exact: true, level: 1 })).toBeVisible();
      expect(await page.evaluate(() => navigator.serviceWorker?.controller?.state ?? null)).toBe(serviceWorkers === "allow" ? "activated" : null);
      const second = await context.newPage();
      await second.goto("/history", { waitUntil: "networkidle" });
      await expect(second.getByRole("heading", { name: "History", level: 1 })).toBeVisible();
      await second.close();
      for (let i = 0; i < 4; i++) {
        await chooseLog(page, i % 2 ? "Meal" : "Bloating");
        await expect(page.getByRole("dialog")).toBeVisible();
        await page.keyboard.press("Escape");
        const discard = page.getByRole("button", { name: "Close without saving" });
        if (await discard.isVisible().catch(() => false)) await discard.click();
        await sheetHistorySettled(page);
        await page.goto("/today", { waitUntil: "networkidle" });
        await expect(page.getByRole("heading", { name: "Today", exact: true, level: 1 })).toBeVisible();
      }
      await context.close();
    }
  });

  test("update notice: a failed, offline or empty version check offers nothing; the version answer is never stored", async ({ context }) => {
    const page = await account(context);
    const headers = await page.request.get("/v1/version");
    expect(headers.headers()["cache-control"]).toBe("no-store");
    expect(typeof (await headers.json()).build).toBe("string");
    for (const answer of ["server error", "offline", "not json", "no build", "local"] as const) {
      await page.unroute("**/v1/version");
      await page.route("**/v1/version", (r) => answer === "offline" ? r.abort("internetdisconnected")
        : answer === "server error" ? r.fulfill({ status: 500, contentType: "application/json", body: "{}" })
        : answer === "not json" ? r.fulfill({ status: 200, contentType: "text/html", body: "<html>sign in to the wifi</html>" })
        : r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ build: answer === "no build" ? null : "local" }) }));
      await page.goto("/today");
      await expect(page.getByRole("heading", { name: "Today", exact: true, level: 1 })).toBeVisible({ timeout: 20000 });
      const done = answer === "offline" ? page.waitForEvent("requestfailed", (r) => r.url().endsWith("/v1/version")) : page.waitForResponse("**/v1/version");
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      await done;
      // Absence is checked over a short, bounded window after the check has finished.
      await expect(page.getByText(NOTICE)).toHaveCount(0);
      await page.waitForTimeout(300);
      await expect(page.getByText(NOTICE), answer).toHaveCount(0);
    }
  });

  test("update notice: waits while a sheet is open; Reload checks again at the tap and keeps the page for a sheet opened or a save still on the network after the notice appeared; it never reloads by itself", async ({ context }) => {
    const page = await account(context);
    await page.route("**/v1/version", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ build: "newer-build" }) }));
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "Today", exact: true, level: 1 })).toBeVisible({ timeout: 20000 });
    // 1. A sheet open when the check comes back: the notice waits.
    await chooseLog(page, /^(Bloating|I feel bloated again)$/);
    await expect(page.getByRole("dialog")).toBeVisible();
    const first = page.waitForResponse("**/v1/version");
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await first;
    await page.waitForTimeout(300);
    await expect(page.getByText(NOTICE)).toHaveCount(0);
    await page.keyboard.press("Escape");
    const discard = page.getByRole("button", { name: "Close without saving" });
    if (await discard.isVisible().catch(() => false)) await discard.click();
    await sheetHistorySettled(page);
    await expect(page.getByText(NOTICE)).toBeVisible({ timeout: 10000 }); // re-checked every few seconds
    const reload = page.getByRole("button", { name: "Reload" });
    const stay = await page.evaluate(() => { (window as unknown as { __stay: number }).__stay = 1; return 1; });
    // 2. A sheet opened AFTER the notice appeared: the tap keeps the page and the notice, and says why.
    await chooseLog(page, /^(Bloating|I feel bloated again)$/);
    await expect(page.getByRole("dialog")).toBeVisible();
    await reload.dispatchEvent("click");
    await expect(page.getByText("Save or close what you're working on first, then tap Reload.")).toBeVisible();
    await expect(page.getByText(NOTICE)).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __stay?: number }).__stay)).toBe(stay);
    await page.keyboard.press("Escape");
    if (await discard.isVisible().catch(() => false)) await discard.click();
    await sheetHistorySettled(page);
    // 3. A save still on the network (no sheet open): the tap keeps the page until the answer has arrived.
    await page.goto("/me/preferences");
    let releaseProfile!: () => void;
    const heldProfile = new Promise<void>((r) => { releaseProfile = r; });
    await page.route("**/v1/me/profile", async (r) => { if (r.request().method() === "PATCH") await heldProfile; await r.continue(); });
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(page.getByText(NOTICE)).toBeVisible({ timeout: 10000 });
    const stay2 = await page.evaluate(() => { (window as unknown as { __stay: number }).__stay = 2; return 2; });
    await page.getByRole("radio", { name: "Metric" }).click(); // its save is held on the network
    await page.getByRole("button", { name: "Reload" }).dispatchEvent("click");
    await expect(page.getByText("Save or close what you're working on first, then tap Reload.")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __stay?: number }).__stay)).toBe(stay2);
    releaseProfile();
    await page.waitForResponse((r) => r.url().endsWith("/v1/me/profile") && r.request().method() === "PATCH");
    // 4. Nothing unfinished: Reload reloads (and only then).
    const navigated = page.waitForEvent("framenavigated");
    await page.getByRole("button", { name: "Reload" }).click();
    await navigated;
    await expect(page.getByText("Appearance", { exact: true })).toBeVisible({ timeout: 20000 });
    expect(await page.evaluate(() => (window as unknown as { __stay?: number }).__stay)).toBeUndefined();
  });

  test("update notice: Later closes it and it is not offered again for that build on this page", async ({ context }) => {
    const page = await account(context);
    await page.clock.install();
    await page.route("**/v1/version", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ build: "newer-build" }) }));
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "Today", exact: true, level: 1 })).toBeVisible({ timeout: 20000 });
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(page.getByText(NOTICE)).toBeVisible({ timeout: 10000 });
    await page.getByRole("button", { name: "Later" }).click();
    await expect(page.getByText(NOTICE)).toHaveCount(0);
    // A minute later the app checks again (and again at the 30-minute check): same build, so no notice.
    await page.clock.fastForward(61_000);
    const again = page.waitForResponse("**/v1/version");
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await again;
    await page.clock.fastForward(30 * 60_000);
    await expect(page.getByText(NOTICE)).toHaveCount(0);
  });

  test("offline: a quiet line says saving needs a connection, and Back online when it returns", async ({ context }) => {
    const page = await account(context);
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "Today", exact: true, level: 1 })).toBeVisible({ timeout: 20000 });
    await context.setOffline(true);
    await expect(page.getByText("You're offline. Saving needs a connection; nothing you saved is lost.")).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByText("Back online.")).toBeVisible();
    await expect(page.getByText("Back online.")).toHaveCount(0, { timeout: 6000 });
  });

  test("install card in You: explains how, and Not now hides it on this device for good", async ({ context }) => {
    const page = await account(context);
    await page.goto("/me/help");
    const card = page.getByText("Keep Bloat Buddy on your home screen");
    await expect(card).toBeVisible({ timeout: 20000 });
    await page.getByRole("button", { name: "Not now" }).click();
    await expect(card).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Help" })).toBeVisible({ timeout: 20000 });
    await expect(page.getByText("Keep Bloat Buddy on your home screen")).toHaveCount(0);
  });

  for (const outcome of ["accepted", "dismissed"] as const) {
    test(`install card with the browser's own prompt (simulated in a test, not a real installation): ${outcome}, and the card is gone for good`, async ({ context }) => {
      const page = await account(context);
      await page.goto("/me/help");
      await expect(page.getByRole("heading", { name: "Help" })).toBeVisible({ timeout: 20000 });
      await page.evaluate((choice) => {
        const e = new Event("beforeinstallprompt", { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
        e.prompt = () => { (window as unknown as { __prompted: number }).__prompted = ((window as unknown as { __prompted?: number }).__prompted ?? 0) + 1; return Promise.resolve(); };
        e.userChoice = Promise.resolve({ outcome: choice });
        dispatchEvent(e);
      }, outcome);
      const install = page.getByRole("button", { name: "Install" });
      await expect(install).toBeVisible();
      await install.click();
      await expect(page.getByText("Keep Bloat Buddy on your home screen")).toHaveCount(0);
      expect(await page.evaluate(() => (window as unknown as { __prompted?: number }).__prompted)).toBe(1);
      await page.reload();
      await expect(page.getByRole("heading", { name: "Help" })).toBeVisible({ timeout: 20000 });
      await expect(page.getByText("Keep Bloat Buddy on your home screen")).toHaveCount(0);
    });
  }

  test("sign-out and switching accounts: the offline helper never holds a private page or answer, sign-out empties it, and the next account sees only its own records", async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext();
    const page = await account(context, { pro: true });
    await logDays(page, true);
    const cached = () => page.evaluate(async () => {
      const out: string[] = [];
      for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) out.push(new URL(r.url).pathname);
      return out.sort();
    });
    for (const path of ["/today", "/history", "/insights", "/journey", "/me"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 20000 });
    }
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.state ?? null), { timeout: 10_000 }).toBe("activated");
    const PUBLIC = ["/", "/help", "/icons/icon-192.png", "/manifest.webmanifest", "/offline"];
    for (const p of await cached()) expect(PUBLIC, `cached: ${p}`).toContain(p);
    await page.goto("/history", { waitUntil: "networkidle" });
    await expect(page.getByRole("button", { name: / · 5 out of 10 · .*Open this day$/ })).toBeVisible({ timeout: 20000 });
    await page.goto("/me/profile");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/$/, { timeout: 20000 });
    await expect.poll(cached, { timeout: 10_000 }).toEqual([]);
    // A private screen after sign-out goes to sign-in, never to the earlier account's records.
    await page.goto("/history");
    await expect(page).toHaveURL(/\/sign-in/);
    // The next account, in the same tab.
    const email = `experience-b-${Date.now()}@example.com`;
    expect((await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } })).ok()).toBe(true);
    expect((await page.request.post("/v1/onboarding/commit", { headers: { "idempotency-key": crypto.randomUUID() }, data: { age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us", help: { viewed_at: new Date().toISOString(), page_version: HELP_VERSION }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: [] } })).status()).toBe(201);
    await page.goto("/today", { waitUntil: "networkidle" });
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "History", exact: true }).click();
    await expect(page.getByRole("heading", { name: "History", level: 1 })).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole("button", { name: /Open this day$/ }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: / \d+ out of 10 / })).toHaveCount(0); // none of the first account's days
    await context.close();
  });

  test("sign-out clears this browser if the Auth logout service fails", async ({ browser }) => {
    const context = await browser.newContext();
    try {
      const page = await account(context, { pro: true });
      await page.goto("/me/profile");
      await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
      const scopes: string[] = [];
      await context.route("**/auth/v1/logout?**", async (route) => {
        scopes.push(new URL(route.request().url()).searchParams.get("scope") ?? "");
        await route.fulfill({ status: 503, json: { message: "Synthetic service interruption" } });
      });
      await page.getByRole("button", { name: "Sign out" }).click();
      await expect(page).toHaveURL(/\/$/);
      expect(scopes).toContain("global");
      await page.goto("/history");
      await expect(page).toHaveURL(/\/sign-in/);
    } finally {
      await context.close();
    }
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
