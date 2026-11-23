import RevealText from "@/shared/effects/RevealText";
import { PROFILE, REVIEWS, UPWORK, type Review } from "@/data/site";
import { siUpwork } from "simple-icons";
import { Eyebrow, PillButton } from "@/shared/graphics/icons";

// Home — Client reviews (real Upwork feedback), styled like the template's Home 5 testimonials.

const STAR = (
  <svg width="18" height="17" viewBox="0 0 18 17" fill="none" aria-hidden>
    <path
      d="M8.557 13.698l4.15 2.51c.76.46 1.69-.22 1.49-1.08l-1.1-4.72 3.67-3.18c.67-.58.31-1.68-.57-1.75l-4.83-.41L9.477.608c-.34-.81-1.5-.81-1.84 0l-1.89 4.45-4.83.41c-.88.07-1.24 1.17-.57 1.75l3.67 3.18-1.1 4.72c-.2.86.73 1.54 1.49 1.08l4.15-2.5z"
      fill="currentColor"
    />
  </svg>
);

const UPWORK_ICON = (
  <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
    <path fill="currentColor" d={siUpwork.path} />
  </svg>
);

function initials(name: string) {
  return name.replace(/\./g, "").split(" ").map((p) => p[0]).join("");
}

function Stars() {
  return (
    <div className="d-flex aa-stars" aria-label="Rated 5 out of 5">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className="star">
          {STAR}
        </span>
      ))}
    </div>
  );
}

function ReviewCard({ r, offset = false }: { r: Review; offset?: boolean }) {
  const anon = r.name === "Upwork client";
  return (
    <figure className={`aa-review hover-unborder mb-0 h-100 ${offset ? "aa-review--offset" : ""}`}>
      <div className="d-flex align-items-center gap-3">
        <div className={`aa-avatar-initials ${anon ? "aa-avatar-initials--upwork" : ""}`}>{anon ? UPWORK_ICON : initials(r.name)}</div>
        <div className="min-w-0">
          <p className="h6 fw-600 mb-0">{anon ? "Verified client" : r.name}</p>
          {r.company && <p className="aa-review__company mb-0">{r.company}</p>}
          <p className="aa-review__via mb-0">
            <span className="aa-review__dot" /> Upwork · {r.date}
          </p>
        </div>
      </div>
      <p className="aa-review__project">{r.project}</p>
      <blockquote className="neutral-900 fz-font-lg fw-500 mb-4">&ldquo;{r.quote}&rdquo;</blockquote>
      <div className="d-flex justify-content-between align-items-center mt-auto">
        <Stars />
        <span className="aa-review-tag">{r.tag}</span>
      </div>
    </figure>
  );
}

export default function SectionReviews() {
  const [a, b, c, d, e] = REVIEWS;
  return (
    <section className="home-5-section-7 p-relative pt-120 pb-100 bg-neutral-50" id="reviews">
      <div className="container">
        <div className="row align-items-end g-4">
          <div className="col-xxl-6 col-lg-7">
            <Eyebrow label="Client reviews" />
            <h2 className="reveal-text mb-0">
              <RevealText>What clients say after I ship</RevealText>
            </h2>
          </div>
          <div className="col-xxl-5 col-lg-5 ms-auto">
            <div className="d-flex align-items-center gap-5 justify-content-lg-end flex-wrap">
              <div>
                <p className="h2 fw-600 mb-0">{UPWORK.rating}</p>
                <Stars />
              </div>
              <div>
                <p className="h6 fw-600 mb-1">{UPWORK.jobSuccess} Job Success</p>
                <p className="h6 fw-600 mb-0 neutral-500">
                  {UPWORK.badge} on Upwork
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container pt-80">
        <div className="row g-2">
          <div className="col-xxl-3 col-lg-4 col-md-6">{a && <ReviewCard r={a} />}</div>
          <div className="col-xxl-3 col-lg-4 col-md-6">{b && <ReviewCard r={b} offset />}</div>
          <div className="col-xxl-3 col-lg-4 col-md-6">{c && <ReviewCard r={c} />}</div>
          <div className="col-xxl-3 col-md-6 d-lg-none d-xxl-block">
            <div className="changeless h-100">
              <div className="team-card h-100">
                <div className="team-card-image h-100">
                  <div className="anim-zoomin h-100">
                    <img src={PROFILE.headshot} alt="Ahmed Ali" width={450} height={600} className="img-cover h-100" loading="lazy" />
                  </div>
                </div>
                <div className="team-card-content">
                  <p className="team-card-position fz-font-3xl fw-400 m-0 text-white">
                    Real projects. <br /> Real 5-star reviews.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xxl-3 col-lg-4 col-md-6">{d && <ReviewCard r={d} offset />}</div>
          <div className="col-xxl-3 col-lg-4 col-md-6">{e && <ReviewCard r={e} />}</div>
          <div className="col-xxl-6 col-lg-4 col-12">
            <div className="aa-review-cta rounded-4 p-5 h-100 d-flex flex-column justify-content-between">
              <div>
                <span className="aa-review-cta__icon">{UPWORK_ICON}</span>
                <p className="h3 text-white mt-30 mb-3">
                  {UPWORK.jobs} jobs on Upwork. <br />
                  Every rated job: 5.0 stars.
                </p>
                <p className="text-white opacity-75 fz-font-lg mb-40">
                  Read every review on my Upwork profile, or skip straight to a call about your project.
                </p>
              </div>
              <div className="d-flex flex-wrap gap-2">
                <PillButton to={UPWORK.url} label="See Upwork Profile" />
                <PillButton to={PROFILE.booking} label="Book a Call" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
