// Screenshots of the prototype's frame (phone or computer) for each screen and data state.
// Usage: node frames.cjs <base url> <out dir> [names...]   (names: today, patterns, history, meal, ... see SHOTS)
const { chromium } = require("playwright");
const fs = require("fs");
const SHOTS = {
  "today-phone": { device: "phone", scenario: "full", screen: "today" },
  "patterns-phone": { device: "phone", scenario: "full", screen: "patterns" },
  "history-phone": { device: "phone", scenario: "full", screen: "history" },
  "meal-phone": { device: "phone", scenario: "full", screen: "today", meal: true },
  "today-desk": { device: "desk", scenario: "full", screen: "today" },
  "history-desk": { device: "desk", scenario: "full", screen: "history" },
  "patterns-desk": { device: "desk", scenario: "full", screen: "patterns" },
  "today-new": { device: "phone", scenario: "new", screen: "today" },
  "patterns-two": { device: "phone", scenario: "twoWeeks", screen: "patterns" },
  "history-new": { device: "phone", scenario: "new", screen: "history" },
  "history-two": { device: "phone", scenario: "twoWeeks", screen: "history" },
  "patterns-hidden": { device: "phone", scenario: "full", screen: "patterns", hideCharts: true },
  // Sheet states that need real interaction (the pretend server answers after 1.2 seconds).
  "meal-lost": { device: "phone", scenario: "full", screen: "today", meal: true, saveMode: "lost-saved", act: async (page, app) => {
    const sheet = app.locator('[role="dialog"]');
    await sheet.locator("#ml01").fill("Masala chai and biscuits");
    await sheet.getByRole("button", { name: "Save" }).click();
    await sheet.getByRole("button", { name: "Check save status" }).waitFor({ timeout: 4000 });
  } },
  "meal-guard": { device: "phone", scenario: "full", screen: "today", meal: true, act: async (page, app) => {
    const sheet = app.locator('[role="dialog"]');
    await sheet.locator("#ml01").fill("Khichdi");
    await page.keyboard.press("Escape");
    await sheet.getByText("Close without saving?").waitFor();
  } },
};
(async () => {
  const [base, out, ...rest] = process.argv.slice(2);
  const tall = rest.includes("--tall");
  const names = rest.filter((n) => n !== "--tall");
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 })).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base, { waitUntil: "load" });
  await page.waitForFunction(() => window.__proto && window.__proto.api());
  for (const name of names.length ? names : Object.keys(SHOTS)) {
    const s = SHOTS[name];
    const plain = { device: s.device, scenario: s.scenario, screen: s.screen, meal: !!s.meal, hideCharts: !!s.hideCharts, saveMode: s.saveMode };
    await page.evaluate((s) => window.__proto.set({ device: s.device, scenario: s.scenario, hideCharts: !!s.hideCharts, reduce: true, saveMode: s.saveMode || "saves" }), plain);
    await page.waitForTimeout(250);
    await page.evaluate((s) => { const a = window.__proto.api(); if (s.meal) a.openMeal(); else a.go(s.screen); }, plain);
    await page.waitForTimeout(400);
    if (s.act) await s.act(page, page.locator(".frame .bb"));
    const frame = page.locator(".frame").first();
    // Screenshot at full size: undo the fit-to-width scale for the capture.
    await page.evaluate(() => { const f = document.querySelector(".frame"); f.dataset.t = f.style.transform; f.style.transform = "none"; f.parentElement.dataset.w = f.parentElement.style.width; f.parentElement.style.width = f.style.width; f.parentElement.dataset.h = f.parentElement.style.height; f.parentElement.style.height = f.style.height; });
    if (tall) await page.evaluate(() => { const f = document.querySelector(".frame"); f.dataset.h0 = f.style.height; const m = f.querySelector("#proto-main"); f.style.height = Math.max(800, m.scrollHeight + 90) + "px"; f.parentElement.style.height = f.style.height; });
    await frame.screenshot({ path: `${out}/${name}.png` });
    await page.evaluate(() => { const f = document.querySelector(".frame"); if (f.dataset.h0) { f.style.height = f.dataset.h0; delete f.dataset.h0; } f.style.transform = f.dataset.t; f.parentElement.style.width = f.parentElement.dataset.w; f.parentElement.style.height = f.parentElement.dataset.h; });
    if (s.meal) { await page.evaluate(() => window.__proto.set({ scenario: "twoWeeks" })); await page.waitForTimeout(200); }
    console.log("shot", name);
  }
  console.log("errors", JSON.stringify(errors));
  await browser.close();
})();
