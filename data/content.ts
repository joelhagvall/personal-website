/**
 * Centralized UI text and labels
 * All user-facing text in one place for easy maintenance
 */

import { PERSON, SOCIAL } from "./site";
import messages from "@/messages/en.json";

// Replaced with the live age where the story is rendered (see components/Age.tsx)
export const AGE_PLACEHOLDER = "{age}";

// ============================================
// Navigation & Common Labels
// ============================================
export const LABELS = {
  // Navigation
  home: "Home",
  about: "About",
  aboutMe: "About Me",
  workWithMe: "Work with me",
  projects: "Projects",
  resume: "Resume",

  // Common actions
  sourceCode: "Source Code",
  viewPdf: "View PDF",
  moreProjects: "More Projects",
  liveDemo: "Live Demo",
  npmPackage: "npm Package",
  huggingFaceModel: "Hugging Face Model",
  publication: "Publication",
  linkedinPost: "LinkedIn Post",
  continue: "Continue",
  copyToClipboard: "Copy to clipboard",
  copied: "Copied!",
  copyFailed: "Copy failed",

  // Section headers
  introduction: "Introduction",
  featuredProject: "Featured Project",
  featuredBlog: "Featured Post",
  techStack: "Tech Stack",
  publications: "Publications",
  securityPolicy: "Security Policy",

  // Blog
  readPost: "Read Post",
  allPosts: "All Posts",

  // Accessibility
  githubProfile: "GitHub profile",
  linkedinProfile: "LinkedIn profile",
  email: "Email",
} as const;

// ============================================
// Page Content
// ============================================
export const HOME_CONTENT = {
  introduction: {
    heading: LABELS.introduction,
    text: "I automate everything possible and build privacy-first AI products. Get the full story on the",
    linkText: LABELS.aboutMe,
    linkSuffix: "page.",
  },
  featuredProject: {
    heading: LABELS.featuredProject,
  },
  techStack: {
    heading: LABELS.techStack,
  },
  publications: {
    heading: LABELS.publications,
    urnLabel: "URN:",
  },
  featuredBlog: {
    heading: LABELS.featuredBlog,
  },
  githubActivity: {
    heading: "GitHub Activity",
    totalSuffix: "contributions in the last year",
    viewProfile: "View profile",
    swipeHint: "Swipe to explore",
    unavailable: "Live contribution data is unavailable right now.",
    legendLess: "Less",
    legendMore: "More",
  },
} as const;

export const ABOUT_CONTENT = {
  pageTitle: LABELS.aboutMe,
  sections: {
    whoIAm: "Who I Am",
    whereILive: "Where I Live",
    myInterests: "My Interests",
  },
  story: [
    {
      text: `I'm ${PERSON.name}, ${AGE_PLACEHOLDER} years old, born and raised in Stockholm. I've always liked figuring out how things work. These days that means workflows, systems and products. I studied Computer and Systems Sciences at Stockholm University and now build microservices, tooling and automated workflows at Scania.`,
    },
    {
      text: "My way of working is simple: find every blocker and remove it. Most of a normal workday isn't hard problems, it's glue between systems, so I automate everything possible. At work, in my own projects, and for clients. I wrote more about that in",
      link: { label: "Automate Everything Possible", href: "/blog/automate-everything" },
    },
    {
      text: "I also care a lot about privacy. Automating with AI means sending data somewhere, and a lot of that data should never leave your machine. That's why I built Maskera, which redacts Swedish personal data locally across npm packages, a local MCP server and a browser extension at",
      link: { label: "maskera.dev", href: "https://maskera.dev/en" },
    },
    {
      text: "Next to my full-time job I'm the sole engineer at ResiliaAI, a pre-launch venture, and I build Maskera and take on client automation and AI SaaS work through my company",
      link: { label: "Hägvall Labs AB", href: "https://hagvall-labs.com/en" },
    },
    {
      text: "Through Hägvall Labs AB I also build Rundvy, interactive browser-native 3D property and venue tours for hotels, cabins, saunas and new real-estate developments at",
      link: { label: "rundvy.com", href: "https://rundvy.com/en/" },
    },
    {
      text: "I also built mac-use, an open-source set of native C, Objective-C, and Swift CLIs plus a 738-token MCP server for sub-millisecond macOS browser and app automation with zero focus steals, at",
      link: { label: "github.com/joelhagvall/mac-use", href: "https://github.com/joelhagvall/mac-use" },
    },
    {
      text: "I think the next few years belong to builders. People who can talk to the customer, design the flow, write the code, ship it and fix it. That's what I'm going for.",
    },
  ],
  interests: {
    techIntro: "For as long as I can remember, I've always been interested in technology. Today I'm also drawn to tech that makes a difference:",
    buildingIntro: "Thinking of new software ideas, iterating on them and actually building them. Open sourced on my",
    githubLink: "GitHub",
    githubSuffix: "profile.",
    otherIntro: "I'm also interested in other things, like:",
  },
  media: {
    description: "Books, films and records I keep coming back to.",
  },
} as const;

export const PROJECTS_CONTENT = messages.projects;

