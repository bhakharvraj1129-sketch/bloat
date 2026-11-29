import { execFileSync } from "node:child_process";

/**
 * The build's name, inlined into the browser and server code of one build so an open page can tell when a newer
 * build is served (src/components/pwa.tsx). The Preview workflow uploads the code without Git history and Vercel
 * then sets no commit for it, so the deployment id comes first; a local build falls back to the git commit.
 * "local" (nothing known) switches the update notice off rather than guessing. Not a secret.
 */
export function buildName(env: Record<string, string | undefined> = process.env, cwd = process.cwd()): string {
  const given = env.NEXT_PUBLIC_BLOAT_BUILD?.trim();
  if (given) return given;
  if (env.VERCEL_DEPLOYMENT_ID) return env.VERCEL_DEPLOYMENT_ID;
  if (env.VERCEL_GIT_COMMIT_SHA) return env.VERCEL_GIT_COMMIT_SHA.slice(0, 12);
  try {
    return execFileSync("git", ["rev-parse", "--short=12", "HEAD"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || "local";
  } catch {
    return "local";
  }
}
