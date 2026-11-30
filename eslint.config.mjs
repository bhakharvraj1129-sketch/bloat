import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // API tests read loosely typed JSON answers.
  { files: ["tests/**/*.ts"], rules: { "@typescript-eslint/no-explicit-any": "off" } },
  { rules: { "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }] } },
  // Review tooling: plain Node CommonJS scripts that make screenshots, videos and measurements for the owner's
  // review. Linted as Node scripts (require() is how CommonJS loads modules), not exempted.
  {
    files: ["docs/review/**/*.cjs"],
    languageOptions: { sourceType: "commonjs", globals: { require: "readonly", module: "writable", process: "readonly", console: "readonly", __dirname: "readonly", crypto: "readonly", document: "readonly", window: "readonly", history: "readonly", navigator: "readonly", location: "readonly", getComputedStyle: "readonly", innerWidth: "readonly", innerHeight: "readonly", addEventListener: "readonly", sessionStorage: "readonly", localStorage: "readonly", fetch: "readonly", setTimeout: "readonly" } },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  // The design prototype (a standalone page built with esbuild, not a Next.js page): plain <img> is correct there.
  { files: ["docs/review/**/*.tsx"], rules: { "@next/next/no-img-element": "off" } },
  globalIgnores([".next/**", "node_modules/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);
