// Bundles src/ into dist/ (load dist/ as an unpacked extension). `--watch` rebuilds on change.
import * as esbuild from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";

const watch = process.argv.includes("--watch");
const core = "node_modules/tesseract.js-core";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/lib/tesseract-core", { recursive: true });
cpSync("static", "dist", { recursive: true });
cpSync("node_modules/tesseract.js/dist/worker.min.js", "dist/lib/tesseract/worker.min.js");
// tesseract.js picks one of these LSTM cores at runtime, depending on the CPU's SIMD support
for (const file of ["tesseract-core-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "tesseract-core-relaxedsimd-lstm.wasm.js"]) {
  cpSync(`${core}/${file}`, `dist/lib/tesseract-core/${file}`);
}

const ctx = await esbuild.context({
  entryPoints: {
    background: "src/background/service-worker.ts",
    offscreen: "src/offscreen/offscreen.ts",
    content: "src/content/index.ts",
    "book-lang": "src/content/book-lang.ts",
    options: "src/options/options.ts",
  },
  outdir: "dist",
  bundle: true,
  format: "iife",
  target: "chrome116",
  sourcemap: watch ? "inline" : false,
  minify: !watch,
  logLevel: "info",
});

if (watch) await ctx.watch();
else {
  await ctx.rebuild();
  await ctx.dispose();
}
