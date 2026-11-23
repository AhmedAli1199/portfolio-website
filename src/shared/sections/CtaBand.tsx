import { PROFILE } from "@/data/site";
import { ARROW_RIGHT } from "@/shared/graphics/icons";

// Closing call-to-action used at the bottom of most pages.
export default function CtaBand({ heading }: { heading?: string }) {
  return (
    <div className="bg-neutral-50 pb-60">
      <div className="container-2200">
        <section className="aa-cta mx-lg-3 mx-2 pt-100 pb-100 text-center">
          <div className="container">
            <p className="text-uppercase fz-font-md fw-600 mb-20" style={{ color: "rgba(255,255,255,.6)" }}>
              Have a process that eats your team&apos;s time?
            </p>
            <h2 className="text-white mb-30 mx-auto" style={{ maxWidth: 900 }}>
              {heading ?? "Let's automate it. Free 30-minute discovery call."}
            </h2>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <a className="aa-btn-light" href={PROFILE.booking} target="_blank" rel="noopener">
                Book a free 30-min call {ARROW_RIGHT}
              </a>
              <a className="aa-btn-ghost" href={`mailto:${PROFILE.email}?subject=Automation%20project`}>
                Email me
              </a>
              <a className="aa-btn-ghost" href={PROFILE.socials.upwork} target="_blank" rel="noopener">
                Hire me on Upwork
              </a>
              <a className="aa-btn-ghost" href={PROFILE.socials.linkedin} target="_blank" rel="noopener">
                Connect on LinkedIn
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
