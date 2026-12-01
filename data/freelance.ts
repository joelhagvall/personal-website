import { PERSON, SITE, SOCIAL } from "./site";

export const FREELANCE = {
  heroBadge: "Available via Hägvall Labs AB",
  primaryCta: {
    label: "Work with me",
    href: "/work-with-me",
  },
  secondaryCta: {
    label: "See projects",
    href: "/projects",
  },
  homeCard: {
    heading: "Work with me",
    description:
      "Through Hägvall Labs AB, I connect legacy systems and closed portals without ready-made APIs, remove manual workflows and build privacy-first AI integrations.",
    serviceHighlights: [
      "Custom adapters & MCP for systems without an API",
      "AI on emails & docs, with local Maskera PII masking",
      "Start with a 3-5 day technical feasibility study",
    ],
    primaryCta: {
      label: "See how I work",
      href: "/work-with-me",
    },
    secondaryCta: {
      label: "Tell me about your systems",
      href: `mailto:${SOCIAL.freelanceEmail}?subject=${encodeURIComponent("Automation & integration inquiry")}`,
    },
  },
  company: {
    name: "Hägvall Labs AB",
    url: "https://hagvall-labs.com/en",
    label: "Full company details on hagvall-labs.com",
    description:
      "All client engagements run through my one-person Swedish company, Hägvall Labs AB. Read the deeper guides on connecting systems without an API and MCP integrations there.",
    links: [
      {
        label: "Hägvall Labs AB",
        href: "https://hagvall-labs.com/en",
      },
      {
        label: "Systems without an API",
        href: "https://hagvall-labs.com/en/systems-without-api",
      },
      {
        label: "MCP for business systems",
        href: "https://hagvall-labs.com/en/mcp-integration",
      },
    ],
  },
  page: {
    title: "Automation for systems without ready-made integrations.",
    intro:
      "Through Hägvall Labs AB, I connect legacy business systems, closed customer portals and modern tools, automate manual copy-paste steps, and use AI where emails and documents need interpreting.",
    techStack: {
      label: "Stack",
      items: ["TypeScript", "Python", "React", "Next.js", "PostgreSQL", "MCP", "Maskera"],
    },
    availability: {
      label: "Who you work with",
      value: "Directly with me through Hägvall Labs AB: I take the call, investigate the systems and build the solution.",
    },
    responseTime: {
      label: "First step",
      value: "Free initial call, followed by a fixed-price technical feasibility study in 3-5 business days.",
    },
    location: {
      label: "Security & GDPR",
      value: "Permissions, data handling and approval steps agreed up front, with Maskera locally before AI calls when needed.",
    },
    sections: {
      services: "What I build",
      fit: "How it holds up in production",
      work: "Proof",
      process: "From first call to production",
      contact: "Tell me about your systems",
    },
    primaryContactCta: "Book 30 min",
    secondaryCompanyCta: "Visit hagvall-labs.com",
  },
  services: [
    {
      icon: "plug",
      title: "Custom Integrations & Adapters",
      description:
        "Connect legacy business systems, closed portals and modern tools through available interfaces, exports or custom adapters where no connector exists.",
    },
    {
      icon: "search",
      title: "Reverse Engineering & Web Automation",
      description:
        "When documentation or an API is missing, analyze web interfaces and network traffic within agreed access and turn manual portal steps into reliable code.",
    },
    {
      icon: "bot",
      title: "MCP Connectors & AI Workflows",
      description:
        "Expose internal systems safely to AI assistants via MCP, and use AI where emails, PDFs and free text need interpreting, backed by explicit rules.",
    },
    {
      icon: "shield",
      title: "Privacy-First AI & Product Delivery",
      description:
        "Place Maskera locally in front of LLM calls when personal data is involved, or ship focused full-stack TypeScript and React features with tests and handover.",
    },
  ],
  fit: [
    "A written feasibility assessment in 3-5 business days before committing to a full build: access, technical path, risks and maintenance needs.",
    "Explicit rules govern checks and updates; uncertain AI output goes to a person for review.",
    "Logs, validation and automated checks catch broken or changed interfaces early.",
    "Clean documentation and handover so another engineer can take over, or ongoing maintenance if you prefer.",
  ],
  selectedProjectTitles: ["Maskera", "Jarvis Panel", "ResiliaAI"],
  process: [
    {
      title: "1. Feasibility study (3-5 days)",
      description:
        "Start with a free call. If it looks like a fit, a fixed-price feasibility study gives you a written assessment of access, risks and maintenance.",
    },
    {
      title: "2. Focused pilot",
      description:
        "If the study shows a practical way forward, I build and test a scoped pilot against real workflows and measurable goals. Or you can stop and keep the report.",
    },
    {
      title: "3. Production & handover",
      description:
        "After evaluating the pilot, put the integration into operation with logs, checks, full documentation and an optional maintenance plan.",
    },
  ],
  contact: {
    email: SOCIAL.freelanceEmail,
    calendlyUrl: "https://calendly.com/joel-hagvall/30min",
    title: "Tell me about your systems.",
    bookingLabel: "Book 30 min",
    bookingDescription:
      "Tell me which systems you use, what you still do by hand and how often the task comes up. Book a free 30-minute call or email me directly.",
    backupLabel: "or email:",
    copiedLabel: "Copied",
    copyFailedLabel: "Copy failed",
    emailCtaLabel: "Email directly",
    copyEmailLabel: "Copy email",
  },
  metadata: {
    title: `Work with me - ${PERSON.name}`,
    description:
      "Automation for legacy systems and closed portals without APIs, custom MCP connectors, and privacy-first AI workflows through Hägvall Labs AB.",
    canonical: `${SITE.url}/work-with-me`,
  },
} as const;
