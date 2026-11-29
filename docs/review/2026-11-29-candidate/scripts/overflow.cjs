// mode "zoom": a 195 px wide viewport (what 200% browser zoom gives a 390 px window), without phone emulation
// (which widens the page to fit). mode "text": a 390 px viewport with the root text size doubled. Lists every
// screen's elements that stick out past the right edge. Usage: node overflow.cjs <state.json> [base] [zoom|text]
const { chromium } = require("playwright");
const [state, base = "http://127.0.0.1:3100", mode = "zoom"] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ baseURL: base, storageState: state, viewport: mode === "text" ? { width: 390, height: 844 } : { width: 195, height: 422 }, reducedMotion: "reduce" });
  if (mode === "text") await ctx.addInitScript(() => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = "html{font-size:200% !important}"; document.head.appendChild(s); }); });
  const p = await ctx.newPage();
  for (const [path, click] of [["/today"], ["/history"], ["/history", "Calendar"], ["/insights"], ["/journey"], ["/report"], ["/me"], ["/doctor"], ["/day/" + new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)], ["/report"], ["/insights"]]) {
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
