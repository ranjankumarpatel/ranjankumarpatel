// All the text on the site lives here. Edit this file to change what the page says.

export const profile = {
  name: "Ranjan Kumar Patel",
  role: "VP & Technology Leader",
  company: "Think Talent",
  domain: ["Leadership", "Talent", "Culture"],
  // The hero cycles through these, one at a time.
  lines: [
    "Rebuilding assessment for the AI era",
    "Systems architect. Transformation driver.",
    "15 years of domain depth + hands-on AI",
  ],
  intro:
    "I'm VP and Technology Leader at Think Talent, an assessment and talent management firm I have helped build over 15 years. Right now that means rebuilding traditional assessment for the AI era.",
  about: [
    "I'm VP and Technology Leader at Think Talent. My domain is Leadership, Talent, and Culture, and I have spent 15 years building the technology behind it.",
    "I lead the technology team that is rebuilding traditional assessment solutions for the AI era. I'm a systems architect and transformation driver, not a pure developer. My work runs across Spring Boot backends, cloud infrastructure, AI-powered assessment workflows, QA automation, and security.",
    "Our clients are enterprises making high-stakes talent decisions at scale. What we ship has to be right, secure, and explainable.",
  ],
  edge: "My edge is the combination: 15 years of assessment domain depth, plus hands-on AI, DevOps, and platform engineering capability. Most people have one side of that.",
  facts: [
    { label: "Current role", value: "VP & Technology Leader, Think Talent" },
    { label: "Domain", value: "Leadership, Talent, Culture" },
    { label: "Experience", value: "15 years" },
    { label: "Clients", value: "Enterprise-scale, high-stakes talent decisions" },
  ],
  links: {
    linkedin: "https://www.linkedin.com/in/ranjankumarpatel",
    github: "https://github.com/ranjankumarpatel",
    company: "http://thinktalent.co",
  },
};

export const shift = {
  title: "From fixed forms to an AI-native network",
  text: [
    "A traditional assessment is a grid: fixed questions, fixed scoring, one report at the end. It works, but it cannot adapt to the person in front of it.",
    "We are rewiring that grid into a connected system with AI at the centre. The assessment methods stay. What changes is everything around them: the backend, the cloud, the testing and the security all have to work as one platform.",
  ],
};

// Combined numbers across the private organisations I work in. No names, only totals.
export const github = {
  stats: [
    { label: "Organisations", value: 5, suffix: "" },
    { label: "Repositories", value: 260, suffix: "+" },
    { label: "Active in the last year", value: 190, suffix: "+" },
    { label: "Contributions in the last year", value: 3100, suffix: "+" },
  ],
  languages: [
    { name: "Web UI (HTML, CSS)", count: 84, color: "#b9e3ec" },
    { name: "JavaScript and TypeScript", count: 55, color: "#3fb8d1" },
    { name: "Python", count: 43, color: "#f0b45e" },
    { name: "Java", count: 24, color: "#e8866a" },
    { name: "Scala", count: 13, color: "#9aa8ff" },
    { name: "Terraform", count: 4, color: "#7fd6b0" },
    { name: "Config, docs and other", count: 44, color: "#5f8792" },
  ],
};

export const leading = [
  {
    title: "Development",
    text: "The development team lead reports to me. I set the architecture and review the design decisions that matter.",
  },
  {
    title: "DevOps and cloud",
    text: "The DevOps manager reports to me. I have dealt with all kinds of AWS scenarios over the years, so I can guide the team from my own experience.",
  },
  {
    title: "Quality",
    text: "The QA team lead reports to me. I push for automation so that a release does not depend on manual testing.",
  },
  {
    title: "Security",
    text: "Platform security is my responsibility as well. Nothing goes live without a review.",
  },
];

export type SkillGroup = {
  id: string;
  name: string;
  note: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "ai",
    name: "AI solutions",
    note: "A big part of my work now. I take it from the first prompt to the evaluation that tells me if it really works.",
    items: [
      "LLM orchestration",
      "Agents and tool use",
      "RAG",
      "Prompt engineering",
      "LLM evaluation",
      "MCP servers",
      "Claude and OpenAI APIs",
      "AI coding workflows",
      "AI assessment pipelines",
    ],
  },
  {
    id: "aitools",
    name: "AI models and tools",
    note: "I work with AI every day, hands-on. I run models locally with Ollama and LM Studio, fine-tune them with Unsloth, and use Claude, Codex, Grok and Google AI Studio. I pick whichever fits the job.",
    items: [
      "Claude",
      "Codex",
      "Grok",
      "Google AI Studio",
      "Ollama",
      "LM Studio",
      "Unsloth",
    ],
  },
  {
    id: "ml",
    name: "Machine learning",
    note: "I build and use custom models for different solutions. A ready-made API is not always the right answer.",
    items: [
      "Custom-built models",
      "PyTorch",
      "Hugging Face Transformers",
      "scikit-learn",
      "NumPy and pandas",
    ],
  },
  {
    id: "backend",
    name: "Backend",
    note: "Java and Spring Boot have been my base for many years. For AI work I mostly use Python and FastAPI. When the same code is needed in many places, I build it as a library.",
    items: [
      "Java",
      "Spring Boot",
      "Custom Java libraries",
      "Python",
      "FastAPI",
      "Custom Python libraries",
      "REST APIs",
      "Data pipelines",
    ],
  },
  {
    id: "frontend",
    name: "Frontend",
    note: "I build the screens as well. This site is made with Next.js.",
    items: ["React", "Next.js", "Vite", "TypeScript", "Custom npm libraries"],
  },
  {
    id: "aws",
    name: "Cloud",
    note: "AWS is my main cloud and I have dealt with all kinds of AWS scenarios over the years. I also use Azure and Google Cloud for different use cases.",
    items: [
      "AWS",
      "Azure",
      "Google Cloud",
      "EC2",
      "S3",
      "RDS",
      "Lambda",
      "CloudFront",
      "Bedrock",
      "IAM",
      "VPC",
      "CloudWatch",
    ],
  },
  {
    id: "devops",
    name: "DevOps",
    note: "My DevOps manager runs this day to day. I like releases to be boring. Automate it once and stop worrying about it.",
    items: [
      "Docker",
      "Jenkins CI/CD",
      "Git",
      "Infrastructure as code",
      "Monitoring",
    ],
  },
  {
    id: "security",
    name: "Cybersecurity",
    note: "Our clients are large enterprises, so security checks are part of every release. I do the code reviews and testing myself as well.",
    items: [
      "Application security",
      "Secure code review",
      "OWASP Top 10",
      "VAPT",
      "Platform security",
    ],
  },
  {
    id: "testing",
    name: "Test automation",
    note: "My QA lead runs the team. If a test can be automated, we would rather not do it by hand.",
    items: ["Playwright", "QA automation"],
  },
];

export const priorities = [
  {
    title: "Redefine assessment in the AI era",
    text: "Turning Think Talent's core solutions into AI-native products. A chatbot bolted onto the old flow does not count.",
  },
  {
    title: "AI transformation for enterprise",
    text: "Packaging 15 years of methodology and platform capability into an offer a large company can adopt end to end.",
  },
  {
    title: "Delivery that scales without me",
    text: "Systematising onboarding, execution and QA so the team runs projects end to end. My part becomes strategic, not operational.",
  },
  {
    title: "Thought leadership at AI × Talent",
    text: "Specific, credible insight from someone who has actually built and deployed these systems.",
  },
];
