# Content & SEO plan — Ahmed Ali portfolio

Goal: get found by people searching for help with AI voice agents and n8n automation, keep them on the site, and turn them into calls.

---

## 1. Do these before launch (highest impact)

1. **Buy a domain and set it.** e.g. `ahmed-ali.dev` (done) / `ahmedali.ai` / `ahmedautomates.com`. Put it in `SITE_URL` (`src/data/site.ts`). A custom domain is worth far more than a `*.vercel.app` URL.
2. **Google Search Console + Bing Webmaster Tools.** Verify the domain, submit `/sitemap.xml`.
3. ~~Add real testimonials~~ **Done:** your 5 Upwork reviews are on the home page (`REVIEWS` in `site.ts`). Upwork cuts 3 of them short for logged-out visitors; paste the full text into `site.ts` if you want them longer. Ask future clients if you can use their full name and company; named reviews convert better.
4. **Add a booking link.** A Calendly or Cal.com "Book a 30-min call" link gets far more clicks than an email address. Swap it into the CTA band and the hero button.
5. **One line of proof per project.** For example, "Every lead called within 2 minutes" or "Saved ~20 hrs/week of intake work". Where you know a real number (hours saved, calls per month, leads booked), add it to the project in `site.ts`. Numbers are what make clients stay and read.

## 2. Positioning — say *who* you help, not just *what* you use

Right now the site says "AI Automation Engineer", which is the same as thousands of other profiles. Pick one or two niches where you already have proof and lead with them:

> **"I build AI voice agents that call, qualify and book your leads — for mortgage brokers, law firms and financial-services teams."**

You have real projects in mortgage (RateCut), legal intake (Immigration Finder) and financial services (FirstChase). That's a niche with budget. Keep the broader automation work (Cherry River, data pipelines) as "also".

## 3. Content gaps to fill (what keeps people on the page)

| Add | Why |
|---|---|
| **Short Loom / video demos** of Maria (or another agent) on a real call, embedded on the case study pages | Visitors can't feel a voice agent from a diagram. 60 seconds of audio converts better than any copy. |
| **"Problem → Solution → Result" on each case study** | You have solution detail. Add 2 lines on the client's problem before, and what changed after. |
| **Services / pricing-range page** | e.g. "Voice agent pilot: from $X, 2–3 weeks". A rough range filters out time-wasters and builds trust. |
| **FAQ section** | "How much does an AI voice agent cost?", "Can it use my CRM?", "What happens when the AI can't answer?" People search exactly these questions, so they're SEO wins too. |
| **About-me story, 3–4 sentences** | Why you got into automation and how you work. People hire people. |
| **Client / tool logos with permission** | Only real ones. I removed the template's fake "trusted by 100+ businesses" logos on purpose. |

## 4. Keywords to target

Use these in page titles, headings and blog posts. Each page or post should target **one** main phrase.

- AI voice agent developer / Retell AI developer / Vapi developer
- n8n automation expert / n8n consultant / n8n freelancer
- AI voice agent for mortgage brokers / law firms / real estate
- GoHighLevel AI voice agent / GoHighLevel automation
- Database reactivation AI / speed-to-lead automation
- Make.com expert, Zapier vs n8n, CRM automation

## 5. Blog: what to write first (in this order)

Two starter posts are already written from your real projects. Edit them so they sound like you before you publish. After those:

1. **"How much does an AI voice agent cost? (Real numbers from 5 builds)"**: Retell/Vapi per-minute costs, Twilio, LLM tokens, build time. Cost questions get a lot of searches and buyers ask them right before hiring.
2. **"Retell AI vs Vapi vs Bland: which I use for client projects and why"**: comparison posts rank well and show real expertise.
3. **"n8n vs Make.com vs Zapier for CRM automation"**: a high-volume search phrase, based on your own experience.
4. **"Speed-to-lead: calling every new lead in under 2 minutes with n8n + GoHighLevel"**: a step-by-step build with screenshots.
5. **"Connecting a voice agent to GoHighLevel calendars (check availability → book)"**: niche, technical, and what GHL agencies are searching for.
6. **"What I learned building an autonomous COO for a liquor distributor"**: the Cherry River story, which shows you can do more than voice.
7. **"Prompting voice agents: 7 rules that stopped my agents double-booking"**: practical, shareable on LinkedIn.

**Rhythm:** one post every 2 weeks. Post each one to LinkedIn as a short version with a link back to the site; that's where your traffic will come from at first.

**Each post should:** use the target keyword in the title and first paragraph, include at least one real screenshot from the project, link to the related case study, and end with a call-to-action.

## 6. Technical SEO — already done in v2

- Unique title, description and canonical URL on every page; Open Graph / Twitter share image
- Structured data: Person (home), CreativeWork (case studies), BlogPosting (posts)
- Every project and post has its own crawlable URL (no more pop-ups)
- `sitemap.xml` and `robots.txt` generated on every build
- Images converted to WebP; ~108 MB of unused template images removed; fixed image sizes; lazy-loading
- Alt text on all images; one H1 per page
- **Pre-rendering:** `npm run build` renders every page (home, work, each case study, blog, each post, contact) to static HTML with its own title, description, canonical URL and social tags, so crawlers and LinkedIn/WhatsApp previews see real content

## 7. Technical SEO — next steps

- Add Google Analytics 4 or Plausible to see which pages and posts bring in leads.
- Get backlinks: list the site on your Upwork, LinkedIn, GitHub profile and README, n8n community forum posts, and Retell/Vapi community showcases.
