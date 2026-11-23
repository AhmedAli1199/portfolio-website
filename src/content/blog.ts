// Blog engine: every Markdown file in src/content/posts becomes a post.
// To publish a new article, add `my-post-slug.md` with the frontmatter shown in
// any existing post. No code changes needed.
import { marked } from "marked";

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  category: string;
  tags: string[];
  cover?: string;
  draft?: boolean;
  readingMinutes: number;
  html: string;
};

const files = import.meta.glob("./posts/*.md", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

function parseFrontmatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {} as Record<string, string>, body: raw };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    data[line.slice(0, i).trim()] = line
      .slice(i + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
  }
  return { data, body: m[2] };
}

export const POSTS: Post[] = Object.entries(files)
  .map(([path, raw]) => {
    const { data, body } = parseFrontmatter(raw);
    const slug = path.split("/").pop()!.replace(/\.md$/, "");
    const words = body.split(/\s+/).length;
    return {
      slug,
      title: data.title ?? slug,
      description: data.description ?? "",
      date: data.date ?? "1970-01-01",
      category: data.category ?? "Automation",
      tags: (data.tags ?? "")
        .replace(/[[\]]/g, "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      cover: data.cover || undefined,
      draft: data.draft === "true",
      readingMinutes: Math.max(1, Math.round(words / 220)),
      html: marked.parse(body, { async: false }) as string,
    };
  })
  .filter((p) => !p.draft)
  .sort((a, b) => (a.date < b.date ? 1 : -1));

export const getPost = (slug?: string) => POSTS.find((p) => p.slug === slug);

export const formatDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
