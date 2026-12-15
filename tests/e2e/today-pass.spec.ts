// Today pass (8 Dec 2026), on the Silver Today since 15 Dec 2026 (DECISIONS.md choice 54): the orb says what is
// happening now, the episode button and the quick tiles say what to do next, and "Today so far" lists what has changed
// today (the day ribbon was replaced by the reference's Today). These checks drive the card's own actions through the browser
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
const soFar = (c: Ctx) => c.page.getByRole("region", { name: "Today so far" });
const episodeButton = (c: Ctx) => c.page.locator("#episode");
// Read by class while a sheet is open: the open sheet hides the page from the accessibility tree.
const orb = (c: Ctx) => c.page.locator(".s-heroscore .s-orb");
const toasts = (page: Page) => page.locator("[data-sonner-toast]");
const ongoingSheet = (c: Ctx) => c.page.getByRole("dialog", { name: "Bloating ongoing" });

async function ongoing(c: Ctx, strength = 5) {
  expect((await c.api("POST", "/v1/episodes", { strength, started: { mode: "now" } })).status).toBe(201);
  await c.page.goto("/today");
  await expect(card(c).getByRole("img", { name: `Current strength: ${strength} out of 10` })).toBeVisible();
}

/** Opens the ongoing sheet from Today's episode button, then its strength scale. */
async function changeStrength(c: Ctx) {
  await episodeButton(c).click();
  const sheet = ongoingSheet(c);
  await sheet.getByRole("button", { name: "Change strength" }).click();
  return sheet;
}

test.describe("Today during an episode (real local backend)", () => {
  test("Change strength saves one reading, and the number updates and survives a refresh", async ({ context }) => {
    const c = await account(context);
    await ongoing(c, 5);
    await expect(episodeButton(c)).toHaveText("Bloating ongoing");
    const sheet = await changeStrength(c);
    await sheet.getByRole("radio", { name: "8", exact: true }).click();
    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/v1\/episodes\/[^/]+\/samples$/)(r.request()));
    await sheet.getByRole("button", { name: "Save strength" }).click();
    expect((await reply).status()).toBe(201);
    // The sheet stays open and says "Saved"; the reading joins its list, and the orb behind it shows what the server stored.
    await expect(sheet.getByText("Saved", { exact: true })).toBeVisible();
    await expect(sheet.getByRole("listitem").filter({ hasText: "8/10" })).toBeVisible();
    await expect(orb(c)).toHaveAttribute("aria-label", "Current strength: 8 out of 10");
    await expect(toasts(c.page)).toHaveCount(0); // Today confirms inline, never with a toast
    await c.page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(episodeButton(c)).toBeFocused(); // focus comes back to the control that opened the sheet
    await expect(card(c).getByRole("img", { name: "Current strength: 8 out of 10" })).toBeVisible();
    // Read back: the app's API, then the database.
    expect((await c.api("GET", "/v1/me/state")).body.open_episode.current_strength).toBe(8);
    expect(samples(c)).toBe("5,8");
    await sheetHistorySettled(c.page); // the closed sheet steps the history back; a load sent before that is cancelled
    await c.page.reload();
    await expect(card(c).getByRole("img", { name: "Current strength: 8 out of 10" })).toBeVisible();
  });

  test("It's gone ends the episode in the database, and Today shows the day's highest and the ended entry", async ({ context }) => {
    const c = await account(context);
    await ongoing(c, 6);
    await episodeButton(c).click();
    await ongoingSheet(c).getByRole("button", { name: "It's gone" }).click();
    const end = c.page.getByRole("dialog", { name: /bloating ended/i });
    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/v1\/episodes\/[^/]+\/end$/)(r.request()));
    await end.getByRole("button", { name: "Save", exact: true }).click();
    expect((await reply).status()).toBeLessThan(300);
    await end.getByRole("button", { name: "Done" }).click();
    await expect(episodeButton(c)).toHaveText("I feel bloated");
    await expect(card(c).getByRole("img", { name: "Highest logged so far: 6 out of 10" })).toBeVisible();
    const row = soFar(c).getByRole("link", { name: /^Bloating · 6\/10, .+\. Open in the day’s entries$/ });
    await expect(row).toBeVisible();
    expect(sql(`select count(*) from public.episodes where user_id = '${uid(c)}' and ended_at is not null`)).toBe("1");
    expect((await c.api("GET", "/v1/me/state")).body.open_episode).toBeNull();
    await sheetHistorySettled(c.page);
    await c.page.reload();
    await expect(card(c).getByRole("img", { name: "Highest logged so far: 6 out of 10" })).toBeVisible();
    await expect(row).toBeVisible();
  });

  test("simulated server failure on Change strength: the chosen strength stays, nothing is stored, and Retry then saves once", async ({ context }) => {
    const c = await account(context);
    await ongoing(c, 4);
    const sheet = await changeStrength(c);
    await sheet.getByRole("radio", { name: "6", exact: true }).click();
    await c.page.route("**/v1/episodes/*/samples", (r) => r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Simulated failure: nothing was saved." } }) }));
    await sheet.getByRole("button", { name: "Save strength" }).click();
    await expect(sheet.getByText("Couldn’t save. Try again.")).toBeVisible();
    await expect(sheet.getByRole("radio", { name: "6", exact: true })).toBeChecked();
    expect(samples(c)).toBe("4");
    // Today never shows an unsaved number, and nothing says "Saved".
    await expect(orb(c)).toHaveAttribute("aria-label", "Current strength: 4 out of 10");
    await expect(sheet.getByText("Saved", { exact: true })).toHaveCount(0);
    await c.page.unroute("**/v1/episodes/*/samples");
    await sheet.getByRole("button", { name: "Retry" }).click();
    await expect(sheet.getByText("Saved", { exact: true })).toBeVisible();
    await expect(orb(c)).toHaveAttribute("aria-label", "Current strength: 6 out of 10");
    expect(samples(c)).toBe("4,6");
  });

  test("simulated lost reply on Change strength: Check save status finds the reading without storing a second one", async ({ context }) => {
    const c = await account(context);
    await ongoing(c, 3);
    const sheet = await changeStrength(c);
    await sheet.getByRole("radio", { name: "7", exact: true }).click();
    await c.page.route("**/v1/episodes/*/samples", async (r) => { await r.fetch(); await r.abort(); });
    await sheet.getByRole("button", { name: "Save strength" }).click();
    await expect(sheet.getByRole("button", { name: "Check save status" })).toBeVisible();
    await c.page.unroute("**/v1/episodes/*/samples");
    await sheet.getByRole("button", { name: "Check save status" }).click();
    await expect(sheet.getByText("Saved", { exact: true })).toBeVisible();
    await expect(orb(c)).toHaveAttribute("aria-label", "Current strength: 7 out of 10");
    expect(samples(c)).toBe("3,7"); // never a duplicate 7
    await c.page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await sheetHistorySettled(c.page); // the closed sheet steps the history back; a load sent before that is cancelled
    await c.page.reload();
    await expect(card(c).getByRole("img", { name: "Current strength: 7 out of 10" })).toBeVisible();
  });
});

