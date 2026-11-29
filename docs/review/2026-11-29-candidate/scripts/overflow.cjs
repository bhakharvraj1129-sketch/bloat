// At 195 px wide (200% zoom on a 390 px phone), without phone emulation (which widens the viewport to fit),
// list every screen's elements that stick out past the right edge.
const { chromium } = require("playwright");
const [state, base = "http://127.0.0.1:3100"] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ baseURL: base, storageState: state, viewport: { width: 195, height: 422 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  for (const [path, click] of [["/today"], ["/history"], ["/history", "Calendar"], ["/insights"], ["/journey"], ["/report"], ["/me"], ["/doctor"], ["/day/" + new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)]]) {
    await p.goto(path, { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    if (click) { await p.getByRole("radio", { name: click }).click(); await p.waitForTimeout(400); }
    const r = await p.evaluate(() => {
      const W = document.documentElement.clientWidth; const out = [];
      for (const el of document.querySelectorAll("body *")) {
        const b = el.getBoundingClientRect(); if (b.width === 0 || b.right <= W + 1) continue;
        const cs = getComputedStyle(el); if (cs.position === "fixed" || cs.visibility === "hidden") continue;
        // skip descendants of a scrolling box (tables scroll inside their frame)
        let a = el.parentElement, inScroll = false; while (a) { const s = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(s.overflowX) && a.getBoundingClientRect().right <= W + 1) { inScroll = true; break; } a = a.parentElement; }
        if (inScroll) continue;
        out.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(" ").slice(0, 3).join(".") : ""} "${(el.textContent || "").trim().slice(0, 30)}" right=${Math.round(b.right)}`);
      }
      return { sw: document.scrollingElement.scrollWidth, W, out: out.slice(0, 6) };
    });
    console.log(`${path}${click ? " (" + click + ")" : ""}: scrollWidth ${r.sw} / ${r.W}`); for (const o of r.out) console.log("   ", o);
  }
  await b.close();
})();
