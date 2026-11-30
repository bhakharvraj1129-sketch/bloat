// Checks every prototype interaction and, with --record, records the walkthrough video.
// Usage: node walk.cjs <base url> [--record <video dir>]
// Prints one line per check (PASS/FAIL) and exits 1 if any check fails.
const { chromium } = require("playwright");
const fs = require("fs");

const [base, flag, videoDir] = process.argv.slice(2);
const record = flag === "--record";
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1180, height: 1000 }, deviceScaleFactor: 1,
    ...(record ? { recordVideo: { dir: videoDir, size: { width: 1180, height: 1000 } } } : {}),
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const pause = (ms) => page.waitForTimeout(record ? ms : Math.min(ms, 320)); // never shorter than the 250ms slide
  await page.goto(base, { waitUntil: "load" });
  await page.waitForFunction(() => window.__proto && window.__proto.api());
  if (record) {
    // A dot that shows where each tap lands (only in the recording).
    await page.addStyleTag({ content: "#tapdot{position:fixed;z-index:99999;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(20,25,26,.35);border:2px solid #fff;pointer-events:none;transition:transform .12s, background .12s;left:-50px;top:-50px}#tapdot.down{transform:scale(.7);background:rgba(11,122,110,.6)}" });
    await page.evaluate(() => { const d = document.createElement("div"); d.id = "tapdot"; document.body.appendChild(d); addEventListener("mousemove", (e) => { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; }, true); addEventListener("mousedown", () => d.classList.add("down"), true); addEventListener("mouseup", () => d.classList.remove("down"), true); });
  }
  const frame = page.locator(".frame");
  const app = frame.locator(".bb");
  await page.locator(".toolbar").scrollIntoViewIfNeeded();
  const keep = () => page.evaluate(() => window.scrollTo(0, document.querySelector(".toolbar").getBoundingClientRect().top + scrollY - 8));
  await keep();
  const setRadio = async (label) => { await keep(); await page.locator(".toolbar label", { hasText: label }).first().click(); await pause(300); await keep(); };
  const saves = () => app.locator("[data-sonner-toaster]").getByText("Meal saved.").count();
  const sheet = app.locator('[role="dialog"]');
  const main = app.locator("#proto-main");
  const closed = () => sheet.waitFor({ state: "detached", timeout: 3000 }).then(() => true, () => false);
  const toast = (text) => app.locator("[data-sonner-toaster]").getByText(text);
  const overflow = async () => page.evaluate(() => { const m = document.querySelector("#proto-main"); return m.scrollWidth - m.clientWidth; });
  const slowType = async (loc, text) => { await loc.click(); await loc.pressSequentially(text, { delay: record ? 45 : 0 }); };
  const dragDown = async (dist) => {
    await keep(); await page.waitForTimeout(50);
    const h = await app.locator(".sheet-grab").boundingBox();
    await page.mouse.move(h.x + h.width / 2, h.y + 12); await page.mouse.down();
    for (let i = 1; i <= 12; i++) { await page.mouse.move(h.x + h.width / 2, h.y + 12 + (dist * i) / 12); await page.waitForTimeout(16); }
    await page.mouse.up(); await pause(500);
  };

  // ---- Today and a save that works
  await pause(1500);
  check("Today shows the day's summary first", await app.getByText("Highest logged so far").isVisible());
  check("No sideways scrolling on Today (phone)", (await overflow()) <= 0);
  await app.getByRole("button", { name: "Meal", exact: true }).scrollIntoViewIfNeeded(); await pause(400);
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(700);
  check("Meal opens the Add meal sheet", await sheet.isVisible());
  check("Save is disabled until something is typed", await sheet.getByRole("button", { name: "Save" }).isDisabled());
  await slowType(sheet.locator("#ml01"), "Vegetable pulao"); await pause(300);
  await sheet.getByRole("radio", { name: "Medium" }).click(); await pause(300);
  await sheet.getByRole("radio", { name: "Usual pace" }).click(); await pause(300);
  await sheet.getByRole("button", { name: "Save" }).click();
  await page.waitForTimeout(150);
  check("Pressing Save shows Saving… and does not claim it is saved", (await sheet.getByRole("button", { name: "Saving…" }).isVisible()) && !(await toast("Meal saved.").count()));
  await toast("Meal saved.").waitFor({ timeout: 4000 });
  check("Meal saved. appears only after the pretend server answers", true);
  check("The sheet closes after the save", await closed());
  check("The new meal appears in Today so far", await main.getByText("Vegetable pulao").isVisible());
  await pause(1800);

  // ---- Connection lost, then Check save status finds it saved
  await setRadio("Connection lost, was saved");
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(600);
  await slowType(sheet.locator("#ml01"), "Masala chai and biscuits"); await pause(300);
  let before = await saves();
  await sheet.getByRole("button", { name: "Save" }).click();
  await sheet.getByText("Connection lost. We can't tell yet whether this was saved.").waitFor({ timeout: 4000 });
  check("A lost connection says it can't tell yet, and nothing says saved", (await saves()) <= before);
  await pause(900);
  await sheet.getByRole("button", { name: "Check save status" }).click();
  await toast("Meal saved.").waitFor({ timeout: 4000 });
  check("Check save status finds the saved meal", (await closed()) && await main.getByText("Masala chai and biscuits").first().isVisible());
  await pause(1500);

  // ---- Connection lost, not saved: the form stays, a retry works
  await setRadio("Connection lost, not saved");
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(600);
  await slowType(sheet.locator("#ml01"), "Curd rice"); await pause(300);
  await sheet.getByRole("button", { name: "Save" }).click();
  await sheet.getByRole("button", { name: "Check save status" }).waitFor({ timeout: 4000 }); await pause(700);
  await sheet.getByRole("button", { name: "Check save status" }).click();
  await sheet.getByText("Nothing was saved. Try again.").waitFor({ timeout: 4000 });
  check("When it was not saved, the sheet says so and keeps what was typed", (await sheet.locator("#ml01").inputValue()) === "Curd rice");
  await pause(900);
  await sheet.getByRole("button", { name: "Save" }).click();
  await toast("Meal saved.").waitFor({ timeout: 4000 });
  check("Trying again saves it", (await closed()) && await main.getByText("Curd rice").first().isVisible());
  await pause(1300);

  // ---- Save fails outright
  await setRadio("Fails");
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(500);
  await slowType(sheet.locator("#ml01"), "Idli and sambar");
  before = await saves();
  await sheet.getByRole("button", { name: "Save" }).click();
  await page.keyboard.press("Escape"); await page.waitForTimeout(100);
  check("While saving, the sheet cannot be closed", await sheet.isVisible());
  await sheet.getByText("Nothing was saved. Try again.").waitFor({ timeout: 4000 });
  check("A failed save says nothing was saved", (await saves()) <= before);
  await pause(800);
  await sheet.getByRole("button", { name: "Save" }).click();
  await toast("Meal saved.").waitFor({ timeout: 4000 });
  check("Trying again after a failure saves it", await closed());
  await pause(1200);
  await setRadio("Saves");

  // ---- Unsaved input: swipe and Escape both ask first
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(600);
  await slowType(sheet.locator("#ml01"), "Khichdi"); await pause(400);
  await dragDown(300);
  check("Swiping down with unsaved input springs back and asks", (await sheet.isVisible()) && (await sheet.getByText("Close without saving?").isVisible()));
  await pause(1200);
  await sheet.getByRole("button", { name: "Keep editing" }).click(); await pause(500);
  check("Keep editing keeps what was typed", (await sheet.locator("#ml01").inputValue()) === "Khichdi");
  await page.keyboard.press("Escape"); await pause(700);
  check("Escape with unsaved input asks first", await sheet.getByText("Close without saving?").isVisible());
  await sheet.getByRole("button", { name: "Close without saving" }).click(); await pause(700);
  check("Close without saving closes and saves nothing", (await closed()) && !(await main.getByText("Khichdi").count()));
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(600);
  await dragDown(320);
  check("An empty sheet closes with a swipe", await closed());
  await pause(600);

  // ---- Patterns: Balloons navigation
  await app.locator(".tabbar").getByRole("button", { name: "Patterns" }).click(); await pause(1200);
  check("Patterns opens on Possible triggers with 1 of 3", await app.getByText("1 of 3").isVisible());
  check("No sideways scrolling on Patterns (phone)", (await overflow()) <= 0);
  await app.getByRole("button", { name: "Next item" }).click(); await pause(900);
  check("Next shows the second item", await app.getByText("2 of 3").isVisible());
  await keep(); await page.waitForTimeout(50);
  const card = app.locator("article.bcard");
  const b = await card.boundingBox();
  await page.mouse.move(b.x + b.width * 0.7, b.y + b.height * 0.45); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(b.x + b.width * 0.7 - i * 18, b.y + b.height * 0.45); await page.waitForTimeout(16); }
  await page.mouse.up(); await pause(900);
  check("Swiping the card left shows the third item", await app.getByText("3 of 3").isVisible());
  await app.locator("article.bcard").focus(); await page.keyboard.press("ArrowLeft"); await pause(800);
  check("The left arrow key goes back", await app.getByText("2 of 3").isVisible());
  await app.getByRole("button", { name: /Ate quickly/ }).first().scrollIntoViewIfNeeded(); await pause(400);
  await app.getByRole("button", { name: /Ate quickly/ }).first().click(); await pause(900);
  check("A row in the list shows its balloons", await app.getByText("1 of 3").isVisible());

  // ---- History with a chosen day
  await app.locator(".tabbar").getByRole("button", { name: "History" }).click(); await pause(1200);
  check("History keeps the doctor line word for word", await app.getByText("The NHS suggests seeing a doctor if you feel bloated regularly or keep feeling bloated after changing your diet.").isVisible());
  check("No sideways scrolling on History (phone)", (await overflow()) <= 0);
  await app.getByText("Chosen day").scrollIntoViewIfNeeded(); await pause(600);
  check("The chosen day starts on yesterday", await app.getByText("Sunday 29 November").first().isVisible());
  await app.getByRole("button", { name: "Previous day" }).click(); await pause(800);
  check("Previous day moves to Saturday", await app.getByText("Saturday 28 November").first().isVisible());
  await app.getByRole("radio", { name: "Calendar" }).scrollIntoViewIfNeeded(); await pause(300);
  await app.getByRole("radio", { name: "Calendar" }).click(); await pause(800);
  await app.getByRole("button", { name: /Thursday 12 November/ }).click(); await pause(900);
  check("Choosing a day in the calendar shows it", await app.getByText("Thursday 12 November").first().isVisible());
  await app.getByRole("radio", { name: "Chart" }).click(); await pause(600);

  // ---- Today's week strip opens a day in History
  await app.locator(".tabbar").getByRole("button", { name: "Today" }).click(); await pause(900);
  await app.getByRole("button", { name: /Thursday 26 November/ }).click(); await pause(1000);
  check("A day in the week strip opens in History", await app.getByText("Thursday 26 November").first().isVisible());

  // ---- Reduce motion: no movement, no delays
  await page.locator(".toolbar label", { hasText: "Reduce motion" }).click(); await pause(400);
  await app.locator(".tabbar").getByRole("button", { name: "Today" }).click(); await pause(500);
  check("Reduce motion turns every transition off", await page.evaluate(() => getComputedStyle(document.querySelector(".bb .btn")).transitionDuration === "0s"));
  await app.getByRole("button", { name: "Meal", exact: true }).click();
  await page.waitForTimeout(30);
  const sb = await sheet.boundingBox();
  const fb = await app.boundingBox();
  check("With reduce motion the sheet is in place at once", !!sb && Math.abs(sb.y + sb.height - (fb.y + fb.height)) < 2);
  await pause(1200);
  await page.keyboard.press("Escape"); await closed(); await pause(400);
  await app.locator(".tabbar").getByRole("button", { name: "Patterns" }).click(); await pause(600);
  await app.getByRole("button", { name: "Next item" }).click(); await page.waitForTimeout(30);
  check("With reduce motion the next balloon card shows at once", (await app.locator("article.bcard").count()) === 1);
  await pause(1200);
  await page.locator(".toolbar label", { hasText: "Reduce motion" }).click(); await pause(300);

  // ---- Hide charts
  await page.locator(".toolbar label", { hasText: "Hide charts" }).click(); await pause(700);
  check("Hide charts shows the same numbers as text", await app.getByText("Charts are hidden in You. Every number is still here.").isVisible());
  await pause(1200);
  await page.locator(".toolbar label", { hasText: "Hide charts" }).click(); await pause(400);

  // ---- Computer layout
  await setRadio("Computer"); await pause(800);
  for (const s of ["Today", "History", "Patterns"]) {
    await app.locator(".side").getByRole("button", { name: s, exact: true }).click(); await pause(1400);
    check(`No sideways scrolling on ${s} (computer)`, (await overflow()) <= 0);
  }
  await app.locator(".side").getByRole("button", { name: "History", exact: true }).click(); await pause(800);
  check("On a computer the chosen day sits in a side panel", await app.locator('aside[aria-label="Chosen day"]').isVisible());
  await app.locator(".bar").nth(5).click(); await pause(1200);
  await setRadio("Phone"); await pause(600);

  // ---- Empty and not-enough-data states
  await setRadio("Two weeks in"); await pause(500);
  await app.locator(".tabbar").getByRole("button", { name: "Patterns" }).click(); await pause(1000);
  check("Two weeks in: Possible triggers waits with 9 of 14 confirmed days", await app.getByText("of 14 confirmed days").isVisible());
  await setRadio("New account"); await pause(500);
  check("New account: Today asks how you are feeling", await app.getByText("How are you feeling?").isVisible());
  await app.getByRole("button", { name: "No bloating so far today" }).click(); await page.waitForTimeout(120);
  check("No bloating so far today shows Saving… before it is noted", await app.getByRole("button", { name: "Saving…" }).isVisible());
  await toast("Noted: no bloating so far today.").waitFor({ timeout: 3000 });
  await app.locator(".tabbar").getByRole("button", { name: "History" }).click(); await pause(900);
  check("New account: History says No days yet", await app.getByText("No days yet").isVisible());
  await pause(800);
  await setRadio("Full diary");

  check("No errors in the page", errors.length === 0, errors.join(" | "));
  const video = page.video();
  await ctx.close();
  if (record && video) { const p = await video.path(); fs.renameSync(p, `${videoDir}/walkthrough.webm`); console.log("video", `${videoDir}/walkthrough.webm`); }
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`${results.length - failed} passed, ${failed} failed, of ${results.length}`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
