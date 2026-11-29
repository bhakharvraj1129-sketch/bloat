import type { NextConfig } from "next";
import { execFileSync } from "node:child_process";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(), microphone=(), camera=(self)" },
];

// The build's name (the commit), inlined into both the browser and the server code of the same build, so an
// open page can tell when a newer build is being served (src/components/pwa.tsx). Not a secret.
function buildName(): string {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 12);
  try {
    return execFileSync("git", ["rev-parse", "--short=12", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "local";
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_BLOAT_BUILD: buildName() },
  poweredByHeader: false,
  serverExternalPackages: ["@react-pdf/renderer", "sharp", "india-pincode"],
  // india-pincode is loaded at run time (CommonJS build and its data file); make sure both ship with the route.
  outputFileTracingIncludes: { "/v1/places/pincode/[pin]": ["./node_modules/india-pincode/**", "./node_modules/.pnpm/india-pincode@*/node_modules/india-pincode/**"] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Private API answers are never stored by browsers or shared caches.
      { source: "/v1/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
