// A short review video of the full redesign (9 Dec 2026): Today, then Log, then History, then Patterns, twice.
//   Take 1, motion on: Log, Bowel movement, Save. The first save is refused by a SIMULATED server failure (the
//   browser answers instead of the server; labelled on screen). What was entered stays; the button reads Retry.
//   Retry is sent to the real local server, and the sheet closes and the toast shows only after it answers 201.
//   Then History (the day list and the chosen day's card) and Patterns (the food comparison, then all observations).
//   Take 2, the phone's "reduce motion" on: the same path with a save that succeeds first time; nothing slides.
// The same made-up diary as screens.cjs (Alex, India, 21 Oct to 30 Nov 2026, Pro), on the LOCAL stack only, one
// disposable synthetic account with a fixed clock (BLOAT_TEST_LOGIN=1 locally). Never a participant account.
// Usage: node walk-video.cjs <base url> <out dir>   (needs ffmpeg for the .mp4)
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const [base = "http://127.0.0.1:3100", out = "video"] = process.argv.slice(2);
const T = "2026-11-30", OFF = "+05:30";

/** Loads screens.cjs's seed without running its screenshot sets. */
function seedModule() {
  const src = fs.readFileSync(path.join(__dirname, "screens.cjs"), "utf8").replace(/\n\(async \(\) => \{[\s\S]*$/, "\nmodule.exports = { seed };\n");
  const m = { exports: {} };
  new Function("module", "exports", "require", "__dirname", "process", src)(m, m.exports, require, __dirname, { ...process, argv: ["node", "screens.cjs", base, out] });
  return m.exports;
}

async function take(browser, acct, { at, reduce, fail, label, dir }) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, baseURL: base, hasTouch: true,
    extraHTTPHeaders: { "x-bloat-test-now": at }, recordVideo: { dir, size: { width: 390, height: 844 } } });
  // A small label at the top says what is happening (review aid only; it never takes a tap).
  await ctx.addInitScript((text) => document.addEventListener("DOMContentLoaded", () => {
    const tag = document.createElement("div");
    tag.id = "review-tag"; tag.textContent = text;
    tag.setAttribute("style", "position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:9999;pointer-events:none;font:600 12px/1.2 system-ui,sans-serif;padding:5px 10px;border-radius:999px;background:rgba(20,40,32,.85);color:#fff;max-width:92vw;text-align:center");
    document.body.appendChild(tag);
  }), label);
  const say = (page, text) => page.evaluate((t) => { const el = document.getElementById("review-tag"); if (el) el.textContent = t; }, text);
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(at));
  await page.emulateMedia({ colorScheme: "light", reducedMotion: reduce ? "reduce" : "no-preference" });
  await page.goto("/");
  const login = await page.request.post("/v1/auth/test-login", { data: { email: acct.email, password: acct.password } });
  if (!login.ok()) throw new Error(`test sign-in refused: ${login.status()}`);
  await page.goto("/today");
  await page.getByRole("region", { name: "Bloating now" }).waitFor();
  await page.waitForTimeout(1600);

  // Log: Bowel movement.
  await page.getByRole("button", { name: "Log something" }).tap();
  await page.waitForTimeout(900);
  await page.getByRole("button", { name: "Bowel movement" }).tap();
  const sheet = page.getByRole("dialog", { name: "Log bowel movement" });
  await sheet.waitFor();
  await page.waitForTimeout(900);
  const save = sheet.getByRole("button", { name: /^(Save|Retry)$/ });
  if (fail) {
    await page.route("**/v1/bowel", (r) => r.request().method() === "POST"
      ? r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "ERROR", message: "Couldn’t save. Try again." } }) })
      : r.fallback());
    await say(page, "Simulated failure: the next save is refused");
    await page.waitForTimeout(700);
    await save.tap();
    await sheet.getByRole("button", { name: "Retry" }).waitFor();
    await page.waitForTimeout(1800);
    await page.unroute("**/v1/bowel");
    await say(page, "Retry goes to the real local server");
    await page.waitForTimeout(700);
  }
  const reply = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/v1/bowel");
  await save.tap();
  const res = await reply;
  await sheet.waitFor({ state: "hidden" });
  await say(page, `Saved: the server answered ${res.status()}`);
  await page.waitForTimeout(2200);
  await say(page, label);

  // History: the list of days, then one day's card.
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "History" }).tap();
  await page.getByRole("heading", { name: /diary$/ }).first().waitFor();
  await page.waitForTimeout(1400);
  const list = page.getByRole("radio", { name: "List" }).or(page.getByRole("button", { name: "List", exact: true })).first();
  await list.tap();
  await page.waitForTimeout(1200);
  await page.getByRole("list", { name: "Days" }).getByRole("button").nth(3).tap();
  await page.waitForTimeout(2200);

  // Patterns: the food comparison, then every observation with its with and without groups.
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Patterns" }).tap();
  await page.locator(".comparison-scene").first().waitFor();
  await page.waitForTimeout(1500);
  await page.getByRole("link", { name: "All observations" }).tap();
  await page.getByRole("article").first().waitFor();
  await page.waitForTimeout(1200);
  await page.mouse.wheel(0, 380);
  await page.waitForTimeout(1800);
  const video = page.video();
  await ctx.close();
  console.log("take", label, "save", res.status());
  return video.path();
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const raw = path.join(out, "raw");
  fs.rmSync(raw, { recursive: true, force: true });
  const acct = await seedModule().seed();
  const browser = await chromium.launch({ slowMo: 90 });
  const one = await take(browser, acct, { at: `${T}T14:35:00${OFF}`, reduce: false, fail: true, label: "Motion on", dir: raw });
  const two = await take(browser, acct, { at: `${T}T14:50:00${OFF}`, reduce: true, fail: false, label: "Reduce motion on", dir: raw });
  await browser.close();
  const mp4 = path.join(out, "today-log-history-patterns.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", one, "-i", two, "-filter_complex", "[0:v][1:v]concat=n=2:v=1[v]", "-map", "[v]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "27", "-movflags", "+faststart", mp4]);
  fs.rmSync(raw, { recursive: true, force: true });
  console.log("video", mp4);
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
