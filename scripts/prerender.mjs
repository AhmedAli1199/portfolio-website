// After `vite build` (client) and `vite build --ssr` (server entry), render every route
// to static HTML so crawlers and link previews see full content + per-page meta tags.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");
const { render, routes } = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

// Head tags React hoists (title, meta, canonical, JSON-LD) come out at the top of the render.
const HEAD_TAG = /<title>[\s\S]*?<\/title>|<meta [^>]*?\/?>|<link rel="canonical"[^>]*?\/?>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
// Static defaults in index.html that the per-page tags replace.
const STATIC_HEAD = /\s*<title>[\s\S]*?<\/title>|\s*<meta name="(description|twitter:card)"[^>]*>|\s*<meta property="og:[^"]+"[^>]*>/g;

for (const url of routes) {
  let html = render(url);
  const head = [];
  // Only pull the leading hoisted block (before the first real element of the app).
  const firstEl = html.search(/<(div|header|main|section|footer|button)\b/);
  const preamble = firstEl > 0 ? html.slice(0, firstEl) : "";
  const body = firstEl > 0 ? html.slice(firstEl) : html;
  for (const m of preamble.matchAll(HEAD_TAG)) head.push(m[0]);
  html = preamble.replace(HEAD_TAG, "") + body;

  const page = template
    .replace(STATIC_HEAD, "")
    .replace("</head>", `    ${head.join("\n    ")}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);

  if (url === "/") {
    fs.writeFileSync(path.join(dist, "index.html"), page);
  } else {
    // Write both /work/x.html and /work/x/index.html so every host resolves /work/x without a redirect.
    const file = path.join(dist, url + ".html");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page);
    fs.mkdirSync(path.join(dist, url), { recursive: true });
    fs.writeFileSync(path.join(dist, url, "index.html"), page);
  }
  console.log(`prerendered ${url}  (${head.length} head tags)`);
}

// 404 page for hosts that support it
const nf = template.replace('<div id="root"></div>', `<div id="root">${render("/__404")}</div>`);
fs.writeFileSync(path.join(dist, "404.html"), nf);
fs.rmSync(ssrDir, { recursive: true, force: true });
