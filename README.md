# Ahmed Ali — Portfolio (v2)

Personal portfolio + blog. React 19, Vite, GSAP (built on the "Home 5" personal-brand layout of the Klarus AI template).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs dist/: regenerates sitemap, then pre-renders every page to static HTML
npm run preview    # serve the production build locally
```

Deploy `dist/` to Vercel or Netlify — `vercel.json` already rewrites all routes to `index.html`.

## Where to edit things

| What | File |
|---|---|
| Name, bio, email, socials, stats, skills, experience, certificates | `src/data/site.ts` |
| Client reviews (Upwork) | `REVIEWS` / `UPWORK` in `src/data/site.ts` |
| Case studies (projects) | `PROJECTS` in `src/data/site.ts` — each one gets a page at `/work/<slug>` |
| **Your domain** (canonical URLs, sitemap, social cards) | `SITE_URL` at the top of `src/data/site.ts` |
| Lab demos (text) | `src/lab/demos.ts`; scenes in `src/lab/*/`; gait map: `scripts/lab/train-gaits.ts` |
| Research page (text) | `src/data/research.ts` |
| Blog posts | `src/content/posts/*.md` — see `_TEMPLATE.md.txt` there |
| Project screenshots / headshot | `public/work/` |
| Custom colours, graphics styling | `public/assets/css/ahmed.css` (accent colour = `--aa-accent`) |
| Custom SVG graphics (workflow diagram, voice wave, blog covers, logo) | `src/shared/graphics/Graphics.tsx` |
| Home page sections | `src/shared/sections/index-5/` |
| Case study / blog / contact pages | `src/pages/InnerPages.tsx` |
| Social share image | `public/og-image.jpg` (1200×630) |

## Writing a blog post

1. Copy `src/content/posts/_TEMPLATE.md.txt` to `src/content/posts/your-post-slug.md`.
2. Fill in the frontmatter (title, description, date, category, tags) and write Markdown.
3. No cover image? One is generated automatically from the title.
4. `draft: true` hides it. Build/deploy and it's live at `/blog/your-post-slug` and in the sitemap.

See `CONTENT_AND_SEO_PLAN.md` for what to write and what to change next.
