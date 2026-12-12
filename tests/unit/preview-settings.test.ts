import { describe, expect, it } from "vitest";
import { spawnSync, execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// The publishing safeguard (scripts/check-preview-settings.mjs, DECISIONS.md choice 53) runs before every
// preview build. It is run here exactly as the workflow runs it, on made-up settings lists in the shape the
// Vercel API returns. No real secret or address appears in these lists.
const SCRIPT = resolve(__dirname, "../../scripts/check-preview-settings.mjs");
const BRANCH = "claude/bloat-software-build-uxzoru";

type Env = { key: string; value: string; type?: string; target?: string[] | string; gitBranch?: string | null };
const plain = (key: string, value: string, extra: Partial<Env> = {}): Env => ({ key, value, type: "plain", target: ["preview"], ...extra });

// The preview's settings as they are today (12 Dec 2026), plus unrelated entries the check must ignore.
const current = (): Env[] => [
  plain("BLOAT_EXPLORATORY_PATTERNS", "0"),
  plain("BLOAT_TEST_LOGIN", "0"),
  plain("BLOAT_AI_PROVIDER", "off"),
  plain("BLOAT_BILLING_PROVIDER", "mock"),
  plain("BLOAT_OFF_FEATURES", "learn_library,daily_cards,experiments_habit,experiments_swap,meal_photos"),
  plain("BLOAT_SIGN_IN_METHOD", "password"),
  { key: "BLOAT_SERVER_SECRET", value: "", type: "sensitive", target: ["preview"] },
  plain("BLOAT_EXPLORATORY_PATTERNS", "1", { target: ["production"] }),
  plain("BLOAT_TEST_LOGIN", "1", { target: ["preview"], gitBranch: "some-other-branch" }),
];

function run(envs: Env[], cwd = resolve(__dirname, "../..")) {
  const dir = mkdtempSync(join(tmpdir(), "bloat-preview-settings-"));
  const file = join(dir, "envs.json");
  writeFileSync(file, JSON.stringify({ envs }));
  const r = spawnSync(process.execPath, [SCRIPT, file], { cwd, encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr };
}
const set = (key: string, value: string | undefined, extra: Partial<Env> = {}) => {
  const rest = current().filter((e) => !(e.key === key && !e.gitBranch && (e.target as string[]).includes("preview")));
  return value === undefined ? rest : [...rest, plain(key, value, extra)];
};

describe("preview settings safeguard", () => {
  it("today's preview settings pass, and only switch names and values are printed", () => {
    const r = run(current());
    expect(r.code).toBe(0);
    expect(r.out).toContain('| BLOAT_EXPLORATORY_PATTERNS | "0" | allowed |');
    expect(r.out).toContain('| BLOAT_AI_PROVIDER | "off" | allowed |');
    expect(r.out).not.toContain("BLOAT_SERVER_SECRET");
  });

  it("exploratory comparisons switched on are refused", () => {
    const r = run(set("BLOAT_EXPLORATORY_PATTERNS", "1"));
    expect(r.code).toBe(1);
    expect(r.out).toContain('| BLOAT_EXPLORATORY_PATTERNS | "1" | refused');
  });

  it("an unexpected exploratory value is refused too, even though the app reads only 1 as on", () => {
    expect(run(set("BLOAT_EXPLORATORY_PATTERNS", "true")).code).toBe(1);
  });

  it("the exploratory switch set only for the publishing branch is checked as well", () => {
    expect(run([...current(), plain("BLOAT_EXPLORATORY_PATTERNS", "1", { gitBranch: BRANCH })]).code).toBe(1);
  });

  it("the test login switched on is refused", () => {
    expect(run(set("BLOAT_TEST_LOGIN", "1")).code).toBe(1);
  });

  it("a missing AI provider is refused, because the app then uses its practice AI", () => {
    const r = run(set("BLOAT_AI_PROVIDER", undefined));
    expect(r.code).toBe(1);
    expect(r.out).toContain("| BLOAT_AI_PROVIDER | (not set) | refused");
  });

  it("a real AI provider is refused", () => {
    expect(run(set("BLOAT_AI_PROVIDER", "anthropic")).code).toBe(1);
  });

  it("any billing other than the practice one is refused", () => {
    expect(run(set("BLOAT_BILLING_PROVIDER", "razorpay")).code).toBe(1);
  });

  it("recovery emails switched on are refused", () => {
    expect(run(set("BLOAT_PASSWORD_RESET", "1")).code).toBe(1);
  });

  it("an off-features list that lets experiments back on is refused", () => {
    const r = run(set("BLOAT_OFF_FEATURES", "learn_library,daily_cards,experiments_habit"));
    expect(r.code).toBe(1);
    expect(r.out).toContain("missing experiments_swap");
  });

  it("a switch stored encrypted cannot be read, so it is refused", () => {
    expect(run(set("BLOAT_EXPLORATORY_PATTERNS", "0", { type: "encrypted" })).code).toBe(1);
  });

  it("a switch set twice for the preview is refused", () => {
    expect(run([...current(), plain("BLOAT_EXPLORATORY_PATTERNS", "0", { gitBranch: BRANCH })]).code).toBe(1);
  });

  it("a settings file it cannot read stops publishing", () => {
    const dir = mkdtempSync(join(tmpdir(), "bloat-preview-settings-"));
    writeFileSync(join(dir, "envs.json"), "{}");
    const r = spawnSync(process.execPath, [SCRIPT, join(dir, "envs.json")], { encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("could not be checked");
  });

  it("a committed .env file or settings in vercel.json are refused", () => {
    const repo = mkdtempSync(join(tmpdir(), "bloat-preview-repo-"));
    execFileSync("git", ["init", "-q"], { cwd: repo });
    writeFileSync(join(repo, ".env.production"), "BLOAT_EXPLORATORY_PATTERNS=1\n");
    execFileSync("git", ["add", ".env.production"], { cwd: repo });
    expect(run(current(), repo).code).toBe(1);

    const repo2 = mkdtempSync(join(tmpdir(), "bloat-preview-repo-"));
    execFileSync("git", ["init", "-q"], { cwd: repo2 });
    writeFileSync(join(repo2, "vercel.json"), JSON.stringify({ git: { deploymentEnabled: false }, build: { env: { BLOAT_TEST_LOGIN: "1" } } }));
    expect(run(current(), repo2).code).toBe(1);
  });
});
