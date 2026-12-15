import { chooseLog } from "./log-chooser";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";

// The Silver motion rules (CLAUDE.md; DECISIONS.md choice 54): presses and chips 150ms, interface changes 220ms,
// charts 450ms, sheets rise on the reference spring (400ms), a save is confirmed only after the server answers
// ("Saved" beside "Today so far" on Today, a toast with a tick elsewhere), loading shows a skeleton, and
// "reduce motion" stops it all. The start page's own tests are in silver-home.spec.ts.
// LOCAL stack, synthetic accounts only.

const HELP_VERSION = "nhs-bloating-2026-11-07";

async function account(context: BrowserContext, opts: { country?: "US" | "IN"; pro?: boolean } = {}): Promise<Page> {
  const page = await context.newPage();
  await page.goto("/");
  const email = `motion-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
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

test.describe("motion spec", () => {
  test("a pressed button shrinks slightly at once, and the motion tokens are the Silver values", async ({ context }) => {
    const page = await account(context);
    await page.goto("/today");
    const button = page.locator("#episode");
    await expect(button).toHaveText("I feel bloated");
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect.poll(() => button.evaluate((el) => getComputedStyle(el).scale), { timeout: 1000 }).toBe("0.97"); // CLAUDE.md: buttons shrink to 0.97 when pressed
    await page.mouse.up();
    const tokens = await page.evaluate(() => {
      const st = getComputedStyle(document.documentElement);
      // The built stylesheet may write milliseconds as fractional seconds.
      return ["--dur-press", "--dur-fast", "--dur-base", "--dur-slow"].map((t) => {
        const v = st.getPropertyValue(t).trim();
        return Math.round(v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000);
      });
    });
    expect(tokens).toEqual([150, 150, 220, 450]);
    const ease = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ease-out").replace(/\s|0(?=\.)/g, ""));
    expect(ease).toBe("cubic-bezier(.22,1,.36,1)");
  });

  test("a bottom sheet rises on the reference spring; Today confirms the save beside Today so far, and elsewhere a toast with a tick does", async ({ context }) => {
    const page = await account(context);
    await page.goto("/today");
    await chooseLog(page, /^(Bloating|I feel bloated)$/);
    const sheet = page.getByRole("dialog", { name: "Log bloating" });
    await expect(sheet).toBeVisible();
    const drawer = page.locator("[data-vaul-drawer]");
    expect(await drawer.evaluate((el) => Number.parseFloat(getComputedStyle(el).animationDuration))).toBeCloseTo(0.4, 2); // MS.sheetOpen
    expect(await drawer.evaluate((el) => getComputedStyle(el).animationTimingFunction)).toMatch(/^linear\(/); // the spring (stiffness 420, damping 38)
    await sheet.getByRole("radio", { name: "4", exact: true }).click();
    // Hold the server's answer: nothing says "Saved" before it arrives.
    let release!: () => void;
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/v1/episodes", async (route) => { if (route.request().method() === "POST") await held; await route.continue(); });
    await sheet.getByRole("button", { name: "Save" }).click();
    const so = page.getByRole("region", { name: "Today so far" });
    await expect(sheet.getByRole("button", { name: /Saving/ })).toBeVisible();
    await expect(so.getByText("Saved")).toHaveCount(0); // nothing says saved while the server has not answered
    release();
    await expect(so.getByRole("status")).toContainText("Saved");
    await expect(so.getByRole("status").locator("svg")).toHaveCount(1); // the drawn tick
    await expect(page.locator("[data-sonner-toast]")).toHaveCount(0); // no toast on Today (choice 54)
    await page.unroute("**/v1/episodes");

    await page.goto("/me/profile");
    await page.getByLabel("Preferred name (optional)").fill("Sam");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    const toast = page.locator('[data-sonner-toast][data-front="true"]');
    await expect(toast).toHaveText("Preferred name saved.");
    await expect(toast.locator("svg")).toHaveCount(1); // the tick
    await expect(page.locator("section[aria-live='polite']", { has: toast })).toHaveCount(1);
    const position = await toast.evaluate((el) => {
      const { left, width, top } = el.getBoundingClientRect();
      return { centerOffset: Math.abs(left + width / 2 - window.innerWidth / 2), top };
    });
    expect(position.centerOffset).toBeLessThan(2);
    expect(position.top).toBeLessThan(24);
  });

  test("with reduce motion on, nothing animates: sheets and the app just appear", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await account(context);
    await page.goto("/today");
    await chooseLog(page, /^(Bloating|I feel bloated)$/);
    await expect(page.getByRole("dialog", { name: "Log bloating" })).toBeVisible();
    expect(await page.locator("[data-vaul-drawer]").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
    await context.close();
  });

  test("a slow screen shows a skeleton of the page, never a blank screen or a spinner", async ({ context }) => {
    const page = await account(context);
    await page.route("**/v1/history", async (route) => { await new Promise((r) => setTimeout(r, 1500)); await route.continue(); });
    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "History" })).toBeVisible();
    await expect(page.locator(".s-loadcard").first()).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Loading history" })).toHaveCount(1);
    await expect(page.getByRole("heading", { name: "Daily entries" })).toBeVisible({ timeout: 10000 });
    await expect(page.locator(".s-loadcard")).toHaveCount(0);
  });

  test("India: a PIN code fills in the state (and shows the city); a wrong one gets a gentle message under the field", async ({ context }) => {
    const page = await account(context, { country: "IN" });
    await page.goto("/me/profile");
    const pin = page.getByLabel("PIN code (optional)");
    await pin.fill("012345");
    await pin.blur();
    await expect(page.getByText("A PIN code has 6 digits and doesn't start with 0.")).toBeVisible();
    await expect(pin).toHaveAttribute("aria-invalid", "true");
    await pin.fill("380001");
    await expect(page.getByText("Ahmadabad, Gujarat")).toBeVisible({ timeout: 20000 });
    await expect(pin).not.toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("button", { name: /^State or union territory \(optional\)/ })).toHaveAccessibleName("State or union territory (optional) Gujarat", { timeout: 20000 });
    const profile = (await (await page.request.get("/v1/me/state")).json()).profile;
    expect(profile.region).toBe("Gujarat");
    expect(JSON.stringify(profile)).not.toContain("380001"); // the PIN code itself is not saved
  });

  test("change password: a problem appears gently under its field instead of blocking", async ({ context }) => {
    // The sheet exists only where password sign-in is on (the preview): run with a server started with
    // BLOAT_SIGN_IN_METHOD=password and E2E_SIGN_IN=password.
    test.skip(process.env.E2E_SIGN_IN !== "password", "needs a server with password sign-in");
    const page = await account(context);
    await page.goto("/me/profile");
    await page.getByRole("button", { name: "Change password" }).click();
    const sheet = page.getByRole("dialog", { name: "Change password" });
    const [first, second] = [sheet.locator('input[autocomplete="new-password"]').nth(0), sheet.locator('input[autocomplete="new-password"]').nth(1)];
    await first.fill("short");
    await second.fill("short");
    await sheet.getByRole("button", { name: "Change password" }).click();
    await expect(sheet.getByText("Use at least 10 characters.")).toBeVisible();
    await expect(first).toHaveAttribute("aria-invalid", "true");
    await first.fill("long-enough-password");
    await second.fill("different-password");
    await sheet.getByRole("button", { name: "Change password" }).click();
    await expect(sheet.getByText("The two passwords don't match.")).toBeVisible();
    await expect(second).toHaveAttribute("aria-invalid", "true");
  });

  test("History's chart leaves an unconfirmed reading out of the 7-day average, draws it dashed, and has a table", async ({ context }) => {
    const page = await account(context, { pro: true });
    await page.request.post("/v1/episodes", { headers: { "idempotency-key": crypto.randomUUID() }, data: { strength: 6, started: { mode: "now" } } });
    await page.goto("/history");
    const chart = page.getByRole("group", { name: "Daily Bloat Score" });
    await expect(chart.getByRole("button").last()).toHaveAttribute("aria-label", /6 out of 10 · Not yet confirmed/, { timeout: 20000 });
    const bar = chart.locator("rect[data-day][data-open]");
    await expect(bar).toHaveCount(1);
    await expect(bar).toHaveAttribute("stroke-dasharray", "4 3");
    await expect(page.getByText("Needs 4 scored days of 7. You have 0.")).toBeVisible();
    await page.getByText("Show as a table", { exact: true }).click();
    await expect(page.getByRole("table", { name: "Daily Bloat Scores" })).toBeVisible();
  });

  test("in the app: the tab line sits under the open tab and follows it, a chosen chip shows a tick, and the scale marker moves to the pick", async ({ context }) => {
    const page = await account(context);
    await page.goto("/today");
    const nav = page.locator("nav.s-dock");
    const under = async (name: string) => {
      const link = (await nav.getByRole("link", { name, exact: true }).boundingBox())!;
      const line = (await nav.locator(".s-tabline").boundingBox())!;
      return Math.abs(line.x + line.width / 2 - (link.x + link.width / 2));
    };
    await expect(nav.getByRole("link", { name: "Today", exact: true })).toHaveAttribute("aria-current", "page");
    await expect.poll(() => under("Today")).toBeLessThan(2);
    await nav.getByRole("link", { name: "History", exact: true }).click();
    await expect(nav.getByRole("link", { name: "History", exact: true })).toHaveAttribute("aria-current", "page");
    await expect.poll(() => under("History")).toBeLessThan(2);
    await nav.getByRole("link", { name: "Today", exact: true }).click();
    await chooseLog(page, /^(Bloating|I feel bloated)$/);
    const sheet = page.getByRole("dialog", { name: "Log bloating" });
    await expect(sheet.getByRole("radio", { name: "Now" }).locator("svg")).toHaveCount(1);
    const six = sheet.getByRole("radio", { name: "6", exact: true });
    await six.click();
    await expect(six).toHaveAttribute("aria-checked", "true");
    await expect.poll(async () => {
      const marker = (await sheet.locator(".s-slider").boundingBox())!, pick = (await six.boundingBox())!;
      return Math.abs(marker.x + marker.width / 2 - (pick.x + pick.width / 2));
    }).toBeLessThan(4);
  });
});
