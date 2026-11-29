import Image from "@11ty/eleventy-img";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Descriptive public file names for the approved home page photos.
// The approved source files keep their original names in approved-home/img.
const NAMES = {
  "hero.webp": "custom-home-white-two-story-black-roof",
  "benefits.webp": "kitchen-wood-cabinets-long-island",
  "closing.webp": "home-under-live-oaks-wide-lawn",
  "closing_bath.webp": "primary-bath-freestanding-tub-chandelier",
  "design.webp": "great-room-marble-waterfall-island",
  "f_bath.webp": "primary-bath-tub-stone-accent-wall",
  "f_ext.webp": "custom-home-and-guest-house",
  "f_far.webp": "white-custom-home-long-lawn",
  "f_great.webp": "great-room-coffered-ceiling-fireplace",
  "f_sit.webp": "sitting-room-paneled-walls-arched-window",
  "legacy.webp": "acadian-style-home-front-porch",
  "newhomes.webp": "white-two-story-home-wide-driveway",
  "p_bath.webp": "walk-in-shower-blue-marble-tile",
  "p_boathouse.webp": "covered-boathouse-and-dock",
  "p_exterior.webp": "raised-coastal-home-wraparound-porches",
  "p_kitchen.webp": "kitchen-wood-cabinets-green-island",
  "p_living.webp": "primary-bedroom-water-views",
  "p_pool.webp": "stone-edged-pool-waterfront-lawn",
  "process_bg.webp": "lakeside-lawn-live-oak",
  "reno.webp": "white-kitchen-long-island-pendants",
  "team_amanda.webp": "amanda-savoie",
  "team_carol.webp": "carol-office-manager",
  "team_both.webp": "savoie-office-team",
};

const DEFAULT_WIDTHS = [400, 800, 1200];

async function process(src, widths, formats, nameOverride, webpQuality = 72) {
  const base = path.basename(src);
  const name = nameOverride || NAMES[base] || base.replace(/\.[a-z]+$/i, "");
  return Image(src, {
    widths,
    formats,
    outputDir: "./_site/img/",
    urlPath: "/img/",
    sharpWebpOptions: { quality: webpQuality },
    sharpJpegOptions: { quality: 74, progressive: true, mozjpeg: true },
    filenameFormat: (id, s, width, format) => `${name}-${width}.${format}`,
  });
}

// Phone banner: a 3:4 crop of the banner photo (centered), so phones download
// a 600 to 750px file instead of the wide desktop rendition.
async function phoneCrop(src) {
  const base = path.basename(src);
  const name = (NAMES[base] || base.replace(/\.[a-z]+$/i, "")) + "-phone";
  const dir = "./.cache/phone";
  const out = `${dir}/${name}.jpg`;
  if (!fs.existsSync(out)) {
    fs.mkdirSync(dir, { recursive: true });
    const { width, height } = await sharp(src).metadata();
    const w = Math.round(height * 0.75);
    await sharp(src).extract({ left: Math.round((width - w) / 2), top: 0, width: w, height }).resize({ width: 900 }).jpeg({ quality: 90 }).toFile(out);
  }
  return process(out, [600, 750], ["webp", "jpeg"], name, 64);
}

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export default function (eleventyConfig) {
  // Responsive picture: WebP with a JPEG fallback.
  // opts: widths, sizes, cls (on <img>), loading ("lazy" default), priority (true = hero), attrs (extra string)
  eleventyConfig.addAsyncShortcode("img", async (src, alt, opts = {}) => {
    const widths = opts.widths || DEFAULT_WIDTHS;
    const meta = await process(src, widths, ["webp", "jpeg"]);
    const webp = meta.webp, jpeg = meta.jpeg;
    const largest = jpeg[jpeg.length - 1];
    const sizes = opts.sizes || "100vw";
    const srcset = (arr) => arr.map((m) => m.srcset).join(", ");
    const loading = opts.priority ? 'fetchpriority="high" decoding="async"' : `loading="${opts.loading || "lazy"}" decoding="async"`;
    const cls = opts.cls ? ` class="${opts.cls}"` : "";
    const extra = opts.attrs ? " " + opts.attrs : "";
    let phone = "";
    if (opts.priority) {
      const pm = await phoneCrop(src);
      phone = `<source media="(max-width: 900px)" type="image/webp" srcset="${srcset(pm.webp)}" sizes="100vw">`;
    }
    return `<picture>${phone}<source type="image/webp" srcset="${srcset(webp)}" sizes="${sizes}"><img${cls} src="${largest.url}" srcset="${srcset(jpeg)}" sizes="${sizes}" alt="${esc(alt)}" width="${largest.width}" height="${largest.height}" ${loading}${extra}></picture>`;
  });

  // URL of one rendition (for lightbox links and Open Graph images)
  eleventyConfig.addAsyncShortcode("imgUrl", async (src, width = 1600, format = "jpeg") => {
    const meta = await process(src, [width], [format]);
    return meta[format][0].url;
  });

  // <link rel=preload> for the banner photo
  eleventyConfig.addAsyncShortcode("preloadImg", async (src, widths, sizes = "100vw") => {
    const meta = await process(src, widths || DEFAULT_WIDTHS, ["webp", "jpeg"]);
    const pm = await phoneCrop(src);
    const set = (m) => m.webp.map((x) => x.srcset).join(", ");
    return `<link rel="preload" as="image" type="image/webp" media="(max-width: 900px)" imagesrcset="${set(pm)}" imagesizes="100vw" fetchpriority="high">\n<link rel="preload" as="image" type="image/webp" media="(min-width: 901px)" imagesrcset="${set(meta)}" imagesizes="${sizes}" fetchpriority="high">`;
  });

  // Site CSS, inlined into <head> at build time
  eleventyConfig.addGlobalData("inlineCss", () => fs.readFileSync("./src/assets/css/site.css", "utf8"));
  eleventyConfig.addWatchTarget("./src/assets/css/");

  // Portfolio photos by category, best first, optionally skipping banner photos
  eleventyConfig.addFilter("inCat", (list, cat, skipHeroes = true) =>
    list.filter((p) => p.cat === cat && !(skipHeroes && p.hero)));
  eleventyConfig.addFilter("landscape", (list) => list.filter((p) => p.w > p.h));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("year", () => new Date().getFullYear());

  eleventyConfig.addPassthroughCopy({ "src/assets/fonts": "assets/fonts" });
  eleventyConfig.addPassthroughCopy({ "src/assets/js": "assets/js" });
  eleventyConfig.addPassthroughCopy({ "src/images/static": "img" });
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
