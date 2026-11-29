// SWM site check: run after `npm run build`. Exits 1 on any FAIL.
// Automates the pre-share checks in the swm-site-launch skill ("Verify before showing").
// Optional: SWM_PRIVATE_NAMES="Name1,Name2" fails the check if any of those words
// (e.g. homeowner folder names) appear in page text, alt text or file names.
import fs from "node:fs";
import path from "node:path";

const SITE = "_site";
const fails = [], warns = [];
const fail = (f, m) => fails.push(`${f}: ${m}`);
const warn = (f, m) => warns.push(`${f}: ${m}`);

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(SITE);
const pages = files.filter((f) => f.endsWith(".html"));
const rel = (f) => "/" + path.relative(SITE, f).replace(/index\.html$/, "");

const toml = fs.existsSync("netlify.toml") ? fs.readFileSync("netlify.toml", "utf8") : "";
const redirectFroms = [...toml.matchAll(/from\s*=\s*"([^"]+)"/g)].map((m) => m[1]);

const FILLER = ["unforgettable", "memories that last", "adventure awaits", "your perfect adventure", "paradise awaits",
  "slice of paradise", "hidden gem", "something for everyone", "like no other", "discover the magic", "breathtaking",
  "epic day", "fun for the whole family", "book your adventure", "we love what we do", "strive to exceed",
  "world class", "world-class", "premier", "bucket list", "dream home", "second to none", "look no further",
  "state-of-the-art", "state of the art", "nestled", "elevate your", "seamless", "unparalleled"];
const SOCIAL = /facebook|instagram|youtube|tiktok|twitter|x\.com|linkedin|pinterest|houzz/i;
const FONT_OK = ["Cormorant Garamond", "Jost", "Source Sans 3"];
const privateNames = (process.env.SWM_PRIVATE_NAMES || "").split(",").map((s) => s.trim()).filter(Boolean);

const visibleText = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i")); return m ? m[1] : null; };

const titles = new Map();

