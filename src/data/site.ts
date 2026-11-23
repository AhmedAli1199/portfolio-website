// Single source of truth for all portfolio content.
// Edit this file to change text, projects, experience, links, etc.

// TODO: replace with your real domain once deployed (used for canonical URLs, sitemap, social cards).
export const SITE_URL = "https://ahmed-ali.dev";

export const PROFILE = {
  name: "Ahmed Ali",
  role: "AI Automation Engineer",
  tagline: "AI voice agents, n8n workflows & data pipelines that run your operations for you.",
  shortBio:
    "I design and deploy end-to-end automation systems — conversational AI voice agents, multi-platform workflow orchestration and enterprise data pipelines — for teams that want to stop doing repetitive work by hand.",
  about: [
    "I'm a results-driven AI Automation Engineer specializing in designing and deploying end-to-end intelligent automation systems. My expertise spans conversational AI voice agents, multi-platform workflow orchestration, and enterprise data pipelines.",
    "With a proven track record of delivering production-ready solutions, I've helped businesses across mortgage, logistics, food & beverage, and emergency services industries automate their operations and reduce manual processing by up to 95%.",
  ],
  email: "ahmedaps2004@gmail.com",
  phone: "+92 317 150 6828",
  phoneHref: "tel:+923171506828",
  location: "Rawalpindi, Pakistan",
  availability: "Available for freelance & contract work",
  headshot: "/work/ahmed-headshot.webp",
  cutout: "/work/ahmed-cutout.webp",
  resume: "/Ahmed_Ali_Resume.pdf",
  booking: "https://calendly.com/ahmedaps2004/30min",
  socials: {
    linkedin: "https://linkedin.com/in/ahmed-ali-3a93a8289",
    github: "https://github.com/ahmedali1199",
    upwork: "https://www.upwork.com/freelancers/ahmedali007",
  },
};

// Real client reviews from Upwork (upwork.com/freelancers/ahmedali007).
// Upwork truncates some reviews for logged-out visitors — paste the full text here if you want it longer.
export const UPWORK = {
  url: "https://www.upwork.com/freelancers/ahmedali007",
  rating: "5.0",
  jobSuccess: "100%",
  jobs: 14,
  badge: "Rising Talent",
};

export type Review = { name: string; project: string; date: string; quote: string; tag: string; company?: string };

export const REVIEWS: Review[] = [
  {
    name: "Amit P.",
    project: "Instagram Outreach Automation",
    date: "Sep 2026",
    tag: "Automation",
    quote:
      "10/10 experience. Excellent developer and highly recommended. He did an outstanding job from start to finish. The final result works perfectly and actually exceeded my expectations.",
  },
  {
    name: "Michael Zurawski",
    company: "FirstChase Financial",
    project: "Retell AI Voice Agent + GoHighLevel Integration",
    date: "Mar 2026",
    tag: "Voice AI",
    quote:
      "Excellent experience working with Ahmed. He has a deep understanding of Retell.ai and handled the technical setup flawlessly. His communication was top-notch throughout the project.",
  },
  {
    name: "Ronny Kuhwede",
    project: "Make.com Integration",
    date: "Feb 2026",
    tag: "Make.com",
    quote:
      "Ahmed did an excellent job. He was highly responsive, and the communication was seamless. Everything was completed to a high standard. I am very happy with the results.",
  },
  {
    name: "Leah B.",
    project: "Bulk AI Image Processing (Make.com + Gemini)",
    date: "Jan 2026",
    tag: "AI Images",
    quote: "Amazing, good job, great support. We'll definitely order again.",
  },
  {
    name: "Adrian Schmidt",
    project: "AI Tool for 2D Animation Lip-Sync",
    date: "Aug 2024",
    tag: "AI Research",
    quote:
      "This was an unusual contract and Ahmad impressed me with his lateral thinking skills. He'll make a great VA if you need one!",
  },
];

export const HERO_STATS = [
  { count: 15, suffix: "+", label: "Production systems shipped" },
  { count: 1000, suffix: "+", label: "AI calls handled / month" },
  { count: 95, suffix: "%", label: "Less manual processing" },
  { count: 11, suffix: "", label: "Languages spoken by my agents" },
  { count: 100, suffix: "%", label: "Upwork Job Success" },
];

