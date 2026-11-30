import PageMeta, { personSchema } from "@/seo/PageMeta";
import { SITE_URL } from "@/data/site";
import Section1 from "@/shared/sections/index-5/Section1";
import Section2 from "@/shared/sections/index-5/Section22";
import Section3 from "@/shared/sections/index-5/Section3";
import Section4 from "@/shared/sections/index-5/Section4";
import Section5 from "@/shared/sections/index-5/Section5";
import Section6 from "@/shared/sections/index-5/Section6";
import Section7 from "@/shared/sections/index-5/Section7";
import Section8 from "@/shared/sections/index-5/Section8";
import SectionReviews from "@/shared/sections/index-5/SectionReviews";
import { LabTeaser } from "@/pages/LabPages";
import CtaBand from "@/shared/sections/CtaBand";

export default function HomePage() {
  return (
    <>
      <PageMeta
        title="Ahmed Ali — AI Automation Engineer | AI Voice Agents & n8n Workflows"
        type="profile"
        jsonLd={[
          personSchema,
          { "@context": "https://schema.org", "@type": "WebSite", name: "Ahmed Ali", url: SITE_URL },
        ]}
      />
      <Section1 />
      <Section2 />
      <Section3 />
      <Section4 />
      <Section5 />
      <Section6 />
      <SectionReviews />
      <Section7 />
      <LabTeaser />
      <Section8 />
      <CtaBand />
    </>
  );
}
