import type { PointerEvent } from "react";
import { Link, useParams } from "react-router-dom";
import PageMeta from "@/seo/PageMeta";
import RevealText from "@/shared/effects/RevealText";
import { ARROW_SM, Eyebrow } from "@/shared/graphics/icons";
import Theatre, { type Scene, type Show } from "@/lab/theatre/Theatre";
import { DEMOS, getDemo, type Demo } from "@/lab/demos";
import GardenControls from "@/lab/garden/Controls";
import LegControls from "@/lab/breakaleg/Controls";
import { PROFILE, SITE_URL } from "@/data/site";

// The heavy parts load only when a show starts.
const SHOWS: Record<string, Show<Scene>> = {
  "goodharts-garden": { title: "Goodhart's Garden", kicker: "", load: async (el, s) => (await import("@/lab/garden/scene")).load(el, s), Controls: GardenControls as unknown as Show<Scene>["Controls"] },
  "break-a-leg": { title: "Break a Leg", kicker: "", load: async (el, s) => (await import("@/lab/breakaleg/scene")).load(el, s), Controls: LegControls as unknown as Show<Scene>["Controls"] },
};

const tilt = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  e.currentTarget.style.setProperty("--mx", `${x * 100}%`);
  e.currentTarget.style.setProperty("--my", `${y * 100}%`);
};

export function LabTile({ d }: { d: Demo }) {
  return (
    <Link to={`/lab/${d.slug}`} className="lab-tile" onPointerMove={tilt}>
      <img src={`/lab/${d.slug}.webp`} alt="" width={1200} height={800} loading="lazy" />
      <span className="lab-tile__light" aria-hidden />
      <span className="lab-tile__txt">
        <small>{d.kicker}</small>
        <b>{d.title}</b>
        <span>{d.hook}</span>
        <em>Enter {ARROW_SM}</em>
      </span>
    </Link>
  );
}

/** Used on the home and research pages. */
export function LabTeaser() {
  return (
    <section className="lab-teaser">
      <div className="container">
        <div className="lab-head">
          <div>
            <Eyebrow label="The Lab" />
            <h2 className="reveal-text">
              <RevealText>Papers you can play with.</RevealText>
            </h2>
          </div>
          <Link to="/lab" className="lab-more">See the Lab {ARROW_SM}</Link>
        </div>
        <div className="lab-tiles">
          {DEMOS.map((d) => <LabTile key={d.slug} d={d} />)}
        </div>
      </div>
    </section>
  );
}

export function LabPage() {
  return (
    <>
      <PageMeta
        title="The Lab: Reinforcement Learning Papers You Can Play With"
        description="Interactive explanations of reinforcement learning ideas by Ahmed Ali. Short, playable shows based on real papers, running in your browser."
        image="/lab/break-a-leg.jpg"
      />
      <div className="lab">
        <section className="container lab-hero">
          <Eyebrow label="The Lab" />
          <h1 className="reveal-text"><RevealText>Papers you can play with.</RevealText></h1>
          <p>I read a paper, find the idea inside it, and build something you can poke at until the idea makes sense. Each one is a short show. Lights off, sound on.</p>
        </section>
        <section className="container lab-tiles">
          {DEMOS.map((d) => <LabTile key={d.slug} d={d} />)}
        </section>
        <p className="container lab-soon">More are on the way.</p>
      </div>
    </>
  );
}

export function LabDemoPage() {
  const { slug } = useParams();
  const d = getDemo(slug);
  if (!d) {
    return (
      <div className="lab">
        <PageMeta title="Not found" noindex />
        <section className="container lab-hero">
          <h1>That show isn&apos;t running.</h1>
          <p><Link to="/lab">Back to the Lab</Link></p>
        </section>
      </div>
    );
  }
  const other = DEMOS.filter((x) => x.slug !== d.slug);
  return (
    <>
      <PageMeta
        title={`${d.title}: An Interactive Explanation`}
        description={d.meta}
        image={`/lab/${d.slug}.jpg`}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: d.title,
          description: d.meta,
          url: `${SITE_URL}/lab/${d.slug}`,
          learningResourceType: "Interactive simulation",
          author: { "@type": "Person", name: PROFILE.name, url: SITE_URL },
          citation: d.papers.map((p) => `${p.a}. ${p.t}. ${p.u}`),
        }}
      />
      <article className="lab" key={d.slug}>
        <header className="container lab-poster">
          <div className="lab-poster__copy">
            <Link to="/lab" className="lab-back">The Lab</Link>
            <p className="lab-kicker">{d.kicker}</p>
            <h1>{d.title}</h1>
            <p className="lab-hook">{d.hook}</p>
            <Theatre show={SHOWS[d.slug]} />
            <p className="lab-time">About {d.time}. Press Escape to leave at any point.</p>
          </div>
          <div className="lab-poster__art" onPointerMove={tilt}>
            <img src={`/lab/${d.slug}.webp`} alt={`A scene from ${d.title}`} width={1200} height={800} />
            <span className="lab-tile__light" aria-hidden />
          </div>
        </header>

        <section className="container lab-read">
          <div className="lab-read__main">
            <h2>The idea</h2>
            {d.idea.map((p) => <p key={p}>{p}</p>)}
            <h2>What to look for</h2>
            <dl>
              {d.look.map((l) => (
                <div key={l.t}>
                  <dt>{l.t}</dt>
                  <dd>{l.d}</dd>
                </div>
              ))}
            </dl>
          </div>
          <aside className="lab-read__side">
            <div className="lab-card">
              <h3>The papers</h3>
              {d.papers.map((p) => (
                <a key={p.u} href={p.u} target="_blank" rel="noopener">
                  <b>{p.t} {ARROW_SM}</b>
                  <span>{p.a}</span>
                  <p>{p.n}</p>
                </a>
              ))}
            </div>
            <div className="lab-card">
              <h3>Words worth knowing</h3>
              {d.words.map((w) => (
                <p key={w.t}><b>{w.t}</b> {w.d}</p>
              ))}
            </div>
            <div className="lab-card">
              <h3>What&apos;s real, what&apos;s simplified</h3>
              <ul>{d.simple.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </aside>
        </section>

        <section className="container lab-next">
          <h2>Next show</h2>
          <div className="lab-tiles">{other.map((x) => <LabTile key={x.slug} d={x} />)}</div>
        </section>
      </article>
    </>
  );
}