export const SERVICES = [
  "AI Voice Agents (Retell, Vapi)",
  "n8n & Make.com Workflows",
  "CRM Automation (GoHighLevel, HubSpot)",
  "Data Pipelines & Dashboards",
  "AI Document Processing",
  "WhatsApp & Chat Agents",
];

export const HIGHLIGHTS = [
  { title: "AI Automation Expert", desc: "Specializing in n8n, Make.com, and Zapier for enterprise workflow orchestration." },
  { title: "Voice AI Architect", desc: "Building intelligent voice agents with Retell AI handling 1000+ monthly calls." },
  { title: "CS @ FAST-NUCES", desc: "Bachelor's in Computer Science, 3.64 CGPA, graduating 2026." },
  { title: "Certified Professional", desc: "10+ certifications in AI/ML from IBM, Coursera, and DataCamp." },
];

export const SKILL_GROUPS: { title: string; items: string[] }[] = [
  { title: "AI & LLMs", items: ["OpenAI GPT", "Claude", "Retell AI", "Vapi", "LangChain", "ElevenLabs", "Groq / Llama"] },
  { title: "Automation", items: ["n8n", "Make.com", "Zapier", "GitHub Actions", "Webhooks"] },
  { title: "Code", items: ["Python", "TypeScript", "JavaScript", "SQL", "REST APIs", "FastAPI", "React / Next.js", "Selenium"] },
  { title: "Data & Infra", items: ["Supabase", "PostgreSQL", "Firebase", "Vercel", "Docker"] },
  { title: "Platforms", items: ["GoHighLevel", "HubSpot", "Airtable", "Retool", "WhatsApp API", "Twilio"] },
];

export const TOOL_LOGOS = [
  { name: "n8n", img: "" },
  { name: "Retell AI", img: "/work/retell-ai-logo.webp" },
  { name: "Vapi", img: "/work/vapi-logo.webp" },
  { name: "OpenAI", img: "/work/openai-logo.webp" },
  { name: "Make.com", img: "/work/make-com-logo.webp" },
  { name: "GoHighLevel", img: "/work/ghl-logo.webp" },
  { name: "HubSpot", img: "/work/hupspot-logo.webp" },
  { name: "Claude", img: "" },
  { name: "Supabase", img: "" },
  { name: "Zapier", img: "" },
];

export const CERTIFICATES = [
  { name: "Deep Learning & Neural Networks", issuer: "IBM", file: "/certificates/certificate_Pytorch_Intro.pdf" },
  { name: "Intermediate Deep Learning (PyTorch)", issuer: "DataCamp", file: "/certificates/certificate_Intermediate_Pytorch_.pdf" },
  { name: "Introduction to PyTorch", issuer: "Coursera", file: "/certificates/Intro to Pytorch Coursera Certificate.pdf" },
  { name: "Supervised Learning", issuer: "DataCamp", file: "/certificates/supervised_learning_certificate.pdf" },
  { name: "Unsupervised Learning", issuer: "DataCamp", file: "/certificates/certificate_Unsupervised_learning.pdf" },
  { name: "Natural Language Processing", issuer: "DataCamp", file: "/certificates/NLP_Intro certificate.pdf" },
  { name: "Sentiment Analysis", issuer: "DataCamp", file: "/certificates/Sentiment_Anlaysis Certificate.pdf" },
  { name: "HuggingFace Transformers", issuer: "DataCamp", file: "/certificates/certificate_HuggingFace.pdf" },
];

export const EXPERIENCE = [
  {
    company: "Eynvision",
    role: "AI Automation Engineer",
    type: "Remote",
    period: "Jun 2026 – Nov 2026",
    points: [
      "Built production-grade SaaS apps with AI agent integrations for clients in the construction and education niches.",
    ],
  },
  {
    company: "Xcorre",
    role: "AI Automation Engineer",
    type: "Contract · Remote",
    period: "Sep 2025 – Jun 2026",
    points: [
      "Architected and deployed 15+ production automation systems for clients across mortgage, logistics, food & beverage, and emergency services industries.",
      "Designed AI voice agent systems using Retell AI and LangChain, handling 1000+ automated calls monthly.",
      "Built enterprise data pipelines achieving 95% reduction in manual data processing time.",
      "Developed automated alert systems with intelligent escalation workflows.",
    ],
  },
  {
    company: "Trilles AI",
    role: "AI Automation Engineer",
    type: "Freelance / Project-Based · Remote",
    period: "Oct 2025 – Apr 2026",
    points: [
      "Created custom WhatsApp-based conversational AI platforms using Meta Business API and GPT-4.",
      "Built autonomous business operations systems automating inventory monitoring and sales forecasting.",
      "Deployed CI/CD pipelines via GitHub Actions for scheduled data processing.",
    ],
  },
  {
    company: "TTC (Tashi Tech Corp)",
    role: "AI Automation Intern",
    type: "Internship · Remote",
    period: "Jul 2025 – Sep 2025",
    points: [
      "Developed automation workflows using n8n and Make.com for CRM integrations.",
      "Assisted in building AI-powered document analysis and classification systems.",
      "Contributed to voice agent development projects with Retell AI integrations.",
    ],
  },
  {
    company: "Upwork",
    role: "Freelance AI Developer",
    type: "Freelance · Remote",
    period: "2024 – Present",
    points: [
      "Delivered AI tools evaluation and REST API development for international clients.",
      "Managed end-to-end project lifecycle with comprehensive documentation.",
      "Maintained 5-star ratings with consistent quality delivery.",
    ],
  },
];

