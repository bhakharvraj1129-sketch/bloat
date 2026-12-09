// Checks and pictures for the remaining design work (choice 48, 9 Dec 2026), on the LOCAL stack only, with the same
// made-up diary as screens.cjs plus a second made-up diary whose meals have food groups marked by hand. Disposable
// synthetic accounts, fixed clock; never a participant account, never the hosted project.
//   1. Sidebar on computers: 1024, 1280 and 1440 wide (light) and 1280 (dark): shown, bottom bar hidden, one "Main"
//      navigation, the current place, no sideways scroll, the profile's preferred name; keyboard order, the skip
//      link, the Log chooser and focus coming back to "Log something"; 200% text (640 px) falls back to the bar.
//   2. Patterns: the title above the Patterns / Your journey / Reports switch, on a phone and a computer.
//   3. Food comparison: opens on a group with figures, not on Alcohol; choosing Alcohol still works.
//   4. Date fields: the app's ring on the calendar button of the doctor report's dates.
//   5. Save button on preferred name, health details (Saving until the third save answers) and setup's last step.
//   6. The floating bar with phone screen edges emulated through Chromium's safe-area override (not a real phone).
// Usage: node follow-up.cjs <base url> <out dir>   Exit 1 if any check fails.
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { seed, account, open, settle, exact, addDays, AT, OFF, ZONE } = require("./screens.cjs");

const out = process.argv[3] || "follow-up";
fs.mkdirSync(out, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok: !!ok, detail }); console.log(ok ? "PASS" : "FAIL", name, detail); };
const shot = (page, name, opts = {}) => page.screenshot({ path: path.join(out, `${name}.png`), ...opts });

async function sidebar(browser, acct) {
  for (const [w, dark] of [[1024, false], [1280, false], [1440, false], [1280, true]]) {
    const tag = `${w}${dark ? "-dark" : ""}`;
    const { ctx, page } = await open(browser, acct, AT.ongoing, { desktop: true, dark });
    await page.setViewportSize({ width: w, height: 800 });
    for (const [url, name, current] of [["/today", "today", "Today"], ["/history", "history", "History"], ["/insights", "patterns", "Patterns"], ["/reports", "reports", "Reports"], ["/me", "you", "You"]]) {
      await page.goto(url); await settle(page);
      if (url === "/today") {
        check(`${tag}: sidebar shown, bottom bar hidden`, (await page.locator(".diary-side-nav").isVisible()) && !(await page.locator(".diary-tab-bar").isVisible()));
        check(`${tag}: one Main navigation`, (await page.locator('nav[aria-label="Main"]:visible').count()) === 1);
        const prof = (await page.locator(".diary-side-profile").innerText()).replace(/\s+/g, " ");
        check(`${tag}: profile shows the preferred name`, /Alex/.test(prof), prof);
      }
      const cur = await page.locator('.diary-side-nav [aria-current="page"]').allInnerTexts();
      check(`${tag} ${url}: ${current} is the current place`, cur.length === 1 && cur[0].trim() === current, cur.join("|"));
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(`${tag} ${url}: no sideways scroll`, scroll <= 0, `${scroll} px`);
      if (w === 1280) await shot(page, `sidebar-${name}-${tag}`);
    }
    await ctx.close();
  }
  const { ctx, page } = await open(browser, acct, AT.ongoing, { desktop: true });
  for (const [url, want] of [["/journey", "Patterns"], ["/report", "Reports"], ["/doctor", "Reports"], ["/me/profile", "You"], ["/day/2026-11-27", "History"]]) {
    await page.goto(url); await settle(page);
    const cur = await page.locator('.diary-side-nav [aria-current="page"]').allInnerTexts();
    check(`1280 ${url}: ${want} is the current place`, cur.length === 1 && cur[0].trim() === want, cur.join("|"));
  }
  await page.goto("/history"); await settle(page);
  await page.keyboard.press("Tab");
  check("skip link is the first Tab stop and shows", await page.evaluate(() => document.activeElement.textContent.trim() === "Skip to content" && document.activeElement.getBoundingClientRect().top >= 0));
  await shot(page, "sidebar-skip-link", { clip: { x: 0, y: 0, width: 640, height: 220 } });
  await page.keyboard.press("Enter");
  check("skip link moves focus to the page, address unchanged", await page.evaluate(() => document.activeElement.id === "app-content" && !location.hash));
  const order = [];
  await page.locator(".skip-link").focus();
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => { const e = document.activeElement; const ring = getComputedStyle(e).outlineStyle !== "none"; return `${(e.getAttribute("aria-label") || e.innerText).trim().replace(/\s+/g, " ")}${ring ? "" : " (no ring)"}`; }));
  }
  check("sidebar keyboard order, each with a ring", order.join(" > ") === "Bloat Buddy, Today > Log something > Today > History > Patterns > Reports > You > When to get medical help > A Alex Edit profile", order.join(" > "));
  await page.locator(".diary-side-log").focus();
  await page.keyboard.press("Enter"); await page.waitForTimeout(700);
  check("Log something opens the choice of what to log", await page.getByRole("dialog").isVisible());
  await shot(page, "sidebar-log-chooser");
  await page.keyboard.press("Escape"); await page.waitForTimeout(900);
  check("focus comes back to Log something", await page.evaluate(() => document.activeElement?.classList.contains("diary-side-log")));
  await page.setViewportSize({ width: 640, height: 400 }); await page.goto("/today"); await settle(page);
  check("200% text on a 1280 screen (640 px): the bar, not the sidebar", (await page.locator(".diary-tab-bar").isVisible()) && !(await page.locator(".diary-side-nav").isVisible()));
  await ctx.close();
}

