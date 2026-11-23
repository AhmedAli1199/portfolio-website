import { PROFILE, SERVICES } from "@/data/site";
import { PillButton, SPARK } from "@/shared/graphics/icons";
import { VoiceWave } from "@/shared/graphics/Graphics";

// Home — Hero
export default function Section1() {
  return (
    <div className="bg-neutral-50">
      <div className="container-2200 pt-140 p-relative z-0">
        <div className="position-absolute w-100 h-100 d-grid top-0 md:grid-cols-7 gap-0 z-n1 opacity-10" aria-hidden>
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="position-relative h-100 border-dark/01" />
          ))}
        </div>

        <section className="sec-1-home-5 bg-cover mt-30 pb-lg-0 pb-4" aria-label="Introduction">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-3 mx-lg-auto col-md-6 pb-lg-100 pb-40 z-index-2">
                <span className="aa-chip mb-20">
                  <span className="dot" />
                  {PROFILE.availability}
                </span>
                <p className="fz-18 neutral-900 fw-600 mb-30">
                  AI voice agents, n8n workflows <br className="d-none d-xl-block" /> and data pipelines that run your
                  operations for you.
                </p>
                <ul className="list-unstyled mb-30">
                  {SERVICES.slice(0, 4).map((s) => (
                    <li key={s} className="neutral-500 fz-font-md mb-1">
                      — {s}
                    </li>
                  ))}
                </ul>
                <div style={{ maxWidth: 220 }}>
                  <VoiceWave bars={28} />
                </div>
              </div>

              <div className="col-lg-4 mx-lg-auto z-index-1 aa-hero-stage">
                <div className="p-relative at_fade_anim aa-hero-portrait" data-delay=".5" data-fade-from="bottom" data-ease="bounce">
                  <img
                    src={PROFILE.cutout}
                    alt="Ahmed Ali, AI Automation Engineer"
                    width={708}
                    height={1142}
                    fetchPriority="high"
                    className="d-none d-lg-block"
                  />
                  <img
                    src={PROFILE.headshot}
                    alt="Ahmed Ali, AI Automation Engineer"
                    width={832}
                    height={1248}
                    className="d-lg-none aa-mobile-portrait d-block"
                  />
                  <div className="p-absolute bottom-0 start-50 translate-middle-x z-n1 d-none d-xxl-block">
                    <p className="fz-290 fw-600 text-nowrap lh-1 mb-0 aa-hero-name neutral-900" aria-hidden>
                      {"Ahmed Ali".split("").map((ch, i) => (
                        <span key={i} className="aa-hero-name__ch" style={{ transitionDelay: `${i * 35}ms` }}>
                          {ch === " " ? " " : ch}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-lg-3 col-md-6 mx-lg-auto z-index-2">
                <div className="icon mb-30 aa-accent">{SPARK}</div>
                <h1 className="fz-font-3xl fw-600 mb-20">
                  I&apos;m Ahmed Ali — <br />
                  AI Automation Engineer
                </h1>
                <p className="fz-lg neutral-900 fw-500 mb-30">{PROFILE.shortBio}</p>
                <div className="d-flex flex-column gap-2">
                  <PillButton to="/work" label="View Case Studies" />
                  <PillButton to={PROFILE.booking} label="Book a Free Call" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
