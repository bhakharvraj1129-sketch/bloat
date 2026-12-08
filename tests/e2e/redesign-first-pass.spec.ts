// First redesign pass with 21st.dev components (8 Dec 2026): the Save button (adapted from ddoemonn's Loading
// Button) and the segmented control (adapted from ddoemonn's Segmented Control), on Today, Log bloating, Bloating
// ongoing, Add meal and History. Every save runs through the browser against the real local app and the local
// Supabase in Docker: the API's own reply is read, the record is read back through the app's API and the database,
// and the screen is checked again after a refresh. Failures and lost replies are SIMULATED in the browser with
// Playwright routes (labelled "simulated" in the test names); they never touch the server's data.
import { expect, test, type BrowserContext, type Page, type Request } from "@playwright/test";
import { execFileSync } from "node:child_process";

const HELP_VERSION = "nhs-bloating-2026-11-07";
type Api = (method: string, url: string, body?: unknown, at?: string) => Promise<{ status: number; body: any }>;
type Ctx = { page: Page; api: Api; email: string; today: string };

function sql(query: string): string {
  return execFileSync("docker", ["exec", "supabase_db_bloat", "psql", "-U", "postgres", "-tAc", query], { encoding: "utf8" }).trim();
}

async function account(context: BrowserContext, pro = false): Promise<Ctx> {
  const page = await context.newPage();
  await page.goto("/");
  const email = `redesign-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  expect((await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } })).ok()).toBe(true);
  const api: Api = (method, url, body, at) => page.evaluate(async ({ method, url, body, at }) => {
    const headers: Record<string, string> = { "content-type": "application/json", "idempotency-key": crypto.randomUUID() };
    if (at) headers["x-bloat-test-now"] = at;
    const r = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store" });
    const text = await r.text();
    let parsed: unknown = null; try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
    return { status: r.status, body: parsed };
  }, { method, url, body, at });
  expect((await api("POST", "/v1/onboarding/commit", {
    age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us",
    help: { viewed_at: new Date().toISOString(), page_version: HELP_VERSION }, consents: ["terms_privacy", "health_data", "wellness_ack"],
    answers: [], medicines: [], followed: [],
  })).status).toBe(201);
  if (pro) expect((await api("POST", "/v1/billing/mock-purchase", { interval: "three_month" })).status).toBe(200);
  const state = (await api("GET", "/v1/me/state")).body;
  return { page, api, email, today: state.today.date };
}

const uid = (c: Ctx) => sql(`select id from auth.users where email = '${c.email}'`);
const count = (c: Ctx, table: string, extra = "") => Number(sql(`select count(*) from public.${table} where user_id = '${uid(c)}'${extra}`));
const isWrite = (method: string, path: RegExp) => (r: Request) => r.method() === method && path.test(new URL(r.url()).pathname);

async function openLogBloating(c: Ctx) {
  await c.page.goto("/today");
  await c.page.getByRole("button", { name: "I feel bloated" }).click();
  const sheet = c.page.getByRole("dialog", { name: "Log bloating" });
  await expect(sheet).toBeVisible();
  return sheet;
}

test.describe("Save button on Log bloating (real local backend)", () => {
  test("saves once: the API answers 201, the record reads back through the API and the database, and Today shows it after a refresh", async ({ context }) => {
    const c = await account(context);
    const sheet = await openLogBloating(c);
    await sheet.getByRole("radio", { name: "6", exact: true }).click();
    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/v1\/episodes$/)(r.request()));
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    const res = await reply;
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.episode.id).toBeTruthy();
    // Read back: the app's own API, then the database row.
    const state = (await c.api("GET", "/v1/me/state")).body;
    expect(state.open_episode.id).toBe(body.episode.id);
    expect(state.open_episode.current_strength).toBe(6);
    expect(count(c, "episodes")).toBe(1);
    expect(sql(`select strength from public.strength_samples where episode_id = '${body.episode.id}'`)).toBe("6");
    await c.page.reload();
    await expect(c.page.getByRole("button", { name: /^Bloating ongoing since .*, strength 6\. Open$/ })).toBeVisible();
  });

  test("a double tap sends one write and stores one record", async ({ context }) => {
    const c = await account(context);
    const sheet = await openLogBloating(c);
    await sheet.getByRole("radio", { name: "4", exact: true }).click();
    let writes = 0;
    c.page.on("request", (r) => { if (isWrite("POST", /\/v1\/episodes$/)(r)) writes++; });
    await sheet.getByRole("button", { name: "Save", exact: true }).dblclick();
    await expect.poll(() => count(c, "episodes")).toBe(1);
    await c.page.waitForTimeout(800);
    expect(writes).toBe(1);
    expect(count(c, "episodes")).toBe(1);
  });

  test("simulated server failure: what was chosen stays, the error is explained, and the same Save button then saves for real", async ({ context }) => {
    const c = await account(context);
    const sheet = await openLogBloating(c);
    await sheet.getByRole("radio", { name: "7", exact: true }).click();
    await c.page.route("**/v1/episodes", (r) => r.request().method() === "POST"
      ? r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Simulated failure: nothing was saved." } }) })
      : r.continue());
    const save = sheet.getByRole("button", { name: "Save", exact: true });
    await save.click();
    await expect(sheet.getByText("Simulated failure: nothing was saved.")).toBeVisible();
    await expect(save).toHaveAttribute("data-save-state", "error");
    await expect(sheet.getByRole("radio", { name: "7", exact: true })).toHaveAttribute("aria-checked", "true"); // kept
    expect(count(c, "episodes")).toBe(0);
    await c.page.unroute("**/v1/episodes");
    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/v1\/episodes$/)(r.request()));
    await save.click();
    expect((await reply).status()).toBe(201);
    await expect.poll(() => count(c, "episodes")).toBe(1);
    expect((await c.api("GET", "/v1/me/state")).body.open_episode.current_strength).toBe(7);
  });

  test("simulated lost reply: the server saves but the answer never arrives; Check save status finds it without saving twice", async ({ context }) => {
    const c = await account(context);
    const sheet = await openLogBloating(c);
    await sheet.getByRole("radio", { name: "5", exact: true }).click();
    // The request reaches the real server (which stores it); only the reply is cut off.
    await c.page.route("**/v1/episodes", async (r) => { if (r.request().method() !== "POST") return r.continue(); await r.fetch(); await r.abort(); });
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    const check = sheet.getByRole("button", { name: "Check save status" });
    await expect(check).toBeVisible();
    await expect(sheet.getByText(/Connection lost\. We can.t tell yet whether this was saved\./)).toBeVisible();
    expect(count(c, "episodes")).toBe(1); // it did reach the server
    await c.page.unroute("**/v1/episodes");
    let writes = 0;
    c.page.on("request", (r) => { if (isWrite("POST", /\/v1\/episodes$/)(r)) writes++; });
    const asked = c.page.waitForResponse((r) => /\/v1\/commands\//.test(r.url()));
    await check.click();
    expect((await asked).status()).toBe(200);
    await expect(sheet).toBeHidden();
    expect(writes).toBe(0); // the check asked; it did not send the save again
    expect(count(c, "episodes")).toBe(1);
    await c.page.reload();
    await expect(c.page.getByRole("button", { name: /^Bloating ongoing since .*, strength 5\. Open$/ })).toBeVisible();
  });
});

test.describe("Save strength on Bloating ongoing (real local backend)", () => {
  test("one tap adds one reading; a simulated lost reply is recovered by Check save status without a second reading", async ({ context }) => {
    const c = await account(context);
    expect((await c.api("POST", "/v1/episodes", { strength: 3, started: { mode: "now" } })).status).toBe(201);
    await c.page.goto("/today");
    await c.page.getByRole("button", { name: /^Bloating ongoing since/ }).click();
    const sheet = c.page.getByRole("dialog", { name: "Bloating ongoing" });
    await sheet.getByRole("button", { name: "Change strength" }).click();
    await sheet.getByRole("radio", { name: "8", exact: true }).click();
    const reply = c.page.waitForResponse((r) => isWrite("POST", /\/v1\/episodes\/[^/]+\/samples$/)(r.request()));
    await sheet.getByRole("button", { name: "Save strength" }).click();
    expect((await reply).status()).toBeLessThan(300);
    await expect.poll(() => count(c, "strength_samples")).toBe(2);
    expect((await c.api("GET", "/v1/me/state")).body.open_episode.current_strength).toBe(8);

    await sheet.getByRole("button", { name: "Change strength" }).click();
    await sheet.getByRole("radio", { name: "9", exact: true }).click();
    await c.page.route("**/v1/episodes/*/samples", async (r) => { await r.fetch(); await r.abort(); });
    await sheet.getByRole("button", { name: "Save strength" }).click();
    await expect(sheet.getByRole("button", { name: "Check save status" })).toBeVisible();
    await c.page.unroute("**/v1/episodes/*/samples");
    await sheet.getByRole("button", { name: "Check save status" }).click();
    await expect(sheet.getByRole("button", { name: "Change strength" })).toBeVisible();
    expect(count(c, "strength_samples")).toBe(3); // 3, then 8, then 9: never a duplicate 9
    await c.page.reload();
    await expect(c.page.getByRole("button", { name: /strength 9\. Open$/ })).toBeVisible();
  });
});

test.describe("Save meal on Add meal (real local backend, Free)", () => {
  test("saves once, reads back, shows after a refresh; a simulated failure keeps the words typed; a simulated lost reply is recovered once", async ({ context }) => {
    const c = await account(context);
    await c.page.goto("/today");
    await c.page.getByRole("button", { name: "Add meal" }).click();
    const sheet = c.page.getByRole("dialog", { name: "Add meal" });
    await sheet.getByLabel("What did you have?").fill("Redesign toast");
    // Simulated failure first: nothing stored, the words stay, the same button saves.
    await c.page.route("**/v1/meals", (r) => r.request().method() === "POST"
      ? r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Simulated failure: the meal was not saved." } }) })
      : r.continue());
    await sheet.getByRole("button", { name: "Save meal" }).click();
    await expect(sheet.getByText("Simulated failure: the meal was not saved.")).toBeVisible();
    await expect(sheet.getByLabel("What did you have?")).toHaveValue("Redesign toast");
    expect(count(c, "meals")).toBe(0);
    // Simulated lost reply: the server stores it, the answer is cut.
    await c.page.unroute("**/v1/meals");
    await c.page.route("**/v1/meals", async (r) => { if (r.request().method() !== "POST") return r.continue(); await r.fetch(); await r.abort(); });
    await sheet.getByRole("button", { name: "Save meal" }).click();
    await expect(sheet.getByRole("button", { name: "Check save status" })).toBeVisible();
    await c.page.unroute("**/v1/meals");
    await sheet.getByRole("button", { name: "Check save status" }).click();
    await expect(sheet).toBeHidden();
    expect(count(c, "meals", " and dish_text = 'Redesign toast'")).toBe(1);
    const day = (await c.api("GET", `/v1/days/${c.today}`)).body;
    expect(day.meals.map((m: any) => m.dish_text)).toEqual(["Redesign toast"]);
    await c.page.reload();
    await expect(c.page.getByRole("region", { name: "Today so far" }).getByText("Redesign toast")).toBeVisible();
  });
});

test.describe("History switches and the chosen day (real local data)", () => {
  async function pastDays(c: Ctx) {
    // Five finished days, each with a bloating record and a confirmed review, through the real API with the test clock.
    sql(`update public.profiles set created_at = now() - interval '8 days' where user_id = '${uid(c)}'`);
    const days: string[] = [];
    for (let k = 5; k >= 1; k--) {
      const d = new Date(Date.parse(`${c.today}T12:00:00Z`) - k * 86_400_000).toISOString().slice(0, 10);
      days.push(d);
      const evening = new Date(`${d}T20:00:00-05:00`).toISOString();
      const ep = await c.api("POST", "/v1/episodes", { strength: k + 2, started: { mode: "exact", local: `${d}T12:00`, zone: "America/New_York" } }, evening);
      expect(ep.status).toBe(201);
      expect((await c.api("POST", `/v1/episodes/${ep.body.episode.id}/end`, { ended: { mode: "exact", local: `${d}T14:00`, zone: "America/New_York" } }, evening)).status).toBeLessThan(300);
      const nextMorning = new Date(Date.parse(`${d}T12:00:00Z`) + 86_400_000 + 3 * 3_600_000).toISOString();
      expect((await c.api("PUT", `/v1/days/${d}/review`, { worst: k + 2, whole_day: "yes" }, nextMorning)).status).toBeLessThan(300);
    }
    return days;
  }

  test("Pro: one tab stop, arrow keys move the choice, the chosen day reads the same as the API without hovering, and the list has every API day", async ({ context }) => {
    const c = await account(context, true);
    await pastDays(c);
    const hist = (await c.api("GET", "/v1/history")).body;
    await c.page.goto("/history");
    const view = c.page.getByRole("radiogroup", { name: "Show your days as" });
    await expect(view.getByRole("radio", { name: "Chart" })).toHaveAttribute("aria-checked", "true");
    // Roving focus: only the chosen option is in the Tab order.
    await expect(view.getByRole("radio", { name: "Chart" })).toHaveAttribute("tabindex", "0");
    await expect(view.getByRole("radio", { name: "Calendar" })).toHaveAttribute("tabindex", "-1");
    // The chosen day: the latest day with a record, in words, matching the API's numbers.
    const latest = hist.days.find((d: any) => d.status !== "UNKNOWN");
    const card = c.page.locator("[data-day-details]");
    await expect(card).toContainText(latest.score !== null ? `Bloat Score ${latest.score}` : `Highest logged ${latest.highest_logged}`);
    await expect(card).toContainText(`${latest.episodes} bloating, ${latest.meals} ${latest.meals === 1 ? "meal" : "meals"}`);
    // Previous day: the API's day before.
    const idx = hist.days.findIndex((d: any) => d.date === latest.date);
    const before = hist.days[idx + 1];
    await card.getByRole("button", { name: "Previous day" }).click();
    await expect(card).toContainText(before.score !== null ? `Bloat Score ${before.score}` : before.highest_logged !== null ? `Highest logged ${before.highest_logged}` : "No score");
    // A day with nothing logged reads as "No score" (never 0), as the API has it.
    const empty = hist.days.find((d: any) => d.status === "UNKNOWN" && d.date < before.date);
    expect(empty, "the seeded range has an empty day").toBeTruthy();
    for (let i = 0; i < 12 && !(await card.innerText()).includes("No score"); i++) await card.getByRole("button", { name: "Previous day" }).click();
    await expect(card).toContainText("No score");
    await expect(card).toContainText("0 bloating, 0 meals");
    // Keyboard: arrow right moves the choice and the focus.
    await view.getByRole("radio", { name: "Chart" }).focus();
    await c.page.keyboard.press("ArrowRight");
    await expect(view.getByRole("radio", { name: "Calendar" })).toHaveAttribute("aria-checked", "true");
    await expect(view.getByRole("radio", { name: "Calendar" })).toBeFocused();
    await c.page.keyboard.press("End");
    await expect(view.getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "true");
    // The list shows every day the API returned.
    await expect(c.page.locator('a[href^="/day/"]').filter({ hasText: /episode/ })).toHaveCount(hist.days.length);
  });

  for (const mode of ["zoom", "text"] as const) {
    test(`${mode === "zoom" ? "195 px viewport (simulates 200% browser zoom; not real browser zoom)" : "larger text (root text doubled; simulates a larger default text setting)"}: the chosen-day card's buttons and both switches stay inside the screen and still work`, async ({ browser }) => {
      test.setTimeout(120_000);
      const context = await browser.newContext(mode === "zoom" ? { viewport: { width: 195, height: 422 } } : { viewport: { width: 390, height: 844 } });
      if (mode === "text") {
        await context.addInitScript(() => { document.addEventListener("DOMContentLoaded", () => { const st = document.createElement("style"); st.textContent = "html{font-size:200% !important}"; document.head.appendChild(st); }); });
      }
      const c = await account(context, true);
      await pastDays(c);
      const hist = (await c.api("GET", "/v1/history")).body;
      await c.page.goto("/history", { waitUntil: "networkidle" });
      const card = c.page.locator("[data-day-details]");
      await expect(card).toBeVisible();
      const width = await c.page.evaluate(() => document.documentElement.clientWidth);
      expect(await c.page.evaluate(() => document.scrollingElement!.scrollWidth), "nothing sideways").toBeLessThanOrEqual(width + 1);
      const inside = async (what: string, el: ReturnType<Page["locator"]>) => {
        await el.scrollIntoViewIfNeeded();
        const b = (await el.boundingBox())!;
        expect(b, `${what} is shown`).toBeTruthy();
        expect(b.x, `${what}: left edge inside the screen`).toBeGreaterThanOrEqual(-1);
        expect(b.x + b.width, `${what}: right edge inside the screen`).toBeLessThanOrEqual(width + 1);
      };
      // The chosen-day card's controls (the wrap fix of 91fc627).
      await inside("Previous day", card.getByRole("button", { name: "Previous day" }));
      await inside("Next day", card.getByRole("button", { name: "Next day" }));
      await inside("Open day link", card.getByRole("link", { name: /^Open / }));
      // Both switches: every option inside the screen; when the words do not fit in one row they wrap.
      for (const name of ["Show your days as", "Range"]) {
        const group = c.page.getByRole("radiogroup", { name });
        for (const radio of await group.getByRole("radio").all()) await inside(`${name}: ${await radio.innerText()}`, radio);
      }
      // Still works at this size: Previous day shows the API's day before, in words.
      const latest = hist.days.find((d: any) => d.status !== "UNKNOWN");
      const before = hist.days[hist.days.findIndex((d: any) => d.date === latest.date) + 1];
      await card.getByRole("button", { name: "Previous day" }).click();
      await expect(card).toContainText(before.score !== null ? `Bloat Score ${before.score}` : before.highest_logged !== null ? `Highest logged ${before.highest_logged}` : "No score");
      await context.close();
    });
  }

  test("Reduce motion (the app's own setting) stops the thumb from sliding; Free has the list without the chart switch", async ({ context }) => {
    const c = await account(context, true);
    await c.page.addInitScript(() => localStorage.setItem("bb-motion", "reduce"));
    await c.page.goto("/history");
    const thumb = c.page.locator("[data-seg-thumb]").first();
    await expect(thumb).toBeVisible();
    expect(await thumb.evaluate((e) => getComputedStyle(e).transitionDuration)).toMatch(/^0s/);
    const free = await account(context, false);
    await free.page.goto("/history");
    await expect(free.page.getByRole("heading", { name: "History" })).toBeVisible();
    await expect(free.page.getByRole("radiogroup", { name: "Show your days as" })).toHaveCount(0);
    await expect(free.page.getByText("Your days", { exact: true })).toBeVisible();
  });
});
