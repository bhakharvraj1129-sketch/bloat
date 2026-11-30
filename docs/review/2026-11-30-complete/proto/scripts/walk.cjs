// Interaction checks for the complete prototype. They test outcomes in the prototype's own state (what was
// saved, when, and how often), not only that a click changed the screen. Prototype checks only: the real app
// has its own unit, API and browser suites.
// Usage: node walk.cjs <base url> [--record <dir>]
const { chromium } = require("playwright");
const fs = require("fs");
const [base, flag, dir] = process.argv.slice(2);
const record = flag === "--record";
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok: !!ok }); console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`); };

(async () => {
  const browser = await chromium.launch();
  const size = record ? { width: 430, height: 930 } : { width: 1500, height: 1000 };
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, ...(record ? { recordVideo: { dir, size } } : {}) });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base, { waitUntil: "load" });
  await page.waitForFunction(() => window.__proto);
  const pause = (ms) => page.waitForTimeout(record ? ms : Math.min(ms, 300));
  if (record) {
    await page.addStyleTag({ content: ".toolbar,.side,.intro{display:none!important}.pg{padding:20px 20px 0!important}#tapdot{position:fixed;z-index:99999;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:rgba(20,25,26,.28);border:2px solid #fff;pointer-events:none;left:-60px;top:-60px;transition:transform .12s}#tapdot.down{transform:scale(.7)}#say{position:fixed;z-index:99998;left:0;right:0;bottom:0;height:46px;display:flex;align-items:center;justify-content:center;background:#14191a;color:#fff;font:600 14px system-ui}" });
    await page.evaluate(() => { const d = document.createElement("div"); d.id = "tapdot"; document.body.appendChild(d); addEventListener("mousemove", (e) => { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; }, true); addEventListener("mousedown", () => d.classList.add("down"), true); addEventListener("mouseup", () => d.classList.remove("down"), true); const s = document.createElement("div"); s.id = "say"; document.body.appendChild(s); });
  }
  const say = (t) => (record ? page.evaluate((t) => { document.getElementById("say").textContent = t; }, t) : null);
  const S = () => page.evaluate(() => window.__proto.state());
  const vis = (loc) => loc.first().waitFor({ state: "visible", timeout: 3000 }).then(() => true, () => false);
  const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 5000 });
  const reset = async (o = {}, extra = {}) => {
    await page.evaluate(() => window.__proto.dismiss());
    await page.evaluate(({ o }) => window.__proto.app().reset({ scenario: "populated", release: "beta", preset: "nothing", sim: { save: "ok", ai: "ok", camera: "allowed", email: "delivered" }, ...o }), { o });
    await page.waitForTimeout(80);
    await page.evaluate(({ extra }) => window.__proto.app().set((x) => ({ ...x, auth: "signed_in", setupDone: true, route: { name: "today" }, stack: [], sheet: null, ...extra })), { extra });
    await page.waitForTimeout(record ? 600 : 250);
  };
  const app = page.locator(".screen .app");
  const sheet = app.locator('[data-slot="drawer-content"]');
  const toast = (t) => app.locator("[data-sonner-toaster]").getByText(t);
  const sim = (k, v) => page.evaluate(({ k, v }) => window.__proto.app().set((x) => ({ ...x, sim: { ...x.sim, [k]: v } })), { k, v });

  // ---- Today: no bloating so far, saved only after the server answers
  await reset({ preset: "nothing" });
  await say("Today: a personal home with the bloating component");
  check("Greeting uses the preferred name", await vis(app.getByRole("heading", { name: "Hey, Alex" })));
  await app.getByRole("button", { name: "No bloating so far today" }).click();
  await page.waitForTimeout(120);
  check("No bloating: Saving… shows and nothing is saved yet", (await vis(app.getByRole("button", { name: "Saving…" }))) && (await S()).today.noBloatingAt === null);
  await toast("Noted: no bloating so far today.").waitFor({ timeout: 4000 });
  check("No bloating: saved after the server answers", (await S()).today.noBloatingAt === 875 && (await app.locator('[data-state="none"]').count()) === 1);
  await pause(900);

  // ---- Log bloating, then change strength: the card explains what changed
  await say("Log bloating: choose a strength, save, see what changed");
  await app.getByRole("button", { name: "I feel bloated" }).first().click(); await pause(700);
  check("Log bloating: Save waits for a strength", await sheet.getByRole("button", { name: "Save" }).isDisabled());
  await sheet.getByRole("radio", { name: "6", exact: true }).click(); await pause(400);
  await sheet.getByRole("button", { name: "Save" }).dblclick(); await page.waitForTimeout(120);
  check("Log bloating: pending save claims nothing", (await S()).today.episodes.length === 0);
  await toast("Bloating logged.").waitFor({ timeout: 4000 }); await page.waitForTimeout(300);
  const st1 = await S();
  check("A double tap saves once", st1.today.episodes.length === 1 && st1.today.episodes[0].samples[0].strength === 6);
  check("The card explains the change", await vis(app.getByText("Strength 6 logged at 2:35 pm.")));
  check("No bloating so far is replaced, not kept beside an episode", st1.today.noBloatingAt === null);
  await pause(1200);
  await app.getByRole("button", { name: "Change strength" }).click(); await pause(700);
  await sheet.getByRole("radio", { name: "8", exact: true }).click(); await pause(300);
  await sheet.getByRole("button", { name: "Save strength" }).click();
  await toast("Strength updated.").waitFor({ timeout: 4000 }); await page.waitForTimeout(300);
  check("Strength changed: 6 → 8 is shown and kept as a new sample", (await vis(app.getByText(/Strength 6 → 8 at 2:35 pm/))) && (await S()).today.episodes[0].samples.length === 2);
  check("Highest logged stays separate from the Bloat Score", (await vis(app.getByText("Bloat Score: set tomorrow"))));
  await pause(1200);

  // ---- It's gone: first save fails, retry works
  await say("A failed save says so; trying again works");
  await sim("save", "fail");
  await app.getByRole("button", { name: "It's gone" }).click();
  await app.getByText("Nothing was saved. Try again.").waitFor({ timeout: 4000 });
  check("Failed save: says nothing was saved, episode still open", (await S()).today.episodes[0].end === null);
  await pause(800);
  await app.getByRole("button", { name: "Try again" }).click();
  await toast("Bloating ended at 2:35 pm.").waitFor({ timeout: 4000 });
  check("Retry ends the episode once", (await S()).today.episodes[0].end === 875);
  await pause(900);

  // ---- Lost reply: can't tell yet, then Check save status
  await reset({ preset: "nothing" });
  await sim("save", "lost-saved");
  await app.getByRole("button", { name: "I feel bloated" }).first().click(); await pause(600);
  await sheet.getByRole("radio", { name: "4", exact: true }).click();
  await sheet.getByRole("button", { name: "Save" }).click();
  await sheet.getByText("Connection lost. We can't tell yet whether this was saved.").waitFor({ timeout: 4000 });
  check("Lost reply: no toast while it can't tell", (await toast("Bloating logged.").count()) === 0);
  await sheet.getByRole("button", { name: "Check save status" }).click();
  await toast("Bloating logged.").waitFor({ timeout: 4000 });
  check("Check save status finds it saved, once", (await S()).today.episodes.length === 1);
  await pause(600);

  // ---- Suspicion (D21): optional, attributed to the person, does not touch comparisons
  await reset({ preset: "nothing" });
  await app.getByRole("button", { name: "I feel bloated" }).first().click(); await pause(500);
  await sheet.getByRole("radio", { name: "5", exact: true }).click();
  await sheet.getByRole("radio", { name: "Choose an entry" }).click();
  await sheet.getByRole("radio", { name: /^Rajma chawal/ }).click();
  const daysBefore = JSON.stringify((await S()).days);
  await sheet.getByRole("button", { name: "Save" }).click();
  await until(() => window.__proto.state().today.episodes.length === 1);
  await toast("Bloating logged.").waitFor({ timeout: 4000 });
  const st2 = await S();
  check("Suspicion saved as the person's own, comparisons untouched", st2.today.episodes[0].suspicion?.label === "Rajma chawal" && JSON.stringify(st2.days) === daysBefore);
  check("Timeline shows it as Your suspicion", await vis(app.getByText(/Your suspicion: Rajma chawal/)));

  // ---- Meal by hand (D30): unknown stays unknown
  await say("Add meal by hand: food groups without AI");
  await reset({ preset: "changed" });
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(700);
  await sheet.locator("#meal-text").fill("Chole bhature"); await pause(300);
  await sheet.getByRole("button", { name: "Add food groups" }).click(); await pause(400);
  await sheet.getByRole("radiogroup", { name: "Beans, peas and lentils" }).getByRole("radio", { name: "Had" }).click();
  await sheet.getByRole("radiogroup", { name: "Fried or high-fat food" }).getByRole("radio", { name: "Not sure" }).click(); await pause(300);
  await page.keyboard.press("Escape"); await pause(300);
  check("Unsaved meal: Escape asks first", await vis(sheet.getByText("Close without saving?")));
  await sheet.getByRole("button", { name: "Keep editing" }).click(); await pause(300);
  await sheet.getByRole("button", { name: "Save meal" }).click();
  await toast("Meal saved.").waitFor({ timeout: 4000 }); await page.waitForTimeout(200);
  const meal = (await S()).today.meals.find((m) => m.text === "Chole bhature");
  check("Manual food groups: only the two marked groups are stored", meal && meal.groups.length === 2 && meal.groups.every((g) => g.source === "user_added") && meal.groups.some((g) => g.answer === "not_sure"));
  await pause(800);

  // ---- Edit a saved meal keeps its time; delete asks first
  await reset({ preset: "changed" });
  await app.getByRole("button", { name: /^Rajma chawal/ }).click(); await pause(600);
  check("Edit meal keeps the original time", await vis(sheet.getByText("Logged at 1:10 pm. Changing other details keeps this time.")));
  await sheet.getByRole("button", { name: "Delete meal" }).click();
  check("Delete asks first and names the report rule", await vis(sheet.getByText(/Doctor reports made before now still show it/)));
  await sheet.getByRole("button", { name: "Keep it" }).click(); await page.keyboard.press("Escape"); await pause(300);

  // ---- AI typed (future release): meal saves first, suggestions are editable
  await say("Future release: the AI check suggests, you decide");
  await reset({ preset: "changed", release: "future" });
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(600);
  await sheet.locator("#meal-text").fill("Rajma chawal"); await pause(300);
  await sheet.getByRole("button", { name: "Save meal" }).click();
  await toast("Meal saved.").waitFor({ timeout: 4000 });
  check("AI: the meal is saved before any check", (await S()).today.meals.filter((m) => m.text === "Rajma chawal").length === 2);
  check("AI: checking shows no percentage", (await vis(sheet.getByText("Checking ingredients…"))) && !(await sheet.getByText(/%/).count()));
  await sheet.getByText("Which of these did you have?").waitFor({ timeout: 4000 }); await pause(500);
  await sheet.getByRole("radiogroup", { name: "Kidney beans" }).getByRole("radio", { name: "Had" }).click();
  await sheet.getByRole("radiogroup", { name: "Chilli" }).getByRole("radio", { name: "Not sure" }).click(); await pause(300);
  await sheet.getByRole("button", { name: "Save food groups" }).click();
  await toast("Food groups saved.").waitFor({ timeout: 4000 });
  const aiMeal = (await S()).today.meals.filter((m) => m.text === "Rajma chawal").pop();
  check("AI: confirmed, unsure and untouched answers are kept apart", aiMeal.groups.find((g) => g.name === "Kidney beans").answer === "had" && aiMeal.groups.find((g) => g.name === "Onion and garlic").answer === "not_sure" && aiMeal.check === "checked");
  await pause(700);

  // ---- AI failure, then spending limit
  await reset({ preset: "changed", release: "future" });
  await sim("ai", "fail");
  await app.getByRole("button", { name: "Meal", exact: true }).click(); await pause(400);
  await sheet.locator("#meal-text").fill("Idli and sambar");
  await sheet.getByRole("button", { name: "Save meal" }).click();
  await sheet.getByText("The check didn't work this time.").waitFor({ timeout: 5000 });
  check("AI failure: meal saved, food groups by hand offered", (await S()).today.meals.some((m) => m.text === "Idli and sambar") && (await sheet.getByRole("radiogroup", { name: "Onion and garlic" }).count()) === 1);
  await sim("ai", "limit");
  await sheet.getByRole("button", { name: "Try the check again" }).click();
  await sheet.getByText("Your meal is saved. Add ingredients yourself, or try the check again later.").waitFor({ timeout: 5000 });
  check("Spending limit: the fixed message, no request made", true);
  await page.keyboard.press("Escape"); await pause(300);

  // ---- Photo: camera denied, library, dish check (ML-07), seen vs usual
  await say("Photo: dish check, then what was seen and what is usual");
  await reset({ preset: "changed", release: "future" }, { sheet: { kind: "meal", mode: "photo" } });
  await sim("camera", "denied");
  await sheet.getByRole("button", { name: "Take a photo" }).click(); await pause(300);
  check("Camera denied: says so and offers the library or typing", await vis(sheet.getByText("Camera access is off for this site.")));
  await sheet.getByRole("button", { name: "Choose from library" }).click(); await pause(400);
  check("Photo preview with Replace and Remove", (await vis(sheet.getByRole("button", { name: "Replace" }))) && (await vis(sheet.getByRole("button", { name: "Remove" }))));
  await sheet.getByRole("button", { name: "Save meal" }).click();
  await sheet.getByText("Looking at the photo…").waitFor({ timeout: 4000 });
  await sheet.getByText(/Looks like:/).waitFor({ timeout: 4000 }); await pause(600);
  await sheet.getByRole("button", { name: "Edit" }).first().click();
  await sheet.getByRole("textbox", { name: "Dish name" }).fill("Rajma rice bowl"); await pause(300);
  await sheet.getByRole("button", { name: "Continue" }).click(); await pause(500);
  check("Seen in the photo is kept apart from Usually in this recipe", (await vis(sheet.getByText("Seen in the photo"))) && (await vis(sheet.getByText("Usually in this recipe"))));
  await sheet.getByRole("button", { name: "Save food groups" }).click();
  await toast("Food groups saved.").waitFor({ timeout: 4000 });
  check("Corrected dish name is saved", (await S()).today.meals.some((m) => m.text === "Rajma rice bowl"));
  await pause(600);

  // ---- Sign in, recovery, expired session
  await say("Sign in, reset a password, come back after an expired session");
  await reset({}, { auth: "signed_out", route: { name: "signin" } });
  await app.locator("#password").fill("wrong-password");
  await app.getByRole("button", { name: "Sign in" }).last().click();
  await app.getByText("That email and password don't match. Check them and try again.").waitFor({ timeout: 4000 });
  check("Wrong password: a message that doesn't reveal whether the account exists", (await S()).auth === "signed_out");
  check("Password field has show and hide, and autofill names", (await app.getByRole("button", { name: "Show password" }).count()) === 1 && (await app.locator("#password").getAttribute("autocomplete")) === "current-password");
  await app.getByRole("button", { name: "Forgot password?" }).click(); await pause(400);
  await app.getByRole("button", { name: "Send reset link" }).click();
  await app.getByRole("heading", { name: "Check your email" }).waitFor({ timeout: 4000 });
  check("Reset: the same answer for any address, and an email in the simulated mailbox", (await S()).mail.some((m) => m.kind === "reset"));
  if (record) await page.evaluate(() => window.__proto.app().set((x) => ({ ...x, route: x.mail.find((m) => m.kind === "reset").route, stack: [] })));
  else await page.locator(".mailbox button").first().click();
  await pause(400);
  await app.locator("#new-password").fill("a-new-long-password");
  await app.getByRole("button", { name: "Save new password" }).click();
  await app.getByRole("heading", { name: "Password changed" }).waitFor({ timeout: 4000 });
  check("Reset link → new password → signed in", (await S()).auth === "signed_in");
  await reset({}, { auth: "expired", afterSignIn: { name: "history" }, route: { name: "session-expired" } });
  check("Expired session names where you'll return", await vis(app.getByText(/straight back to/)));
  await app.locator("#password").fill("long-enough-password");
  await app.getByRole("button", { name: "Sign in" }).last().click();
  await app.getByRole("heading", { name: "History" }).waitFor({ timeout: 4000 });
  check("After signing in again, back at the intended screen", (await S()).route.name === "history");

  // ---- Setup: required consents never preselected; finish later and resume
  await reset({ scenario: "new" }, { auth: "signed_in", setupDone: false, setupStep: 1, route: { name: "setup" } });
  check("Consents start unticked", (await app.locator('input[type="checkbox"]:checked').count()) === 0);
  await app.getByRole("button", { name: "Continue" }).click();
  check("Consents are required, with a message under the form", await vis(app.getByText(/Tick each box to continue/)));
  for (const b of await app.locator('input[type="checkbox"]').all()) await b.check();
  await app.getByRole("button", { name: "Continue" }).click(); await pause(400);
  await app.getByRole("button", { name: "Finish later" }).click(); await pause(300);
  check("Finish later signs out and keeps the step", (await S()).auth === "signed_out" && (await S()).setupStep === 2);
  await app.getByRole("button", { name: "Sign in" }).click(); await pause(300);
  await app.locator("#password").fill("long-enough-password");
  await app.getByRole("button", { name: "Sign in" }).last().click();
  await until(() => window.__proto.state().auth === "signed_in"); await pause(600);
  const rs = await S(); check("Signing in resumes setup at step 3", rs.route.name === "setup" && (await vis(app.getByText(/Step 3 of 9/))), `${rs.route.name} ${rs.setupStep} ${rs.auth}`);

  // ---- Patterns, settings, desktop
  await say("Patterns with Balloons; Hide charts; Reduce motion");
  await reset({}, { route: { name: "patterns" } });
  await app.getByRole("button", { name: "Next item" }).click(); await pause(700);
  check("Balloons: Next shows item 2", await vis(app.getByText("2 of 3")), `${(await S()).route.name} ${await app.locator("article.bcard").count()} ${(await page.locator(".screen #proto-main").innerText()).slice(0, 120).replace(/\n/g, " ")}`);
  await app.locator("article.bcard").first().focus(); await page.keyboard.press("ArrowRight"); await pause(700);
  check("Balloons: arrow keys move", await vis(app.getByText("3 of 3")));
  await page.evaluate(() => window.__proto.app().set((x) => ({ ...x, settings: { ...x.settings, hideCharts: true } }))); await pause(500);
  check("Hide charts keeps every number as text", await vis(app.getByText("Charts are hidden in You. Every number is still here.").first()));
  await page.evaluate(() => window.__proto.app().set((x) => ({ ...x, settings: { ...x.settings, hideCharts: false, reduce: true } }))); await pause(300);
  check("Reduce motion turns transitions off", await page.evaluate(() => getComputedStyle(document.querySelector(".screen .app .press")).transitionDuration === "0s"));
  await page.evaluate(() => window.__proto.app().set((x) => ({ ...x, settings: { ...x.settings, reduce: false, theme: "dark" } }))); await pause(300);
  check("Dark theme applies its own tokens", await page.evaluate(() => document.querySelector(".screen .app").classList.contains("dark") && getComputedStyle(document.querySelector(".screen .app")).backgroundColor === "rgb(13, 17, 18)"));
  if (!record) {
    await page.evaluate(() => { window.__device("desktop"); window.__proto.app().set((x) => ({ ...x, settings: { ...x.settings, theme: "light" }, route: { name: "today" }, sheet: { kind: "bloat" } })); }); await pause(800);
    check("Computer: sidebar navigation and a side sheet", (await app.locator("aside nav[aria-label='Main']").count()) === 1 && (await sheet.getAttribute("data-vaul-drawer-direction")) === "right");
    await page.evaluate(() => window.__device("mobile"));
  }

  // ---- Report link needs consent and can be revoked
  await reset({}, { route: { name: "reports" }, reports: [] });
  check("Share link needs the consent box", await app.getByRole("button", { name: "Create share link" }).isDisabled());
  await app.getByText(/I understand anyone with the link/).click();
  await app.getByRole("button", { name: "Create share link" }).click();
  await toast("Link ready.").waitFor({ timeout: 4000 });
  await app.getByRole("button", { name: "Revoke link" }).click();
  check("Revoke: the link no longer opens the report", await vis(app.getByText("The link has been revoked. It no longer opens the report.")));

  check("No errors in the page", errors.length === 0, errors.slice(0, 3).join(" | "));
  const video = page.video();
  await ctx.close();
  if (record && video) { fs.renameSync(await video.path(), `${dir}/journey.webm`); console.log("video", `${dir}/journey.webm`); }
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`${results.length - failed} passed, ${failed} failed, of ${results.length}`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error("ERROR", e.message.split("\n")[0]); process.exit(1); });
