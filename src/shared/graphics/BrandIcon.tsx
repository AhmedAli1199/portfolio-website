import {
  siAirtable, siClaude, siDocker, siElevenlabs, siFastapi, siFirebase, siGithubactions, siHubspot, siJavascript,
  siLangchain, siMake, siMeta, siN8n, siNextdotjs, siPostgresql, siPython, siReact, siRetool, siSelenium,
  siSupabase, siTypescript, siVercel, siWhatsapp, siZapier,
} from "simple-icons";

// Brand logos. Rendered in currentColor so they work in light + dark; `brand` is used on hover.
type Icon = { path?: string; mask?: string; brand: string };

// Near-black brand colours would vanish in dark mode, so those fall back to the site accent.
const si = (i: { path: string; hex: string }): Icon => ({
  path: i.path,
  brand: parseInt(i.hex.slice(0, 2), 16) < 0x50 && parseInt(i.hex.slice(2, 4), 16) < 0x50 && parseInt(i.hex.slice(4), 16) < 0x50 ? "var(--aa-accent)" : `#${i.hex}`,
});

export const BRANDS: Record<string, Icon> = {
  n8n: si(siN8n),
  "Make.com": si(siMake),
  Zapier: si(siZapier),
  Supabase: si(siSupabase),
  Claude: si(siClaude),
  HubSpot: si(siHubspot),
  "OpenAI GPT": { mask: "/work/openai-logo.webp", brand: "#10a37f" },
  OpenAI: { mask: "/work/openai-logo.webp", brand: "#10a37f" },
  "Retell AI": { mask: "/logos/retell.png", brand: "#7c5cff" },
  Vapi: { mask: "/logos/vapi.png", brand: "#5dfeca" },
  GoHighLevel: { mask: "/logos/highlevel.png", brand: "#188bf6" },
  LangChain: si(siLangchain),
  ElevenLabs: si(siElevenlabs),
  "Groq / Llama": si(siMeta),
  Python: si(siPython),
  TypeScript: si(siTypescript),
  JavaScript: si(siJavascript),
  FastAPI: si(siFastapi),
  "React / Next.js": si(siReact),
  Selenium: si(siSelenium),
  PostgreSQL: si(siPostgresql),
  Firebase: si(siFirebase),
  Vercel: si(siVercel),
  Docker: si(siDocker),
  Airtable: si(siAirtable),
  Retool: si(siRetool),
  "WhatsApp API": si(siWhatsapp),
  "GitHub Actions": si(siGithubactions),
  "Next.js": si(siNextdotjs),
};

// Square marks for wordmark-only logos, used where there's only room for an icon.
const MARKS: Record<string, string> = { Vapi: "/logos/vapi-mark.png", GoHighLevel: "/logos/highlevel-mark.png" };

export function BrandIcon({ name, size = 28, wide = false }: { name: string; size?: number; wide?: boolean }) {
  const b = !wide && MARKS[name] ? { ...BRANDS[name], mask: MARKS[name] } : BRANDS[name];
  if (!b) return <span className="aa-brand-fallback" style={{ width: size, height: size }}>{name[0]}</span>;
  if (b.path)
    return (
      <svg className="aa-brand" viewBox="0 0 24 24" width={size} height={size} aria-hidden>
        <path d={b.path} fill="currentColor" />
      </svg>
    );
  return (
    <span
      className="aa-brand aa-brand--mask"
      aria-hidden
      style={{ height: size, width: wide ? size * 3.6 : size, WebkitMaskImage: `url(${b.mask})`, maskImage: `url(${b.mask})` }}
    />
  );
}

export const brandColor = (name: string) => BRANDS[name]?.brand ?? "var(--aa-accent)";
