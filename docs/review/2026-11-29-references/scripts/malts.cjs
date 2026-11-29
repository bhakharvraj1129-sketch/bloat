const { chromium } = require("playwright");
(async () => {
  const paths = process.argv.slice(2);
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  for (const p of paths) {
    await page.goto("https://mobbin.com" + p, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 1500); await page.waitForTimeout(350); }
    const items = await page.evaluate(() => { const m = new Map(); for (const a of document.querySelectorAll("a[href*='/explore/screens/'], a[href*='/explore/flows/']")) { const alt = a.querySelector("img")?.alt; if (alt && !m.has(a.getAttribute("href"))) m.set(a.getAttribute("href"), alt); } return [...m]; });
    console.log("== " + p + " (" + items.length + ")");
    for (const [h, t] of items) console.log("  " + h + " | " + t);
  }
  await browser.close();
})();
