import { Link } from "react-router-dom";
import RevealText from "@/shared/effects/RevealText";
import { POSTS, formatDate } from "@/content/blog";
import { Eyebrow, PillButton } from "@/shared/graphics/icons";
import PostThumb from "@/shared/cards/PostThumb";

// Home — Latest from the blog
export default function Section8() {
  if (POSTS.length === 0) return null;
  const [feature, ...rest] = POSTS;
  return (
    <div className="bg-neutral-50" id="blog">
      <section className="home-5-section-8 bg-cover pt-100 pb-120">
        <div className="container">
          <div className="row align-items-end mb-50 g-4">
            <div className="col-lg-7 mt-0">
              <Eyebrow label="Blog" />
              <h2 className="h3 alt-section-title lh-1 neutral-900 fw-700 reveal-text mb-0">
                <RevealText>Notes from building AI automations.</RevealText>
              </h2>
            </div>
            <div className="col-xxl-3 col-md-4 ms-lg-auto d-flex justify-content-lg-end">
              <PillButton to="/blog" label="All Articles" />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-4 col-12">
              <Link to={`/blog/${feature.slug}`} className="d-block">
                <PostThumb post={feature} tall />
                <span className="d-block mt-20 neutral-500 fz-font-md">
                  {feature.category} · {feature.readingMinutes} min read
                </span>
                <span className="d-block h4 fw-600 neutral-900 mt-2">{feature.title}</span>
                <span className="d-block neutral-500 fz-font-lg">{feature.description}</span>
              </Link>
            </div>
            {rest.slice(0, 2).map((post) => (
              <div key={post.slug} className="col-lg-4 col-12">
                <div className="blog-card__thumb rounded-4 hover-effect-1">
                  <Link to={`/blog/${post.slug}`} className="blog-card__img-link d-block">
                    <PostThumb post={post} />
                  </Link>
                </div>
                <div className="blog-card__content mt-30">
                  <h3 className="blog-card__title h5">
                    <Link to={`/blog/${post.slug}`} className="blog-card__title-link">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="blog-card__meta">
                    <span className="blog-card__meta-text">
                      {formatDate(post.date)} · {post.readingMinutes} min read
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
