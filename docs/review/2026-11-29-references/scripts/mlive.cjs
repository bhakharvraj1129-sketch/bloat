// Records free live Motion examples while interacting with them (real behaviour, not a still)
const { chromium } = require("playwright");
const fs = require("fs");
const demos = {
  "gestures": async (p) => { const cx = 400, cy = 300; await p.mouse.move(100, 100); await p.waitForTimeout(500); await p.mouse.move(cx, cy, { steps: 10 }); await p.waitForTimeout(800); for (let i = 0; i < 3; i++) { await p.mouse.down(); await p.waitForTimeout(350); await p.mouse.up(); await p.waitForTimeout(600); } },
  "shared-layout-animation": async (p) => { for (const t of ["Lettuce", "Cheese", "Tomato", "Cheese"]) { await p.getByText(t, { exact: false }).first().click(); await p.waitForTimeout(900); } },
  "skeleton-shimmer": async (p) => { await p.waitForTimeout(2500); await p.getByText("Reload").first().click(); await p.waitForTimeout(3000); },
  "exit-animation": async (p) => { for (let i = 0; i < 4; i++) { await p.locator("button").filter({ hasText: /Hide|Show/ }).first().click(); await p.waitForTimeout(1000); } },
  "layout-animation": async (p) => { for (let i = 0; i < 4; i++) { await p.mouse.click(400, 300); await p.waitForTimeout(900); } },
  "press-hold": async (p) => { await p.mouse.move(400, 300); await p.mouse.down(); await p.waitForTimeout(1400); await p.mouse.up(); await p.waitForTimeout(1200); },
};
(async () => {
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  for (const name of process.argv.slice(2)) {
    const ctx = await browser.newContext({ viewport: { width: 800, height: 600 }, recordVideo: { dir: "src/motion/live/tmp-" + name, size: { width: 800, height: 600 } } });
    const p = await ctx.newPage();
    await p.goto("https://examples.motion.dev/react/" + name, { waitUntil: "domcontentloaded", timeout: 60000 });
    await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(800);
    try { await demos[name](p); } catch (e) { console.log(name, "interaction issue:", e.message.split("\n")[0]); }
    const v = p.video(); await ctx.close();
    fs.renameSync(await v.path(), `src/motion/live/${name}.webm`);
    console.log(name, "recorded");
  }
  await browser.close();
})();
