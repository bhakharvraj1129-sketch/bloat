// Checks that the redesigned charts show exactly what the server sent, on the review diary (9 Dec 2026).
// The same made-up diary as screens.cjs (Alex, India, 21 Oct to 30 Nov 2026, Pro), LOCAL stack only, one disposable
// synthetic account with a fixed clock. Each screen's own API reply is captured as the page loads it, so the
// comparison uses the same data the page drew. Writes values.json and prints one line per check.
// Usage: node values.cjs <base url> <out dir>
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const [base = "http://127.0.0.1:3100", out = "values"] = process.argv.slice(2);
const AT = "2026-11-30T14:35:00+05:30";

function seedModule() {
  const src = fs.readFileSync(path.join(__dirname, "screens.cjs"), "utf8").replace(/\n\(async \(\) => \{[\s\S]*$/, "\nmodule.exports = { seed };\n");
  const m = { exports: {} };
  new Function("module", "exports", "require", "__dirname", "process", src)(m, m.exports, require, __dirname, { ...process, argv: ["node", "screens.cjs", base, out] });
  return m.exports;
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? `: ${detail}` : ""}`);
}
const one = (n) => (Math.round(n * 10) / 10).toFixed(1);

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const acct = await seedModule().seed();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, baseURL: base, extraHTTPHeaders: { "x-bloat-test-now": AT } });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(AT));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  if (!(await page.request.post("/v1/auth/test-login", { data: { email: acct.email, password: acct.password } })).ok()) throw new Error("test sign-in refused");
  const reply = (re) => page.waitForResponse((r) => r.request().method() === "GET" && re.test(new URL(r.url()).pathname + new URL(r.url()).search) && r.ok());

  // History, chart: every drawn bar carries the server's score for its date; days without a score draw no bar.
  let r = reply(/^\/v1\/history(\?|$)/);
  await page.goto("/history");
  const hist = await (await r).json();
  // The chart opens as a trend line (a dot per scored day); Bars draws a bar per day. Both carry the date and value.
  await page.locator("[data-day-bar], [data-day-dot]").first().waitFor({ state: "attached" });
  const bars = await page.locator("[data-day-bar], [data-day-dot]").evaluateAll((els) => els.map((e) => ({ date: e.getAttribute("data-day-bar") ?? e.getAttribute("data-day-dot"), value: Number(e.getAttribute("data-value")) })));
  const scored = hist.days.filter((d) => (d.status === "CONFIRMED" || d.status === "LATE") && d.score !== null);
  const wrong = bars.filter((b) => { const d = hist.days.find((x) => x.date === b.date); return !d || d.score !== b.value; });
  check("History chart: each mark equals the server's score for that date", bars.length > 0 && wrong.length === 0, `${bars.length} marks, ${wrong.length} different`);
  // Only the days inside the chosen range (7, 14 or 30 days ending on the reply's last day) are drawn.
  const range = Number((await page.getByRole("group", { name: "Date range" }).locator('button[aria-pressed="true"]').textContent()).match(/\d+/)[0]);
  const from = new Date(Date.parse(`${hist.to}T12:00:00Z`) - (range - 1) * 86400000).toISOString().slice(0, 10);
  const inRange = scored.filter((d) => d.date >= from && d.date <= hist.to);
  const missing = inRange.filter((d) => !bars.some((b) => b.date === d.date));
  check("History chart: every scored day in the shown range has a mark", inRange.length > 0 && missing.length === 0, `${range}-day range ${from} to ${hist.to}: ${inRange.length} scored days, ${missing.length} without a mark`);

  // History, list: one row per day up to today, each with the server's score or "No confirmed score".
  r = reply(/^\/v1\/history\?/);
  await page.getByRole("button", { name: "List", exact: true }).click();
  const long = await (await r).json();
  const rows = page.getByRole("list", { name: "Days" }).getByRole("listitem");
  await rows.first().waitFor();
  const shown = long.days.filter((d) => d.date <= long.today);
  check("History list: one row per day up to today", (await rows.count()) === shown.length, `${await rows.count()} rows, ${shown.length} days in the reply`);
  const texts = await rows.evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim()));
  const labelOk = shown.every((d, i) => {
    const s = (d.status === "CONFIRMED" || d.status === "LATE") && d.score !== null;
    return s ? texts[i].includes(`Bloat Score ${d.score}`) || texts[i].startsWith(String(d.score)) : !/Bloat Score \d/.test(texts[i]);
  });
  check("History list: scores match the reply, and unscored days show no number", labelOk, `first row: "${texts[0]?.slice(0, 80)}"`);

  // The chosen day's card states the same score as the reply.
  const picked = shown[shown.length - 4];
  await rows.nth(shown.length - 4).getByRole("button").click();
  const card = page.getByRole("region", { name: "Selected diary" });
  await card.waitFor();
  const cardText = (await card.textContent()).replace(/\s+/g, " ");
  const cardScore = (picked.status === "CONFIRMED" || picked.status === "LATE") && picked.score !== null;
  check("History selected day: its card states the reply's score", cardScore ? cardText.includes(`Bloat Score ${picked.score} / 10`) : cardText.includes("No Bloat Score"), `${picked.date}: ${cardScore ? picked.score : "no score"}`);

  // Your journey: the coverage doughnut's legend counts are the server's counts, and the total is theirs.
  r = reply(/^\/v1\/journey/);
  await page.goto("/journey");
  const journey = await (await r).json();
  const cov = journey.monthly?.coverage;
  if (cov && cov.days) {
    const legend = page.locator(".donut-legend li");
    await legend.first().waitFor();
    const lt = await legend.evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim()));
    const want = [`${cov.confirmed} of ${cov.days}`, `${cov.late} of ${cov.days}`, `${cov.days - cov.confirmed - cov.late} of ${cov.days}`];
    check("Your journey doughnut: legend counts equal the reply", want.every((w, i) => lt[i]?.endsWith(w)), lt.join(" | "));
    check("Your journey doughnut: no percentage is shown", !lt.some((t) => t.includes("%")));
  } else check("Your journey doughnut: the reply has no finished days, and no ring is drawn", (await page.locator(".donut-legend").count()) === 0);

  // Weekly report: the seven-day columns name each day of the server's week with its value in words.
  // The weekly report is made by the page itself (POST /v1/reports, kind "pattern").
  r = page.waitForResponse((x) => x.request().method() === "POST" && new URL(x.url()).pathname === "/v1/reports" && x.ok());
  await page.goto("/report");
  const weekly = await (await r).json().catch(() => null);
  const cols = page.getByRole("img", { name: /^This week's days:/ });
  if (weekly && (await cols.count())) {
    const label = await cols.getAttribute("aria-label");
    const days = weekly.snapshot?.days ?? weekly.days ?? [];
    check("Weekly report: seven columns, one per day the server sent", days.length === 7 && label.split(";").length === 7, `${days.length} days in the reply`);
    const scoredDays = days.filter((d) => d.score !== null && d.score !== undefined);
    check("Weekly report: each scored day reads \"Bloat Score N\" with the reply's number", scoredDays.every((d) => label.includes(`Bloat Score ${d.score}`)), `${scoredDays.length} scored days`);
    const tot = weekly.snapshot.counts;
    const legend = await page.locator(".donut-legend li").evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim()));
    check("Weekly report doughnut: confirmed and late counts equal the reply", legend[0]?.includes(`${tot.confirmed} of`) && legend[1]?.includes(`${tot.late} of`), legend.join(" | "));
  } else check("Weekly report: chart or reply not found", false);

  // Observations (Patterns): each finding's two groups show the server's averages and day counts.
  r = reply(/^\/v1\/insights\/triggers/);
  await page.goto("/insights/observations");
  const tr = await (await r).json();
  const items = [...tr.worth_watching, ...tr.no_clear_difference].filter((x) => x.mean_with != null && x.mean_without != null);
  let ok = 0, seen = 0;
  for (const it of items) {
    const art = page.getByRole("article", { name: it.target.label, exact: true });
    if (!(await art.count())) continue;
    seen++;
    const g = (await art.getByRole("list", { name: "Score by comparison group" }).textContent()).replace(/\s+/g, " ");
    if (g.includes(one(it.mean_with)) && g.includes(one(it.mean_without)) && g.includes(`${it.with_days} day`) && g.includes(`${it.without_days} day`)) ok++;
    else console.log("  differs:", it.target.label, g.slice(0, 120));
  }
  check("Observations: averages and day counts on screen equal the reply", seen > 0 && ok === seen, `${ok} of ${seen} findings match (${items.length} in the reply)`);

  await browser.close();
  fs.writeFileSync(path.join(out, "values.json"), JSON.stringify({ base, at: AT, results }, null, 2));
  const failed = results.filter((x) => !x.ok).length;
  console.log(`${results.length - failed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
