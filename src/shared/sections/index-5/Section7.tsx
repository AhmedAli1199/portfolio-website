import RevealText from "@/shared/effects/RevealText";
import { CERTIFICATES, PROCESS } from "@/data/site";
import { Eyebrow } from "@/shared/graphics/icons";

// Home — How I work + certifications
export default function Section7() {
  return (
    <section className="home-5-section-7 p-relative pt-40 pb-100 bg-neutral-50" id="process">
      <div className="container">
        <div className="row align-items-end g-4">
          <div className="col-xxl-6">
            <Eyebrow label="How I work" />
            <h2 className="reveal-text mb-0">
              <RevealText>From first call to running in production</RevealText>
            </h2>
          </div>
        </div>
      </div>

      <div className="container pt-60">
        <div className="row g-2">
          {PROCESS.map((s) => (
            <div key={s.step} className="col-xxl-3 col-md-6">
              <div className="bg-neutral-0 rounded-4 p-5 h-100 hover-unborder">
                <p className="aa-step__num mb-30">STEP {s.step}</p>
                <h3 className="h5 fw-600 mb-3">{s.title}</h3>
                <p className="neutral-500 fz-font-lg mb-0">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="row pt-80 g-4 align-items-start">
          <div className="col-lg-4">
            <p className="fz-font-md text-uppercase neutral-500 fw-600 mb-2">Certifications</p>
            <h3 className="h5 fw-600">AI / ML foundations from IBM, Coursera &amp; DataCamp</h3>
          </div>
          <div className="col-lg-8">
            <ul className="aa-checklist">
              {CERTIFICATES.map((c) => (
                <li key={c.name} className="d-flex justify-content-between gap-3">
                  <span>
                    {c.name} <span className="neutral-500">· {c.issuer}</span>
                  </span>
                  <a href={encodeURI(c.file)} target="_blank" rel="noopener" className="neutral-500 text-nowrap">
                    View ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
