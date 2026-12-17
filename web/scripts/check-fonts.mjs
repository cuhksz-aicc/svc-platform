import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const index = args.indexOf("--site");
const siteArg = index >= 0 && args[index + 1] ? args[index + 1] : "_site";
const siteDir = path.resolve(siteArg);
const fontsDir = path.join(siteDir, "assets", "fonts");
const files = [
  { name: "noto-serif-sc-500.woff2", group: "chinese" },
  { name: "newsreader-var.woff2", group: "latin" },
  { name: "newsreader-italic.woff2", group: "latin" },
];
const errors = [];
let chinese = 0;
let latin = 0;

for (const file of files) {
  const full = path.join(fontsDir, file.name);
  if (!fs.existsSync(full)) {
    errors.push(`missing font: ${file.name}`);
    continue;
  }
  const buffer = fs.readFileSync(full);
  if (buffer.subarray(0, 4).toString("ascii") !== "wOF2") {
    errors.push(`${file.name}: not a WOFF2 file`);
  }
  if (file.group === "chinese") chinese += buffer.length;
  else latin += buffer.length;
}

if (chinese > 250 * 1024) errors.push(`Chinese fonts ${chinese} bytes > 250KB`);
if (latin > 80 * 1024) errors.push(`Latin fonts ${latin} bytes > 80KB`);
if (chinese + latin > 300 * 1024) errors.push(`All fonts ${chinese + latin} bytes > 300KB`);

for (const license of ["OFL-NotoSerifSC.txt", "OFL-Newsreader.txt"]) {
  if (!fs.existsSync(path.join(fontsDir, license))) errors.push(`missing font license: ${license}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `fonts: Chinese ${chinese} bytes (≤250KB), Latin ${latin} bytes (≤80KB), total ${chinese + latin} bytes (≤300KB).`,
);
