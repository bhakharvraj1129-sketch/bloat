// Checks the visual sample's interactions and, with --record <dir>, records the short motion video.
// Usage: node walk.cjs <base url> [--record <dir>]   Prints PASS/FAIL per check; exits 1 on any failure.
const { chromium } = require("playwright");
const fs = require("fs");

const [base, flag, videoDir] = process.argv.slice(2);
const record = flag === "--record";
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`); };

(async () => {
  const browser = await chromium.launch();
  const size = record ? { width: 422, height: 920 } : { width: 1400, height: 1000 }; // recording: the 390 px sample alone, with a caption line under it
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, ...(record ? { recordVideo: { dir: videoDir, size } } : {}) });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const pause = (ms) => page.waitForTimeout(record ? ms : Math.min(ms, 320)); // never shorter than a 250 ms slide
  await page.goto(base, { waitUntil: "load" });
  await page.waitForFunction(() => window.__sample && window.__sample.api());
  if (record) {
    await page.addStyleTag({ content: "#tapdot{position:fixed;z-index:99999;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:rgba(22,24,29,.30);border:2px solid #fff;pointer-events:none;transition:transform .12s,background .12s;left:-60px;top:-60px}#tapdot.down{transform:scale(.7);background:rgba(22,24,29,.55)}.ref-col,.notes{display:none!important}#say{position:fixed;z-index:99998;left:0;right:0;bottom:0;height:52px;display:flex;align-items:center;justify-content:center;padding:0 16px;background:#16181d;color:#fff;font:600 14px/1.3 system-ui,sans-serif;text-align:center}" });
    await page.evaluate(() => { const s = document.createElement("div"); s.id = "say"; document.body.appendChild(s); });
    await page.evaluate(() => { const d = document.createElement("div"); d.id = "tapdot"; document.body.appendChild(d); addEventListener("mousemove", (e) => { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; }, true); addEventListener("mousedown", () => d.classList.add("down"), true); addEventListener("mouseup", () => d.classList.remove("down"), true); });
  }
  // A caption line under the sample in the recording only (third-party reference images are hidden there).
  const say = (t) => (record ? page.evaluate((t) => { document.getElementById("say").textContent = t; }, t) : null);
  // Keep the phone screen in view (it sits under the settings bar).
  const keep = () => page.evaluate(() => { const el = document.querySelector(".screen"); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 12); });
  await keep();
  const app = page.locator(".screen .sample").first();
  const main = app.locator("#sample-main");
  const sheet = app.locator('[data-slot="drawer-content"]');
  const closed = () => sheet.waitFor({ state: "detached", timeout: 3000 }).then(() => true, () => false);
  const saves = () => app.locator("[data-sonner-toaster]").getByText("Meal saved.").count();
  const overflow = () => page.evaluate(() => { const m = document.querySelector("#sample-main"); return m.scrollWidth - m.clientWidth; });
  const setOpt = async (label) => { const l = page.locator(".toolbar label", { hasText: label }).first(); if (record) await l.dispatchEvent("click"); else await l.click(); await pause(300); await keep(); };
  const mealRow = () => main.getByRole("button", { name: /^Meal/ });
  const answer = (name) => sheet.getByRole("radio", { name, exact: true });
  const drag = async (loc, dx, dy) => {
    await keep(); await page.waitForTimeout(60);
    const b = await loc.boundingBox();
    const x = b.x + b.width * 0.5, y = b.y + Math.min(b.height * 0.5, 30);
    await page.mouse.move(x, y); await page.mouse.down();
    for (let i = 1; i <= 12; i++) { await page.mouse.move(x + (dx * i) / 12, y + (dy * i) / 12); await page.waitForTimeout(16); }
    await page.mouse.up(); await pause(600);
  };
  const type = async (text) => { const f = sheet.locator("#ml01"); await f.click(); await f.pressSequentially(text, { delay: record ? 40 : 0 }); };

  // ---- Today and a save that works
  await say("Today. Tap Meal, type, pick answers, Save");
  await pause(1200);
  check("Today leads with the day's summary", await main.getByText("Highest logged so far").isVisible());
  check("No sideways scrolling on Today", (await overflow()) <= 0);
  await mealRow().scrollIntoViewIfNeeded(); await keep(); await pause(500);
  await mealRow().click(); await pause(800);
  check("The Meal row opens the Add meal sheet (shadcn Drawer)", await sheet.isVisible());
  check("Save waits until something is typed", await sheet.getByRole("button", { name: "Save" }).isDisabled());
  await type("Vegetable pulao"); await pause(300);
  await answer("Medium").click(); await pause(350);
  check("A chosen answer tile is marked", (await answer("Medium").getAttribute("aria-checked")) === "true" || (await answer("Medium").getAttribute("data-state")) === "on");
  await answer("Medium").click(); await pause(250);
  check("Tapping the chosen tile again clears it (unanswered stays unanswered)", (await answer("Medium").getAttribute("data-state")) !== "on");
  await answer("Medium").click(); await pause(250);
  await answer("Usual pace").click(); await pause(400);
  let before = await saves();
  await sheet.getByRole("button", { name: "Save" }).click();
  await page.waitForTimeout(150);
  check("Pressing Save shows Saving… and claims nothing yet", (await sheet.getByRole("button", { name: "Saving…" }).isVisible()) && (await saves()) === before);
  await app.getByText("Meal saved.").waitFor({ timeout: 4000 });
  check("Meal saved. appears when the pretend server answers", true);
  check("The sheet closes after the save", await closed());
  check("The new meal arrives in Today so far", await main.getByText("Vegetable pulao").isVisible());
  await pause(1600);

  // ---- Connection lost, then Check save status
  await say("Connection lost: nothing claims it saved");
  await setOpt("Connection lost, was saved");
  await mealRow().click(); await pause(700);
  await type("Curd rice"); await pause(300);
  before = await saves();
  await sheet.getByRole("button", { name: "Save" }).click();
  await sheet.getByText("Connection lost. We can't tell yet whether this was saved.").waitFor({ timeout: 4000 });
  check("A lost connection says it can't tell yet, and nothing says saved", (await saves()) <= before);
  await pause(900);
  await sheet.getByRole("button", { name: "Check save status" }).click();
  await app.getByText("Meal saved.").first().waitFor({ timeout: 4000 });
  check("Check save status finds it saved", (await closed()) && await main.getByText("Curd rice").first().isVisible());
  await pause(1300);

  // ---- Fails, locked while saving, retry works
  await say("A failed save keeps what you typed");
  await setOpt("Fails");
  await mealRow().click(); await pause(600);
  await type("Idli and sambar");
  before = await saves();
  await sheet.getByRole("button", { name: "Save" }).click();
  await page.keyboard.press("Escape"); await page.waitForTimeout(120);
  check("While saving, the sheet cannot be closed", await sheet.isVisible());
  await sheet.getByText("Nothing was saved. Try again.").waitFor({ timeout: 4000 });
  check("A failed save says nothing was saved and keeps the input", (await saves()) <= before && (await sheet.locator("#ml01").inputValue()) === "Idli and sambar");
  await sheet.getByRole("button", { name: "Save" }).click();
  await app.getByText("Meal saved.").first().waitFor({ timeout: 4000 });
  check("Trying again saves it", await closed());
  await setOpt("Saves"); await pause(400);

  // ---- Unsaved input: swipe on the sheet's top, Escape and a tap outside all ask
  await say("Unsaved typing: a swipe down asks first");
  await mealRow().click(); await pause(700);
  await type("Khichdi"); await pause(400);
  await drag(sheet.getByRole("heading", { name: "Add meal" }), 0, 160);
  check("A swipe with unsaved input asks instead of closing", (await sheet.isVisible()) && (await sheet.getByText("Close without saving?").isVisible()));
  await pause(1100);
  await sheet.getByRole("button", { name: "Keep editing" }).click(); await pause(500);
  check("Keep editing keeps what was typed", (await sheet.locator("#ml01").inputValue()) === "Khichdi");
  await page.keyboard.press("Escape"); await pause(500);
  check("Escape with unsaved input asks", await sheet.getByText("Close without saving?").isVisible());
  await sheet.getByRole("button", { name: "Keep editing" }).click(); await pause(400);
  await keep(); const fb = await app.boundingBox(); await page.mouse.click(fb.x + fb.width / 2, fb.y + 40); await pause(500);
  check("A tap outside with unsaved input asks", await sheet.getByText("Close without saving?").isVisible());
  await sheet.getByRole("button", { name: "Close without saving" }).click();
  check("Close without saving closes and saves nothing", (await closed()) && !(await main.getByText("Khichdi").count()));
  await mealRow().click(); await page.waitForTimeout(800); // Vaul ignores drags in the first 500 ms after opening
  await drag(sheet.getByRole("heading", { name: "Add meal" }), 0, 420);
  check("An empty sheet closes with a swipe (Vaul)", await closed());
  await pause(500);

  // ---- Patterns and Balloons
  await say("Patterns: Balloons, arrows and swipe");
  await app.locator('nav[aria-label="Main"]').getByRole("button", { name: "Patterns" }).click(); await pause(1100);
  check("Patterns opens with the balloon card first", (await main.locator("article.bcard").isVisible()) && (await main.getByText("1 of 3").isVisible()));
  check("No sideways scrolling on Patterns", (await overflow()) <= 0);
  await main.getByRole("button", { name: "Next item" }).click(); await pause(900);
  check("Next shows the second item", await main.getByText("2 of 3").isVisible());
  await drag(main.locator("article.bcard"), -170, 0);
  check("Swiping the card left shows the third item", await main.getByText("3 of 3").isVisible());
  await main.locator("article.bcard").focus(); await page.keyboard.press("ArrowLeft"); await pause(800);
  check("The left arrow key goes back", await main.getByText("2 of 3").isVisible());
  await main.getByRole("button", { name: /^Ate quickly/ }).scrollIntoViewIfNeeded(); await keep(); await pause(300);
  await main.getByRole("button", { name: /^Ate quickly/ }).click(); await pause(800);
  check("A row in the list shows its balloons", await main.getByText("1 of 3").isVisible());

  // ---- Settings: Hide charts and Reduce motion
  await say("Hide charts, then Reduce motion");
  await setOpt("Hide charts"); await pause(600);
  check("Hide charts shows the same numbers as text", await main.getByText("Charts are hidden in You. Every number is still here.").isVisible());
  await setOpt("Hide charts");
  await setOpt("Reduce motion");
  check("Reduce motion turns every transition off", await page.evaluate(() => getComputedStyle(document.querySelector(".screen .press")).transitionDuration === "0s"));
  await main.getByRole("button", { name: "Next item" }).click(); await page.waitForTimeout(40);
  check("With reduce motion the next card shows at once", (await main.locator("article.bcard").count()) === 1);
  await app.locator('nav[aria-label="Main"]').getByRole("button", { name: "Today" }).click(); await pause(500);
  await mealRow().click(); await page.waitForTimeout(60);
  const sb = await sheet.boundingBox(); const ab = await app.boundingBox();
  check("With reduce motion the sheet is in place at once", !!sb && Math.abs(sb.y + sb.height - (ab.y + ab.height)) < 3);
  await page.keyboard.press("Escape"); await closed();
  await setOpt("Reduce motion");

  // ---- Not-enough-data and empty states
  await say("Two weeks in, then a new account");
  await setOpt("Two weeks in");
  await app.locator('nav[aria-label="Main"]').getByRole("button", { name: "Patterns" }).click(); await pause(800);
  check("Two weeks in: Possible triggers waits with 9 of 14 confirmed days", await main.getByText("of 14 confirmed days").isVisible());
  await setOpt("New account");
  check("New account: Today asks how you are feeling", await main.getByText("How are you feeling?").isVisible());
  await main.getByRole("button", { name: "No bloating so far today" }).click(); await page.waitForTimeout(120);
  check("No bloating so far today shows Saving… before it is noted", await main.getByRole("button", { name: "Saving…" }).isVisible());
  await app.getByText("Noted: no bloating so far today.").waitFor({ timeout: 3000 });
  await pause(900);
  await setOpt("Full diary");

  check("No errors in the page", errors.length === 0, errors.join(" | "));
  const video = page.video();
  await ctx.close();
  if (record && video) { fs.renameSync(await video.path(), `${videoDir}/sample.webm`); console.log("video", `${videoDir}/sample.webm`); }
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`${results.length - failed} passed, ${failed} failed, of ${results.length}`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
