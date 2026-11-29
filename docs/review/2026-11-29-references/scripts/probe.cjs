// Usage: node probe.cjs <url> <out.png> [phone|desktop]  -> prints title, final URL, visible text (first 1500 chars), failed hosts
const { chromium, devices } = require("playwright");
(async () => {
  const [url, out, mode = "desktop"] = process.argv.slice(2);
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const ctx = mode === "phone" ? await browser.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 }) : await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage(); const failed = {};
  page.on("requestfailed", (r) => { const h = new URL(r.url()).host; failed[h] = (failed[h] || 0) + 1; });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  await page.screenshot({ path: out });
  const text = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").slice(0, 1500);
  const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href")).filter(h => /apps|screens|flows|search/.test(h)).slice(0, 40));
  console.log(JSON.stringify({ final: page.url(), title: await page.title(), failed, text, links }, null, 1));
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
