// Route-level script and speed (review measurement, local only). For each screen: "own" = scripts loaded with
// Next.js link prefetching blocked (what the screen itself needs); "all" = with prefetching (adds code fetched ahead
// for the tab bar's screens); "slow" = time until the screen's content shows with Chromium's network throttled to
// 1.6 Mbps down / 750 kbps up / 150 ms round trip and the CPU slowed 4x (a desktop profile, not a phone).
// Usage: node perf.cjs <state.json> <base url> [runs]
const { chromium } = require("playwright");
const [STATE, BASE, runsRaw = "3"] = process.argv.slice(2);
const SCREENS = [["/", "h1", false], ["/today", "text=How are you feeling?", true], ["/history", "text=Daily Bloat Score", true], ["/insights", "text=Worth watching", true], ["/journey", "text=Days tracked", true], ["/report", "text=7-day average", true], ["/me", "text=Appearance", true]];
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
async function once(b, path, ready, signed, mode) {
  const ctx = await b.newContext({ baseURL: BASE, storageState: signed ? STATE : undefined, viewport: { width: 412, height: 915 }, reducedMotion: "reduce", serviceWorkers: "block" });
  const p = await ctx.newPage();
  if (mode === "own") await p.route("**/*", (r) => (r.request().headers()["next-router-prefetch"] ? r.abort() : r.continue()));
  if (mode === "slow") {
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  const scripts = [];
  p.on("requestfinished", (r) => { if (r.resourceType() === "script") scripts.push(r); });
  const t0 = Date.now();
  await p.goto(path);
  await p.locator(ready).first().waitFor({ timeout: 60000 }).catch(() => {});
  const ms = Date.now() - t0;
  await p.waitForLoadState("networkidle").catch(() => {});
  let bytes = 0; for (const r of scripts) bytes += (await r.sizes()).responseBodySize;
  await ctx.close();
  return { ms, kb: bytes / 1024 };
}
(async () => {
  const b = await chromium.launch();
  const rows = [];
  for (const [path, ready, signed] of SCREENS) {
    const own = [], all = [], slow = [];
    for (let k = 0; k < Number(runsRaw); k++) {
      own.push((await once(b, path, ready, signed, "own")).kb);
      all.push((await once(b, path, ready, signed, "all")).kb);
      slow.push((await once(b, path, ready, signed, "slow")).ms);
    }
    rows.push({ path, own_kb: Math.round(med(own)), prefetched_kb: Math.round(med(all) - med(own)), slow_ms: med(slow) });
  }
  console.log(JSON.stringify(rows));
  await b.close();
})();
