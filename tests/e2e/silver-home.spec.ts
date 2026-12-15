import { expect, test, type Page } from "@playwright/test";

// The Silver start page (owner, 15 Dec 2026; DECISIONS.md choice 54): the reference headline and actions, the sample
// phone that plays on its own clock (only while on screen, with pause, speeds, scene jumps, replay and a tour), the
// real sign-in or sign-up link, the plan table and the public pages. The sample never touches the API or anyone's
// records. Runs against the LOCAL server; no account is made.

const status = (page: Page) => page.locator(".h-pstatus");
const playing = (page: Page) => expect(page.getByRole("button", { name: "Pause animation" })).toBeVisible({ timeout: 10_000 });
/** Opens a sample screen: from the header buttons on a wide screen, from the "Screens" menu on a phone. */
async function show(page: Page, name: string) {
  const direct = page.getByRole("navigation", { name: "Demo screens" }).getByRole("button", { name, exact: true });
  if (await direct.isVisible()) return direct.click();
  await page.locator(".h-other").click();
  await page.locator("#h-more").getByRole("button", { name, exact: true }).click();
}
const screenText = (page: Page) => page.locator(".h-view").evaluate((el) => (el.textContent ?? "").slice(0, 60));

test.describe("Silver start page", () => {
  test("the headline, the real sign-in or sign-up link, the plan table and the public pages", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Understand your bloating." })).toBeVisible();
    const [label, href] = process.env.E2E_SIGN_IN === "password" ? ["Sign in", "/sign-in"] : ["Get started", "/start"];
    const cta = page.getByRole("link", { name: label, exact: true });
    await expect(cta.first()).toHaveAttribute("href", href);
    // The plan table: what Free includes, and that Pro includes everything; no invented prices on the page itself.
    const plans = page.locator("#plans table");
    await expect(plans.getByRole("row", { name: /Daily journal/ }).getByRole("cell").nth(1)).toHaveAttribute("aria-label", "Included");
    await expect(plans.getByRole("row", { name: /Score history chart/ }).getByRole("cell").nth(1)).toHaveAttribute("aria-label", "Included");
    for (const row of await plans.locator("tbody tr").all()) await expect(row.getByRole("cell").nth(2)).toHaveAttribute("aria-label", "Included");
    // The footer keeps the public pages and the legal line.
    const footer = page.locator("footer.h-footer");
    for (const [name, to] of [["About", "/about"], ["How Bloat Buddy works", "/how-bloat-works"], ["When to get medical help", "/help"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Contact", "/contact"]] as const) {
      await expect(footer.getByRole("link", { name: to === "/how-bloat-works" ? name : new RegExp(`^${name}$`) })).toHaveAttribute("href", to);
    }
    await expect(footer.locator(".h-legal")).not.toBeEmpty();
    for (const width of [390, 1366]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= innerWidth + 1)).toBe(true);
    }
  });

  test("the sample phone plays by itself, holds still while off screen, and pauses and resumes from its button", async ({ page }) => {
    await page.goto("/");
    await playing(page);
    const first = await status(page).textContent();
    await expect.poll(() => status(page).textContent(), { timeout: 15_000 }).not.toBe(first);
    // Off screen: the sample's clock stops, so its step does not change.
    await page.locator("#plans").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const away = await status(page).textContent();
    await page.waitForTimeout(5000);
    expect(await status(page).textContent()).toBe(away);
    // Back on screen it carries on.
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(() => status(page).textContent(), { timeout: 15_000 }).not.toBe(away);
    // Its own pause button.
    await page.getByRole("button", { name: "Pause animation" }).click();
    await expect(page.getByRole("button", { name: "Resume animation" })).toBeVisible();
    const held = await status(page).textContent();
    await page.waitForTimeout(4000);
    expect(await status(page).textContent()).toBe(held);
    await page.getByRole("button", { name: "Resume animation" }).click();
    await expect.poll(() => status(page).textContent(), { timeout: 15_000 }).not.toBe(held);
  });

  test("the speed menu slows the sample to 0.5× and 0.25×, Reduce motion stops it, and Escape closes the menu where it opened", async ({ page }) => {
    await page.goto("/");
    const speed = page.locator(".h-speed");
    const menu = page.locator("#h-speeds");
    const fast = () => page.locator(".h-home").evaluate((el) => (el as HTMLElement).style.getPropertyValue("--h-fast"));
    await expect(speed).toHaveText("1×");
    expect(await fast()).toBe("150ms");
    for (const [item, label, press] of [["0.5× · Slow", "0.5×", "300ms"], ["0.25× · Very slow", "0.25×", "600ms"], ["1× · Normal", "1×", "150ms"]] as const) {
      await speed.click();
      await expect(speed).toHaveAttribute("aria-expanded", "true");
      await menu.getByRole("button", { name: item }).click();
      await expect(menu).toBeHidden();
      await expect(speed).toHaveText(label);
      expect(await fast()).toBe(press); // presses scale with the chosen speed
    }
    await speed.click();
    await expect(menu).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(speed).toBeFocused();
    await speed.click();
    await menu.getByRole("button", { name: "Reduce motion" }).click();
    await expect(speed).toHaveText("Still");
    await expect(page.getByRole("button", { name: "Pause animation" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "All screens" })).toBeVisible();
  });

  test("the screen buttons jump to a screen, Replay plays it again, and the tour walks the screens until Exit tour", async ({ page }) => {
    await page.goto("/");
    const phone = page.getByRole("region", { name: "Interactive sample phone" });
    await show(page, "History");
    await expect(phone.getByRole("heading", { name: "History" })).toBeVisible();
    await page.getByRole("button", { name: "Replay current screen" }).click();
    await expect(phone.getByRole("heading", { name: "History" })).toBeVisible();
    await page.getByRole("button", { name: "Play tour" }).click();
    await expect(page.getByRole("button", { name: "Exit tour" })).toBeVisible();
    const start = await screenText(page);
    await expect.poll(() => screenText(page), { timeout: 30_000 }).not.toBe(start);
    await page.getByRole("button", { name: "Exit tour" }).click();
    await expect(page.getByRole("button", { name: "Play tour" })).toBeVisible();
  });

  test("the sample is separate from real records: nothing goes to the API while it plays and is used", async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (r) => { if (new URL(r.url()).pathname.startsWith("/v1/")) calls.push(`${r.method()} ${new URL(r.url()).pathname}`); });
    await page.goto("/");
    await playing(page);
    await page.getByRole("button", { name: "Try the demo" }).click();
    const phone = page.getByRole("region", { name: "Interactive sample phone" });
    await expect(phone).toBeVisible();
    await page.waitForTimeout(3000);
    await page.getByRole("button", { name: "Play tour" }).or(page.getByRole("button", { name: "Exit tour" })).first().click();
    await page.waitForTimeout(3000);
    expect(calls).toEqual([]);
  });

  test("with reduce motion on, the start page is still: no autoplay, nothing running, and the sample shows still screens", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Understand your bloating." })).toBeVisible();
    await page.waitForTimeout(3000);
    await expect(page.getByRole("button", { name: "Pause animation" })).toHaveCount(0);
    await expect(page.locator(".h-speed")).toHaveText("Still");
    await expect(page.getByRole("button", { name: "All screens" })).toBeVisible();
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
    // A screen still opens, straight away.
    await show(page, "History");
    await expect(page.getByRole("region", { name: "Interactive sample phone" }).getByRole("heading", { name: "History" })).toBeVisible();
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
    await context.close();
  });
});

test.describe("Silver start page on a computer", () => {
  test.use({ viewport: { width: 1366, height: 768 }, isMobile: false, hasTouch: false });
  test("the header's screen buttons mark the open screen, and the phone shows it", async ({ page }) => {
    await page.goto("/");
    const screens = page.getByRole("navigation", { name: "Demo screens" });
    for (const name of ["Home", "Today", "History"]) await expect(screens.getByRole("button", { name, exact: true })).toBeVisible();
    await screens.getByRole("button", { name: "History", exact: true }).click();
    await expect(screens.getByRole("button", { name: "History", exact: true })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("region", { name: "Interactive sample phone" }).getByRole("heading", { name: "History" })).toBeVisible();
    expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= innerWidth + 1)).toBe(true);
  });
});
