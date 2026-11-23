import RevealText from "@/shared/effects/RevealText";
import { EXPERIENCE, PROFILE } from "@/data/site";
import { Eyebrow, PLUS } from "@/shared/graphics/icons";

// Home — Experience / journey
export default function Section6() {
  return (
    <div className="sec-6-home-5 block-journey pt-120 pb-120 bg-neutral-900 changeless" id="experience">
      <div className="container">
        <div className="row g-4 align-items-end pb-60">
          <div className="col-xxl-7 col-lg-9">
            <Eyebrow label="Experience" light />
            <h2 className="h3 text-white reveal-text">
              <RevealText>Career path &amp; expertise</RevealText>
            </h2>
            <p className="text-white fz-font-lg m-0 opacity-75">
              From internship to shipping production AI systems for international clients — all remote.
            </p>
          </div>
          <div className="col-lg-3 ms-lg-auto d-flex justify-content-lg-end">
            <a className="aa-chip fw-600" href={PROFILE.resume} target="_blank" rel="noopener">Download résumé ↗</a>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-xxl-4 col-lg-5">
            <div className="alt-portfolio-item mb-30 at-hover-item">
              <div className="alt-portfolio-thumb mb-15 p-relative fix d-block">
                <img
                  className="w-100 scale-img-from-to"
                  data-value-1="1.3"
                  data-value-2="1"
                  src={PROFILE.headshot}
                  alt="Portrait of Ahmed Ali"
                  width={550}
                  height={825}
                  loading="lazy"
                />
                <div className="alt-portfolio-btn">
                  <div className="content">
                    <span className="bg-transparent text-uppercase border px-3 py-1 rounded-pill text-white fz-font-label">
                      FAST-NUCES · CS &apos;26
                    </span>
                    <p className="h2 fw-400 fz-font-3xl text-white mb-0 mt-20">Engineer first.</p>
                  </div>
                </div>
              </div>
              <div className="alt-portfolio-content d-flex justify-content-between align-items-center bg-neutral-700">
                <p className="alt-portfolio-title h5 mb-0 text-white">Ahmed Ali</p>
                <span className="alt-portfolio-plus text-white">{PLUS}</span>
              </div>
            </div>
          </div>
          <div className="col-lg-7 ms-auto pt-80">
            <ol className="journey-list" role="list">
              {EXPERIENCE.map((item) => (
                <li key={item.company + item.role} className="journey-list__item scroll-move-up">
                  <span className="journey-list__date">{item.period}</span>
                  <div className="journey-list__body">
                    <h3 className="journey-list__title neutral-0 h6">
                      {item.role} <span className="journey-list__company">[{item.company}]</span>
                    </h3>
                    <p className="journey-list__desc mb-2">{item.type}</p>
                    <ul className="list-unstyled mb-0">
                      {item.points.map((pt) => (
                        <li key={pt} className="journey-list__desc mb-1">
                          — {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
