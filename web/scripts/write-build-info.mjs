import fs from "node:fs";
import path from "node:path";

const output = path.resolve(process.argv[2] || "_site/build.json");
const buildInfo = {
  version: process.env.BUILD_VERSION || "unknown",
  revision: process.env.BUILD_REVISION || "unknown",
};

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, `${JSON.stringify(buildInfo, null, 2)}\n`);
