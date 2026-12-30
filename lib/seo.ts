/**
 * SEO JSON-LD schemas
 * Uses centralized data from data/site.ts
 */

import { FREELANCE } from "@/data/freelance";
import type { Publication } from "@/data/publications";
import { OG_IMAGE, PERSON, SITE, SOCIAL, SKILLS } from "@/data/site";

export const PERSON_ID = `${SITE.url}/#person`;
export const WEBSITE_ID = `${SITE.url}/#website`;
export const ORGANIZATION_ID = "https://hagvall-labs.com/#organization";
export const MASKERA_URL = "https://maskera.dev/en";
export const RUNDVY_URL = "https://rundvy.com/en/";
export const MAC_USE_URL = "https://github.com/joelhagvall/mac-use";

/**
 * Serializes a JSON-LD object safely for embedding inside <script type="application/ld+json">.
 * Escapes HTML-significant characters and JS line separators so embedded values
 * cannot break out of the script tag.
 */
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

const EXTRA_KNOWS_ABOUT = [
  "Workflow Automation",
  "AI Agents",
  "Model Context Protocol (MCP)",
  "PII Redaction",
  "Cloudflare Workers",
  "System Integrations",
] as const;

const personRef = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: PERSON.name,
  url: SITE.url,
} as const;

const personEntity = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: PERSON.name,
  alternateName: PERSON.alternateName,
  description: PERSON.description,
  jobTitle: PERSON.jobTitle,
  url: SITE.url,
  mainEntityOfPage: `${SITE.url}/about`,
  image: `${SITE.url}${PERSON.avatar}`,
  email: `mailto:${SOCIAL.email}`,
  nationality: {
    "@type": "Country",
    name: PERSON.location.country,
  },
  knowsLanguage: ["en", "sv"],
  sameAs: [
    SOCIAL.linkedin.url,
    SOCIAL.github.url,
    SOCIAL.huggingface.url,
    FREELANCE.company.url,
    MASKERA_URL,
    RUNDVY_URL,
    MAC_USE_URL,
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: PERSON.location.city,
    addressCountry: PERSON.location.countryCode,
  },
  worksFor: [
    {
      "@type": "Organization",
      name: PERSON.employer,
      url: "https://www.scania.com",
    },
    {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: FREELANCE.company.name,
      url: FREELANCE.company.url,
    },
  ],
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: PERSON.almaMater,
    url: "https://www.su.se/english/",
  },
  knowsAbout: [...SKILLS, ...EXTRA_KNOWS_ABOUT],
} as const;

export const personJsonLd = {
  "@context": "https://schema.org",
  ...personEntity,
} as const;

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE.url}/`,
  name: SITE.name,
  alternateName: [PERSON.alternateName, "joelhagvall.com"],
  description: PERSON.description,
  publisher: personRef,
  inLanguage: SITE.language,
} as const;

export const profilePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE.url}/about`,
  isPartOf: { "@id": WEBSITE_ID },
  mainEntity: personEntity,
} as const;

export const resumePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: `Resume - ${PERSON.name}`,
  url: `${SITE.url}/resume`,
  isPartOf: { "@id": WEBSITE_ID },
  mainEntity: personEntity,
} as const;

export const contactPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  url: `${SITE.url}/contact`,
  isPartOf: { "@id": WEBSITE_ID },
  mainEntity: personRef,
} as const;

export const freelanceServiceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: `${PERSON.name} Work With Me`,
  serviceType: "Software engineering",
  description: FREELANCE.metadata.description,
  url: `${SITE.url}/work-with-me`,
  areaServed: "Worldwide",
  provider: personRef,
  availableChannel: {
    "@type": "ServiceChannel",
    serviceUrl: `${SITE.url}/work-with-me`,
    availableLanguage: ["English", "Swedish"],
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Client work services",
    itemListElement: FREELANCE.services.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.description,
      },
    })),
  },
} as const;

export function createFaqPageJsonLd(
  items: readonly { question: string; answer: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

// Breadcrumbs schema generator
export function createBreadcrumbsJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// Actual languages; everything else in a project's stack goes in keywords
const PROGRAMMING_LANGUAGES = new Set([
  "C",
  "Objective-C",
  "TypeScript",
  "JavaScript",
  "Python",
  "Java",
  "Swift",
  "Dart",
  "PHP",
  "C#",
  "SQL",
  "C++",
  "Rust",
]);

// Projects with a public repo are SoftwareSourceCode, the rest CreativeWork
export function createProjectJsonLd(project: {
  name: string;
  description: string;
  technologies: readonly string[];
  githubUrl?: string;
  demoUrl?: string;
}) {
  const programmingLanguage = project.technologies.filter((t) =>
    PROGRAMMING_LANGUAGES.has(t)
  );
  return {
    "@context": "https://schema.org",
    "@type": project.githubUrl ? "SoftwareSourceCode" : "CreativeWork",
    name: project.name,
    description: project.description,
    url: project.demoUrl ?? project.githubUrl ?? `${SITE.url}/projects`,
    ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
    ...(project.githubUrl && programmingLanguage.length > 0
      ? { programmingLanguage }
      : {}),
    keywords: project.technologies.join(", "),
    author: personRef,
  };
}

export function createProjectsCollectionJsonLd(
  projects: readonly { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Projects - ${PERSON.name}`,
    url: `${SITE.url}/projects`,
    isPartOf: { "@id": WEBSITE_ID },
    author: personRef,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.name,
        url: project.url,
      })),
    },
  };
}

export function createScholarlyArticleJsonLd(pub: Publication) {
  const pdfUrl = `${SITE.url}${pub.pdfUrl}`;
  return {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: pub.title,
    abstract: pub.description,
    datePublished: String(pub.year),
    identifier: pub.urn,
    url: pdfUrl,
    sameAs: pub.urnUrl,
    inLanguage: SITE.language,
    author: personRef,
    publisher: {
      "@type": "CollegeOrUniversity",
      name: PERSON.almaMater,
      url: "https://www.su.se/english/",
    },
    encoding: {
      "@type": "MediaObject",
      contentUrl: pdfUrl,
      encodingFormat: "application/pdf",
    },
  };
}

export function countMarkdownWords(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|]/g, " ")
    .trim();
  if (!plain) return 0;
  return plain.split(/\s+/).length;
}

export function blogPostingJsonLd(post: {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  tags: string[];
  content?: string;
}) {
  const url = `${SITE.url}/blog/${post.slug}`;
  const wordCount = post.content ? countMarkdownWords(post.content) : 0;
  const readingMinutes = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 220)) : 0;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    keywords: post.tags,
    ...(post.tags[0] ? { articleSection: post.tags[0] } : {}),
    ...(post.tags.length > 0
      ? {
          about: post.tags.map((tag) => ({
            "@type": "Thing",
            name: tag,
          })),
        }
      : {}),
    ...(wordCount > 0
      ? {
          wordCount,
          timeRequired: `PT${readingMinutes}M`,
        }
      : {}),
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    image: OG_IMAGE.url,
    inLanguage: SITE.language,
    isPartOf: { "@id": WEBSITE_ID },
    author: personRef,
    publisher: personRef,
  };
}

export function blogJsonLd(posts: readonly { slug: string; title: string; date: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${PERSON.name} - Blog`,
    url: `${SITE.url}/blog`,
    isPartOf: { "@id": WEBSITE_ID },
    author: personRef,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: `${SITE.url}/blog/${post.slug}`,
      datePublished: post.date,
    })),
  };
}
