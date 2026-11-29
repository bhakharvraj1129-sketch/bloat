import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildName } from "../../scripts/build-name";

// The update notice compares the page's build name with /v1/version. It must name the deployed build even when
// the Preview workflow uploads the code without Git history (Vercel then sets no commit), and must never guess.
describe("build name", () => {
  const noGit = mkdtempSync(join(tmpdir(), "bloat-no-git-"));
  it("an explicit name wins", () => {
    expect(buildName({ NEXT_PUBLIC_BLOAT_BUILD: "abc123", VERCEL_DEPLOYMENT_ID: "dpl_x" }, noGit)).toBe("abc123");
  });
  it("a Vercel upload without Git history uses the deployment id", () => {
    expect(buildName({ VERCEL_DEPLOYMENT_ID: "dpl_7Gw5ZMBpQA8h9GF832KGp7nwbuh3" }, noGit)).toBe("dpl_7Gw5ZMBpQA8h9GF832KGp7nwbuh3");
  });
  it("a Git-connected Vercel build without a deployment id uses the commit", () => {
    expect(buildName({ VERCEL_GIT_COMMIT_SHA: "0123456789abcdef0123" }, noGit)).toBe("0123456789ab");
  });
  it("a local build uses the git commit", () => {
    expect(buildName({}, process.cwd())).toMatch(/^[0-9a-f]{12}$/);
  });
  it("nothing known gives \"local\", which switches the notice off instead of guessing", () => {
    expect(buildName({}, noGit)).toBe("local");
  });
});