test.describe("Today on an empty day (real local backend)", () => {
  test("the logging actions lead, and No bloating so far today records a known zero once", async ({ context }) => {
    const c = await account(context);
    await c.page.goto("/today");
    await expect(card(c).getByRole("img", { name: "No bloating entry yet" })).toBeVisible();
    await expect(soFar(c).getByText("Nothing logged today.")).toBeVisible();
    await expect(episodeButton(c)).toHaveText("I feel bloated");
    for (const name of ["Meal", "Activity"]) await expect(c.page.locator(".s-quick").getByRole("button", { name, exact: true })).toBeVisible();
    await expect(c.page.getByRole("button", { name: "No bloating so far today" })).toBeVisible();
    // A genuinely empty day has nothing to count: no zero-count legend.
    await expect(c.page.getByText(/^0 meals|^0 activit/)).toHaveCount(0);
    // I feel bloated opens the right sheet; closing it brings focus back.
    await episodeButton(c).click();
    await expect(c.page.getByRole("dialog", { name: "Log bloating" })).toBeVisible();
    await c.page.keyboard.press("Escape");
    await expect(episodeButton(c)).toBeFocused();

    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/no-bloating-so-far$/)(r.request()));
    await c.page.getByRole("button", { name: "No bloating so far today" }).click();
    expect((await reply).status()).toBeLessThan(300);
    await expect(soFar(c).getByRole("status")).toContainText("Saved");
    await expect(card(c).getByRole("img", { name: "No bloating so far: 0 out of 10" })).toBeVisible();
    expect(sql(`select count(*) from public.day_marks where user_id = '${uid(c)}' and date = '${c.today}'`)).toBe("1");
    await c.page.reload();
    await expect(card(c).getByRole("img", { name: "No bloating so far: 0 out of 10" })).toBeVisible();
    await expect(episodeButton(c)).toHaveText("I feel bloated");
    await expect(c.page.getByRole("button", { name: "No bloating so far today" })).toHaveCount(0);
  });

  test("simulated failure on No bloating so far today: Today explains it, nothing is marked, and a second tap saves", async ({ context }) => {
    const c = await account(context);
    await c.page.goto("/today");
    await c.page.route("**/no-bloating-so-far", (r) => r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Simulated failure." } }) }));
    await c.page.getByRole("button", { name: "No bloating so far today" }).click();
    await expect(c.page.getByText("Couldn’t save. Try again.")).toBeVisible();
    await expect(card(c).getByRole("img", { name: "No bloating entry yet" })).toBeVisible();
    await expect(soFar(c).getByText("Saved")).toHaveCount(0);
    expect(sql(`select count(*) from public.day_marks where user_id = '${uid(c)}'`)).toBe("0");
    await c.page.unroute("**/no-bloating-so-far");
    await c.page.getByRole("button", { name: "No bloating so far today" }).click();
    await expect(card(c).getByRole("img", { name: "No bloating so far: 0 out of 10" })).toBeVisible();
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

test.describe("Today with meals and an activity but no bloating (real local backend)", () => {
  test("every entry is listed with its time, and the score still says there is no bloating entry", async ({ context }) => {
    const c = await account(context);
    // Two meals and an activity saved within the same minute.
    for (const dish of ["Sample toast", "Sample tea"]) {
      expect((await c.api("POST", "/v1/meals", { save_key: crypto.randomUUID(), dish_text: dish, eaten: { mode: "now" } })).status).toBeLessThan(300);
    }
    expect((await c.api("PUT", `/v1/days/${c.today}/activities`, { taps: [{ activity_id: "ACT-08" }] })).status).toBeLessThan(300);
    await c.page.goto("/today");
    await expect(card(c).getByRole("img", { name: "No bloating entry yet" })).toBeVisible();
    const rows = soFar(c).getByRole("link", { name: /, \d{1,2}:\d{2}.*\. Open in the day’s entries$/ });
    await expect(rows).toHaveCount(3);
    for (const dish of ["Sample toast", "Sample tea"]) await expect(soFar(c).getByRole("link", { name: new RegExp(`^${dish}, `) })).toBeVisible();
  });
});

test.describe("Room and wrapping on a small phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the bottom bar leaves room for every control, during an episode and on an empty day", async ({ context }) => {
    const c = await account(context);
    await c.page.goto("/today");
    await expect(card(c).getByRole("img", { name: "No bloating entry yet" })).toBeVisible();
    await everyControlReachable(c.page);
    await ongoing(c, 5);
    await everyControlReachable(c.page);
    // The first screen answers the two questions above the bar: the number, then the action.
    await c.page.evaluate(() => window.scrollTo(0, 0));
    const bar = (await c.page.getByRole("navigation", { name: "Main" }).boundingBox())!;
    const action = (await episodeButton(c).boundingBox())!;
    const number = (await orb(c).boundingBox())!;
    expect(number.y + number.height).toBeLessThanOrEqual(action.y);
    expect(action.y + action.height).toBeLessThanOrEqual(bar.y);
  });
});

test.describe("Large text and a narrow screen", () => {
  test.use({ viewport: { width: 320, height: 700 } });

  test("at 200% text Today wraps without sideways scrolling and every control stays reachable", async ({ context }) => {
    const c = await account(context, (page) => page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => {
      const s = document.createElement("style"); s.textContent = "html{font-size:200% !important}"; document.head.appendChild(s);
    })));
    await ongoing(c, 5);
    expect(await c.page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("32px");
    const sideways = await c.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sideways).toBeLessThanOrEqual(0);
    // Nothing in the region is cut off at the side.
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
  test("the new strength appears at once with no animation on Today", async ({ context }) => {
    const c = await account(context);
    await c.page.emulateMedia({ reducedMotion: "reduce" });
    await ongoing(c, 5);
    const sheet = await changeStrength(c);
    await sheet.getByRole("radio", { name: "9", exact: true }).click();
    await sheet.getByRole("button", { name: "Save strength" }).click();
    await expect(sheet.getByText("Saved", { exact: true })).toBeVisible();
    await c.page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(card(c).getByRole("img", { name: "Current strength: 9 out of 10" })).toBeVisible();
    const running = await card(c).evaluate((root) => root.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
    expect(running).toBe(0);
    // The number does not roll: only the final value is there, fully shown.
    await expect(card(c).locator(".s-bigvalue span")).toHaveCount(1);
    await expect(card(c).locator(".s-bigvalue")).toHaveText("9");
    expect(await card(c).locator(".s-bigvalue").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });
});
