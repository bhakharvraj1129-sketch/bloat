// Today pass (8 Dec 2026): the one Today card. It answers, in order, what is happening now, what has changed today
// (the day ribbon at its centre) and what to do next. These checks drive the card's own actions through the browser
// against the real local app and the local Supabase in Docker: the API's reply is read, the record is read back
// through the API and the database, and the screen is checked again after a refresh. Failures and lost replies
// are SIMULATED in the browser with Playwright routes (labelled "simulated" in the test names); they never touch
// the server's data.
import { expect, test, type BrowserContext, type Page, type Request } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { sheetHistorySettled } from "./sheet-history";

const HELP_VERSION = "nhs-bloating-2026-11-07";
type Api = (method: string, url: string, body?: unknown) => Promise<{ status: number; body: any }>;
type Ctx = { page: Page; api: Api; email: string; today: string };

function sql(query: string): string {
  return execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-tAc", query], { encoding: "utf8" }).trim();
}

async function account(context: BrowserContext, init?: (page: Page) => Promise<unknown>): Promise<Ctx> {
  const page = await context.newPage();
  if (init) await init(page);
  await page.goto("/");
  const email = `today-pass-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  expect((await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } })).ok()).toBe(true);
  const api: Api = (method, url, body) => page.evaluate(async ({ method, url, body }) => {
    const r = await fetch(url, { method, headers: { "content-type": "application/json", "idempotency-key": crypto.randomUUID() }, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store" });
    const text = await r.text();
    let parsed: unknown = null; try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
    return { status: r.status, body: parsed };
  }, { method, url, body });
  expect((await api("POST", "/v1/onboarding/commit", {
    age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us",
    help: { viewed_at: new Date().toISOString(), page_version: HELP_VERSION }, consents: ["terms_privacy", "health_data", "wellness_ack"],
    answers: [], medicines: [], followed: [],
  })).status).toBe(201);
  const state = (await api("GET", "/v1/me/state")).body;
  return { page, api, email, today: state.today.date };
}

const uid = (c: Ctx) => sql(`select id from auth.users where email = '${c.email}'`);
const samples = (c: Ctx) => sql(`select string_agg(s.strength::text, ',' order by s.observed_at) from public.strength_samples s join public.episodes e on e.id = s.episode_id where e.user_id = '${uid(c)}'`);
const isWrite = (method: string, path: RegExp) => (r: Request) => r.method() === method && path.test(new URL(r.url()).pathname);
const card = (c: Ctx) => c.page.getByRole("region", { name: "Bloating now" });
const ribbon = (c: Ctx) => card(c).getByRole("img", { name: /^Today:/ });
const toast = (page: Page) => page.locator('[data-sonner-toast][data-front="true"]');

async function ongoing(c: Ctx, strength = 5) {
  expect((await c.api("POST", "/v1/episodes", { strength, started: { mode: "now" } })).status).toBe(201);
  await c.page.goto("/today");
  await expect(card(c)).toContainText(`${strength} / 10`);
}

test.describe("Today card during an episode (real local backend)", () => {
  test("Change strength opens straight on the scale, saves one reading, and the number and ribbon update and survive a refresh", async ({ context }) => {
    const c = await account(context);
    await ongoing(c, 5);
    await expect(ribbon(c)).toHaveAccessibleName(/still going: strength 5 at [^,]+\.$/);
    const open = card(c).getByRole("button", { name: "Change strength" });
    await open.click();
    const sheet = c.page.getByRole("dialog", { name: "Bloating ongoing" });
    // Straight to the scale: no extra "Change strength" step inside the sheet.
    await expect(sheet.getByRole("radio", { name: "8", exact: true })).toBeVisible();
    await sheet.getByRole("radio", { name: "8", exact: true }).click();
    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/v1\/episodes\/[^/]+\/samples$/)(r.request()));
    await sheet.getByRole("button", { name: "Save strength" }).click();
    expect((await reply).status()).toBe(201);
    await expect(sheet).toBeHidden();
    await expect(toast(c.page)).toHaveText("Strength saved.");
    // The card confirms what the server stored: the new number, the ribbon's words and the day's highest.
    await expect(card(c)).toContainText("8 / 10");
    await expect(ribbon(c)).toHaveAccessibleName(/still going: strength 5 at [^,]+, then 8 at [^,]+\.$/);
    await expect(card(c)).toContainText("Strength 5 → 8");
    await expect(card(c)).toContainText("Highest today 8");
    await expect(open).toBeFocused(); // focus comes back to the control that opened the sheet
    // Read back: the app's API, then the database.
    expect((await c.api("GET", "/v1/me/state")).body.open_episode.current_strength).toBe(8);
    expect(samples(c)).toBe("5,8");
    await c.page.reload();
    await expect(card(c)).toContainText("8 / 10");
    await expect(card(c)).toContainText("Strength 5 → 8");
  });

  test("It's gone ends the episode in the database and the card says when", async ({ context }) => {
    const c = await account(context);
    await ongoing(c, 6);
    await card(c).getByRole("button", { name: "It's gone" }).click();
    const end = c.page.getByRole("dialog", { name: /bloating ended/i });
    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/v1\/episodes\/[^/]+\/end$/)(r.request()));
    await end.getByRole("button", { name: "Save", exact: true }).click();
    expect((await reply).status()).toBeLessThan(300);
    await end.getByRole("button", { name: "Done" }).click();
    await expect(card(c)).toContainText("Ended at");
    await expect(card(c).getByRole("button", { name: /change strength|it's gone/i })).toHaveCount(0);
    await expect(card(c).getByRole("button", { name: "I feel bloated again" })).toBeVisible();
    expect(sql(`select count(*) from public.episodes where user_id = '${uid(c)}' and ended_at is not null`)).toBe("1");
    expect((await c.api("GET", "/v1/me/state")).body.open_episode).toBeNull();
    await c.page.reload();
    await expect(card(c)).toContainText("Ended at");
    await expect(card(c)).toContainText("Highest today 6");
  });

  test("simulated server failure on Change strength: the chosen strength stays, nothing is stored, and Retry then saves once", async ({ context }) => {
    const c = await account(context);
    await ongoing(c, 4);
    await card(c).getByRole("button", { name: "Change strength" }).click();
    const sheet = c.page.getByRole("dialog", { name: "Bloating ongoing" });
    await sheet.getByRole("radio", { name: "6", exact: true }).click();
    await c.page.route("**/v1/episodes/*/samples", (r) => r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Simulated failure: nothing was saved." } }) }));
    await sheet.getByRole("button", { name: "Save strength" }).click();
    await expect(sheet.getByText("Couldn’t save. Try again.")).toBeVisible();
    await expect(sheet.getByRole("radio", { name: "6", exact: true })).toBeChecked();
    expect(samples(c)).toBe("4");
    // The card never shows an unsaved number (read by class: the open sheet hides the page from the accessibility tree).
    await expect(c.page.locator(".today-card")).toContainText("4 / 10");
    await c.page.unroute("**/v1/episodes/*/samples");
    await sheet.getByRole("button", { name: "Retry" }).click();
    await expect(sheet).toBeHidden();
    await expect(card(c)).toContainText("6 / 10");
    expect(samples(c)).toBe("4,6");
  });

  test("simulated lost reply on Change strength: Check save status finds the reading without storing a second one", async ({ context }) => {
    const c = await account(context);
    await ongoing(c, 3);
    await card(c).getByRole("button", { name: "Change strength" }).click();
    const sheet = c.page.getByRole("dialog", { name: "Bloating ongoing" });
    await sheet.getByRole("radio", { name: "7", exact: true }).click();
    await c.page.route("**/v1/episodes/*/samples", async (r) => { await r.fetch(); await r.abort(); });
    await sheet.getByRole("button", { name: "Save strength" }).click();
    await expect(sheet.getByRole("button", { name: "Check save status" })).toBeVisible();
    await c.page.unroute("**/v1/episodes/*/samples");
    await sheet.getByRole("button", { name: "Check save status" }).click();
    await expect(sheet).toBeHidden();
    await expect(card(c)).toContainText("7 / 10");
    expect(samples(c)).toBe("3,7"); // never a duplicate 7
    await sheetHistorySettled(c.page); // the closed sheet steps the history back; a load sent before that is cancelled
    await c.page.reload();
    await expect(card(c)).toContainText("7 / 10");
  });
});

test.describe("Today card on an empty day (real local backend)", () => {
  test("the logging actions lead, and No bloating so far records a known zero once", async ({ context }) => {
    const c = await account(context);
    await c.page.goto("/today");
    await expect(card(c)).toContainText("No bloating entry yet.");
    const names = ["Log bloating", "Add meal", "Add activity", "No bloating so far"];
    for (const name of names) await expect(card(c).getByRole("button", { name, exact: true })).toBeVisible();
    // Full redesign (9 Dec 2026): a genuinely empty day has nothing to draw, so the card shows the actions only:
    // no blank chart and no zero-count legend.
    await expect(card(c).getByText("Today so far", { exact: true })).toHaveCount(0);
    await expect(ribbon(c)).toHaveCount(0);
    await expect(card(c).getByText(/^0 meals|^0 activit/)).toHaveCount(0);
    // Log bloating opens the right sheet; closing it brings focus back.
    await card(c).getByRole("button", { name: "Log bloating", exact: true }).click();
    await expect(c.page.getByRole("dialog", { name: "Log bloating" })).toBeVisible();
    await c.page.keyboard.press("Escape");
    await expect(card(c).getByRole("button", { name: "Log bloating", exact: true })).toBeFocused();

    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/no-bloating-so-far$/)(r.request()));
    await card(c).getByRole("button", { name: "No bloating so far", exact: true }).click();
    expect((await reply).status()).toBeLessThan(300);
    await expect(toast(c.page)).toHaveText("Noted: no bloating so far today.");
    await expect(card(c)).toContainText("0 / 10");
    await expect(ribbon(c)).toHaveAccessibleName(/^Today: No bloating noted up to /);
    expect(sql(`select count(*) from public.day_marks where user_id = '${uid(c)}' and date = '${c.today}'`)).toBe("1");
    await c.page.reload();
    await expect(card(c)).toContainText("0 / 10");
    await expect(card(c).getByRole("button", { name: "I feel bloated" })).toBeVisible();
  });

  test("simulated failure on No bloating so far: the card explains it, nothing is marked, and a second tap saves", async ({ context }) => {
    const c = await account(context);
    await c.page.goto("/today");
    await c.page.route("**/no-bloating-so-far", (r) => r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Simulated failure." } }) }));
    await card(c).getByRole("button", { name: "No bloating so far", exact: true }).click();
    await expect(card(c).getByText("Couldn’t save. Try again.")).toBeVisible();
    await expect(card(c)).toContainText("No bloating entry yet.");
    expect(sql(`select count(*) from public.day_marks where user_id = '${uid(c)}'`)).toBe("0");
    await c.page.unroute("**/no-bloating-so-far");
    await card(c).getByRole("button", { name: "No bloating so far", exact: true }).click();
    await expect(card(c)).toContainText("0 / 10");
    expect(sql(`select count(*) from public.day_marks where user_id = '${uid(c)}'`)).toBe("1");
  });
});

/** Every visible control in the page's main area can be reached. Each is scrolled to the bottom edge of the view, as
 *  moving down the page with a keyboard does, and must then sit wholly above the bottom bar with nothing on top of it. */
async function everyControlReachable(page: Page) {
  const blocked = await page.evaluate(async () => {
    // The visible "Main" navigation: the bottom bar on a phone (the computer sidebar is in the page too, hidden).
    const bar = Array.from(document.querySelectorAll('nav[aria-label="Main"]')).find((n) => n.getClientRects().length)!.getBoundingClientRect();
    const out: string[] = [];
    for (const el of Array.from(document.querySelectorAll("main :is(button, a[href], summary, [role=radio])")) as HTMLElement[]) {
      const box0 = el.getBoundingClientRect();
      if (!box0.width || !box0.height || getComputedStyle(el).visibility === "hidden") continue;
      el.scrollIntoView({ block: "end" });
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const box = el.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      if (box.bottom > bar.top + 1 || !hit || !(el === hit || el.contains(hit))) out.push(`${(el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40)} [${Math.round(box.top)}-${Math.round(box.bottom)} bar ${Math.round(bar.top)} hit ${hit?.tagName}.${String(hit?.className ?? "").slice(0, 30)}]`);
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    return out;
  });
  expect(blocked).toEqual([]);
}

test.describe("Today card with meals and an activity but no bloating (real local backend)", () => {
  test("the ribbon stays; marks logged together keep their real time in separate lanes, and every entry is in the table", async ({ context }) => {
    const c = await account(context);
    // Two meals and an activity saved within the same minute: their marks would cover each other.
    for (const dish of ["Sample toast", "Sample tea"]) {
      expect((await c.api("POST", "/v1/meals", { save_key: crypto.randomUUID(), dish_text: dish, eaten: { mode: "now" } })).status).toBeLessThan(300);
    }
    expect((await c.api("PUT", `/v1/days/${c.today}/activities`, { taps: [{ activity_id: "ACT-08" }] })).status).toBeLessThan(300);
    await c.page.goto("/today");
    await expect(card(c)).toContainText("No bloating entry yet.");
    await expect(card(c).getByText("Today so far", { exact: true })).toBeVisible();
    await expect(ribbon(c)).toHaveAccessibleName(/2 meals\. 1 activity\.$/);
    // Same x (the real time), three different lanes.
    const marks = await ribbon(c).locator("[data-mark]").evaluateAll((els) => els.map((e) => {
      const r = e.getBoundingClientRect();
      return { kind: e.getAttribute("data-mark"), lane: e.getAttribute("data-lane"), x: Math.round(r.left + r.width / 2), title: e.querySelector("title")?.textContent };
    }));
    expect(marks.map((m) => m.kind).sort()).toEqual(["activity", "meal", "meal"]);
    expect(new Set(marks.map((m) => m.lane)).size).toBe(3);
    expect(Math.max(...marks.map((m) => m.x)) - Math.min(...marks.map((m) => m.x))).toBeLessThanOrEqual(2);
    for (const m of marks) expect(m.title).toMatch(/^(Meal|Activity), \d/);
    // The key counts only what is there, and the table lists every entry with its time.
    await expect(card(c).getByText("2 meals", { exact: true })).toBeVisible();
    await expect(card(c).getByText("1 activity", { exact: true })).toBeVisible();
    await card(c).getByRole("button", { name: "Show as a table" }).click();
    const rows = card(c).getByRole("table").locator("tbody tr");
    await expect(rows).toHaveCount(3);
    await expect(rows.filter({ hasText: "Meal" })).toHaveCount(2);
    await expect(rows.filter({ hasText: "Activity" })).toHaveCount(1);
  });
});

test.describe("Room and wrapping on a small phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the bottom bar leaves room for every control, during an episode and on an empty day", async ({ context }) => {
    const c = await account(context);
    await c.page.goto("/today");
    await expect(card(c)).toContainText("No bloating entry yet.");
    await everyControlReachable(c.page);
    await ongoing(c, 5);
    await everyControlReachable(c.page);
    // The first screen answers the three questions above the bar: the number, the ribbon, then the actions.
    await c.page.evaluate(() => window.scrollTo(0, 0));
    const bar = (await c.page.getByRole("navigation", { name: "Main" }).boundingBox())!;
    const action = (await card(c).getByRole("button", { name: "Change strength" }).boundingBox())!;
    const plot = (await ribbon(c).boundingBox())!;
    const number = (await card(c).locator(".today-reading").boundingBox())!;
    expect(number.y).toBeLessThan(plot.y);
    expect(plot.y).toBeLessThan(action.y);
    expect(action.y + action.height).toBeLessThanOrEqual(bar.y);
  });
});

test.describe("Large text and a narrow screen", () => {
  test.use({ viewport: { width: 320, height: 700 } });

  test("at 200% text the card wraps without sideways scrolling and every control stays reachable", async ({ context }) => {
    const c = await account(context, (page) => page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => {
      const s = document.createElement("style"); s.textContent = "html{font-size:200% !important}"; document.head.appendChild(s);
    })));
    await ongoing(c, 5);
    expect(await c.page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("32px");
    const sideways = await c.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sideways).toBeLessThanOrEqual(0);
    // Nothing in the card is cut off at the side.
    const outside = await card(c).evaluate((root) => {
      const r = root.getBoundingClientRect();
      return Array.from(root.querySelectorAll("button, p, strong, span")).filter((el) => {
        const b = el.getBoundingClientRect();
        return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1);
      }).map((el) => el.textContent?.slice(0, 30));
    });
    expect(outside).toEqual([]);
    await everyControlReachable(c.page);
  });
});

test.describe("Reduce motion", () => {
  test("the new strength appears at once with no animation on the card", async ({ context }) => {
    const c = await account(context);
    await c.page.emulateMedia({ reducedMotion: "reduce" });
    await ongoing(c, 5);
    await card(c).getByRole("button", { name: "Change strength" }).click();
    const sheet = c.page.getByRole("dialog", { name: "Bloating ongoing" });
    await sheet.getByRole("radio", { name: "9", exact: true }).click();
    await sheet.getByRole("button", { name: "Save strength" }).click();
    await expect(card(c)).toContainText("9 / 10");
    const running = await card(c).evaluate((root) => root.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
    expect(running).toBe(0);
    expect(await card(c).locator(".today-reading").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });
});
