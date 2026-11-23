import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageMeta, { personSchema } from "@/seo/PageMeta";
import RevealText from "@/shared/effects/RevealText";
import ProjectCard from "@/shared/cards/ProjectCard";
import PostThumb from "@/shared/cards/PostThumb";
import CtaBand from "@/shared/sections/CtaBand";
import { Eyebrow, PillButton } from "@/shared/graphics/icons";
import { PostCover } from "@/shared/graphics/Graphics";
import { PROFILE, PROJECTS, SITE_URL, getProject } from "@/data/site";
import { POSTS, formatDate, getPost } from "@/content/blog";

function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="bg-neutral-50">
      <section className="container pt-180 pb-60">
        <Eyebrow label={eyebrow} />
        <h1 className="reveal-text mb-20" style={{ maxWidth: 1000 }}>
          <RevealText>{title}</RevealText>
        </h1>
        {intro ? (
          <p className="fz-font-lg neutral-500 mb-0" style={{ maxWidth: 720 }}>
            {intro}
          </p>
        ) : null}
      </section>
    </div>
  );
}

/* ---------------- /work ---------------- */
export function WorkPage() {
  const cats = ["All", ...Array.from(new Set(PROJECTS.map((p) => p.category)))];
  const [cat, setCat] = useState("All");
  const list = cat === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === cat);
  return (
    <>
      <PageMeta
        title="Case Studies — AI Voice Agents, n8n Automations & Data Pipelines"
        description="Real AI automation projects by Ahmed Ali: Retell AI voice agents for mortgage and legal firms, n8n CRM automations, autonomous operations engines and SEC data pipelines."
      />
      <PageHero
        eyebrow="Case studies"
        title="Automation systems running in production."
        intro="Each project below is live for a real client. Open one to see the architecture, the tools and the outcome."
      />
      <div className="bg-neutral-50 pb-100">
        <div className="container">
          <div className="aa-filter mb-40" role="tablist" aria-label="Filter by category">
            {cats.map((c) => (
              <button key={c} type="button" className={c === cat ? "active" : ""} onClick={() => setCat(c)} aria-pressed={c === cat}>
                {c}
              </button>
            ))}
          </div>
          <div className="row g-4">
            {list.map((p) => (
              <div key={p.slug} className="col-lg-6">
                <ProjectCard p={p} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <CtaBand />
    </>
  );
}

/* ---------------- /work/:slug ---------------- */
export function CaseStudyPage() {
  const { slug } = useParams();
  const p = getProject(slug);
  if (!p) return <NotFoundPage />;
  const idx = PROJECTS.indexOf(p);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  return (
    <>
      <PageMeta
        title={`${p.title}: ${p.subtitle} — Case Study`}
        description={p.summary}
        image={p.cover}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: `${p.title} — ${p.subtitle}`,
          description: p.summary,
          image: SITE_URL + p.cover,
          author: { "@type": "Person", name: PROFILE.name, url: SITE_URL },
          keywords: p.tech.join(", "),
        }}
      />
      <PageHero eyebrow={`${p.category} · ${p.industry}`} title={`${p.title} — ${p.subtitle}`} intro={p.summary} />
      <div className="bg-neutral-50 pb-80">
        <div className="container">
          <div className="aa-meta mb-60">
            {p.stats.map((s) => (
              <div key={s.label}>
                <span>{s.label}</span>
                <strong>{s.value}</strong>
              </div>
            ))}
            <div>
              <span>Industry</span>
              <strong>{p.industry}</strong>
            </div>
          </div>
          <div className="aa-gallery mb-60">
            <img src={p.gallery[0]} alt={`${p.title} architecture`} width={1600} height={1000} />
          </div>
          <div className="row g-5">
            <div className="col-lg-5">
              <h2 className="h4 fw-600 mb-20">Overview</h2>
              <p className="fz-font-lg neutral-900">{p.overview}</p>
              <h3 className="h6 fw-600 mt-40 mb-15">Tech stack</h3>
              <div>
                {p.tech.map((t) => (
                  <span key={t} className="aa-pill">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="col-lg-6 ms-auto">
              <h2 className="h4 fw-600 mb-20">What I built</h2>
              <ul className="aa-checklist">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
          {p.gallery.length > 1 ? (
            <div className="row g-4 aa-gallery pt-80">
              {p.gallery.slice(1).map((g, i) => (
                <div key={g} className={p.gallery.length === 2 ? "col-12" : "col-lg-6"}>
                  <img src={g} alt={`${p.title} workflow detail ${i + 1}`} loading="lazy" />
                </div>
              ))}
            </div>
          ) : null}
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 pt-80">
            <Link to="/work" className="common-underline neutral-900 fw-600">
              ← All case studies
            </Link>
            <Link to={`/work/${next.slug}`} className="neutral-900 fw-600 h5 mb-0">
              Next: {next.title} →
            </Link>
          </div>
        </div>
      </div>
      <CtaBand heading={`Want something like ${p.title} for your business?`} />
    </>
  );
}

/* ---------------- /blog ---------------- */
export function BlogPage() {
  const cats = ["All", ...Array.from(new Set(POSTS.map((p) => p.category)))];
  const [cat, setCat] = useState("All");
  const list = cat === "All" ? POSTS : POSTS.filter((p) => p.category === cat);
  return (
    <>
      <PageMeta
        title="Blog — AI Automation, Voice Agents & n8n Guides"
        description="Practical write-ups on building AI voice agents, n8n and Make.com workflows, and CRM automations — from real client projects."
      />
      <PageHero
        eyebrow="Blog"
        title="Notes from building AI automations."
        intro="Practical breakdowns from real client work — architectures, mistakes, costs and what actually moved the numbers."
      />
      <div className="bg-neutral-50 pb-100">
        <div className="container">
          {cats.length > 2 ? (
            <div className="aa-filter mb-40">
              {cats.map((c) => (
                <button key={c} type="button" className={c === cat ? "active" : ""} onClick={() => setCat(c)} aria-pressed={c === cat}>
                  {c}
                </button>
              ))}
            </div>
          ) : null}
          <div className="row g-5">
            {list.map((post) => (
              <article key={post.slug} className="col-lg-4 col-md-6">
                <Link to={`/blog/${post.slug}`} className="d-block">
                  <PostThumb post={post} />
                </Link>
                <p className="neutral-500 fz-font-md mt-20 mb-2">
                  {post.category} · {formatDate(post.date)} · {post.readingMinutes} min
                </p>
                <h2 className="h5 fw-600">
                  <Link to={`/blog/${post.slug}`} className="neutral-900">
                    {post.title}
                  </Link>
                </h2>
                <p className="neutral-500 mb-0">{post.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
      <CtaBand />
    </>
  );
}

/* ---------------- /blog/:slug ---------------- */
export function BlogPostPage() {
  const { slug } = useParams();
  const post = getPost(slug);
  const related = useMemo(() => POSTS.filter((p) => p.slug !== slug).slice(0, 2), [slug]);
  if (!post) return <NotFoundPage />;
  return (
    <>
      <PageMeta
        title={post.title}
        description={post.description}
        image={post.cover}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          author: { "@type": "Person", name: PROFILE.name, url: SITE_URL },
          mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
          keywords: post.tags.join(", "),
        }}
      />
      <div className="bg-neutral-50">
        <article className="container pt-180 pb-80" style={{ maxWidth: 860 }}>
          <Link to="/blog" className="neutral-500 fz-font-md">
            ← Blog
          </Link>
          <p className="neutral-500 fz-font-md mt-30 mb-15">
            {post.category} · {formatDate(post.date)} · {post.readingMinutes} min read
          </p>
          <h1 className="mb-30" style={{ fontSize: "clamp(36px, 5vw, 64px)", lineHeight: 1.05 }}>
            {post.title}
          </h1>
          <div className="d-flex align-items-center gap-3 mb-40">
            <span className="aa-author-avatar">
              <img src={PROFILE.headshot} alt="" width={56} height={56} />
            </span>
            <div>
              <p className="mb-0 fw-600 neutral-900">{PROFILE.name}</p>
              <p className="mb-0 neutral-500 fz-font-md">{PROFILE.role}</p>
            </div>
          </div>
          <div className="aa-cover-wrap mb-50">
            {post.cover ? <img src={post.cover} alt="" className="w-100 h-100" style={{ objectFit: "cover" }} /> : <PostCover title={post.title} category={post.category} />}
          </div>
          <div className="aa-prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          {post.tags.length ? (
            <div className="mt-40">
              {post.tags.map((t) => (
                <span key={t} className="aa-pill">
                  #{t}
                </span>
              ))}
            </div>
          ) : null}
        </article>
        {related.length ? (
          <div className="container pb-80">
            <h2 className="h4 fw-600 mb-30">Keep reading</h2>
            <div className="row g-4">
              {related.map((r) => (
                <div key={r.slug} className="col-md-6">
                  <Link to={`/blog/${r.slug}`} className="d-block">
                    <PostThumb post={r} />
                    <span className="d-block h5 fw-600 neutral-900 mt-20">{r.title}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <CtaBand />
    </>
  );
}

/* ---------------- /contact ---------------- */
export function ContactPage() {
  const rows = [
    { label: "Book a call", value: "Pick a time on Calendly (30 min, free)", href: PROFILE.booking },
    { label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}` },
    { label: "Phone / WhatsApp", value: PROFILE.phone, href: PROFILE.phoneHref },
    { label: "Upwork", value: "Hire me on Upwork", href: PROFILE.socials.upwork },
    { label: "LinkedIn", value: "Ahmed Ali", href: PROFILE.socials.linkedin },
    { label: "GitHub", value: "ahmedali1199", href: PROFILE.socials.github },
    { label: "Location", value: `${PROFILE.location} — working with clients worldwide` },
  ];
  return (
    <>
      <PageMeta
        title="Contact — Hire an AI Automation Engineer"
        description="Get in touch with Ahmed Ali to automate calls, lead intake, CRM updates or reporting with AI voice agents and n8n workflows."
        jsonLd={personSchema}
      />
      <PageHero
        eyebrow="Contact"
        title="Tell me what you want to stop doing by hand."
        intro="Book a free 30-minute call below, or send a short description of the process, the tools you use today and roughly how many leads, calls or records go through it. I reply within 24 hours."
      />
      <div className="bg-neutral-50 pb-100">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-7">
              <ul className="aa-checklist">
                {rows.map((r) => (
                  <li key={r.label} className="d-flex justify-content-between gap-3 flex-wrap">
                    <span className="neutral-500">{r.label}</span>
                    {r.href ? (
                      <a href={r.href} className="neutral-900 fw-600" target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener">
                        {r.value}
                      </a>
                    ) : (
                      <span className="neutral-900 fw-600">{r.value}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-lg-4 ms-auto">
              <div className="bg-neutral-0 rounded-4 p-5">
                <h2 className="h5 fw-600">Good first projects</h2>
                <ul className="list-unstyled neutral-500 mb-30">
                  <li className="mb-2">— AI agent that calls every new lead within minutes</li>
                  <li className="mb-2">— Form → CRM → calendar booking automation</li>
                  <li className="mb-2">— Weekly report / dashboard built from messy spreadsheets</li>
                  <li className="mb-2">— AI document sorting &amp; data extraction</li>
                </ul>
                <PillButton to={PROFILE.booking} label="Book a Free Call" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------------- 404 ---------------- */
export function NotFoundPage() {
  return (
    <>
      <PageMeta title="Page not found" noindex />
      <PageHero eyebrow="404" title="This page doesn't exist." intro="The link may be old. Try the case studies or the blog instead." />
      <div className="bg-neutral-50 pb-120">
        <div className="container d-flex gap-3 flex-wrap">
          <PillButton to="/" label="Home" />
          <PillButton to="/work" label="Case Studies" />
        </div>
      </div>
    </>
  );
}
