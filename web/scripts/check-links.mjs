import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const siteIndex = args.indexOf("--site");
const siteDir = path.resolve(siteIndex >= 0 && args[siteIndex + 1] ? args[siteIndex + 1] : "_site");
const allowPreview = args.includes("--allow-preview");
const expectedPages = ["index.html", "about.html", "news.html", "contact.html", "404.html"];
if (allowPreview) expectedPages.push("preview.html");
const expectedStatic = [
  "robots.txt",
  "sitemap.xml",
  "favicon.png",
  "apple-touch-icon.png",
  "assets/og-image.png",
  "assets/site.css",
  "assets/institutions/crest.png",
  "assets/institutions/sai.png",
  "assets/institutions/aicc-lockup.png",
  "assets/fonts/noto-serif-sc-500.woff2",
  "assets/fonts/newsreader-var.woff2",
  "assets/fonts/newsreader-italic.woff2",
  "assets/fonts/OFL-NotoSerifSC.txt",
  "assets/fonts/OFL-Newsreader.txt",
];

if (!fs.existsSync(siteDir)) {
  console.error("_site 不存在：请先运行 npm run build。");
  process.exit(1);
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

const errors = [];
for (const file of [...expectedPages, ...expectedStatic]) {
  if (!fs.existsSync(path.join(siteDir, file))) errors.push(`missing output: ${file}`);
}

const htmlFiles = walk(siteDir).filter((file) => file.endsWith(".html"));
const foundPages = htmlFiles.map((file) => path.relative(siteDir, file).split(path.sep).join("/")).sort();
const expectedSorted = [...expectedPages].sort();

for (const page of foundPages) {
  if (!expectedSorted.includes(page)) errors.push(`unexpected HTML page: ${page}`);
}
for (const page of expectedSorted) {
  if (!foundPages.includes(page)) errors.push(`expected HTML page missing: ${page}`);
}

let linkCount = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const raw = match[1];
    if (!raw || raw.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith("//")) continue;
    const target = raw.split(/[?#]/, 1)[0];
    if (!target) continue;
    linkCount += 1;
    let resolved = target.startsWith("/")
      ? path.join(siteDir, target.slice(1))
      : path.resolve(path.dirname(file), target);
    if (target === "/" || target.endsWith("/")) resolved = path.join(resolved, "index.html");
    if (!fs.existsSync(resolved)) {
      errors.push(`${path.relative(siteDir, file)}: broken link -> ${raw}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`checked ${foundPages.length} HTML pages, ${linkCount} internal links; all exist.`);
