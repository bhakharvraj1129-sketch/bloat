// Builds the prototype into one self-contained HTML page (dist/index.html): React, Motion, Sonner and
// Lucide bundled with esbuild, the app's own fonts inlined, no external requests. Run from the repository root:
//   node docs/review/2026-11-30-prototype/build.mjs
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
// esbuild is not a direct dependency of the app: use the copy pnpm installed for the test tools.
const req = createRequire(join(root, "package.json"));
const esbuildPath = (() => {
  try { return req.resolve("esbuild"); } catch { /* not hoisted */ }
  const store = join(root, "node_modules/.pnpm");
  const dir = readdirSync(store).filter((d) => d.startsWith("esbuild@")).sort().pop();
  if (!dir) throw new Error("esbuild is not installed: run pnpm install");
  return createRequire(join(store, dir, "node_modules/esbuild/package.json")).resolve("esbuild");
})();
const { build } = await import(pathToFileURL(esbuildPath).href);
const out = await build({
  entryPoints: [join(here, "src/main.tsx")],
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", outdir: join(here, "dist"),
  jsx: "automatic", loader: { ".woff2": "dataurl", ".json": "json" },
  alias: { "@": join(root, "src"), "@data": join(root, "docs/data") },
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "none", logLevel: "warning",
});
const js = out.outputFiles.find((f) => f.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
const css = out.outputFiles.find((f) => f.path.endsWith(".css")).text;
const page = readFileSync(join(here, "template.html"), "utf8").replace("/*CSS*/", () => css).replace("/*JS*/", () => js);
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist/index.html"), page);
console.log(`dist/index.html ${(page.length / 1024).toFixed(0)} KB (script ${(js.length / 1024).toFixed(0)} KB, styles ${(css.length / 1024).toFixed(0)} KB)`);