async function patternsOrder(browser, acct) {
  for (const [w, h, desktop] of [[390, 844, false], [1280, 800, true]]) {
    const { ctx, page } = await open(browser, acct, AT.ongoing, { desktop });
    for (const url of ["/insights", "/journey", "/reports"]) {
      await page.goto(url); await settle(page);
      const title = await page.locator("main h1").first().boundingBox();
      const sw = await page.locator("main nav").filter({ hasText: "Your journey" }).first().boundingBox().catch(() => null);
      check(`${w} ${url}: title above the Patterns switch`, !!sw && title.y + title.height <= sw.y + 1, sw ? `title bottom ${Math.round(title.y + title.height)}, switch top ${Math.round(sw.y)}` : "switch not found");
      if (url === "/insights") await shot(page, `patterns-${w}`, { clip: { x: 0, y: 0, width: w, height: Math.min(h, 520) } });
    }
    await ctx.close();
  }
}

async function foodStart(browser) {
  // 20 reviewed days; Onion and garlic marked "had" on alternate days, Caffeine every day; Alcohol never answered.
  const a = await account(); const { call } = a;
  const first = "2026-11-08", start = `${first}T07:00:00${OFF}`;
  await call("POST", "/v1/onboarding/commit", { age_18_or_older: "yes", country: "IN", time_zone: ZONE, units: "metric", help: { viewed_at: new Date(start).toISOString(), page_version: "nhs-bloating-2026-11-07" }, consents: ["terms_privacy", "health_data", "wellness_ack"], answers: [], medicines: [], followed: [] }, start);
  await call("POST", "/v1/billing/mock-purchase", { interval: "three_month" }, start);
  execFileSync("psql", ["postgresql://postgres:postgres@127.0.0.1:54322/postgres", "-qc", `update public.profiles set created_at = '${first}T01:30:00Z' where user_id = '${a.userId}'`]);
  for (let i = 0; i < 20; i++) {
    const d = addDays(first, i);
    await call("POST", "/v1/meals", { save_key: randomUUID(), dish_text: i % 2 ? "Onion pakora and tea" : "Plain rice and tea", eaten: exact(d, "13:00"),
      food_groups: [{ food_group: "TAG-03", answer: i % 2 ? "had" : "didnt_have" }, { food_group: "TAG-11", answer: "had" }] }, `${d}T23:30:00${OFF}`);
    await call("PUT", `/v1/days/${d}/review`, { worst: i % 2 ? 6 : 3, whole_day: "yes", food_coverage: "all", habits: {} }, `${addDays(d, 1)}T08:00:00${OFF}`);
  }
  const { ctx, page } = await open(browser, a, AT.ongoing, {});
  await page.goto("/insights"); await settle(page);
  const picker = page.locator(".comparison-picker select");
  const chosen = await picker.evaluate((s) => s.options[s.selectedIndex].text);
  check("food comparison opens on a group with figures", chosen === "Onion and garlic" && (await page.locator(".comparison-empty").count()) === 0, chosen);
  await shot(page, "food-start-390", { fullPage: true });
  await picker.selectOption({ label: "Alcohol" }); await page.waitForTimeout(800);
  check("choosing Alcohol still shows Alcohol and its empty state", (await page.locator(".comparison-empty").count()) === 1);
  await ctx.close();
}

