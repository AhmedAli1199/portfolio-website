import { Link } from "react-router-dom";
import OdometerCounter from "@/shared/elements/OdometerCounter";
import { PLUS } from "@/shared/graphics/icons";
import type { Project } from "@/data/site";

export default function ProjectCard({ p }: { p: Project }) {
  const href = `/work/${p.slug}`;
  return (
    <article className="card_case__studies-list card_case__studies-list--row">
      <div className="card_case__studies-card card_case__studies-card--overlay bg-neutral-100">
        <div className="card_case__studies-visual anim-zoomin aa-shot">
          <Link to={href} aria-label={`${p.title} case study`}>
            <img src={p.cover} alt={`${p.title} — ${p.subtitle}`} width={600} height={400} loading="lazy" />
          </Link>
          <div className="card_case__studies-metric-overlay">
            <p className="card_case__studies-metric-value h4 mb-0">
              <OdometerCounter count={p.metric.value} prefix={p.metric.prefix} suffix={p.metric.suffix} />
            </p>
            <span className="card_case__studies-metric-label">{p.metric.label}</span>
          </div>
          <div className="card_case__studies-tags-overlay">
            {[p.category, p.industry, ...p.tech.slice(0, 2)].map((tag) => (
              <span key={tag} className="card_case__studies-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="card_case__studies-footer mt-10 bg-neutral-0">
          <h3 className="card_case__studies-footer-title neutral-900 h5">
            <Link to={href}>
              {p.title} <span className="neutral-500 fw-400">— {p.subtitle}</span>
            </Link>
          </h3>
          <Link to={href} className="card_case__studies-link neutral-900">
            <span className="neutral-900">CASE STUDY</span>
            {PLUS}
          </Link>
        </div>
      </div>
    </article>
  );
}
