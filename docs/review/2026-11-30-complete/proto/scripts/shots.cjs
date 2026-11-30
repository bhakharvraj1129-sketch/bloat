// Screenshots of the prototype's screen at 2x (phone 390 x 844, computer 1280 x 800), no frame.
// Usage: node shots.cjs <base url> <out dir> [names...] [--desktop] [--dark] [--tall]
const { chromium } = require("playwright");
const fs = require("fs");
const PLAN = require("./plan.cjs");
(async () => {
  const args = process.argv.slice(2);
  const [base, out] = args;
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const names = args.slice(2).filter((a) => !a.startsWith("--"));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1500, height: 1100 }, deviceScaleFactor: flags.has("--x1") ? 1 : 2 })).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base, { waitUntil: "load" });
  await page.waitForFunction(() => window.__proto);
  if (flags.has("--desktop")) { await page.evaluate(() => window.__device("desktop")); await page.waitForTimeout(300); }
  for (const name of names.length ? names : Object.keys(PLAN)) {
    const step = PLAN[name];
    await page.evaluate(({ step, dark }) => {
      const a = window.__proto.app();
      a.reset({ scenario: step.scenario || "populated", release: step.release || "beta", preset: step.preset || "changed", sim: { save: "ok", ai: step.ai || "ok", camera: step.camera || "allowed", email: "delivered" } });
    }, { step, dark: flags.has("--dark") });
    await page.waitForTimeout(120);
    await page.evaluate(({ step, dark }) => {
      const a = window.__proto.app();
      a.set((x) => ({ ...x, auth: step.auth || "signed_in", setupDone: step.route !== "setup", setupStep: step.setupStep || 0, settings: { ...x.settings, theme: dark ? "dark" : "light", reduce: true, hideCharts: !!step.hideCharts }, route: { name: step.route || "today", params: step.params }, stack: [], sheet: step.sheet || null }));
    }, { step, dark: flags.has("--dark") });
    await page.waitForTimeout(450);
    if (step.act) await page.evaluate(step.act);
    if (step.wait) await page.waitForTimeout(step.wait);
    await page.waitForTimeout(250);
    const screen = page.locator(".screen").first();
    if (flags.has("--tall") && !step.sheet) await page.evaluate(() => { const sc = document.querySelector(".screen"); const m = sc.querySelector("#proto-main"); sc.dataset.h = sc.style.height; sc.style.height = Math.max(sc.clientHeight, m.scrollHeight) + "px"; sc.parentElement.style.height = sc.style.height; });
    await screen.screenshot({ path: `${out}/${name}${flags.has("--dark") ? "-dark" : ""}${flags.has("--desktop") ? "-desk" : ""}.png` });
    if (flags.has("--tall")) await page.evaluate(() => { const sc = document.querySelector(".screen"); if (sc.dataset.h) { sc.style.height = sc.dataset.h; sc.parentElement.style.height = sc.dataset.h; } });
    console.log("shot", name);
  }
  console.log("errors", JSON.stringify(errors));
  await browser.close();
})();