export const RESUME_CONTENT = {
  pageTitle: LABELS.resume,
  introduction:
    "Software Engineer working across enterprise systems, developer tooling, workflow automation, AI products and local-first privacy technology.",
  currentExperienceHeading: "Current Experience",
  experience: [
    {
      role: "Software Developer",
      organization: "Scania",
      period: "Sep 2024 - Present",
      description:
        "Building and maintaining internal .NET/C# microservices, TypeScript/React tooling, integrations and automated workflows.",
    },
    {
      role: "Founder & Maintainer",
      organization: "Maskera (Hägvall Labs AB)",
      period: "Jun 2026 - Present",
      status: "Live · Open source & browser extension",
      url: "https://maskera.dev/en",
      urlLabel: "maskera.dev",
      description:
        "Building local Swedish PII redaction through Hägvall Labs AB: open-source npm packages, a 68 MB on-device NER model, a local MCP server and CLI for documents and prompts, and a browser extension (Maskera Pro and Team) for ChatGPT, Claude, Gemini and Copilot. Backed by a 100% synthetic SHA-256-attested training pipeline, a 4-tier locked holdout harness (up to 36k virgin blind texts), 270+ logged experiments and CI-enforced benchmark contracts.",
    },
    {
      role: "Creator & Maintainer",
      organization: "mac-use",
      period: "Dec 2026 - Present",
      status: "Live · Open source · MIT",
      url: "https://github.com/joelhagvall/mac-use",
      urlLabel: "github.com/joelhagvall/mac-use",
      description:
        "Built native C, Objective-C, and Swift CLIs plus a 738-token stdio MCP server for background Safari, sub-millisecond Chrome CDP (0.46 ms React snapshots), and macOS Accessibility automation with built-in submit guards. Passed 78/78 same-Mac mac-agent-bench trials with 0 focus switches and 0 cursor moves.",
    },
    {
      role: "Founder & Builder",
      organization: "Rundvy (Hägvall Labs AB)",
      period: "Dec 2026 - Present",
      status: "Live · Commercial product",
      url: "https://rundvy.com/en/",
      urlLabel: "rundvy.com",
      description:
        "Building interactive browser-native 3D property and venue tours (Three.js / WebGL) for boutique hotels, cabin resorts, modular sauna builders and new real-estate developments, embedded with poster-first loading and zero visitor cookies.",
    },
    {
      role: "Sole Software Engineer",
      organization: "ResiliaAI",
      period: "2025 - Present",
      status: "Part-time, pre-launch venture",
      description:
        "Building the pre-launch platform in a three-person team alongside full-time work at Scania.",
    },
  ],
  educationHeading: "Education",
  education: {
    degree: "B.Sc. in Computer and Systems Sciences",
    school: "Stockholm University",
    period: "2021 - 2024 · 180 ECTS",
  },
  pdfHref: "/media/resume.pdf",
  pdfLabel: LABELS.viewPdf,
  pdfAriaLabel: "View PDF of Joel Hägvall's resume",
} as const;

// ============================================
// Contact page
// ============================================
export const CONTACT_CONTENT = {
  pageTitle: "Contact",
  intro: `The fastest way to reach me is email. I'm based in ${PERSON.location.city}, ${PERSON.location.country} (CET/CEST), and I usually reply within one or two business days.`,
  channels: {
    heading: "Channels",
    email: {
      label: "Email",
      value: SOCIAL.email,
      description:
        "Best for project inquiries, collaboration and anything that needs a real answer. Include a short description of what you're building and I'll get back to you.",
    },
    github: {
      label: "GitHub",
      value: SOCIAL.github.url,
      description:
        "For issues, pull requests and discussions about my open-source projects.",
    },
    linkedin: {
      label: "LinkedIn",
      value: SOCIAL.linkedin.url,
      description: "For professional networking and recruiter contact.",
    },
  },
  freelance: {
    heading: "Want to automate a system or workflow?",
    prefix: "Have a look at the ",
    linkLabel: "Work with me",
    suffix:
      " page first. It explains how I connect legacy systems and closed portals through Hägvall Labs AB, starting with a 3-5 day technical feasibility study.",
    linkHref: "/work-with-me",
  },
  security: {
    heading: "Reporting a security issue?",
    prefix: "Please follow the responsible disclosure guidelines in the ",
    linkLabel: "security policy",
    suffix: ".",
    linkHref: "/security-policy",
  },
} as const;

// ============================================
// Privacy page
// ============================================
export const PRIVACY_CONTENT = {
  pageTitle: "Privacy Policy",
  updated: "Last updated: December 2026",
  sections: [
    {
      heading: "What is collected",
      paragraphs: [
        "The site runs no client-side analytics scripts and sets no cookies. Cloudflare provides aggregate, server-side request metrics (such as request counts, status codes and country-level traffic) without tracking individual visitors or storing personally identifiable information.",
      ],
    },
    {
      heading: "What is never collected",
      paragraphs: [
        "There are no accounts, no forms that store your data, no advertising trackers, no third-party marketing pixels and no cross-site tracking cookies. The site does not sell, share or monetize visitor data in any way. If you email me, your message stays in my inbox and is used only to reply to you.",
      ],
    },
    {
      heading: "Third-party services",
      paragraphs: [
        "The site is hosted on Cloudflare Workers, which processes standard network request metadata (IP address, user agent) to route traffic, serve content and prevent abuse, per Cloudflare's privacy policy. Fonts are self-hosted. The GitHub contribution graph on the homepage fetches public data from a GitHub contributions API.",
      ],
    },
    {
      heading: "Your rights and contact",
      paragraphs: [
        `Since the site stores no personal data about visitors, there is nothing to request, correct or delete. If you have any questions about this policy, email ${SOCIAL.email}.`,
      ],
    },
  ],
} as const;

// ============================================
// Footer
// ============================================
export const FOOTER_CONTENT = {
  name: PERSON.name,
  tagline: `Software Engineer based in ${PERSON.location.city}, ${PERSON.location.country}.`,
  copyright: (year: number) => `© ${year}`,
  contact: "Contact",
  privacy: "Privacy",
  securityPolicy: LABELS.securityPolicy,
  viewSource: "View source",
  sourceUrl: "https://github.com/joelhagvall/personal-website",
} as const;

// ============================================
// Social Links / Email Popover
// ============================================
export const EMAIL_POPOVER = {
  openMailTitle: "Open Mail App?",
  emailLabel: "Email",
} as const;
