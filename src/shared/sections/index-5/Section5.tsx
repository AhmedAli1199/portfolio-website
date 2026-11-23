import RevealText from "@/shared/effects/RevealText";
import OdometerCounter from "@/shared/elements/OdometerCounter";
import { HERO_STATS, PROFILE } from "@/data/site";

// Home — Results in numbers + where to reach me
export default function Section5() {
  return (
    <div className="bg-neutral-50">
      <section className="sec-5-home-5 pt-100 pb-100" aria-label="Results">
        <div className="container">
          <div className="row g-4">
            <div className="col-xxl-8 col-lg-9">
              <h2 className="h3 reveal-text">
                <RevealText>Real systems, real clients, measurable results — not demos.</RevealText>
              </h2>
            </div>
            <div className="col-lg-3 ms-auto">
              <h3 className="h6 fw-600">Reach me</h3>
              <span className="fz-font-md neutral-500">
                {PROFILE.location} · remote worldwide
                <br />
                Email:{" "}
                <a className="neutral-900" href={`mailto:${PROFILE.email}`}>
                  {PROFILE.email}
                </a>
                <br />
                Upwork:{" "}
                <a className="neutral-900" href={PROFILE.socials.upwork} target="_blank" rel="noopener">
                  5★ profile ↗
                </a>
              </span>
            </div>
            <div className="col-12 pt-100">
              <div className="d-flex flex-wrap align-items-start justify-content-lg-between justify-content-center gap-md-5 gap-4">
                {HERO_STATS.map((s) => (
                  <div key={s.label} className="text-center" style={{ maxWidth: 200 }}>
                    <p className="h1 fw-600 mb-0">
                      <OdometerCounter count={s.count} suffix={s.suffix} />
                    </p>
                    <p className="fw-500 fz-font-md neutral-500 mb-0">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
