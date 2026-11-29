// Chart preview screenshots and interaction checks (synthetic data on a local server, port 3300).
// Usage: node src/chart-lab/shots.cjs <output-folder> history:390:light,journey:390:dark,day:1280:light,report:320:zoom
const { chromium } = require("playwright");
const OUT = process.argv[2];
const specs = (process.argv[3] || "").split(",").filter(Boolean);
(async () => {
  const b = await chromium.launch();
  const notes = [];
  for (const spec of specs) {
    const [s, wRaw, mode] = spec.split(":"); const w = Number(wRaw), zoom = mode === "zoom";
    const ctx = await b.newContext({ viewport: zoom ? { width: Math.round(w / 2), height: 450 } : { width: w, height: w < 700 ? 844 : 900 }, deviceScaleFactor: 2, colorScheme: mode === "dark" ? "dark" : "light", reducedMotion: "reduce", hasTouch: w < 700, isMobile: w < 700 });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => notes.push(`${spec}: page error ${e.message}`));
    p.on("console", (m) => { if (m.type() === "error") notes.push(`${spec}: console ${m.text().slice(0, 140)}`); });
    await p.goto(`http://127.0.0.1:3300/chart-lab?s=${s}&t=${mode === "dark" ? "dark" : "light"}`, { waitUntil: "networkidle" });
    await p.waitForTimeout(700);
    const sw = await p.evaluate(() => [document.scrollingElement.scrollWidth, innerWidth]);
    if (sw[0] > sw[1] + 1) notes.push(`${spec}: sideways scroll ${sw[0]} > ${sw[1]}`);
    await p.screenshot({ path: `${OUT}/${s}-${w}-${mode}.png`, fullPage: true });
    if (s === "history" && mode === "light" && w === 390) {
      // Interaction checks: the chosen day is shown without hovering; next/previous move it; the switch shows the calendar.
      const status = p.getByRole("status").first();
      const before = await status.innerText();
      await p.getByRole("button", { name: "Previous day" }).click();
      const after = await status.innerText();
      notes.push(`history: chosen day "${before.replace(/\n/g, " ")}" -> previous "${after.replace(/\n/g, " ")}"`);
      await p.getByRole("button", { name: "Previous day" }).focus();
      const outline = await p.getByRole("button", { name: "Previous day" }).evaluate((e) => getComputedStyle(e).outlineStyle);
      notes.push(`history: focus ring on day buttons: ${outline}`);
      await p.getByRole("radio", { name: "Calendar" }).click().catch(async () => { await p.getByText("Calendar", { exact: true }).click(); });
      await p.waitForTimeout(300);
      notes.push(`history: calendar shown: ${await p.getByRole("list", { name: /^Days in / }).count() === 1}, chart hidden: ${await p.getByText("Daily Bloat Score", { exact: true }).count() === 0}`);
      await p.screenshot({ path: `${OUT}/history-${w}-calendar.png`, fullPage: true });
    }
    if (s === "journey" && mode === "light" && w === 390) {
      notes.push(`journey: doughnut label: ${await p.getByRole("img", { name: /^Your finished days/ }).getAttribute("aria-label")}`);
    }
    await ctx.close();
  }
  console.log(notes.join("\n") || "no notes");
  await b.close();
})();
