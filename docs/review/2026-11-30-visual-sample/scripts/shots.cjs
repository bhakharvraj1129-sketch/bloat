// Screenshots of the visual sample's 390 x 844 screen (no frame), at 2x.
// Usage: node shots.cjs <base url> <out dir> [names...] [--tall]
const { chromium } = require("playwright");
const fs = require("fs");
const fillMeal = async (page, app, { pick = true } = {}) => {
  const sheet = app.locator('[data-slot="drawer-content"]');
  await sheet.locator("#ml01").fill("Rajma chawal");
  if (pick) {
    await sheet.getByRole("radio", { name: "Large" }).click().catch(() => sheet.getByRole("button", { name: "Large" }).click());
    await sheet.getByRole("radio", { name: "Quickly" }).click().catch(() => sheet.getByRole("button", { name: "Quickly" }).click());
  }
};
const SHOTS = {
  "today": { scenario: "full" },
  "patterns": { scenario: "full", screen: "patterns" },
  "meal": { scenario: "full", meal: true },
  "meal-filled": { scenario: "full", meal: true, act: (p, a) => fillMeal(p, a) },
  "meal-lost": { scenario: "full", meal: true, saveMode: "lost-saved", act: async (p, a) => { await fillMeal(p, a, { pick: false }); const s = a.locator('[data-slot="drawer-content"]'); await s.getByRole("button", { name: "Save" }).click(); await s.getByRole("button", { name: "Check save status" }).waitFor({ timeout: 4000 }); } },
  "meal-guard": { scenario: "full", meal: true, act: async (p, a) => { await fillMeal(p, a, { pick: false }); await p.keyboard.press("Escape"); await a.getByText("Close without saving?").waitFor(); } },
  "today-saved": { scenario: "full", meal: true, act: async (p, a) => { await fillMeal(p, a); const s = a.locator('[data-slot="drawer-content"]'); await s.getByRole("button", { name: "Save" }).click(); await a.getByText("Meal saved.").waitFor({ timeout: 4000 }); await p.waitForTimeout(500); } },
  "today-new": { scenario: "new" },
  "patterns-two": { scenario: "twoWeeks", screen: "patterns" },
  "patterns-hidden": { scenario: "full", screen: "patterns", hideCharts: true },
};
(async () => {
  const [base, out, ...rest] = process.argv.slice(2);
  const tall = rest.includes("--tall");
  const names = rest.filter((n) => n !== "--tall");
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 })).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base, { waitUntil: "load" });
  await page.waitForFunction(() => window.__sample && window.__sample.api());
  for (const name of names.length ? names : Object.keys(SHOTS)) {
    const s = SHOTS[name];
    await page.evaluate((s) => window.__sample.set({ scenario: s.scenario, hideCharts: !!s.hideCharts, reduce: true, saveMode: s.saveMode || "saves" }), { scenario: s.scenario, hideCharts: !!s.hideCharts, saveMode: s.saveMode });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.__sample.api().clearToasts());
    await page.waitForTimeout(150);
    await page.evaluate((s) => { const a = window.__sample.api(); if (s.meal) a.openMeal(); else a.go(s.screen || "today"); }, { meal: !!s.meal, screen: s.screen });
    await page.waitForTimeout(500);
    const app = page.locator(".screen .sample").first();
    if (s.act) await s.act(page, app);
    await page.waitForTimeout(200);
    const screen = page.locator(".screen").first();
    if (tall) await page.evaluate(() => { const sc = document.querySelector(".screen"); const m = sc.querySelector("#sample-main"); sc.dataset.h = sc.style.height; sc.style.height = Math.max(844, m.scrollHeight) + "px"; sc.parentElement.style.height = sc.style.height; });
    await screen.screenshot({ path: `${out}/${name}.png` });
    if (tall) await page.evaluate(() => { const sc = document.querySelector(".screen"); sc.style.height = sc.dataset.h; sc.parentElement.style.height = sc.dataset.h; });
    console.log("shot", name);
  }
  console.log("errors", JSON.stringify(errors));
  await browser.close();
})();
