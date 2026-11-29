// Walkthrough video of the integrated candidate (phone size, motion on): opening, logging with a lost reply
// and its recovery, navigation, theme switching, History's switch, Balloons. Synthetic account only.
// Usage: node walk.cjs <dir with state.json> <out dir>
const { chromium } = require("playwright");
const [DIR, OUT] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  // Before recording: close a bloating record left open by an earlier run, so Today starts at "I feel bloated".
  {
    const prep = await b.newContext({ baseURL: process.env.BASE || "http://127.0.0.1:3100", storageState: `${DIR}/state.json` });
    const q = await prep.newPage(); await q.goto("/");
    const st = await (await q.request.get("/v1/me/state")).json();
    if (st.open_episode?.id) await q.request.post(`/v1/episodes/${st.open_episode.id}/end`, { headers: { "idempotency-key": crypto.randomUUID() }, data: { ended: { mode: "now" } } });
    await prep.close();
  }
  const ctx = await b.newContext({ baseURL: process.env.BASE || "http://127.0.0.1:3100", storageState: `${DIR}/state.json`, viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, reducedMotion: "no-preference", recordVideo: { dir: OUT, size: { width: 390, height: 844 } } });
  const p = await ctx.newPage();
  const pause = (ms) => p.waitForTimeout(ms);
  // 1. Opening: the first screen of a visit (logo reveal while Today loads; content as soon as it is ready).
  await p.goto("/today");
  await p.getByRole("heading", { name: "How are you feeling?" }).waitFor({ timeout: 20000 });
  await pause(1500);
  // 2. Logging, with a lost reply: the save reaches the server but the answer is lost on the way back.
  let lose = true;
  await p.route("**/v1/episodes", async (route) => {
    if (lose && route.request().method() === "POST") { lose = false; await route.fetch(); await route.abort("internetdisconnected"); }
    else await route.continue();
  });
  await p.getByRole("button", { name: "I feel bloated" }).tap(); await pause(700);
  await p.getByRole("radio", { name: "5", exact: true }).tap(); await pause(500);
  await p.getByRole("button", { name: "Save", exact: true }).tap();
  await p.getByRole("button", { name: "Check save status" }).waitFor({ timeout: 10000 }); await pause(1800);
  await p.getByRole("button", { name: "Check save status" }).tap(); await pause(2000);
  // 3. Navigation through the tabs.
  await p.getByRole("link", { name: "History", exact: true }).first().tap();
  await p.getByText("Daily Bloat Score").first().waitFor({ timeout: 20000 }); await pause(900);
  await p.mouse.wheel(0, 380); await pause(700);
  await p.getByRole("button", { name: "Previous day" }).tap(); await pause(600);
  await p.getByRole("button", { name: "Previous day" }).tap(); await pause(600);
  await p.mouse.wheel(0, -200); await pause(400);
  await p.getByRole("radio", { name: "Calendar" }).tap(); await pause(1400);
  // 4. Balloons on Possible triggers.
  await p.getByRole("link", { name: "Patterns", exact: true }).first().tap(); await pause(1500);
  await p.locator("[data-balloon]").first().waitFor({ timeout: 20000 });
  const cdp = await ctx.newCDPSession(p);
  const swipe = async (dx) => {
    const box = await p.locator('[aria-roledescription="slide"]:not([aria-hidden="true"])').boundingBox();
    if (!box) return;
    const y = box.y + 150, x = box.x + box.width / 2;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let s = 1; s <= 12; s++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (dx * s) / 12, y }] }); await pause(16); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await pause(900);
  };
  const next = p.getByRole("button", { name: "Next item" });
  if (await next.isEnabled({ timeout: 2000 }).catch(() => false)) {
    await swipe(-220); await swipe(-220); await swipe(220);
    await next.tap({ timeout: 2000 }).catch(() => {}); await pause(900);
  }
  await p.mouse.wheel(0, 500); await pause(1200);
  // 5. Theme switching and Reduce motion in You.
  await p.getByRole("link", { name: "You", exact: true }).first().tap();
  await p.getByText("Appearance").waitFor({ timeout: 20000 });
  await p.getByText("Appearance").scrollIntoViewIfNeeded(); await pause(700);
  await p.getByRole("radio", { name: "Dark" }).tap(); await pause(1200);
  await p.getByRole("link", { name: "Today", exact: true }).first().tap(); await pause(1500);
  await p.getByRole("link", { name: "You", exact: true }).first().tap();
  await p.getByText("Appearance").waitFor({ timeout: 20000 });
  await p.getByText("Appearance").scrollIntoViewIfNeeded(); await pause(500);
  await p.getByRole("radio", { name: "Same as device" }).tap(); await pause(1200);
  await ctx.close();
  await b.close();
})();
