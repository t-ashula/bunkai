import { zip } from "zip-a-folder";
const out = "release.zip";
await zip("dist", out);
console.log(`Created ${out}`);
