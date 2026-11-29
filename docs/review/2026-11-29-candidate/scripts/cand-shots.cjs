// Screenshots of the integrated candidate with the synthetic account (<dir>/state.json), each screen at each size.
// Usage: node cand-shots.cjs <dir> [screens] [specs]   specs: width:mode, mode = light | dark | zoom (200% text)
const { chromium } = require("playwright");
const DIR = process.argv[2];
const SCREENS = (process.argv[3] || "today,history,calendar,insights,journey,report,me").split(",");
const SPECS = (process.argv[4] || "390:light,390:dark,320:light,1280:light,390:zoom").split(",");
const PATH = { today: "/today", history: "/history", calendar: "/history", insights: "/insights", journey: "/journey", report: "/report", me: "/me" };
const READY = { today: "text=How are you feeling?", history: "text=Daily Bloat Score", calendar: "text=Daily Bloat Score", insights: "[data-balloon]", journey: "text=Days tracked", report: "text=7-day average", me: "text=Appearance" };
(async () => {
  const b = await chromium.launch();
  const notes = [];
  for (const spec of SPECS) {
    const [wRaw, mode] = spec.split(":"); const w = Number(wRaw), zoom = mode === "zoom";
    const ctx = await b.newContext({ baseURL: process.env.BASE || "http://127.0.0.1:3100", storageState: `${DIR}/state.json`, viewport: zoom ? { width: Math.round(w / 2), height: 422 } : { width: w, height: w < 700 ? 844 : 900 }, deviceScaleFactor: 2, colorScheme: mode === "dark" ? "dark" : "light", reducedMotion: "reduce", hasTouch: w < 700, isMobile: w < 700 });
    for (const s of SCREENS) {
      const p = await ctx.newPage();
      p.on("pageerror", (e) => notes.push(`${spec} ${s}: page error ${e.message}`));
      p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) notes.push(`${spec} ${s}: console ${m.text().slice(0, 160)}`); });
      await p.goto(PATH[s]);
      await p.locator(READY[s]).first().waitFor({ timeout: 25000 }).catch(() => notes.push(`${spec} ${s}: not ready`));
      if (s === "calendar") await p.getByRole("radio", { name: "Calendar" }).click();
      await p.waitForTimeout(600);
      const sw = await p.evaluate(() => [document.scrollingElement.scrollWidth, innerWidth]);
      if (sw[0] > sw[1] + 1) notes.push(`${spec} ${s}: sideways scroll ${sw[0]} > ${sw[1]}`);
      // Full-page pictures: let the bottom bar sit at the end of the page instead of floating over the content.
      await p.addStyleTag({ content: 'nav[aria-label="Main"]{position:static!important}' });
      await p.screenshot({ path: `${DIR}/${s}-${w}-${mode}.png`, fullPage: true });
      await p.close();
    }
    await ctx.close();
  }
  console.log(notes.join("\n") || "no page errors, no sideways scroll");
  await b.close();
})();
