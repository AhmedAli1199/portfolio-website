// Server entry used only at build time to pre-render every route to static HTML.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "@/App";
import { PROJECTS } from "@/data/site";
import { DEMOS } from "@/lab/demos";
import { POSTS } from "@/content/blog";

export const routes = [
  "/",
  "/work",
  "/research",
  "/lab",
  ...DEMOS.map((d) => `/lab/${d.slug}`),
  "/blog",
  "/contact",
  ...PROJECTS.map((p) => `/work/${p.slug}`),
  ...POSTS.map((p) => `/blog/${p.slug}`),
];

export function render(url: string) {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
}
