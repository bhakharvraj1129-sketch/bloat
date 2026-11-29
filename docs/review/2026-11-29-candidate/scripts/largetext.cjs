// Large-text views: "zoom" = a 195 x 422 CSS px viewport at device scale 2 (what 200% browser zoom gives a 390 px
// wide window; not real browser zoom), "text" = a 390 px phone with the root text size doubled (simulates a larger
// default text setting; not the phone's own setting). Usage: node largetext.cjs <state.json> <out dir>
const { chromium } = require("playwright");
const [STATE, OUT] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const mode of ["zoom", "text"]) {
    const ctx = await b.newContext({ baseURL: process.env.BASE || "http://127.0.0.1:3100", storageState: STATE, viewport: mode === "zoom" ? { width: 195, height: 422 } : { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
    if (mode === "text") await ctx.addInitScript(() => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "html{font-size:200% !important}"; document.head.appendChild(s); }); });
    const p = await ctx.newPage();
    for (const [name, path, click] of [["today", "/today"], ["calendar", "/history", "Calendar"], ["journey", "/journey"], ["me", "/me"]]) {
      await p.goto(path, { waitUntil: "networkidle" }); await p.waitForTimeout(400);
      if (click) { await p.getByRole("radio", { name: click }).click(); await p.waitForTimeout(400); }
      const info = await p.evaluate(() => ({ sw: document.scrollingElement.scrollWidth, w: document.documentElement.clientWidth, root: getComputedStyle(document.documentElement).fontSize }));
      // the bottom bar as a person sees it, then the whole page
      await p.screenshot({ path: `${OUT}/${name}-${mode}-screen.png` });
      if (name === "calendar") {
        // the month as shown: the seven-column grid, or the list of dated days where the grid would not fit
        const cal = p.getByRole("list", { name: /^(Logged days|Days) in / }).filter({ visible: true });
        if (await cal.count()) await cal.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
        await p.waitForTimeout(200);
        await p.screenshot({ path: `${OUT}/${name}-${mode}-calendar.png` });
      }
      console.log(`${mode} ${name}: page ${info.sw}/${info.w} px, root text ${info.root}`);
    }
    await ctx.close();
  }
  await b.close();
})();
