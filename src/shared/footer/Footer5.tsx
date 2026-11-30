import { Link, useLocation } from "react-router-dom";
import { PROFILE } from "@/data/site";

const LINKS_1 = [
  { label: "Home", href: "/" },
  { label: "Case Studies", href: "/work" },
  { label: "Research", href: "/research" },
  { label: "Lab", href: "/lab" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const LINKS_2 = [
  { label: "LinkedIn", href: PROFILE.socials.linkedin },
  { label: "GitHub", href: PROFILE.socials.github },
  { label: "Upwork", href: PROFILE.socials.upwork },
  { label: "Résumé (PDF)", href: PROFILE.resume },
];

const TAGS = ["[ AI voice agents ]", "[ n8n & Make.com ]", "[ CRM automation ]", "[ Data pipelines ]", "[ Remote worldwide ]"];

const RESEARCH_TAGS = ["[ LLM agents ]", "[ Reinforcement learning ]", "[ Sequential decisions ]", "[ NLP ]"];

export default function Footer5() {
  // The research page keeps client-facing links and booking out of the footer.
  const onResearch = /^\/(research|lab)/.test(useLocation().pathname);
  const links2 = onResearch ? LINKS_2.slice(0, 2) : LINKS_2;
  const tags = onResearch ? RESEARCH_TAGS : TAGS;
  return (
    <footer className="container-2200">
      <div className="at-footer-area mp-footer-style pt-120 pb-20 bg-neutral-0 rounded-5 mx-lg-3 mx-2 p-relative fix">
        <div className="container p-relative z-index-1">
          <div className="row g-4">
            <div className="col-12">
              <div className="d-flex justify-content-between flex-wrap gap-2">
                <p className="h6 fw-600 mb-0">
                  <a href={PROFILE.phoneHref} className="text-decoration-none">
                    {PROFILE.phone}
                  </a>
                </p>
                <span className="at-footer-copyright neutral-900 opacity-100">© {new Date().getFullYear()} Ahmed Ali</span>
              </div>
            </div>
            <div className="col-xxl-4 col-md-6">
              <p className="h4 mb-0 fw-medium text-decoration-underline" style={{ fontSize: "clamp(20px, 2vw, 36px)", overflowWrap: "anywhere" }}>
                <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              </p>
              {onResearch ? null : (
                <a className="aa-footer-book" href={PROFILE.booking} target="_blank" rel="noopener">
                  <span className="dot" /> Book a free 30-min call →
                </a>
              )}
            </div>
            <div className="col-xxl-3 col-lg-5 col-md-6">
              <p className="fz-font-lg fw-500 neutral-900 mb-0">
                {PROFILE.location}
                {onResearch ? null : (
                  <>
                    <br />
                    <span className="neutral-500">Working with clients worldwide</span>
                  </>
                )}
              </p>
            </div>
            <div className="col-xxl-4 col-lg-6 col-md-6 ms-auto">
              <div className="at-footer-widget alt-footer-link-item-wrap row">
                <nav className="alt-footer-link-item col-6" aria-label="Footer">
                  <ul>
                    {LINKS_1.map((item) => (
                      <li key={item.label} className="mb-15">
                        <Link to={item.href} className="neutral-dark-900 invert-1">
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="alt-footer-link-item col-6">
                  <ul>
                    {links2.map((item) => (
                      <li key={item.label} className="mb-15">
                        <a href={item.href} target="_blank" rel="noopener" className="neutral-dark-900 invert-1">
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="at-footer-copyright-area pt-40">
            <div className="row">
              <div className="col-12">
                <p className="d-flex align-items-end justify-content-center lh-1 fz-200 mb-0 text-nowrap fw-600 neutral-900" aria-hidden style={{ fontSize: "clamp(56px, 13vw, 200px)" }}>
                  Ahmed
                  <img
                    src={PROFILE.cutout}
                    alt=""
                    width={180}
                    height={290}
                    className="d-none d-md-block mx-3"
                    style={{ width: "auto", height: "0.95em" }}
                    loading="lazy"
                  />
                  Ali
                </p>
              </div>
              <div className="col-12">
                <div className="bg-neutral-50 rounded-3 d-flex flex-wrap align-items-center justify-content-lg-between justify-content-center pt-10 pb-10 gap-md-4 gap-2 pl-30 pr-30">
                  {tags.map((tag) => (
                    <p key={tag} className="neutral-900 mb-0">
                      {tag}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-neutral-50 pt-20" />
    </footer>
  );
}
