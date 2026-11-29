// Navigation probe for net::ERR_ABORTED: repeats the interface review's sign-in steps in fresh contexts and records
// every navigation, document and /v1 request, failed request, console error and service-worker change.
// Usage: node nav-probe.cjs <variant> <runs>   variant: activated | controller | none | blocked | repeat
const { chromium } = require("playwright");
const [variant = "activated", runsRaw = "20"] = process.argv.slice(2);
const BASE = process.env.BASE || "http://127.0.0.1:3100";
(async () => {
  const b = await chromium.launch();
  // one onboarded synthetic account
  const setup = await b.newContext({ baseURL: BASE }); const sp = await setup.newPage(); await sp.goto("/");
  const email = `navprobe-${Date.now()}@example.com`;
  await sp.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1", create: true } });
  await sp.request.post("/v1/onboarding/commit", { headers: { "idempotency-key": crypto.randomUUID() }, data: { age_18_or_older: "yes", country: "US", time_zone: "America/New_York", units: "us", help: { viewed_at: new Date().toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: [] } });
  await setup.close();
  let aborted = 0; const reports = [];
  for (let run = 0; run < Number(runsRaw); run++) {
    const ctx = await b.newContext({ baseURL: BASE, viewport: { width: 320, height: 568 }, colorScheme: "dark", hasTouch: true, isMobile: true, serviceWorkers: variant === "blocked" ? "block" : "allow" });
    const page = await ctx.newPage();
    const ev = []; const t0 = Date.now(); const log = (s) => ev.push(`${String(Date.now() - t0).padStart(5)}ms ${s}`);
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) log(`navigated ${f.url()}`); });
    page.on("request", (r) => { const u = new URL(r.url()); if (r.isNavigationRequest() || u.pathname.startsWith("/v1/")) log(`request ${r.method()} ${u.pathname}${u.search}${r.isNavigationRequest() ? " [navigation]" : ""}${r.serviceWorker() ? " [from sw]" : ""}`); });
    page.on("response", (r) => { const u = new URL(r.url()); if (r.request().isNavigationRequest() || u.pathname.startsWith("/v1/")) log(`response ${r.status()} ${u.pathname}`); });
    page.on("requestfailed", (r) => log(`FAILED ${new URL(r.url()).pathname} ${r.failure()?.errorText}${r.isNavigationRequest() ? " [navigation]" : ""}`));
    page.on("console", (m) => { if (m.type() === "error") log(`console ${m.text().slice(0, 120)}`); });
    await page.addInitScript(() => {
      if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("controllerchange", () => console.error("[probe] controllerchange"));
      addEventListener("beforeunload", () => console.error(`[probe] beforeunload ${location.pathname}`));
    });
    try {
      if (variant === "repeat") { await page.goto("/"); await page.waitForLoadState("networkidle"); }
      await page.goto("/");
      if (variant === "activated" || variant === "repeat") await page.waitForFunction(() => !("serviceWorker" in navigator) || navigator.serviceWorker.controller?.state === "activated", null, { timeout: 10000 }).catch(() => log("sw wait timed out"));
      if (variant === "controller") await page.waitForFunction(() => !("serviceWorker" in navigator) || !!navigator.serviceWorker.controller, null, { timeout: 10000 }).catch(() => log("sw wait timed out"));
      log(`sw state: ${await page.evaluate(() => navigator.serviceWorker?.controller?.state ?? "none")}`);
      const r = await page.request.post("/v1/auth/test-login", { data: { email, password: "synthetic-password-1" } }); log(`login ${r.status()}`);
      await page.goto("/today", { waitUntil: "networkidle" });
      log("goto /today ok");
    } catch (e) { aborted++; log(`GOTO ERROR ${e.message.split("\n")[0]}`); reports.push(ev.join("\n")); }
    if (run === 0) reports.unshift("first run (for reference):\n" + ev.join("\n"));
    await ctx.close();
  }
  console.log(`variant ${variant}: ${aborted} of ${runsRaw} aborted`);
  console.log(reports.slice(0, 3).join("\n---\n"));
  await b.close();
})();