export const PROCESS = [
  { step: "01", title: "Discovery call", desc: "I map out the process you want to automate, the tools you already use and what success looks like in numbers." },
  { step: "02", title: "System design", desc: "I sketch the architecture — triggers, AI steps, CRM writes, fallbacks — and agree it with you before building." },
  { step: "03", title: "Build & test", desc: "Workflows and agents are built in n8n / Make / code, then tested against real edge cases, not just the happy path." },
  { step: "04", title: "Launch & handover", desc: "Deployed to production with monitoring, documentation and a walkthrough so your team owns it." },
];

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  category: "Voice AI" | "Automation" | "Data Pipeline" | "AI Tool";
  industry: string;
  summary: string;
  metric: { prefix?: string; value: number; suffix: string; label: string };
  stats: { label: string; value: string }[];
  tech: string[];
  cover: string;
  gallery: string[];
  overview: string;
  features: string[];
};

export const PROJECTS: Project[] = [
  {
    slug: "ratecut-ai-voice-agent",
    title: "RateCut",
    subtitle: "Enterprise AI Voice Agent System",
    category: "Voice AI",
    industry: "Mortgage",
    summary:
      "Full-stack AI voice agent platform for a mortgage company, automating inbound/outbound calling across three scenarios: database reactivation, new lead engagement and inbound support.",
    metric: { value: 90, suffix: "%+", label: "Lead qualification accuracy" },
    stats: [
      { label: "Lead accuracy", value: "90%+" },
      { label: "Call scenarios", value: "3" },
      { label: "CRM sync", value: "Real-time" },
    ],
    tech: ["Retell AI", "n8n", "GoHighLevel", "Zapier", "BNTouch CRM"],
    cover: "/work/ratecut-architecture-diagram.webp",
    gallery: [
      "/work/ratecut-architecture-diagram.webp",
      "/work/ratecut-voice-engine.webp",
      "/work/ratecut-db-reactivation.webp",
      "/work/ratecut-get-contact-details.webp",
      "/work/ratecut-make-phone-call-from-retell.webp",
      "/work/ratecut-post-call-analysis.webp",
    ],
    overview:
      "A comprehensive AI voice agent platform built for RateCut mortgage company, automating their entire calling operations across multiple scenarios. The system intelligently qualifies leads, extracts critical information, and seamlessly integrates with their CRM ecosystem to streamline mortgage application processes.",
    features: [
      "Multi-scenario voice agent handling database reactivation, new leads, and inbound support",
      "90%+ lead qualification accuracy with intelligent conversation flows",
      "Bi-directional CRM synchronization with GoHighLevel and BNTouch",
      "Automated appointment booking and calendar integration",
      "Real-time data extraction and field population",
      "Scalable n8n workflow orchestration handling 1000+ calls monthly",
    ],
  },
  {
    slug: "immigration-finder-multilingual-voice-agent",
    title: "Immigration Finder AI",
    subtitle: "Multilingual AI Voice Intake Agent",
    category: "Voice AI",
    industry: "Legal",
    summary:
      "AI voice agent “Maria” calls every new lead, qualifies them by visa pathway, switches between 11 languages in real time and books attorney consultations — with zero human intervention.",
    metric: { value: 11, suffix: "", label: "Languages, switched live" },
    stats: [
      { label: "Languages", value: "11+" },
      { label: "Booking", value: "Automatic" },
      { label: "Human handoff", value: "Zero" },
    ],
    tech: ["Retell AI", "n8n", "GoHighLevel", "GHL Calendar API"],
    cover: "/work/immigrationfinder-system-overview.webp",
    gallery: [
      "/work/immigrationfinder-system-overview.webp",
      "/work/immigrationfinder-lead-intake-form.webp",
      "/work/immigrationfinder-ai-pipeline-ghl.webp",
    ],
    overview:
      "Immigration Finder AI is a complete inbound lead-to-booking pipeline powered by a Retell AI voice agent named Maria. When a prospective client submits the intake form in GoHighLevel, an n8n workflow immediately triggers an outbound call. Maria qualifies the lead, detects their preferred language and continues the call in that language, then checks real attorney availability before confirming a consultation booking — all autonomously. Every lead is contacted, qualified, and booked within minutes of their inquiry.",
    features: [
      "AI voice agent “Maria” — empathetic intake specialist persona built on Retell AI",
      "Triggered automatically when a lead submits the GHL intake form via n8n webhook",
      "Real-time language detection and switching across 11 languages (Spanish, Arabic, Mandarin, Hindi, Urdu, Portuguese, Russian, Ukrainian, French, Tagalog, Cantonese)",
      "Lead qualification by visa pathway: Family Visas, Employment-based residency, or Asylum",
      "Live availability check via a check_availability tool before confirming any time slot",
      "Automated booking via a book_consultation tool with attorney calendar integration",
      "Full confirmation loop — date, time and details read back for verification",
      "Zero human intervention from intake form submission to confirmed attorney booking",
    ],
  },
  {
    slug: "cherry-river-autonomous-operations-engine",
    title: "Cherry River",
    subtitle: "Autonomous COO Operations Engine",
    category: "Data Pipeline",
    industry: "Food & Beverage",
    summary:
      "Autonomous operations system for a premium liquor distributor — inventory monitoring, sales forecasting and stock-rupture alerts across 26MB+ of weekly data.",
    metric: { value: 100, suffix: "%", label: "Weekly processing automated" },
    stats: [
      { label: "Weekly data", value: "26MB+" },
      { label: "Alert speed", value: "<24h" },
      { label: "Products tracked", value: "25+" },
    ],
    tech: ["Python", "Selenium", "Supabase", "n8n", "GitHub Actions"],
    cover: "/work/coocockpit.webp",
    gallery: ["/work/coocockpit.webp", "/work/coocockpitproduction-planning.webp"],
    overview:
      "A comprehensive autonomous operations engine built for Cherry River, a premium liquor distributor. The system acts as a virtual COO, continuously monitoring inventory levels, predicting stock shortages, and alerting stakeholders before issues arise — turning weekly data dumps into actionable supply-chain decisions.",
    features: [
      "Autonomous inventory monitoring across 25+ premium products",
      "Intelligent stock rupture detection with predictive analytics",
      "Automated sales forecasting based on historical data patterns",
      "Territory-based alert system with <24h response time",
      "Weekly processing of 26MB+ data with 100% automation",
      "CI/CD pipeline via GitHub Actions for scheduled data processing",
      "Supabase integration for real-time data warehousing",
    ],
  },
  {
    slug: "firstchase-financial-ai-voice-agent",
    title: "FirstChase Financial",
    subtitle: "AI Voice Agent Solution",
    category: "Voice AI",
    industry: "Financial Services",
    summary:
      "Inbound and outbound AI calling for a financial services firm, with lead qualification, CRM sync and dynamic calendar booking.",
    metric: { value: 24, suffix: "/7", label: "Inbound & outbound coverage" },
    stats: [
      { label: "Call types", value: "In / Out" },
      { label: "Calendar", value: "Dynamic" },
      { label: "Handoff", value: "Seamless" },
    ],
    tech: ["Retell AI", "n8n", "GoHighLevel", "REST APIs"],
    cover: "/work/firstchasefinancial-voicebot-dashboard.webp",
    gallery: ["/work/firstchasefinancial-voicebot-dashboard.webp"],
    overview:
      "An AI-powered voice agent solution for FirstChase Financial, streamlining their customer engagement. The system handles both inbound inquiries and outbound lead nurturing, automatically qualifying leads and booking appointments while staying in sync with their existing CRM.",
    features: [
      "Intelligent inbound and outbound call handling for financial services",
      "Automated lead qualification with dynamic conversation routing",
      "Real-time CRM data extraction and synchronization",
      "Dynamic calendar integration for appointment scheduling",
      "Seamless human handoff with context preservation",
      "Custom workflows built on n8n for maximum flexibility",
    ],
  },
  {
    slug: "ma-intelligence-hub-sp-global-hackathon",
    title: "M&A Intelligence Hub",
    subtitle: "FDSS Hackathon 2025 — S&P Global",
    category: "AI Tool",
    industry: "Finance / M&A",
    summary:
      "AI document analysis system built for the FDSS Fast Hackathon 2025 (sponsored by S&P Global) with 95%+ accuracy in M&A document classification.",
    metric: { value: 95, suffix: "%+", label: "Classification accuracy" },
    stats: [
      { label: "Accuracy", value: "95%+" },
      { label: "Categories", value: "10+" },
      { label: "Time saved", value: "95%" },
    ],
    tech: ["Claude AI", "n8n", "Supabase", "Google Drive API"],
    cover: "/work/fdss-website.webp",
    gallery: ["/work/fdss-website.webp", "/work/fdss-n8n-workflow.webp"],
    overview:
      "Built in a hackathon setting for S&P Global's FDSS challenge: documents dropped into Google Drive are ingested automatically, classified by Claude into a hierarchical IT/Technology taxonomy and stored in Supabase for search — replacing hours of manual analyst sorting.",
    features: [
      "Automated ingestion from Google Drive",
      "Claude-powered classification with 95%+ accuracy",
      "Hierarchical taxonomy for IT / Technology M&A documents (10+ categories)",
      "Supabase storage for structured, searchable results",
      "Web front-end for reviewing classified documents",
    ],
  },
  {
    slug: "company-financial-analysis-engine",
    title: "Financial Analysis Engine",
    subtitle: "SEC Data Pipeline",
    category: "Data Pipeline",
    industry: "Investing",
    summary:
      "End-to-end stock analysis automation scoring companies across 8 financial signals — 10-K analysis, insider trading, Beneish M-Score, patents — into Buy/Sell/Hold calls.",
    metric: { value: 8, suffix: "", label: "Financial signals scored" },
    stats: [
      { label: "Signals", value: "8" },
      { label: "Sources", value: "SEC +" },
      { label: "Output", value: "Health score" },
    ],
    tech: ["n8n", "SEC API", "REST APIs", "Data Analysis"],
    cover: "/work/financial-analysis-n8n-complete-workflow.webp",
    gallery: ["/work/financial-analysis-n8n-complete-workflow.webp"],
    overview:
      "An n8n pipeline that pulls SEC filings and market data for a ticker, evaluates it across eight independent signals and produces a Financial Health score with a Buy / Sell / Hold recommendation.",
    features: [
      "10-K filing analysis",
      "Insider trading activity tracking",
      "Beneish M-Score for earnings manipulation risk",
      "Patent activity as an innovation signal",
      "Composite Financial Health score with Buy / Sell / Hold output",
    ],
  },
  {
    slug: "bulk-product-image-editor-ghost-mannequin",
    title: "Bulk Product Image Editor",
    subtitle: "AI-Powered Ghost Mannequin Effect",
    category: "Automation",
    industry: "E-commerce",
    summary:
      "Make.com pipeline that turns flat-lay product photos into 4K ghost-mannequin shots with Gemini Vision — triggered the moment files land in Dropbox.",
    metric: { value: 4, suffix: "K", label: "Output resolution" },
    stats: [
      { label: "Resolution", value: "4K" },
      { label: "Processing", value: "Automatic" },
      { label: "Trigger", value: "On upload" },
    ],
    tech: ["Make.com", "Gemini AI", "Dropbox API", "Image Processing"],
    cover: "/work/bulk-product-image-editor-workflow.webp",
    gallery: ["/work/bulk-product-image-editor-workflow.webp"],
    overview:
      "Automated image processing pipeline using Make.com to handle bulk product photography edits. Gemini AI Vision applies a Ghost Mannequin Effect, transforming flat-lay images into professional 3D product shots at 4K resolution.",
    features: [
      "Dropbox upload trigger — no manual steps",
      "Gemini Vision ghost-mannequin transformation",
      "4K output written back to organized folders",
      "Handles bulk batches of product images",
    ],
  },
];

export const getProject = (slug?: string) => PROJECTS.find((p) => p.slug === slug);
