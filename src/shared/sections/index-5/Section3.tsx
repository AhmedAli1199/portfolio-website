import { useState, type CSSProperties } from "react";
import RevealText from "@/shared/effects/RevealText";
import { SKILL_GROUPS, TOOL_LOGOS } from "@/data/site";
import { BrandIcon, brandColor } from "@/shared/graphics/BrandIcon";

const GROUP_BLURB: Record<string, string> = {
  "AI & LLMs": "The brains: models and voice platforms behind every agent I ship.",
  Automation: "The glue: workflows that move data between your tools without anyone touching it.",
  Code: "When no-code hits a wall, I write the service myself.",
  "Data & Infra": "Where the data lives, and where everything gets deployed.",
  Platforms: "The CRMs and channels your team already works in.",
};

// Home — Stack / tools I ship with
export default function Section3() {
  const [active, setActive] = useState(0);
  const group = SKILL_GROUPS[active];

  return (
    <div className="bg-neutral-50" id="stack">
      <section className="sec-3-home-5 pt-130 pb-110">
        <div className="container">
          <div className="row g-5">
            <div className="col-xxl-4 col-lg-8 col-12">
              <p className="fz-font-md text-uppercase neutral-500 fw-600 mb-30">My stack</p>
              <h2 className="h5 fw-600 reveal-text pe-xxl-5">
                <RevealText>
                  I pick the tool that fits the job — no-code where it&apos;s faster, real code where it needs to scale.
                </RevealText>
              </h2>
            </div>
            <div className="col-xxl-8 col-12">
              <div className="aa-tools">
                {TOOL_LOGOS.map((t, i) => (
                  <div
                    key={t.name}
                    className="aa-tool at_fade_anim"
                    data-delay={(0.3 + (i % 5) * 0.08).toFixed(2)}
                    data-fade-from="bottom"
                    style={{ "--brand": brandColor(t.name) } as CSSProperties}
                  >
                    <BrandIcon name={t.name} size={t.name === "Vapi" || t.name === "GoHighLevel" ? 24 : 28} wide={t.name === "Vapi" || t.name === "GoHighLevel"} />
                    {t.name !== "Vapi" && t.name !== "GoHighLevel" && <span>{t.name}</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="aa-stackx mt-80">
            <div className="aa-stackx__tabs" role="tablist" aria-label="Skill categories">
              {SKILL_GROUPS.map((g, i) => (
                <button
                  key={g.title}
                  role="tab"
                  aria-selected={i === active}
                  className={`aa-stackx__tab ${i === active ? "is-active" : ""}`}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                >
                  <span className="aa-stackx__num">0{i + 1}</span>
                  <span className="aa-stackx__title">{g.title}</span>
                  <span className="aa-stackx__count">{g.items.length}</span>
                </button>
              ))}
            </div>
            <div className="aa-stackx__panel" role="tabpanel" key={group.title}>
              <p className="aa-stackx__blurb">{GROUP_BLURB[group.title]}</p>
              <div className="aa-stackx__grid">
                {group.items.map((s, i) => (
                  <div
                    key={s}
                    className="aa-skill"
                    style={{ "--brand": brandColor(s), animationDelay: `${i * 45}ms` } as CSSProperties}
                  >
                    <span className="aa-skill__icon">
                      <BrandIcon name={s} size={22} />
                    </span>
                    <span className="aa-skill__name">{s}</span>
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
