import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import subsetFont from "subset-font";

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

const siteDir = path.resolve(argValue("--site", "_site"));
const cacheDir = path.resolve(".cache/fonts");
const fontsDir = path.join(siteDir, "assets", "fonts");

// Pinned Google Fonts commit (OFL): the full variable sources are fetched at
// build time into .cache/fonts and only the subset WOFF2 files ship.
const FONT_COMMIT = "731277002495d04cd9790f1ae3eddd88ec55a887";
const SOURCES = {
  noto: {
    url: `https://raw.githubusercontent.com/google/fonts/${FONT_COMMIT}/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf`,
    file: "NotoSerifSC-wght.ttf",
    sha256: "050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9",
  },
  newsreader: {
    url: `https://raw.githubusercontent.com/google/fonts/${FONT_COMMIT}/ofl/newsreader/Newsreader%5Bopsz%2Cwght%5D.ttf`,
    file: "Newsreader-wght.ttf",
    sha256: "8a08d13f8a6c0d51be379a60af84f945f65369a67e509ee3c3bdcc421254d7c1",
  },
  newsreaderItalic: {
    url: `https://raw.githubusercontent.com/google/fonts/${FONT_COMMIT}/ofl/newsreader/Newsreader-Italic%5Bopsz%2Cwght%5D.ttf`,
    file: "Newsreader-Italic-wght.ttf",
    sha256: "796668611f80b64d5adf182fde3b6f29ed83b4e7cbec7b96937e84ac01364792",
  },
};

function sha256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

async function ensureSource(name) {
  const source = SOURCES[name];
  fs.mkdirSync(cacheDir, { recursive: true });
  const file = path.join(cacheDir, source.file);
  if (fs.existsSync(file)) {
    const buffer = fs.readFileSync(file);
    if (sha256(buffer) !== source.sha256) {
      throw new Error(`cached font source hash mismatch: ${source.file}`);
    }
    return buffer;
  }
  console.log(`fetching font source ${source.file}`);
  const response = await fetch(source.url);
  if (!response.ok) {
    throw new Error(`font source fetch failed (${response.status}): ${source.url}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  if (sha256(buffer) !== source.sha256) {
    throw new Error(`font source hash mismatch: ${source.file}`);
  }
  fs.writeFileSync(file, buffer);
  return buffer;
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|#39|nbsp);/gi, (match, entity) => {
    const lower = entity.toLowerCase();
    if (lower === "amp") return "&";
    if (lower === "lt") return "<";
    if (lower === "gt") return ">";
    if (lower === "quot") return '"';
    if (lower === "#39") return "'";
    if (lower === "nbsp") return " ";
    if (lower.startsWith("#x")) return String.fromCodePoint(parseInt(lower.slice(2), 16));
    if (lower.startsWith("#")) return String.fromCodePoint(parseInt(lower.slice(1), 10));
    return match;
  });
}

if (!fs.existsSync(siteDir)) {
  console.error(`site output not found: ${siteDir}`);
  process.exit(1);
}
const htmlFiles = walk(siteDir);
if (!htmlFiles.length) {
  console.error(`no HTML files found under ${siteDir}`);
  process.exit(1);
}

const visibleText = htmlFiles
  .map((file) => fs.readFileSync(file, "utf8"))
  .join(" ")
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ");
const text = decodeEntities(visibleText);
const chinese = new Set([" "]);
const latin = new Set([" "]);
for (const char of text) {
  const cp = char.codePointAt(0);
  if (cp > 0x7f) chinese.add(char);
  if (
    (cp >= 0x20 && cp <= 0x7e) ||
    (cp >= 0xa0 && cp <= 0xff) ||
    (cp >= 0x2010 && cp <= 0x2027) ||
    (cp >= 0x2030 && cp <= 0x205e)
  ) {
    latin.add(char);
  }
}
const chineseText = [...chinese].join("");
const latinText = [...latin].join("");

const [noto, newsreader, newsreaderItalic] = await Promise.all([
  ensureSource("noto"),
  ensureSource("newsreader"),
  ensureSource("newsreaderItalic"),
]);
fs.mkdirSync(fontsDir, { recursive: true });

const jobs = [
  {
    file: "noto-serif-sc-500.woff2",
    source: noto,
    text: chineseText,
    options: { variationAxes: { wght: 500 } },
  },
  {
    file: "newsreader-var.woff2",
    source: newsreader,
    text: latinText,
    options: { variationAxes: { wght: { min: 400, max: 500 } } },
  },
  {
    file: "newsreader-italic.woff2",
    source: newsreaderItalic,
    text: latinText,
    options: { variationAxes: { wght: 400 } },
  },
];

for (const job of jobs) {
  const subset = await subsetFont(job.source, job.text, {
    targetFormat: "woff2",
    ...job.options,
  });
  fs.writeFileSync(path.join(fontsDir, job.file), subset);
  console.log(`${job.file}: ${subset.length} bytes`);
}
console.log(
  `fonts generated from ${htmlFiles.length} HTML pages; ${chinese.size} non-ASCII chars, ${latin.size} Latin chars`,
);
