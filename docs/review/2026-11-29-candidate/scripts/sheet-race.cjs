// Does a page load started while a closed sheet is still stepping the history back get cancelled?
// Mode "old": the interface review's old wait (dialog gone + networkidle). Mode "settled": also wait until the
// sheet's history entry is gone (history.state no longer carries the sheet mark). Mode "none": no wait.
const { chromium } = require("playwright");
const [mode = "old", runsRaw = "20"] = process.argv.slice(2);
const BASE = process.env.BASE || "http://127.0.0.1:3100";
(async () => {
  const b = await chromium.launch();
  const setup = await b.newContext({ baseURL: BASE }); const sp = await setup.newPage(); await sp.goto("/");
  const email = `sheetrace-${Date.now()}@example.com`;
  await sp.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } });
  await sp.request.post("/v1/onboarding/commit", { headers: { "idempotency-key": crypto.randomUUID() }, data: { age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us", help: { viewed_at: new Date().toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: [] } });
  await setup.close();
  const ctx = await b.newContext({ baseURL: BASE, viewport: { width: 320, height: 568 }, colorScheme: "dark", hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); await page.goto("/");
  await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1" } });
  let aborted = 0; const notes = [];
  for (let i = 0; i < Number(runsRaw); i++) {
    await page.goto("/today", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: i % 2 ? "Add meal" : "I feel bloated" }).first().click();
    await page.getByRole("dialog").waitFor();
    const markOpen = await page.evaluate(() => !!(history.state && history.state.bloatSheet));
    await page.keyboard.press("Escape");
    const discard = page.getByRole("button", { name: "Close without saving" });
    if (await discard.isVisible().catch(() => false)) await discard.click();
    if (mode !== "none") { await page.getByRole("dialog").waitFor({ state: "detached" }); await page.waitForLoadState("networkidle"); }
    if (mode === "settled") await page.waitForFunction(() => !(history.state && history.state.bloatSheet), null, { timeout: 5000 });
    const markAtGoto = await page.evaluate(() => !!(history.state && history.state.bloatSheet));
    try { await page.goto("/today", { waitUntil: "networkidle" }); }
    catch (e) { aborted++; notes.push(`run ${i}: ${e.message.split("\n")[0]} (sheet mark when opened: ${markOpen}, at goto: ${markAtGoto})`); }
  }
  console.log(`mode ${mode}: ${aborted} of ${runsRaw} page loads cancelled`); console.log(notes.slice(0, 4).join("\n"));
  await b.close();
})();
