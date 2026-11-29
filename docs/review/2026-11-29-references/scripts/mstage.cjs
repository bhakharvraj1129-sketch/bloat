// Downloads the public preview recording (stage.mp4) of Motion+ examples
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
  const page = await ctx.newPage();
  for (const s of process.argv.slice(2)) {
    await page.goto(`https://examples.motion.dev/react/${s}?gate=compact`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    const src = await page.evaluate(() => document.querySelector("video")?.currentSrc);
    if (!src) { console.log(s, "no preview"); continue; }
    const r = await ctx.request.get(src); fs.writeFileSync(`src/motion/${s}.mp4`, await r.body());
    console.log(s, src);
  }
  await browser.close();
})();