async function dateFocus(browser, acct) {
  for (const dark of [false, true]) {
    const { ctx, page } = await open(browser, acct, AT.ongoing, { dark });
    await page.goto("/doctor"); await settle(page);
    const from = page.getByLabel("From");
    await from.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press("Tab"); // month, day, year, then the calendar button
    const st = await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { label: e.labels?.[0]?.textContent, focusWithinOnly: e.matches(":focus-within") && !e.matches(":focus"), outline: `${s.outlineStyle} ${s.outlineWidth}` }; });
    check(`doctor report${dark ? " (dark)" : ""}: the app's ring on the From field's calendar button`, st.label === "From" && st.focusWithinOnly && st.outline === "solid 3px", JSON.stringify(st));
    const b = await from.boundingBox();
    await shot(page, `date-focus${dark ? "-dark" : ""}`, { clip: { x: 0, y: Math.max(0, b.y - 44), width: 390, height: b.height + 64 } });
    await ctx.close();
  }
}

async function saveButtons(browser, acct) {
  const { ctx, page } = await open(browser, acct, AT.ongoing, {});
  // Preferred name: a refused save keeps the text and offers Retry; Retry saves; Saved shows after the reply.
  await page.goto("/me/profile"); await settle(page);
  const field = page.getByRole("textbox", { name: /preferred name/i });
  await field.fill("Alex B");
  await page.route("**/v1/me/profile", (r) => r.request().method() === "PATCH" ? r.fulfill({ status: 503, json: { error: { code: "UNAVAILABLE", message: "Try saving again." } } }) : r.continue());
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const retry = page.getByRole("button", { name: "Retry", exact: true });
  await retry.waitFor({ timeout: 5000 }).catch(() => {});
  check("preferred name: a refused save offers Retry and keeps the text", (await retry.isVisible()) && (await field.inputValue()) === "Alex B");
  await shot(page, "save-name-retry", { clip: { x: 0, y: Math.max(0, (await field.boundingBox()).y - 60), width: 390, height: 260 } });
  await page.unroute("**/v1/me/profile");
  await retry.click();
  const saved = page.locator('[data-save-state="saved"]');
  await saved.waitFor({ timeout: 5000 }).catch(() => {});
  check("preferred name: Retry saves and the button says Saved", await saved.isVisible());
  await shot(page, "save-name-saved", { clip: { x: 0, y: Math.max(0, (await field.boundingBox()).y - 60), width: 390, height: 260 } });
  const state = await (await page.request.get("/v1/me/state")).json();
  check("preferred name: saved once, on the server", state.profile.preferred_name === "Alex B", state.profile.preferred_name);
  await page.request.patch("/v1/me/profile", { data: { preferred_name: "Alex" }, headers: { "idempotency-key": randomUUID() } });
  // Health details: three saves in a row; the button says Saving until the last (family) has answered.
  await page.goto("/health"); await settle(page);
  await page.getByRole("checkbox", { name: "IBS", exact: true }).click();
  let release; const gate = new Promise((r) => { release = r; });
  const seen = [];
  await page.route("**/v1/health/**", async (r) => { if (r.request().method() === "PUT") { seen.push(new URL(r.request().url()).pathname); if (/family$/.test(r.request().url())) await gate; } await r.continue(); });
  const button = page.locator("[data-save-state]").last();
  await button.click();
  await page.waitForFunction(() => true); await page.waitForTimeout(800);
  const mid = await button.getAttribute("data-save-state");
  check("health details: still Saving while the third save is waiting", mid === "saving" && seen.length >= 2, `${mid}; saves sent: ${seen.join(", ")}`);
  await shot(page, "save-health-saving", { clip: { x: 0, y: Math.max(0, (await button.boundingBox()).y - 120), width: 390, height: 200 } });
  release();
  await page.waitForFunction(() => document.querySelector("[data-save-state='saved']"), null, { timeout: 5000 }).catch(() => {});
  check("health details: Saved after the last save answers", (await button.getAttribute("data-save-state")) === "saved");
  await page.unroute("**/v1/health/**");
  await ctx.close();
  // Setup's last step: a new account, through every step, then "Go to Today".
  const n = await account();
  const s = await open(browser, n, AT.ongoing, {});
  // Signed in, not set up yet: the country and help page were answered before sign-in, as in the app and the tests.
  await s.page.evaluate(() => sessionStorage.setItem("bloat.pre", JSON.stringify({ country: "US", help_viewed_at: new Date().toISOString(), help_version: "nhs-bloating-2026-11-07", adult: true })));
  await s.page.goto("/setup"); await settle(s.page);
  await s.page.getByRole("heading", { name: "Consent" }).waitFor();
  for (const box of await s.page.getByRole("checkbox").all()) await box.check();
  await s.page.getByRole("button", { name: "Continue" }).click();
  await s.page.getByRole("checkbox", { name: "This is right" }).click();
  for (let i = 0; i < 7; i++) await s.page.getByRole("button", { name: "Continue" }).click();
  const go = s.page.locator("[data-save-state]");
  check("setup's last step uses the Save button", (await go.innerText()).trim() === "Go to Today");
  await shot(s.page, "save-setup-last-step", { fullPage: true });
  await go.click(); await s.page.waitForURL(/\/today/, { timeout: 10000 }).catch(() => {});
  check("Go to Today finishes setup", /\/today/.test(s.page.url()));
  await s.ctx.close();
}

