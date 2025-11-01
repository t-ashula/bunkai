import { build } from "esbuild";
import { mkdir, cp } from "node:fs/promises";
import path from "node:path";

const isWatch = process.argv.includes("--watch");

/** @type {import('esbuild').BuildOptions} */
const options = {
    entryPoints: {
        background: "src/background.ts",
        content: "src/content.ts",
        popup: "src/popup/popup.ts",
        options: "src/options/options.ts"
    },
    bundle: true,
    target: "chrome120",
    format: "esm",
    outdir: "dist",
    sourcemap: true,
};

await mkdir("dist", { recursive: true });
await cp("manifest.json", path.join("dist", "manifest.json"));
await cp("src/popup/popup.html", path.join("dist", "popup.html"));
await cp("src/options/options.html", path.join("dist", "options.html"));
await cp("icons", "dist/icons", { recursive: true });

if (isWatch) {
    const ctx = await build({ ...options, incremental: true });
    console.log("Watching...");
    if (ctx?.watch) {
        await ctx.watch();
    }
}
else {
    await build(options);
    console.log("Built to dist/");
}
