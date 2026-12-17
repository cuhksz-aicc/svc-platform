import { spawnSync } from "node:child_process";
import path from "node:path";

const env = { ...process.env, PREVIEW: "1" };
const eleventy = path.resolve("node_modules/@11ty/eleventy/cmd.cjs");

let result = spawnSync(process.execPath, [eleventy, "--output=_preview"], {
  stdio: "inherit",
  env,
});
if (result.status !== 0) process.exit(result.status ?? 1);

result = spawnSync(process.execPath, ["scripts/subset-fonts.mjs", "--site", "_preview"], {
  stdio: "inherit",
  env,
});
process.exit(result.status ?? 1);