async function phoneEdges(browser, acct) {
  const PHONES = [
    ["iPhone SE size", 375, 667, { top: 20, bottom: 0, left: 0, right: 0 }],
    ["iPhone 15 size", 393, 852, { top: 59, bottom: 34, left: 0, right: 0 }],
    ["iPhone 15 size, sideways", 852, 393, { top: 0, bottom: 21, left: 59, right: 59 }],
    ["Pixel 8 size, gesture bar", 412, 915, { top: 24, bottom: 24, left: 0, right: 0 }],
    ["small Android, three buttons", 360, 740, { top: 24, bottom: 0, left: 0, right: 0 }],
  ];
  for (const [name, w, h, ins] of PHONES) {
    const { ctx, page } = await open(browser, acct, AT.ongoing, {});
    await page.setViewportSize({ width: w, height: h });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { ...ins, topMax: ins.top, bottomMax: ins.bottom, leftMax: ins.left, rightMax: ins.right } });
    for (const url of ["/today", "/history", "/me"]) {
      await page.goto(url); await settle(page);
      const bar = await page.locator(".diary-tab-bar").boundingBox();
      const below = h - (bar.y + bar.height), left = bar.x, right = w - (bar.x + bar.width);
      check(`${name} ${url}: the bar clears the screen edges`, below >= Math.max(12, ins.bottom) - 0.5 && left >= Math.max(12, ins.left) - 0.5 && right >= Math.max(12, ins.right) - 0.5, `below ${below.toFixed(0)}, sides ${left.toFixed(0)}/${right.toFixed(0)} (insets ${ins.bottom}/${ins.left}/${ins.right})`);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(300);
      const last = await page.evaluate(() => Math.round([...document.querySelectorAll("main a, main button, main input, main select")].filter((e) => e.getClientRects().length).reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0)));
      check(`${name} ${url}: at the end of the page every control is above the bar`, last <= bar.y, `last ${last}, bar top ${Math.round(bar.y)}`);
      const words = await page.locator(".diary-tab-bar .diary-nav-label").evaluateAll((els) => els.every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getClientRects().length === 1));
      check(`${name} ${url}: every word in the bar on one line, not cut`, words);
      if (url === "/today") await shot(page, `bar-${w}x${h}`);
    }
    await ctx.close();
  }
}

(async () => {
  const acct = await seed();
  const browser = await chromium.launch();
  await sidebar(browser, acct);
  await patternsOrder(browser, acct);
  await foodStart(browser);
  await dateFocus(browser, acct);
  await saveButtons(browser, acct);
  await phoneEdges(browser, acct);
  await browser.close();
  const failed = results.filter((r) => !r.ok);
  fs.writeFileSync(path.join(out, "follow-up.json"), JSON.stringify({ passed: results.length - failed.length, failed: failed.length, results }, null, 2));
  console.log(`${results.length - failed.length} passed, ${failed.length} failed`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error("ERROR", e.message); process.exit(1); });
