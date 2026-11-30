// Builds the complete prototype into one self-contained page (dist/index.html). Run from the repository root:
//   node docs/review/2026-11-30-complete/proto/build.mjs
// Tailwind CSS 4 runs through @tailwindcss/postcss exactly as in the app; esbuild bundles React, Radix, Vaul,
// Motion, Sonner and Lucide and inlines the font. No external requests at run time.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../../..");
const req = createRequire(join(root, "package.json"));
const fromStore = (name) => {
  try { return req.resolve(name); } catch { /* not hoisted by pnpm */ }
  const store = join(root, "node_modules/.pnpm");
  const dir = readdirSync(store).filter((d) => d.startsWith(`${name.replace("/", "+")}@`)).sort().pop();
  if (!dir) throw new Error(`${name} is not installed: run pnpm install`);
  return createRequire(join(store, dir, "node_modules", name, "package.json")).resolve(name);
};
const { build } = await import(pathToFileURL(fromStore("esbuild")).href);
const twPath = req.resolve("@tailwindcss/postcss");
const postcss = (await import(pathToFileURL(createRequire(twPath).resolve("postcss")).href)).default;
const tailwind = (await import(pathToFileURL(twPath).href)).default;

const tailwindPlugin = {
  name: "tailwind",
  setup(b) {
    b.onLoad({ filter: /app\.css$/ }, async (args) => {
      const css = readFileSync(args.path, "utf8");
      const out = await postcss([tailwind({ base: dirname(args.path) })]).process(css, { from: args.path });
      return { contents: out.css, loader: "css", resolveDir: dirname(args.path) };
    });
  },
};

const res = await build({
  entryPoints: [join(here, "src/main.tsx")],
  bundle: true, minify: true, write: false, format: "iife", target: "es2020", outdir: join(here, "dist"),
  jsx: "automatic", loader: { ".woff2": "dataurl", ".json": "json" },
  alias: { "@": join(root, "src"), "@data": join(root, "docs/data"), "@content": join(root, "content"), "@proto": join(root, "docs/review/2026-11-30-prototype/src") },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [tailwindPlugin], legalComments: "none", logLevel: "warning",
});
const js = res.outputFiles.find((f) => f.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
const css = res.outputFiles.find((f) => f.path.endsWith(".css")).text;
const page = readFileSync(join(here, "template.html"), "utf8").replace("/*CSS*/", () => css).replace("/*JS*/", () => js);
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist/index.html"), page);
console.log(`dist/index.html ${(page.length / 1024).toFixed(0)} KB (script ${(js.length / 1024).toFixed(0)} KB, styles ${(css.length / 1024).toFixed(0)} KB)`);
