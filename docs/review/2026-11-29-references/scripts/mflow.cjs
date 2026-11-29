// Usage: node mflow.cjs <explore path> <slug>  -> downloads every screen image of a public Mobbin flow/screen page in order
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const [path, slug] = process.argv.slice(2);
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  await page.goto("https://mobbin.com" + path, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  const title = (await page.locator("h1, h2").first().innerText().catch(() => "")).replace(/\s+/g, " ");
  const desc = await page.evaluate(() => [...document.querySelectorAll("p")].map(p => p.innerText).find(t => t.length > 40) || "");
  const srcs = await page.evaluate(() => [...new Set([...document.querySelectorAll("img")].map(i => i.currentSrc || i.src).filter(s => s.includes("bytescale.mobbin.com") && !/app_logos|logo/i.test(s)))]);
  let n = 0;
  for (const s of srcs) {
    const url = s.replace(/([?&])w=\d+/, "$1w=600");
    const r = await ctx.request.get(url); if (!r.ok()) continue;
    const buf = await r.body(); if (buf.length < 8000) continue; // skip icons
    n++; fs.writeFileSync(`src/mobbin/${slug}-${String(n).padStart(2, "0")}.${(r.headers()["content-type"] || "").includes("png") ? "png" : "webp"}`, buf);
  }
  console.log(JSON.stringify({ url: "https://mobbin.com" + path, title, desc, saved: n }));
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
