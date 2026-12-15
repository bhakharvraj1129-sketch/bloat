// First redesign pass with 21st.dev components (8 Dec 2026), as brought onto the publishing branch's build: the Save
// button (adapted from ddoemonn's Loading Button) on Log bloating, Bloating ongoing and Add meal. (The first pass's
// History card and segmented control are not on this branch: History was rebuilt there.) Every save runs through
// the browser against the real local app and the local
// Supabase in Docker: the API's own reply is read, the record is read back through the app's API and the database,
// and the screen is checked again after a refresh. Failures and lost replies are SIMULATED in the browser with
// Playwright routes (labelled "simulated" in the test names); they never touch the server's data.
import { expect, test, type BrowserContext, type Page, type Request } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { chooseLog } from "./log-chooser";
import { sheetHistorySettled } from "./sheet-history";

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

const nowCard = (c: Ctx) => c.page.getByRole("region", { name: "Bloating now" });

async function openLogBloating(c: Ctx) {
  await c.page.goto("/today");
  await chooseLog(c.page, /^(Bloating|I feel bloated again)$/);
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
    await expect(nowCard(c).getByRole("button", { name: "Bloating ongoing" })).toBeVisible();
    await expect(nowCard(c).getByRole("img", { name: "Current strength: 6 out of 10" })).toBeVisible();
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

  test("simulated server failure: what was chosen stays, the error is explained, and the same button (now Retry) then saves for real", async ({ context }) => {
    const c = await account(context);
    const sheet = await openLogBloating(c);
    await sheet.getByRole("radio", { name: "7", exact: true }).click();
    await c.page.route("**/v1/episodes", (r) => r.request().method() === "POST"
      ? r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Simulated failure: nothing was saved." } }) })
      : r.continue());
    const save = sheet.locator("[data-save-state]");
    await save.click();
    // A server failure (5xx) reads the app's own sentence, never the server's words.
    await expect(sheet.getByText("Couldn’t save. Try again.")).toBeVisible();
    await expect(save).toHaveAttribute("data-save-state", "error");
    await expect(save).toHaveAccessibleName("Retry");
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
    await sheetHistorySettled(c.page); // the closed sheet steps the history back; a load sent before that is cancelled
    await c.page.reload();
    await expect(nowCard(c).getByRole("button", { name: "Bloating ongoing" })).toBeVisible();
    await expect(nowCard(c).getByRole("img", { name: "Current strength: 5 out of 10" })).toBeVisible();
  });
});

test.describe("Save strength on Bloating ongoing (real local backend)", () => {
  test("one tap adds one reading; a simulated lost reply is recovered by Check save status without a second reading", async ({ context }) => {
    const c = await account(context);
    expect((await c.api("POST", "/v1/episodes", { strength: 3, started: { mode: "now" } })).status).toBe(201);
    await c.page.goto("/today");
    await chooseLog(c.page, "Bloating now");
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
    await expect(nowCard(c).getByRole("img", { name: "Current strength: 9 out of 10" })).toBeVisible();
  });
});

test.describe("Save meal on Add meal (real local backend, Free)", () => {
  test("saves once, reads back, shows after a refresh; a simulated failure keeps the words typed; a simulated lost reply is recovered once", async ({ context }) => {
    const c = await account(context);
    await c.page.goto("/today");
    await chooseLog(c.page, "Meal");
    const sheet = c.page.getByRole("dialog", { name: "Add meal" });
    await sheet.getByLabel("What did you have?").fill("Redesign toast");
    // Simulated failure first: nothing stored, the words stay, the same button saves.
    await c.page.route("**/v1/meals", (r) => r.request().method() === "POST"
      ? r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Simulated failure: the meal was not saved." } }) })
      : r.continue());
    await sheet.getByRole("button", { name: "Save meal" }).click();
    await expect(sheet.getByText("Couldn’t save. Try again.")).toBeVisible();
    await expect(sheet.getByLabel("What did you have?")).toHaveValue("Redesign toast");
    expect(count(c, "meals")).toBe(0);
    // Simulated lost reply: the server stores it, the answer is cut.
    await c.page.unroute("**/v1/meals");
    await c.page.route("**/v1/meals", async (r) => { if (r.request().method() !== "POST") return r.continue(); await r.fetch(); await r.abort(); });
    await sheet.getByRole("button", { name: "Retry" }).click();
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
