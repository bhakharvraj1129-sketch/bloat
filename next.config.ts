import type { NextConfig } from "next";
import { buildName } from "./scripts/build-name";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(), microphone=(), camera=(self)" },
];

// The build's name (scripts/build-name.ts): the same in the browser and server code of one build.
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
