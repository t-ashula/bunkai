import { watch as fswatch } from "node:fs";
import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import * as esbuild from "esbuild";
import { generateDetectorsRegistry } from "./gen-detectors.js";

const isWatch = process.argv.includes("--watch");

const options = {
  entryPoints: {
    background: "src/background.ts",
    content: "src/content.ts",
    popup: "src/popup/popup.ts",
    options: "src/options/options.ts",
  },
  bundle: true,
  target: "chrome120",
  format: "esm",
  outdir: "dist",
  sourcemap: true,
};

async function copyStatics() {
  await mkdir("dist", { recursive: true });
  await cp("manifest.json", path.join("dist", "manifest.json"));
  await cp("src/popup/popup.html", path.join("dist", "popup.html"));
  await cp("src/options/options.html", path.join("dist", "options.html"));
  await cp("icons", "dist/icons", { recursive: true });
}

async function buildOnce() {
  await generateDetectorsRegistry();
  await copyStatics();
}

if (isWatch) {
  await buildOnce();
  const ctx = await esbuild.context(options);

  // Watch generated + source files for rebuilds
  await ctx.watch();
  console.log("Watching with esbuild…");

  // Also watch detectors dir for new/removed files and regenerate registry.gen.ts
  const DET_DIR = "src/lib/detectors";
  let timer = null;
  fswatch(DET_DIR, { recursive: false }, async () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const { count } = await generateDetectorsRegistry();
      console.log(`[gen] registry updated (${count} detectors)`);
      // esbuild will pick changes because registry.gen.ts is imported
    }, 120);
  });

  console.log("Ready.");
} else {
  await buildOnce();
  await esbuild.build(options);
  console.log("Built to dist/");
}
