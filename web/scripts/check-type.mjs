import fs from "node:fs";

const css = fs.readFileSync("assets/site.css", "utf8");
const errors = [];
let count = 0;
for (const match of css.matchAll(/font-size\s*:\s*([^;]+);/g)) {
  count += 1;
  const value = match[1].trim();
  for (const px of value.matchAll(/(\d+(?:\.\d+)?)px/g)) {
    if (Number(px[1]) < 11) errors.push(`font-size ${value} below 11px`);
  }
}
for (const match of css.matchAll(/--fs-[a-z0-9-]+\s*:\s*([^;]+);/g)) {
  count += 1;
  const value = match[1].trim();
  for (const px of value.matchAll(/(\d+(?:\.\d+)?)px/g)) {
    if (Number(px[1]) < 11) errors.push(`font-size token ${value} below 11px`);
  }
}
if (errors.length) {
  console.error([...new Set(errors)].join("\n"));
  process.exit(1);
}
console.log(`type: ${count} font-size declarations checked; all fixed px values are ≥11px.`);
