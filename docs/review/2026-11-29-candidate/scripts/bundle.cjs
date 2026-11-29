// JS transferred (gzip, as served by next start) and time until the screen's content shows, per screen.
// Usage: node bundle.cjs <state.json> <baseURL> ; 3 runs each, median.
const { chromium } = require("playwright");
const SCREENS = [["/", "h1"], ["/today", "text=How are you feeling?"], ["/history", "text=Daily Bloat Score"], ["/insights", "[data-balloon], text=Worth watching"], ["/journey", "text=Days tracked"], ["/report", "text=7-day average"], ["/me", "text=Appearance"]];
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
(async () => {
  const b = await chromium.launch();
  const out = [];
  for (const [path, ready] of SCREENS) {
    const js = [], ms = [];
    for (let k = 0; k < 3; k++) {
      const ctx = await b.newContext({ baseURL: process.argv[3], storageState: path === "/" ? undefined : process.argv[2], viewport: { width: 412, height: 915 }, reducedMotion: "reduce" });
      const p = await ctx.newPage();
      const reqs = [];
      p.on("requestfinished", (r) => { if (r.resourceType() === "script") reqs.push(r); });
      const t0 = Date.now();
      await p.goto(path);
      await p.locator(ready.split(", ")[0]).or(p.locator(ready.split(", ")[1] ?? ready)).first().waitFor({ timeout: 30000 }).catch(() => {});
      ms.push(Date.now() - t0);
      await p.waitForLoadState("networkidle");
      let bytes = 0; for (const r of reqs) bytes += (await r.sizes()).responseBodySize;
      js.push(bytes);
      await ctx.close();
    }
    out.push({ path, js_kb: Math.round(med(js) / 1024), content_ms: med(ms) });
  }
  console.log(JSON.stringify(out));
  await b.close();
})();
