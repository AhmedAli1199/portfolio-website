import RevealText from "@/shared/effects/RevealText";
import { HIGHLIGHTS, PROFILE, SERVICES, SKILL_GROUPS } from "@/data/site";
import { Eyebrow } from "@/shared/graphics/icons";
import { WorkflowGraphic } from "@/shared/graphics/Graphics";

// Home — About / what I do (bento grid)

const TAGS = ["[ Voice AI ]", "[ n8n · Make ]", "[ CRM automation ]", "[ Data pipelines ]", "[ Production-ready ]"];

export default function Section2() {
  return (
    <div className="bg-neutral-50" id="about">
      <div className="container-2200">
        <section className="sec-2-home-5 portfolio-area pt-120 pb-120 rounded-5 mx-lg-3 mx-2 fix bg-neutral-100">
          <div className="container">
            <div className="row pb-60 g-2">
              <div className="col-xxl-1 col-lg-2">
                <Eyebrow label="About me" />
              </div>
              <div className="col-xxl-9 col-lg-10">
                <h2 className="reveal-text lh-1 fz-font-5xl">
                  <RevealText>
                    I turn repetitive calls, forms and spreadsheets into automated systems — so your team spends its
                    time on work that needs a human.
                  </RevealText>
                </h2>
              </div>
            </div>

            <div className="row g-3 sec-2-home-5__grid">
              {/* Column 1 — live workflow graphic + services */}
              <div className="col-xxl-4 col-lg-6">
                <div className="sec-2-home-5__col p-2 rounded-4 bg-neutral-0">
                  <div className="aa-flow-card">
                    <div className="d-flex justify-content-between align-items-start mb-3 p-relative z-index-1">
                      <h3 className="h6 text-white fw-bold mb-0">
                        Systems that work <br /> while you sleep.
                      </h3>
                      <span className="text-white opacity-75 text-nowrap fz-font-label">live flow</span>
                    </div>
                    <WorkflowGraphic />
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mt-3 p-relative z-index-1">
                      <span className="text-white fz-font-body">
                        15+ systems <br /> in production
                      </span>
                      <a className="at-btn bg-neutral-0 changeless text-dark py-2 px-3 fz-font-body" href={PROFILE.booking} target="_blank" rel="noopener">
                        <span>
                          <span className="text-1">Let&apos;s build</span>
                          <span className="text-2">Let&apos;s build</span>
                        </span>
                      </a>
                    </div>
                  </div>
                  <div className="sec-2-home-5__card sec-2-home-5__card--list p-4 d-flex align-items-center">
                    <ul className="sec-2-home-5__list list-unstyled mb-0">
                      {SERVICES.map((item) => (
                        <li key={item} className="sec-2-home-5__list-item">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Column 2 — who I am */}
              <div className="col-xxl-4 col-lg-6">
                <div className="sec-2-home-5__col">
                  <div className="sec-2-home-5__card p-relative rounded-4 bg-neutral-0 p-4 p-md-5 h-100">
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <div className="sec-2-home-5__avatar rounded-3 overflow-hidden flex-shrink-0">
                        <img src={PROFILE.headshot} alt="Ahmed Ali" width={56} height={56} className="img-cover" loading="lazy" />
                      </div>
                      <div>
                        <h3 className="fw-600 neutral-900 fz-font-md mb-0">Ahmed Ali</h3>
                        <span className="neutral-500 small fz-font-label">
                          {PROFILE.role} · {PROFILE.location}
                        </span>
                      </div>
                    </div>
                    {PROFILE.about.map((p, i) => (
                      <p key={i} className="neutral-900 fz-font-lg fw-500 mb-3">
                        {p}
                      </p>
                    ))}
                    <div className="d-flex flex-wrap gap-3 mt-4">
                      <a className="common-underline neutral-900 fw-600" href={PROFILE.resume} target="_blank" rel="noopener">
                        Download résumé ↗
                      </a>
                      <a className="common-underline neutral-900 fw-600" href={PROFILE.socials.linkedin} target="_blank" rel="noopener">
                        LinkedIn ↗
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 3 — highlights + stack */}
              <div className="col-xxl-4 col-12">
                <div className="sec-2-home-5__col sec-2-home-5__col--three">
                  <div className="sec-2-home-5__card rounded-4 bg-neutral-0 p-4 p-md-5 mb-20">
                    <div className="d-flex justify-content-between flex-md-row flex-column gap-4">
                      <div>
                        <div className="sec-2-home-5__stat mb-2">1000+</div>
                        <p className="neutral-900 fw-semibold mb-0">
                          AI voice calls <br /> handled every month
                        </p>
                      </div>
                      <ul className="sec-2-home-5__list sec-2-home-5__list--sm list-unstyled mb-0">
                        {SKILL_GROUPS[0].items.slice(0, 5).map((item) => (
                          <li key={item} className="sec-2-home-5__list-item">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="row g-2">
                    {HIGHLIGHTS.slice(2).map((h) => (
                      <div key={h.title} className="col-md-6">
                        <div className="sec-2-home-5__card rounded-4 bg-neutral-0 p-4 h-100">
                          <h3 className="h6 fw-600 mb-2">{h.title}</h3>
                          <p className="neutral-500 mb-0 fz-font-md">{h.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="row pt-70">
              <div className="col-12">
                <div className="d-flex flex-wrap align-items-center justify-content-lg-between justify-content-center gap-md-5 gap-2 at_fade_anim" data-fade-from="bottom" data-duration="2">
                  {TAGS.map((tag) => (
                    <p key={tag} className="neutral-900 mb-0">
                      {tag}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
