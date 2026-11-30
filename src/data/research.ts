// All text for /research lives here.
import { PROFILE } from "@/data/site";

export const RESEARCH = {
  metaTitle: "Research: LLM Agents and Sequential Decision Making | Ahmed Ali",
  metaDescription:
    "Ahmed Ali's research page. Interests: LLM agents, reinforcement learning for decision-making, and sequential decision making. When should an agent act, wait or escalate?",
  intro:
    "I'm interested in how LLM agents make decisions in realistic settings: when they should act, when they should wait or escalate, and how they can improve those choices over time.",
  introNote:
    "My industry work has been mostly on production voice agents, but the broader interest is in agent systems in general.",
  github: PROFILE.socials.github,
  email: PROFILE.email,
  // Set this to a hosted academic CV (for example "/Ahmed_Ali_CV.pdf") and a CV link appears on the page.
  cv: "",
};

export const HERO_TOPICS = ["LLM agents", "Reinforcement learning for decision-making", "Sequential decision making"];

export const SECTIONS = [
  { id: "interests", label: "Interests" },
  { id: "playground", label: "Playground" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "links", label: "Contact" },
];

export const INTERESTS = [
  {
    key: "nlp",
    title: "Natural Language Processing",
    verb: "Understand",
    text: "The foundation of how agents understand and generate language.",
    hint: "Pick a word",
  },
  {
    key: "rl",
    title: "Reinforcement Learning",
    verb: "Improve",
    text: "I'm interested in using RL techniques to train better decision policies for agents, instead of relying only on prompting.",
    hint: "Press for one step",
  },
  {
    key: "sdm",
    title: "Sequential Decision Making",
    verb: "Keep going",
    text: "How agents handle long, multi-step interactions without breaking down.",
    hint: "Press for another path",
  },
] as const;

export const EMONORM = {
  title: "EmoNorm",
  period: "2024 to 2025",
  role: "Independent research project under PhD supervision",
  text: "I built and evaluated a model for emotion and slang analysis in social media text, then wrote a full research paper and submitted it to a conference.",
  takeaway: "Going through the full process of scoping, experimentation and writing showed me I want to continue doing research.",
  steps: ["Scope", "Build", "Evaluate", "Write", "Submit"],
};

export const R_PROJECTS = [
  {
    title: "Production LLM Voice Agents",
    tag: "2025 to present",
    group: "Deployed systems",
    text: "I built and deployed production voice agents, with a focus on reliability, escalation policies and real-world decision points in agent systems.",
    link: "This work is the practical foundation for my interest in how LLM agents make sequential decisions.",
    chips: ["Reliability", "Escalation policies", "Decision points"],
  },
  {
    title: "Deep Learning & Generative AI Coursework",
    tag: "A+ grades",
    group: "Coursework",
    text: "I implemented projects in deep learning and generative models, and read and worked with research papers as part of the courses, including topics in generative AI.",
    link: "These projects gave me practical experience applying ideas from papers, and strengthened my interest in moving beyond coursework into research.",
    chips: ["Deep learning", "Generative models", "Paper reading"],
  },
  {
    title: "Other agent and automation systems",
    tag: "LLM-powered",
    group: "Deployed systems",
    text: "I built multiple LLM-powered automation systems: data pipelines, CRM workflows and multilingual agents.",
    link: "They gave me experience with tool use, multi-step workflows and production constraints.",
    chips: ["Tool use", "Multi-step workflows", "Production constraints"],
  },
];

type Tag = "nlp" | "rl" | "sdm";
export const R_SKILLS: { title: string; items: { name: string; tags: Tag[] }[] }[] = [
  {
    title: "Building",
    items: [
      { name: "Python", tags: ["nlp", "rl", "sdm"] },
      { name: "LLM APIs (OpenAI, Claude)", tags: ["nlp", "sdm"] },
      { name: "Prompt engineering", tags: ["nlp"] },
    ],
  },
  {
    title: "Agents",
    items: [
      { name: "LangChain", tags: ["sdm"] },
      { name: "LangGraph", tags: ["sdm"] },
      { name: "Agent frameworks", tags: ["sdm"] },
    ],
  },
  {
    title: "Methods",
    items: [
      { name: "NLP", tags: ["nlp"] },
      { name: "Evaluation", tags: ["nlp", "rl", "sdm"] },
      { name: "Basic RL concepts", tags: ["rl", "sdm"] },
    ],
  },
];

export const EDUCATION = {
  degree: "BSc Computer Science",
  school: "FAST-NUCES, Islamabad",
  honor: "Gold Medalist",
  cgpa: 3.67,
  courses: ["Deep Learning", "Generative AI", "NLP", "High Performance Computing with GPUs"],
  schools: [
    { level: "O Levels", grades: ["7 A*"], note: "" },
    { level: "A Levels", grades: ["2 A*", "1 A"], note: "Computer Science" },
  ],
};
