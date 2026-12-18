import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const siteIndex = args.indexOf("--site");
const siteDir = path.resolve(siteIndex >= 0 && args[siteIndex + 1] ? args[siteIndex + 1] : "_site");
const origin = "https://aicc.cuhk.edu.cn";
const siteSource = JSON.parse(fs.readFileSync(new URL("../src/_data/site.json", import.meta.url), "utf8"));
const primaryExternalLink = siteSource.externalLinks[0]?.href;
const pages = [
  { file: "index.html", pathname: "/" },
  { file: "about.html", pathname: "/about.html" },
  { file: "news.html", pathname: "/news.html" },
  { file: "contact.html", pathname: "/contact.html" },
];
const errors = [];

function read(file) {
  return fs.readFileSync(path.join(siteDir, file), "utf8");
}
function title(html) {
  const m = html.match(/<title>([^<]*)<\/title>/i);
  return m ? m[1] : null;
}
function meta(html, attr, key) {
  const re = new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`, "i");
  const m = html.match(re);
  return m ? m[1] : null;
}
function canonical(html) {
  const m = html.match(/<link rel="canonical" href="([^"]*)"/i);
  return m ? m[1] : null;
}
function jsonLd(html) {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!m) return null;
  return JSON.parse(m[1]);
}
function pngSize(file) {
  const filePath = path.join(siteDir, file);
  if (!fs.existsSync(filePath)) return null;
  const buf = fs.readFileSync(filePath);
  if (buf.length < 24 || buf.toString("ascii", 1, 4) !== "PNG") return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}
function check(condition, message) {
  if (!condition) errors.push(message);
}

const seenTitles = new Map();
const seenDescriptions = new Map();
for (const page of pages) {
  if (!fs.existsSync(path.join(siteDir, page.file))) {
    errors.push(`missing page: ${page.file}`);
    continue;
  }
  const html = read(page.file);
  const pageTitle = title(html);
  const description = meta(html, "name", "description");
  const canon = canonical(html);
  const expectedUrl = `${origin}${page.pathname}`;
  const ld = jsonLd(html);
  const label = page.file;

  check(Boolean(pageTitle), `${label}: missing title`);
  check(Boolean(description), `${label}: missing description`);
  if (pageTitle) {
    check(!seenTitles.has(pageTitle), `${label}: duplicate title with ${seenTitles.get(pageTitle)}`);
    seenTitles.set(pageTitle, label);
  }
  if (description) {
    check(!seenDescriptions.has(description), `${label}: duplicate description with ${seenDescriptions.get(description)}`);
    seenDescriptions.set(description, label);
  }
  check(canon === expectedUrl, `${label}: canonical ${canon} != ${expectedUrl}`);
  check(meta(html, "property", "og:url") === expectedUrl, `${label}: og:url mismatch`);
  check(meta(html, "property", "og:title") === pageTitle, `${label}: og:title mismatch`);
  check(meta(html, "property", "og:description") === description, `${label}: og:description mismatch`);
  check(meta(html, "property", "og:type") === "website", `${label}: og:type`);
  check(meta(html, "property", "og:site_name") === "产学研中心", `${label}: og:site_name`);
  check(meta(html, "property", "og:locale") === "zh_CN", `${label}: og:locale`);
  check(meta(html, "property", "og:image") === `${origin}/assets/og-image.png`, `${label}: og:image`);
  check(meta(html, "property", "og:image:width") === "1200", `${label}: og:image:width`);
  check(meta(html, "property", "og:image:height") === "630", `${label}: og:image:height`);
  check(Boolean(meta(html, "property", "og:image:alt")), `${label}: og:image:alt`);
  check(meta(html, "name", "twitter:card") === "summary_large_image", `${label}: twitter:card`);
  check(meta(html, "name", "twitter:title") === pageTitle, `${label}: twitter:title`);
  check(meta(html, "name", "twitter:description") === description, `${label}: twitter:description`);
  check(meta(html, "name", "twitter:image") === `${origin}/assets/og-image.png`, `${label}: twitter:image`);
  check(Boolean(meta(html, "name", "twitter:image:alt")), `${label}: twitter:image:alt`);

  check(ld && ld["@context"] === "https://schema.org", `${label}: Organization JSON-LD context`);
  check(ld && ld["@type"] === "Organization", `${label}: Organization JSON-LD type`);
  // 机构名与母机构层级是品牌约束；改这些身份字段时同步 docs/content.md。
  check(ld && ld.name === "Center for Academia-Industry Innovation and Collaboration (AICC)", `${label}: Organization name`);
  check(ld && ld.alternateName === "产学研中心", `${label}: Organization alternateName`);
  check(ld && ld.email === siteSource.contact.email, `${label}: Organization email`);
  check(ld && ld.logo === `${origin}/assets/institutions/aicc-lockup.png`, `${label}: Organization logo`);
  check(ld && ld.url === `${origin}/`, `${label}: Organization url`);
  check(ld && primaryExternalLink && Array.isArray(ld.sameAs) && ld.sameAs.includes(primaryExternalLink), `${label}: Organization sameAs`);
  check(ld && ld.address && ld.address["@type"] === "PostalAddress", `${label}: Organization address`);
  check(
    ld && ld.address && ld.address.streetAddress === siteSource.contact.addressLines.join(""),
    `${label}: Organization streetAddress`,
  );
  const parent = ld && ld.parentOrganization;
  const school = parent && parent.name;
  const university = parent && parent.parentOrganization && parent.parentOrganization.name;
  check(school === "School of Artificial Intelligence, The Chinese University of Hong Kong, Shenzhen", `${label}: parent school`);
  check(university === "The Chinese University of Hong Kong, Shenzhen", `${label}: parent university`);
}

// 404: noindex, no social/canonical metadata, absent from sitemap.
const notFound = read("404.html");
check((meta(notFound, "name", "robots") || "").includes("noindex"), "404: missing noindex");
check(!canonical(notFound), "404: canonical should be absent");
check(!meta(notFound, "property", "og:title"), "404: og:title should be absent");
check(!jsonLd(notFound), "404: JSON-LD should be absent");

// Sitemap: exactly the four content URLs, same build-date lastmod; 404 excluded.
const sitemap = read("sitemap.xml");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
const today = new Date().toISOString().slice(0, 10);
const expectedLocs = pages.map((page) => `${origin}${page.pathname}`);
check(locs.length === 4, `sitemap: expected 4 URLs, got ${locs.length}`);
check(JSON.stringify(locs) === JSON.stringify(expectedLocs), `sitemap: URLs ${locs.join(", ")}`);
check(!locs.includes(`${origin}/404.html`), "sitemap: 404 must not be listed");
check(lastmods.length === 4 && lastmods.every((value) => value === today), `sitemap: lastmod should be build date ${today}`);

// robots + brand image dimensions.
const robots = read("robots.txt");
check(/User-agent:\s*\*/.test(robots), "robots: missing User-agent");
check(/Allow:\s*\//.test(robots), "robots: missing Allow");
check(robots.includes(`Sitemap: ${origin}/sitemap.xml`), "robots: missing Sitemap");
const og = pngSize("assets/og-image.png");
const favicon = pngSize("favicon.png");
const apple = pngSize("apple-touch-icon.png");
check(og && og.width === 1200 && og.height === 630, "og-image.png must be 1200x630");
check(favicon && favicon.width === 64 && favicon.height === 64, "favicon.png must be 64x64");
check(apple && apple.width === 180 && apple.height === 180, "apple-touch-icon.png must be 180x180");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`seo: 4 pages + 404; sitemap ${locs.length} URLs (lastmod ${today}); OG 1200x630; Organization JSON-LD; checks passed.`);