for (const f of pages) {
  const url = rel(f);
  const html = fs.readFileSync(f, "utf8");
  const text = visibleText(html);
  const isUtility = /\/(404\.html|thank-you\/)$/.test(url);

  // Title and meta description
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  if (!title) fail(url, "missing <title>");
  if (title.length > 60) fail(url, `title is ${title.length} characters (max 60): "${title}"`);
  if (titles.has(title)) fail(url, `title duplicates ${titles.get(title)}`); else titles.set(title, url);
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const dlen = desc.replace(/&amp;/g, "&").replace(/&#39;/g, "'").length;
  if (dlen < 140 || dlen > 155) fail(url, `meta description is ${dlen} characters (want 140 to 155)`);
  if (!/<link rel="canonical" href="https:\/\/[^"]+"/.test(html)) fail(url, "missing canonical");

  // One H1
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) fail(url, `${h1s} H1 tags`);

  // Copy rules
  if (/[—]/.test(text)) fail(url, "em dash in page text");
  for (const p of FILLER) if (text.toLowerCase().includes(p)) fail(url, `filler phrase "${p}"`);
  if (/loading reviews/i.test(text)) fail(url, '"Loading reviews" text');

  // Tracking: GTM loader only
  if (!/googletagmanager\.com\/gtm\.js\?id=/.test(html)) fail(url, "GTM loader missing");
  if (/fbq\(|gtag\(|clarity\.ms|clarity\(/.test(html)) fail(url, "hard-coded tag (fbq, gtag or Clarity) in page source");

  // Header booking button and footer credit
  if (!/class="btn hdr-book" href="[^"]+">Schedule a Consultation</.test(html)) fail(url, "header booking button missing");
  if (!/href="https:\/\/www\.saltwatermarketing\.net\/" target="_blank" rel="noopener">Website by Saltwater Marketing</.test(html)) fail(url, "footer credit missing");
  if (url === "/thank-you/" && !/name="robots" content="noindex"/.test(html)) fail(url, "thank-you page must be noindex");

  // Images: alt and dimensions
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const t = m[0];
    if (attr(t, "alt") === null) fail(url, `image without alt: ${attr(t, "src")}`);
    if (!attr(t, "width") || !attr(t, "height")) fail(url, `image without width/height: ${attr(t, "src")}`);
  }

  // Links
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
    const tag = m[0].match(/<a\b[^>]*>/)[0];
    const href = attr(tag, "href") || "";
    const label = visibleText(m[1]).trim();
    if (/^https?:\/\//.test(href) && !href.startsWith("https://savoieconstruction.com")) {
      if (attr(tag, "target") !== "_blank" || !/noopener/.test(attr(tag, "rel") || "")) fail(url, `external link without target=_blank rel=noopener: ${href}`);
      if (SOCIAL.test(href) && SOCIAL.test(label) && label.split(/\s+/).length <= 2) fail(url, `social link typed out as text: "${label}"`);
    }
    if (href.startsWith("#") && href.length > 1 && !ids.has(href.slice(1))) fail(url, `in-page link to missing #${href.slice(1)}`);
    if (href.startsWith("/") && !href.startsWith("//")) {
      const [p, hash] = href.split("#");
      const target = p.endsWith("/") ? path.join(SITE, p, "index.html") : path.join(SITE, p);
      if (!fs.existsSync(target) && !redirectFroms.includes(p)) fail(url, `broken internal link ${href}`);
      if (hash && fs.existsSync(target) && target.endsWith(".html") && !fs.readFileSync(target, "utf8").includes(`id="${hash}"`)) fail(url, `link to missing anchor ${href}`);
    }
    if (!label && !attr(tag, "aria-label") && !/<img\b[^>]*alt="[^"]+"/.test(m[1])) fail(url, `link with no accessible name: ${href}`);
  }

  // Sections: at most one button; no booking or call button on the banner
  const main = (html.match(/<main[\s\S]*<\/main>/) || [""])[0];
  for (const s of main.split(/<section\b/).slice(1)) {
    const body = s.split(/<\/section>/)[0];
    const btns = [...body.matchAll(/<(a|button)\b[^>]*class="btn[\s"][^>]*>/g)].map((b) => b[0]);
    const cls = (s.match(/^[^>]*class="([^"]*)"/) || [])[1] || "";
    if (btns.length > 1) fail(url, `section "${cls}" has ${btns.length} buttons`);
    if (/\bhero\b/.test(cls)) for (const b of btns) {
      const href = attr(b, "href") || "";
      if (!href.startsWith("#")) fail(url, `banner button goes off the page (${href}); only a jump button is allowed`);
    }
  }

  // Repeated card text
  const cards = [...html.matchAll(/class="(?:tile-text|g-head|svc-line)"[^>]*>([\s\S]*?)<\/(?:span|div)>/g)].map((m) => visibleText(m[1]).trim());
  const seen = new Set();
  for (const c of cards) { if (c && seen.has(c)) fail(url, `repeated card text: "${c.slice(0, 60)}"`); seen.add(c); }

  // Private names (homeowner folder names)
  const hay = (text + " " + [...html.matchAll(/(?:alt|src|srcset|href)="([^"]*)"/g)].map((m) => m[1]).join(" ")).toLowerCase();
  for (const n of privateNames) if (new RegExp(`\\b${n.toLowerCase()}\\b`).test(hay)) fail(url, "a private (homeowner) name appears on the page");

  // Warnings
  const ph = [...html.matchAll(/class="placeholder"[^>]*>([^<]*)</g)].map((m) => m[1]);
  const slots = [...html.matchAll(/class="portrait-slot"[^>]*><span>([^<]*)</g)].map((m) => m[1]);
  if (ph.length || slots.length) warn(url, `placeholders: ${[...ph, ...slots].join(" | ")}`);
  if (!isUtility && !/name="robots" content="noindex"/.test(html)) warn(url, "page is indexable (fine only on the live domain)");
}

// Private names in file names
for (const f of files) for (const n of privateNames) if (f.toLowerCase().includes(n.toLowerCase())) fail(f, "file name contains a private (homeowner) name");

// CSS: approved fonts only, no grey text
const css = fs.readFileSync("src/assets/css/site.css", "utf8");
for (const m of css.matchAll(/@font-face\s*{[^}]*font-family:\s*'([^']+)'/g)) if (!FONT_OK.includes(m[1])) fail("site.css", `font not in the approved Look: ${m[1]}`);
for (const m of css.matchAll(/(?<![-\w])color:\s*(#[0-9a-f]{3,6}|gr[ae]y|rgba?\([^)]*\))/gi)) {
  let v = m[1].toLowerCase(), r, g, b;
  if (/gr[ae]y/.test(v)) { fail("site.css", `grey text color ${v}`); continue; }
  if (v.startsWith("#")) { if (v.length === 4) v = "#" + [...v.slice(1)].map((c) => c + c).join(""); [r, g, b] = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)); }
  else [r, g, b] = v.match(/[\d.]+/g).map(Number);
  if (Math.max(r, g, b) - Math.min(r, g, b) < 16 && r > 60 && r < 200) fail("site.css", `grey text color ${m[1]}`);
}

// Reviews 4 stars and up only
if (fs.existsSync("src/_data/reviews.json")) for (const r of JSON.parse(fs.readFileSync("src/_data/reviews.json", "utf8"))) if (r.rating < 4) fail("reviews.json", `${r.name} is under 4 stars`);

// Required files
for (const f of ["sitemap.xml", "robots.txt", "llms.txt", "404.html"]) if (!fs.existsSync(path.join(SITE, f))) fail(f, "missing");

console.log(`SWM site check: ${pages.length} pages\n`);
if (warns.length) console.log("WARN\n  " + warns.join("\n  ") + "\n");
if (fails.length) { console.log("FAIL\n  " + fails.join("\n  ")); console.log(`\n${fails.length} failure(s).`); process.exit(1); }
console.log("PASS: zero failures.");
