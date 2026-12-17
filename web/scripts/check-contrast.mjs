import fs from "node:fs";

const css = fs.readFileSync("assets/site.css", "utf8");
const root = css.match(/:root\s*\{([\s\S]*?)\}/);
if (!root) {
  console.error("assets/site.css: :root token block not found");
  process.exit(1);
}
function token(name) {
  const match = root[1].match(new RegExp(`--${name}\\s*:\\s*([^;]+);`));
  if (!match) throw new Error(`missing token --${name}`);
  return match[1].trim();
}
function rgb(value) {
  const hex = value.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(hex)) throw new Error(`expected #RRGGBB token, got ${value}`);
  return [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16));
}
function luminance(color) {
  const channels = color.map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
function blend(foreground, background, alpha) {
  return foreground.map((value, index) => Math.round(value * alpha + background[index] * (1 - alpha)));
}
function ratio(foreground, background) {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const paper = rgb(token("paper"));
const navy = rgb(token("navy"));
const orange = rgb(token("orange"));
const ink = rgb(token("ink"));
const cream = rgb(token("cream-band"));

const errors = [];
const pairs = [
  ["navy on paper", navy, paper, 1],
  ["ink on paper", ink, paper, 1],
  ["navy on cream-band", navy, cream, 1],
  ["ink on cream-band", ink, cream, 1],
  ["kicker", navy, paper, 0.78],
  ["masthead institution", navy, paper, 0.8],
  ["rail label on paper", navy, paper, 0.8],
  ["rail label on cream-band", navy, cream, 0.72],
  ["rail number on paper", navy, paper, 0.6],
  ["rail number on cream-band", navy, cream, 0.6],
  ["institution English", navy, paper, 0.72],
  ["entry number", navy, paper, 0.72],
  ["entry role", navy, paper, 0.82],
  ["do index", navy, paper, 0.72],
  ["do body", ink, paper, 0.86],
  ["team role", navy, paper, 0.82],
  ["contact heading", navy, paper, 0.72],
  ["news note", ink, cream, 0.72],
  ["news more", ink, paper, 0.72],
  ["footer heading", paper, navy, 0.55],
  ["footer English", paper, navy, 0.6],
  ["footer institution", paper, navy, 0.6],
  ["footer contact", paper, navy, 0.9],
  ["footer brand Chinese", paper, navy, 0.86],
  ["footer bottom", paper, navy, 0.62],
];

for (const [name, foreground, background, alpha] of pairs) {
  const value = ratio(blend(foreground, background, alpha), background);
  if (value < 4.5) errors.push(`${name}: ${value.toFixed(2)}:1 < 4.5:1`);
  console.log(`${name}: ${value.toFixed(2)}:1 (AA text)`);
}

const orangePaper = ratio(orange, paper);
const orangeCream = ratio(orange, cream);
if (orangePaper >= 4.5 || orangeCream >= 4.5) {
  errors.push(`--orange must not be a text color (${orangePaper.toFixed(2)}:1 / ${orangeCream.toFixed(2)}:1)`);
}
if (/(?:^|[;{])\s*color\s*:\s*[^;]*var\(--orange\)/.test(css)) {
  errors.push("assets/site.css uses --orange as a text color");
}
console.log(`--orange on paper ${orangePaper.toFixed(2)}:1; on cream-band ${orangeCream.toFixed(2)}:1 (never text)`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("contrast checks passed.");
