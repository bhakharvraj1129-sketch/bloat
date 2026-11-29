// Usage: node mscreen.cjs <slug>=<screen id> ...  -> saves the main image of each public Mobbin screen page
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  for (const arg of process.argv.slice(2)) {
    const [slug, id] = arg.split("=");
    const url = "https://mobbin.com/explore/screens/" + id;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    const info = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll("img")].filter(i => (i.currentSrc || i.src).includes("bytescale.mobbin.com"));
      imgs.sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height);
      return { src: imgs[0] && (imgs[0].currentSrc || imgs[0].src), alt: imgs[0]?.alt, h1: document.querySelector("h1")?.innerText };
    });
    if (!info.src) { console.log(slug, "no image"); continue; }
    const r = await ctx.request.get(info.src.replace(/([?&])w=\d+/, "$1w=700"));
    fs.writeFileSync(`src/mobbin/${slug}.webp`, await r.body());
    console.log(JSON.stringify({ slug, url, alt: info.alt, h1: info.h1 }));
  }
  await browser.close();
})();
