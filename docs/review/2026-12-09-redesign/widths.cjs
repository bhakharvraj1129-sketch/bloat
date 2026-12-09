// Layout checks for the full redesign (9 Dec 2026), from a narrow phone to a wide computer, on the LOCAL stack only,
// with the same made-up diary as screens.cjs (one disposable synthetic account, fixed clock). For every page and width:
//   1. no sideways scrolling (the page is never wider than the window);
//   2. bottom-bar clearance: scrolled to the end, no button, link or field in the page sits under the floating bar;
//   3. keyboard focus: the first 12 Tab stops each show a visible focus ring (outline or ring shadow; on a date field's
//      calendar button, the browser's own ring, listed separately) and none is hidden under the bar;
//   4. reduced motion (the phone setting): once the page has settled, no animation is running.
// Light theme at every width; dark at 360 and 1280 (themes change colours, not layout). Writes widths.json.
// Usage: node widths.cjs <base url> <out dir>   Exit 1 if any check fails.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const [base = "http://127.0.0.1:3100", out = "widths"] = process.argv.slice(2);
const AT = "2026-11-30T14:35:00+05:30";
const WIDTHS = [320, 360, 390, 430, 768, 1024, 1280, 1440];
const PAGES = ["/today", "/history", "/day/2026-11-27", "/review/2026-11-27", "/insights", "/journey", "/report", "/insights/observations",
  "/me", "/reports", "/doctor", "/health", "/periods", "/start", "/sign-in", "/help", "/offline"];
const PUBLIC = new Set(["/start", "/sign-in", "/help", "/offline"]);

function seedModule() {
  const src = fs.readFileSync(path.join(__dirname, "screens.cjs"), "utf8").replace(/\n\(async \(\) => \{[\s\S]*$/, "\nmodule.exports = { seed };\n");
  const m = { exports: {} };
  new Function("module", "exports", "require", "__dirname", "process", src)(m, m.exports, require, __dirname, { ...process, argv: ["node", "screens.cjs", base, out] });
  return m.exports;
}

async function context(browser, acct, width, dark) {
  const height = width >= 768 ? 900 : Math.round(width * 2.16);
  const ctx = await browser.newContext({ viewport: { width, height }, baseURL: base, extraHTTPHeaders: { "x-bloat-test-now": AT } });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(AT));
  await page.emulateMedia({ colorScheme: dark ? "dark" : "light", reducedMotion: "reduce" });
  await page.goto("/");
  const login = await page.request.post("/v1/auth/test-login", { data: { email: acct.email, password: acct.password } });
  if (!login.ok()) throw new Error(`test sign-in refused: ${login.status()}`);
  return { ctx, page };
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const { seed } = seedModule();
  const acct = await seed();
  const browser = await chromium.launch();
  const results = [];
  const check = (where, name, ok, detail) => { results.push({ where, name, ok, detail }); if (!ok) console.log("FAIL", where, name, detail); };
  const runs = [...WIDTHS.map((w) => [w, false]), [360, true], [1280, true]];
  for (const [width, dark] of runs) {
    const { ctx, page } = await context(browser, acct, width, dark);
    for (const url of PAGES) {
      const where = `${url} @ ${width}${dark ? " dark" : ""}`;
      await page.goto(url);
      await page.waitForLoadState("networkidle").catch(() => {});
      await page.waitForTimeout(700);
      if (!PUBLIC.has(url) && /\/(start|sign-in)/.test(new URL(page.url()).pathname)) { check(where, "signed in", false, page.url()); continue; }

      const wide = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
      check(where, "no sideways scrolling", wide.doc <= wide.win + 1, `page ${wide.doc} px, window ${wide.win} px`);

      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().duration) > 20).map((a) => a.animationName ?? a.constructor.name));
      check(where, "reduced motion: nothing animating", running.length === 0, running.slice(0, 3).join(", ") || "none");

      const under = await page.evaluate(async () => {
        window.scrollTo(0, document.documentElement.scrollHeight);
        await new Promise((r) => setTimeout(r, 250));
        const bar = document.querySelector(".diary-tab-bar");
        if (!bar || getComputedStyle(bar).display === "none") return { bar: false, hidden: [] };
        const b = bar.getBoundingClientRect();
        // Only what a person can see: content inside a closed section is laid out but not shown.
        const hidden = [...document.querySelectorAll("main a, main button, main input, main select, main textarea, main summary")]
          .filter((el) => !bar.contains(el) && el.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true }))
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.height > 0 && r.bottom > b.top + 1 && r.top < b.bottom - 1 && r.right > b.left && r.left < b.right)
          .map(({ el }) => (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40));
        return { bar: true, hidden };
      });
      if (under.bar) check(where, "bottom bar covers nothing at the end of the page", under.hidden.length === 0, under.hidden.join(" | ") || "clear");

      await page.evaluate(() => window.scrollTo(0, 0));
      const focus = [];
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press("Tab");
        const f = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const s = getComputedStyle(el);
          const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none");
          // A date field's calendar button is inside the browser's own control: the browser draws its own thin ring
          // there, which the page cannot read. Counted as visible and listed separately.
          const native = !ring && el.matches('input[type="date"]') && !el.matches(":focus-visible");
          const r = el.getBoundingClientRect();
          const bar = document.querySelector(".diary-tab-bar");
          const b = bar && !bar.contains(el) ? bar.getBoundingClientRect() : null;
          const covered = !!b && r.bottom > b.top + 1 && r.top < b.bottom - 1 && r.right > b.left && r.left < b.right;
          return { name: (el.getAttribute("aria-label") || el.labels?.[0]?.textContent || el.textContent || el.tagName).trim().slice(0, 30), ring: ring || native, native, covered };
        });
        if (f) focus.push(f);
      }
      const noRing = focus.filter((f) => !f.ring).map((f) => f.name);
      const covered = focus.filter((f) => f.covered).map((f) => f.name);
      const native = focus.filter((f) => f.native).map((f) => f.name);
      check(where, "keyboard focus is visible", focus.length > 0 && noRing.length === 0, `${focus.length} stops; without a ring: ${noRing.join(" | ") || "none"}${native.length ? `; the browser's own ring on a date field's calendar button: ${native.join(" | ")}` : ""}`);
      check(where, "focused control is not under the bar", covered.length === 0, covered.join(" | ") || "none");
    }
    await ctx.close();
  }
  await browser.close();
  const failed = results.filter((r) => !r.ok);
  fs.writeFileSync(path.join(out, "widths.json"), JSON.stringify({ base, at: AT, widths: WIDTHS, pages: PAGES, passed: results.length - failed.length, failed: failed.length, results }, null, 2));
  console.log(`${results.length - failed.length} passed, ${failed.length} failed`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
