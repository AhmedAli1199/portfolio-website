import { useLocation } from "react-router-dom";
import { PROFILE, SITE_URL } from "@/data/site";

type Props = {
  title: string;
  description?: string;
  image?: string;
  type?: "website" | "article" | "profile";
  jsonLd?: object | object[];
  noindex?: boolean;
};

const DEFAULT_DESC =
  "Ahmed Ali is an AI Automation Engineer building AI voice agents (Retell AI, Vapi), n8n & Make.com workflows, CRM automations and data pipelines for businesses worldwide.";

// React 19 hoists <title>, <meta> and <link> rendered anywhere into <head>.
export default function PageMeta({ title, description = DEFAULT_DESC, image, type = "website", jsonLd, noindex }: Props) {
  const { pathname } = useLocation();
  const url = SITE_URL + (pathname === "/" ? "" : pathname);
  const fullTitle = title.includes("Ahmed Ali") ? title : `${title} | Ahmed Ali`;
  const img = SITE_URL + (image ?? "/og-image.jpg");
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex ? <meta name="robots" content="noindex" /> : null}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={PROFILE.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {jsonLd ? <script type="application/ld+json">{JSON.stringify(jsonLd)}</script> : null}
    </>
  );
}

export const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PROFILE.name,
  jobTitle: PROFILE.role,
  url: SITE_URL,
  image: SITE_URL + PROFILE.headshot,
  email: `mailto:${PROFILE.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Rawalpindi", addressCountry: "PK" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "FAST-NUCES" },
  knowsAbout: ["AI automation", "AI voice agents", "n8n", "Make.com", "Retell AI", "Vapi", "GoHighLevel", "LLM integration", "Data pipelines"],
  sameAs: Object.values(PROFILE.socials),
};
