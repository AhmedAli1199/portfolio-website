import RevealText from "@/shared/effects/RevealText";
import ProjectCard from "@/shared/cards/ProjectCard";
import { PROJECTS } from "@/data/site";
import { Eyebrow, PillButton } from "@/shared/graphics/icons";

// Home — Selected work
export default function Section4() {
  return (
    <div className="bg-neutral-50" id="work">
      <div className="container-2200">
        <section className="sec-4-home-5 pt-100 pb-100 rounded-5 mx-lg-3 mx-2 fix p-relative bg-neutral-0">
          <div className="container">
            <div className="row g-4 align-items-end">
              <div className="col-lg-7">
                <Eyebrow label="Deployed systems" />
                <h2 className="reveal-text mb-0">
                  <RevealText>Selected work</RevealText>
                </h2>
                <p className="fz-font-lg neutral-500 mt-20 mb-0">
                  Production automation for mortgage, legal, financial services, food &amp; beverage and e-commerce
                  teams.
                </p>
              </div>
              <div className="col-lg-4 ms-auto d-flex justify-content-lg-end">
                <PillButton to="/work" label="All Case Studies" />
              </div>
            </div>
          </div>

          <div className="container pt-70">
            <div className="row g-4">
              {PROJECTS.slice(0, 4).map((p) => (
                <div key={p.slug} className="col-lg-6">
                  <ProjectCard p={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
