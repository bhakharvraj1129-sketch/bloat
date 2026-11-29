// Usage: node refero-dl.cjs <slug> <query>  -> searches Refero web-app screens and saves the visible result images with their app names
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const [slug, q] = process.argv.slice(2);
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  await page.goto("https://refero.design/search?" + new URLSearchParams({ query: q }), { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1000);
  const items = await page.evaluate(() => [...document.querySelectorAll("img")].map(i => ({ src: i.currentSrc || i.src, alt: i.alt, w: i.getBoundingClientRect().width, card: i.closest("a,div")?.parentElement?.innerText?.trim().split("\n")[0] || "" })).filter(i => i.src.includes("images.refero.design") && i.w > 200));
  const out = [];
  let n = 0;
  for (const it of items) {
    const big = it.src.replace(/width=\d+/, "width=1600");
    const r = await ctx.request.get(big); if (!r.ok()) continue;
    n++; const f = `src/refero/${slug}-${n}.webp`; fs.writeFileSync(f, await r.body()); out.push({ f, alt: it.alt, card: it.card, src: it.src.split("?")[0] });
  }
  console.log(JSON.stringify({ q, url: page.url(), out }, null, 1));
  await browser.close();
})();
