// Usage: node shot.cjs <url> <out.png> [phone|desktop] [full]
const { chromium, devices } = require("playwright");
(async () => {
  const [url, out, mode = "desktop", full] = process.argv.slice(2);
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY || "http://127.0.0.1:39881" } });
  const ctx = mode === "phone"
    ? await browser.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 })
    : await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const failed = new Map();
  page.on("requestfailed", (r) => { const h = new URL(r.url()).host; failed.set(h, (failed.get(h) || 0) + 1); });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  // scroll to trigger lazy images
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 150)); } window.scrollTo(0, 0); });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await page.screenshot({ path: out, fullPage: !!full });
  console.log(JSON.stringify({ url, title: await page.title(), failedHosts: Object.fromEntries(failed) }));
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
