// Builds public/sitemap.xml from the project list and the blog posts folder.
// Runs automatically before `npm run build`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = fs.readFileSync(path.join(root, "src/data/site.ts"), "utf8");
const SITE_URL = site.match(/SITE_URL = "([^"]+)"/)[1];
const projectSlugs = [...site.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]);

const postsDir = path.join(root, "src/content/posts");
const posts = fs
  .readdirSync(postsDir)
  .filter((f) => f.endsWith(".md"))
  .map((f) => {
    const raw = fs.readFileSync(path.join(postsDir, f), "utf8");
    if (/^draft:\s*true/m.test(raw)) return null;
    const date = raw.match(/^date:\s*(\S+)/m)?.[1];
    return { slug: f.replace(/\.md$/, ""), date };
  })
  .filter(Boolean);

const lab = fs.readFileSync(path.join(root, "src/lab/demos.ts"), "utf8");
const labSlugs = [...lab.matchAll(/^    slug: "([^"]+)"/gm)].map((m) => m[1]);

const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: "/", priority: "1.0" },
  { loc: "/work", priority: "0.9" },
  { loc: "/research", priority: "0.9" },
  { loc: "/lab", priority: "0.9" },
  ...labSlugs.map((s) => ({ loc: `/lab/${s}`, priority: "0.9" })),
  { loc: "/blog", priority: "0.8" },
  { loc: "/contact", priority: "0.7" },
  ...projectSlugs.map((s) => ({ loc: `/work/${s}`, priority: "0.8" })),
  ...posts.map((p) => ({ loc: `/blog/${p.slug}`, priority: "0.7", lastmod: p.date })),
];

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(
      (u) =>
        `  <url><loc>${SITE_URL}${u.loc === "/" ? "" : u.loc}</loc><lastmod>${u.lastmod ?? today}</lastmod><priority>${u.priority}</priority></url>`,
    )
    .join("\n") +
  `\n</urlset>\n`;

fs.writeFileSync(path.join(root, "public/sitemap.xml"), xml);
fs.writeFileSync(path.join(root, "public/robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`sitemap.xml: ${urls.length} URLs`);
