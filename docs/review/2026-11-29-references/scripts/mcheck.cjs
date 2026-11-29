const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  for (const s of process.argv.slice(2)) {
    await page.goto("https://motion.dev/examples/" + s, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => null);
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    const info = await page.evaluate(() => ({ plus: /is part of Motion\+/.test(document.body.innerText), notFound: /PAGE_NOT_FOUND/.test(document.body.innerText), iframes: [...document.querySelectorAll("iframe")].map(f => f.src).slice(0, 2), desc: (document.querySelector("h1")?.innerText || "") + " — " + ([...document.querySelectorAll("p")].map(p => p.innerText).find(t => t.length > 30) || "").slice(0, 160) }));
    console.log(s, JSON.stringify(info));
  }
  await browser.close();
})();
