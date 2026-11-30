import { useEffect, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import PageMeta from "@/seo/PageMeta";
import RevealText from "@/shared/effects/RevealText";
import { ARROW_SM, Eyebrow } from "@/shared/graphics/icons";
import PolicySimplex, { type Choice } from "@/shared/research/PolicySimplex";
import DecisionLab from "@/shared/research/DecisionLab";
import SlangDecoder from "@/shared/research/SlangDecoder";
import { AttentionGraphic, LoopGraphic, TreeGraphic } from "@/shared/research/InterestGraphics";
import { prefersReduced, useInView } from "@/shared/research/useInView";
import { EDUCATION, EMONORM, HERO_TOPICS, INTERESTS, RESEARCH, R_PROJECTS, R_SKILLS, SECTIONS } from "@/data/research";
import { LabTeaser } from "@/pages/LabPages";
import { PROFILE, SITE_URL } from "@/data/site";

const GRAPHICS = { nlp: AttentionGraphic, rl: LoopGraphic, sdm: TreeGraphic };

// Spotlight that follows the pointer on cards.
const glow = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

async function jump(e: MouseEvent<HTMLAnchorElement>, id: string) {
  e.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  const { default: ScrollSmoother } = await import("gsap/ScrollSmoother");
  const s = ScrollSmoother.get();
  if (s) s.scrollTo(el, !prefersReduced(), "top 60px");
  else el.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth" });
  history.replaceState(history.state, "", `#${id}`);
}

const CHOICE_CLS: Record<Choice, string> = { act: "is-act", wait: "is-wait", escalate: "is-esc" };

function Hero() {
  const [choice, setChoice] = useState<Choice>("act");
  return (
    <section className="rs-hero" aria-label="Introduction">
      <div className="container">
        <div className="rs-hero__grid">
          <div>
            <p className="rs-hero__name">
              <img src={PROFILE.headshot} alt="" width={48} height={48} />
              <span>
                Ahmed Ali <small>Research</small>
              </span>
            </p>
            <h1 className="rs-hero__q">
              <span className="visually-hidden">Ahmed Ali, research: when should an agent act, wait or escalate?</span>
              <span aria-hidden>
                When should <br />
                an agent <br />
                <span className={`rs-word ${CHOICE_CLS[choice]}`} key={choice}>
                  {choice}?
                </span>
              </span>
            </h1>
            <p className="rs-hero__lead">{RESEARCH.intro}</p>
            <p className="rs-hero__note">{RESEARCH.introNote}</p>
            <ul className="rs-topics" aria-label="Research interests">
              {HERO_TOPICS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div>
            <PolicySimplex onChange={setChoice} />
            <p className="rs-hero__cap">Each point is a policy. Move around the triangle to change the agent&apos;s mind.</p>
          </div>
        </div>
        <nav className="rs-jump" aria-label="On this page">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={(e) => jump(e, s.id)}>
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}

function Head({ eyebrow, title, text, light }: { eyebrow: string; title: string; text?: string; light?: boolean }) {
  return (
    <div className="rs-head">
      <Eyebrow label={eyebrow} light={light} />
      <h2 className={`reveal-text ${light ? "text-white" : ""}`}>
        <RevealText>{title}</RevealText>
      </h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

function Interests() {
  return (
    <section className="rs-sec" id="interests">
      <div className="container">
        <Head eyebrow="Research interests" title="Three threads, one question." />
        <div className="rs-interests">
          {INTERESTS.map((it, i) => {
            const G = GRAPHICS[it.key];
            return (
              <article
                key={it.key}
                className={`rs-card rs-interest on-${it.key} at_fade_anim`}
                data-delay={(0.1 + i * 0.12).toFixed(2)}
                data-fade-from="bottom"
                onPointerMove={glow}
              >
                <div className="rs-interest__viz changeless">
                  <G />
                  <span className="rs-interest__hint">{it.hint}</span>
                </div>
                <div className="rs-interest__body">
                  <p className="rs-kicker">{it.verb}</p>
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Playground() {
  return (
    <section className="rs-sec is-flush" id="playground">
      <div className="container">
        <Head
          eyebrow="Playground"
          title="Watch a small agent learn when to stop asking."
          text="A caller wants one of two things and the agent isn't sure which. It can act on its best guess, wait and ask one more question, or escalate to a person. Change the stakes and it learns a new policy from scratch."
        />
        <div className="at_fade_anim" data-delay="0.1" data-fade-from="bottom">
          <DecisionLab />
        </div>
        <p className="rs-foot">
          A toy model: Q-learning running in your browser, compared with the exact solution. It is here to show the question, not a research result.
        </p>
      </div>
    </section>
  );
}

function Experience() {
  const [ref, inView] = useInView<HTMLOListElement>(true, 0.6);
  return (
    <section className="rs-dark changeless" id="experience">
      <div className="container">
        <Head eyebrow="Research experience" title={EMONORM.title} light />
        <div className="rs-dark__grid">
          <div className="at_fade_anim" data-delay="0.1" data-fade-from="bottom">
            <p className="rs-dark__meta">
              <span>{EMONORM.period}</span>
              <span>{EMONORM.role}</span>
            </p>
            <p className="rs-dark__lead">{EMONORM.text}</p>
            <ol className={`rs-steps ${inView ? "is-in" : ""}`} ref={ref}>
              {EMONORM.steps.map((s, i) => (
                <li key={s} style={{ "--i": i } as CSSProperties}>
                  <i />
                  {s}
                </li>
              ))}
            </ol>
            <p className="rs-dark__take">{EMONORM.takeaway}</p>
          </div>
          <div className="at_fade_anim" data-delay="0.2" data-fade-from="bottom">
            <SlangDecoder />
            <p className="rs-foot">Hand-written examples of the problem, not output from the model.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Projects() {
  const [open, setOpen] = useState(0);
  return (
    <section className="rs-sec" id="projects">
      <div className="container">
        <Head eyebrow="Selected projects" title="Where the interest comes from." />
        <div className="rs-projects">
          {R_PROJECTS.map((p, i) => (
            <article key={p.title} className={`rs-card rs-project ${open === i ? "is-open" : ""}`} onPointerMove={glow}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`rp-${i}`} id={`rpb-${i}`} onClick={() => setOpen(i)}>
                  <span className="rs-project__t">{p.title}</span>
                  <span className="rs-project__g">{p.group}</span>
                  <span className="rs-project__tag">{p.tag}</span>
                  <span className="rs-project__x" aria-hidden />
                </button>
              </h3>
              <div className="rs-project__wrap" id={`rp-${i}`} role="region" aria-labelledby={`rpb-${i}`}>
                <div>
                  <div className="rs-project__body">
                    <p>{p.text}</p>
                    <p className="rs-project__why">{p.link}</p>
                    <ul>
                      {p.chips.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Skills() {
  const [f, setF] = useState<string | null>(null);
  return (
    <section className="rs-sec is-flush" id="skills">
      <div className="container">
        <Head eyebrow="Skills" title="What I bring to the work." />
        <div className="rs-filter" role="group" aria-label="Highlight skills by interest">
          <span>Highlight skills for</span>
          {INTERESTS.map((it) => (
            <button
              key={it.key}
              type="button"
              aria-pressed={f === it.key}
              className={`on-${it.key} ${f === it.key ? "is-on" : ""}`}
              onClick={() => setF(f === it.key ? null : it.key)}
            >
              <i aria-hidden />
              {it.title}
            </button>
          ))}
        </div>
        <div className="rs-skills">
          {R_SKILLS.map((g, gi) => (
            <div key={g.title} className="rs-card rs-skillcard" onPointerMove={glow}>
              <p className="rs-kicker">{g.title}</p>
              <ul>
                {g.items.map((s, i) => (
                  <li
                    key={s.name}
                    className={f ? ((s.tags as string[]).includes(f) ? "is-lit" : "is-dim") : ""}
                    style={{ transitionDelay: f ? `${(gi * 3 + i) * 22}ms` : "0ms" }}
                  >
                    {s.name}
                    <span aria-hidden>
                      {s.tags.map((t) => (
                        <i key={t} className={`on-${t}`} />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Education() {
  const [ref, inView] = useInView<HTMLDivElement>(true, 0.4);
  const [n, setN] = useState(EDUCATION.cgpa);
  useEffect(() => {
    if (!inView || prefersReduced()) return;
    let raf = 0;
    const t0 = performance.now();
    const go = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1600));
      setN(EDUCATION.cgpa * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(go);
    };
    raf = requestAnimationFrame(go);
    return () => {
      cancelAnimationFrame(raf);
      setN(EDUCATION.cgpa);
    };
  }, [inView]);
  const C = 2 * Math.PI * 86;
  return (
    <section className="rs-sec is-flush" id="education">
      <div className="container">
        <Head eyebrow="Education" title="The groundwork." />
        <div className="rs-edu" ref={ref}>
          <div className="rs-card rs-edu__main" onPointerMove={glow}>
            <div className="rs-ring" role="img" aria-label={`CGPA ${EDUCATION.cgpa}`}>
              <svg viewBox="0 0 200 200" aria-hidden>
                <circle cx="100" cy="100" r="86" />
                <circle className="is-val" cx="100" cy="100" r="86" strokeDasharray={C} strokeDashoffset={inView ? C * (1 - EDUCATION.cgpa / 4) : C} />
              </svg>
              <p aria-hidden>
                <b>{n.toFixed(2)}</b>
                <span>CGPA</span>
              </p>
            </div>
            <div>
              <h3>{EDUCATION.degree}</h3>
              <p className="rs-edu__school">{EDUCATION.school}</p>
              <p className="rs-medal">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path className="is-ribbon" d="M7 2l4 8M17 2l-4 8" />
                  <circle cx="12" cy="15" r="6.5" />
                  <path className="is-star" d="M12 11.6l1.05 2.15 2.35.34-1.7 1.66.4 2.35L12 17l-2.1 1.1.4-2.35-1.7-1.66 2.35-.34z" />
                </svg>
                {EDUCATION.honor}
              </p>
              <ul className="rs-courses">
                {EDUCATION.courses.map((c) => (
                  <li key={c}>
                    {c}
                    <b>A+</b>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {EDUCATION.schools.map((s) => (
            <div key={s.level} className="rs-card rs-edu__lvl" onPointerMove={glow}>
              <p className="rs-kicker">{s.level}</p>
              <div>
                <p className="rs-edu__g">
                  {s.grades.map((g) => (
                    <span key={g}>{g}</span>
                  ))}
                </p>
                {s.note ? <p className="rs-edu__note">{s.note}</p> : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Links() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(RESEARCH.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable: the mailto link still works */
    }
  };
  return (
    <section className="rs-links changeless" id="links">
      <div className="container">
        <h2 className="text-white">Thinking about how agents decide? I&apos;d love to talk.</h2>
        <div className="rs-links__row">
          <a className="rs-link" href={`mailto:${RESEARCH.email}`}>
            <span>Email</span>
            <b>{RESEARCH.email}</b>
            {ARROW_SM}
          </a>
          <a className="rs-link" href={RESEARCH.github} target="_blank" rel="noopener">
            <span>GitHub</span>
            <b>{RESEARCH.github.replace("https://github.com/", "")}</b>
            {ARROW_SM}
          </a>
          {RESEARCH.cv ? (
            <a className="rs-link" href={RESEARCH.cv} target="_blank" rel="noopener">
              <span>CV</span>
              <b>PDF</b>
              {ARROW_SM}
            </a>
          ) : null}
        </div>
        <button type="button" className="rs-copy" onClick={copy} aria-live="polite">
          {copied ? "Copied" : "Copy email address"}
        </button>
      </div>
    </section>
  );
}

export default function ResearchPage() {
  return (
    <>
      <PageMeta
        title={RESEARCH.metaTitle}
        description={RESEARCH.metaDescription}
        image="/og-research.jpg"
        type="profile"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: `${SITE_URL}/research`,
          mainEntity: {
            "@type": "Person",
            name: PROFILE.name,
            url: `${SITE_URL}/research`,
            image: SITE_URL + PROFILE.headshot,
            email: `mailto:${RESEARCH.email}`,
            alumniOf: { "@type": "CollegeOrUniversity", name: "FAST-NUCES" },
            knowsAbout: ["LLM agents", "Reinforcement learning", "Sequential decision making", "Natural language processing"],
            sameAs: [RESEARCH.github, PROFILE.socials.linkedin],
          },
        }}
      />
      <div className="rs">
        <Hero />
        <Interests />
        <Playground />
        <LabTeaser />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Links />
      </div>
    </>
  );
}
