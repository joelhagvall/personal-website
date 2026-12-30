import { FREELANCE } from "@/data/freelance";
import { publications } from "@/data/publications";
import { PERSON, SITE, SOCIAL } from "@/data/site";
import {
  MAC_USE_URL,
  MASKERA_URL,
  ORGANIZATION_ID,
  PERSON_ID,
  RUNDVY_URL,
  blogPostingJsonLd,
  countMarkdownWords,
  createBreadcrumbsJsonLd,
  createProjectJsonLd,
  createProjectsCollectionJsonLd,
  createScholarlyArticleJsonLd,
  personJsonLd,
  profilePageJsonLd,
  resumePageJsonLd,
  createFaqPageJsonLd,
  freelanceServiceJsonLd,
  safeJsonLd,
} from "./seo";

describe("freelanceServiceJsonLd", () => {
  it("describes the freelance offering as a Service provided by the site's Person", () => {
    expect(freelanceServiceJsonLd).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Service",
      name: `${PERSON.name} Work With Me`,
      description: FREELANCE.metadata.description,
      url: `${SITE.url}/work-with-me`,
      provider: { "@id": PERSON_ID },
    });

    expect(freelanceServiceJsonLd.hasOfferCatalog.itemListElement).toHaveLength(
      FREELANCE.services.length
    );
    expect(
      freelanceServiceJsonLd.hasOfferCatalog.itemListElement.map(
        (item) => item.itemOffered.name
      )
    ).toEqual(FREELANCE.services.map((service) => service.title));
  });
});

describe("createFaqPageJsonLd", () => {
  it("maps FAQ items to schema.org questions and answers", () => {
    const result = createFaqPageJsonLd([
      {
        question: "What do you build?",
        answer: "Web products and product features.",
      },
      {
        question: "How do you work?",
        answer: "Short feedback loops with AI-assisted execution.",
      },
    ]);

    expect(result).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What do you build?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Web products and product features.",
          },
        },
        {
          "@type": "Question",
          name: "How do you work?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Short feedback loops with AI-assisted execution.",
          },
        },
      ],
    });
  });
});

describe("createBreadcrumbsJsonLd", () => {
  it("assigns breadcrumb positions in order", () => {
    const result = createBreadcrumbsJsonLd([
      { name: "Home", url: SITE.url },
      { name: "Work with me", url: `${SITE.url}/work-with-me` },
    ]);

    expect(result).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE.url,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Work with me",
          item: `${SITE.url}/work-with-me`,
        },
      ],
    });
  });
});

describe("Person entity", () => {
  it("is one linked entity across the sitewide block, profile page, and resume page", () => {
    expect(personJsonLd["@id"]).toBe(PERSON_ID);
    expect(profilePageJsonLd.mainEntity["@id"]).toBe(PERSON_ID);
    expect(resumePageJsonLd.mainEntity["@id"]).toBe(PERSON_ID);
    expect(personJsonLd.email).toBe(`mailto:${SOCIAL.email}`);
    expect(personJsonLd.address.addressCountry).toBe("SE");
    expect(personJsonLd.sameAs).toContain(FREELANCE.company.url);
    expect(personJsonLd.sameAs).toContain(MASKERA_URL);
    expect(personJsonLd.sameAs).toContain(RUNDVY_URL);
    expect(personJsonLd.sameAs).toContain(MAC_USE_URL);
    expect(personJsonLd.worksFor).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ "@id": ORGANIZATION_ID, url: FREELANCE.company.url }),
      ])
    );
    expect(personJsonLd.knowsLanguage).toEqual(["en", "sv"]);
    expect(personJsonLd.knowsAbout).toContain("Model Context Protocol (MCP)");
  });
});

describe("blogPostingJsonLd", () => {
  const post = {
    slug: "example",
    title: "Example",
    description: "An example post.",
    date: "2026-08-17",
    tags: ["ai", "automation"],
  };

  it("falls back to the publish date when the post was never updated", () => {
    expect(blogPostingJsonLd(post).dateModified).toBe("2026-08-17");
  });

  it("uses the updated date, computes wordCount and timeRequired, and links the author", () => {
    const body = Array.from({ length: 440 }, () => "word").join(" ");
    const result = blogPostingJsonLd({ ...post, updated: "2026-08-22", content: body });
    expect(result.dateModified).toBe("2026-08-22");
    expect(result.author["@id"]).toBe(PERSON_ID);
    expect(result.wordCount).toBe(440);
    expect(result.timeRequired).toBe("PT2M");
    expect(result.articleSection).toBe("ai");
    expect(result.about).toEqual([
      { "@type": "Thing", name: "ai" },
      { "@type": "Thing", name: "automation" },
    ]);
    expect(countMarkdownWords("```ts\nconst x = 1;\n```\nHello [world](https://example.com)")).toBe(2);
  });
});

describe("createScholarlyArticleJsonLd & createProjectsCollectionJsonLd", () => {
  it("models the published bachelor thesis as a ScholarlyArticle linked to the Person", () => {
    const pub = publications[0]!;
    const schema = createScholarlyArticleJsonLd(pub);
    expect(schema).toMatchObject({
      "@type": "ScholarlyArticle",
      headline: pub.title,
      identifier: pub.urn,
      sameAs: pub.urnUrl,
      datePublished: String(pub.year),
      author: { "@id": PERSON_ID },
      encoding: {
        "@type": "MediaObject",
        encodingFormat: "application/pdf",
      },
    });
  });

  it("wraps projects in a CollectionPage ItemList", () => {
    const schema = createProjectsCollectionJsonLd([
      { name: "Maskera", url: MASKERA_URL },
    ]);
    expect(schema["@type"]).toBe("CollectionPage");
    expect(schema.mainEntity.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Maskera", url: MASKERA_URL },
    ]);
  });
});

describe("createProjectJsonLd", () => {
  it("marks projects with a public repo as source code with real languages only", () => {
    const result = createProjectJsonLd({
      name: "Maskera",
      description: "Local PII redaction.",
      technologies: ["TypeScript", "ONNX", "PyTorch"],
      githubUrl: "https://github.com/joelhagvall/maskera",
      demoUrl: "https://maskera.dev/en",
    });
    expect(result).toMatchObject({
      "@type": "SoftwareSourceCode",
      url: "https://maskera.dev/en",
      codeRepository: "https://github.com/joelhagvall/maskera",
      programmingLanguage: ["TypeScript"],
    });
  });

  it("does not claim a code repository for closed projects", () => {
    const result = createProjectJsonLd({
      name: "ResiliaAI",
      description: "Pre-launch platform.",
      technologies: ["React", "RAG"],
    });
    expect(result["@type"]).toBe("CreativeWork");
    expect(result).not.toHaveProperty("codeRepository");
    expect(result.url).toBe(`${SITE.url}/projects`);
  });
});

describe("safeJsonLd", () => {
  it("escapes script-closing sequences and line separators while remaining valid JSON", () => {
    const payload = {
      name: '</script><script>alert("xss")</script> & \u2028\u2029',
    };
    const serialized = safeJsonLd(payload);
    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    expect(serialized).not.toContain("&");
    expect(serialized).not.toContain("\u2028");
    expect(serialized).not.toContain("\u2029");
    expect(JSON.parse(serialized)).toEqual(payload);
  });
});
