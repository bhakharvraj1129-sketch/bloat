#!/usr/bin/env node
// Refuses to publish the preview when a setting would switch on something the owner keeps off
// (DECISIONS.md, choice 53): exploratory comparisons, the test login, any AI (a missing provider means
// the practice AI), any billing other than the practice one, recovery emails, or the Learn library,
// daily cards and experiments. A Vercel build keeps the settings it was built with, so this runs
// before the build. It fails closed: a switch it cannot read (stored encrypted, set twice) is refused.
//
// Usage:
//   node scripts/check-preview-settings.mjs --from-vercel   reads VERCEL_TOKEN, VERCEL_PROJECT_ID, VERCEL_ORG_ID
//   node scripts/check-preview-settings.mjs <envs.json>     the same list, saved from the Vercel API
// Prints only these switches' names and values (none is secret), as Markdown for the run summary.
// It also refuses a committed .env file that Next.js would read during the build, and settings written
// into vercel.json (its "env" and "build.env" keys), which Vercel would add to the build.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const PUBLISHING_BRANCH = "claude/bloat-software-build-uxzoru";

const RULES = [
  { key: "BLOAT_EXPLORATORY_PATTERNS", allowed: [undefined, "0"], why: "exploratory comparisons stay off (D54, D55): only 1 switches them on" },
  { key: "BLOAT_TEST_LOGIN", allowed: [undefined, "0"], why: "no test login, shared password, mock purchase or test clock on the preview" },
  { key: "BLOAT_AI_PROVIDER", allowed: ["off"], why: "no AI on the preview; when it is missing the app uses its practice AI" },
  { key: "BLOAT_BILLING_PROVIDER", allowed: [undefined, "mock"], why: "no real payments (D19)" },
  { key: "BLOAT_PASSWORD_RESET", allowed: [undefined, "0"], why: "no recovery or invitation emails (real email stays off)" },
  { key: "BLOAT_OFF_FEATURES", mustInclude: ["learn_library", "daily_cards", "experiments_habit", "experiments_swap"], why: "the Learn library, daily cards and experiments stay off" },
];
// Next.js reads these from the project folder during the build, under any Vercel setting left unset.
const ENV_FILES = new Set([".env", ".env.local", ".env.production", ".env.production.local"]);

const show = (v) => (v === undefined ? "(not set)" : JSON.stringify(v));

export function checkPreviewSettings(envs, trackedFiles = [], vercelJson = {}) {
  const forPreview = envs.filter((e) => {
    const targets = Array.isArray(e.target) ? e.target : [e.target];
    return targets.includes("preview") && (!e.gitBranch || e.gitBranch === PUBLISHING_BRANCH);
  });
  const lines = ["| Preview setting | Value | Result |", "|---|---|---|"];
  let ok = true;
  const fail = (key, value, reason) => { ok = false; lines.push(`| ${key} | ${value} | refused: ${reason} |`); };
  for (const rule of RULES) {
    const found = forPreview.filter((e) => e.key === rule.key);
    if (found.length > 1) { fail(rule.key, "(set more than once)", "cannot tell which one the build uses"); continue; }
    const entry = found[0];
    if (entry && entry.type !== "plain") { fail(rule.key, `(stored as ${entry.type})`, "store it as plain text so it can be checked"); continue; }
    const value = entry?.value;
    if (rule.allowed && !rule.allowed.includes(value)) { fail(rule.key, show(value), rule.why); continue; }
    if (rule.mustInclude) {
      const items = (value ?? "").split(",").map((s) => s.trim());
      const missing = rule.mustInclude.filter((k) => !items.includes(k));
      if (missing.length) { fail(rule.key, show(value), `${rule.why}; missing ${missing.join(", ")}`); continue; }
    }
    lines.push(`| ${rule.key} | ${show(value)} | allowed |`);
  }
  for (const f of trackedFiles) if (ENV_FILES.has(f)) fail(f, "(committed file)", "Next.js would read it during the build; keep settings on Vercel");
  if (vercelJson.env !== undefined || vercelJson.build?.env !== undefined) fail("vercel.json", "(env settings)", "keep settings on Vercel, where this check reads them");
  return { ok, lines };
}

async function fromVercel() {
  const { VERCEL_TOKEN: token, VERCEL_PROJECT_ID: project, VERCEL_ORG_ID: team } = process.env;
  if (!token || !project || !team) throw new Error("VERCEL_TOKEN, VERCEL_PROJECT_ID and VERCEL_ORG_ID are needed");
  // Not decrypted: the switches are plain text, and no secret value is requested.
  const res = await fetch(`https://api.vercel.com/v10/projects/${project}/env?teamId=${team}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Vercel answered ${res.status} when listing the project's settings`);
  const body = await res.json();
  if (body.pagination?.next) throw new Error("the settings list has more than one page; this check reads only one");
  return body.envs ?? [];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const arg = process.argv[2];
    const envs = arg === "--from-vercel" ? await fromVercel() : JSON.parse(readFileSync(arg, "utf8")).envs;
    if (!Array.isArray(envs)) throw new Error("no list of settings found");
    const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n");
    const vercelJson = existsSync("vercel.json") ? JSON.parse(readFileSync("vercel.json", "utf8")) : {};
    const { ok, lines } = checkPreviewSettings(envs, tracked, vercelJson);
    console.log(lines.join("\n"));
    if (!ok) { console.error("::error::A preview setting would switch on something that must stay off (see the table)."); process.exit(1); }
  } catch (e) {
    console.error(`::error::The preview settings could not be checked, so publishing stops: ${e instanceof Error ? e.message : e}`);
    process.exit(1);
  }
}
