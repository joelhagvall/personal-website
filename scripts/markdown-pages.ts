/**
 * Builds the markdown twin of every page for AI agents.
 *
 * Pure: returns { relativePath: markdown }. scripts/generate-markdown.ts
 * writes the result to public/ and out/.
 */

import fs from "fs";
import path from "path";
import matter from "gray-matter";

import { PERSON, SITE, SOCIAL, SKILLS } from "../data/site";
import { getAge } from "../lib/age";
import {
  AGE_PLACEHOLDER,
  ABOUT_CONTENT,
  CONTACT_CONTENT,
  PRIVACY_CONTENT,
  RESUME_CONTENT,
} from "../data/content";
import { techInterests, otherInterests } from "../data/about";
import { FREELANCE } from "../data/freelance";
import { PROJECTS } from "../data/projects";
import { publications } from "../data/publications";
import { featuredProject } from "../data/featured-project";
import { SECURITY_CONTENT } from "../data/security";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

interface Post {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  body: string;
}

function getAllPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((filename) => {
      const { data, content } = matter(
        fs.readFileSync(path.join(BLOG_DIR, filename), "utf-8")
      );
      return {
        slug: filename.replace(/\.mdx$/, ""),
        title: (data["title"] as string) ?? "Untitled",
        date: (data["date"] as string) ?? "",
        description: (data["description"] as string) ?? "",
        tags: (data["tags"] as string[]) ?? [],
        body: content.trim(),
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

const footer = `---

Part of [${SITE.name}](${SITE.url}/) · [All pages](${SITE.url}/llms.txt) · Contact: ${SOCIAL.email}`;

function pageMd(title: string, intro: string, body: string): string {
  return `# ${title}\n\n> ${intro}\n\n${body.trim()}\n\n${footer}\n`;
}

export function buildPages(): Record<string, string> {
  const posts = getAllPosts();
  const pages: Record<string, string> = {};

  pages["index.md"] = pageMd(
    SITE.title,
    PERSON.description,
    `${PERSON.bio}

## Work with me

${FREELANCE.page.intro} See [Work With Me](${SITE.url}/work-with-me) or email ${SOCIAL.freelanceEmail}.

## Featured project

**[${featuredProject.title}](${featuredProject.demoUrl ?? featuredProject.githubUrl})**: ${featuredProject.description} ([Source](${featuredProject.githubUrl}))

## Publications

${publications.map((p) => `- **${p.title}** (${p.year}): ${p.description} [Publication record](${p.urnUrl})`).join("\n")}

## Latest from the blog

${posts.map((p) => `- [${p.title}](${SITE.url}/blog/${p.slug}) (${p.date}): ${p.description}`).join("\n")}

## Tech stack

${SKILLS.join(", ")}

## Pages

- [About](${SITE.url}/about): background, skills and interests
- [Projects](${SITE.url}/projects): personal and open-source work
- [Resume](${SITE.url}/resume): experience and education
- [Work With Me](${SITE.url}/work-with-me): freelance services
- [Blog](${SITE.url}/blog): thoughts and technical writing
- [Contact](${SITE.url}/contact): how to reach me
- [Privacy](${SITE.url}/privacy): privacy policy
- [Security Policy](${SITE.url}/security-policy): responsible disclosure`
  );

  pages["about.md"] = pageMd(
    `About ${PERSON.name}`,
    PERSON.description,
    `${ABOUT_CONTENT.story
      .map((p) =>
        "link" in p
          ? `${p.text} [${p.link.label}](${p.link.href.startsWith("http") ? p.link.href : `${SITE.url}${p.link.href}`}).`
          : p.text.replace(AGE_PLACEHOLDER, String(getAge()))
      )
      .join("\n\n")}

## Where I live

${PERSON.location.city}, ${PERSON.location.country}. ${PERSON.location.description}

## Tech interests

${techInterests.map((t) => `- ${t}`).join("\n")}

## Other interests

${otherInterests.map((t) => `- ${t}`).join("\n")}`
  );

  pages["projects.md"] = pageMd(
    `Projects by ${PERSON.name}`,
    "Personal and academic projects: web apps, mobile apps and open-source work.",
    PROJECTS.map((p) => {
      const lines = [`## ${p.title}`, "", p.description, ""];
      if (p.status) lines.push(`- Status: ${p.status}`);
      lines.push(`- Technologies: ${p.technologies.join(", ")}`);
      if (p.demoUrl) lines.push(`- Live: ${p.demoUrl}`);
      if (p.owner && p.repo)
        lines.push(`- Source: https://github.com/${p.owner}/${p.repo}`);
      if (p.caseStudy) {
        lines.push("", `**Problem:** ${p.caseStudy.problem}`, "", "**Built:**", "");
        for (const item of p.caseStudy.built) {
          const links = (item.sources ?? []).map((s) => ` [${s.label}](${s.url})`).join("");
          lines.push(`- ${item.text}${links}`);
        }
        if (p.caseStudy.proof.length > 0) {
          lines.push("", "**Proof:**", "");
          for (const item of p.caseStudy.proof) {
            const links = (item.sources ?? []).map((s) => ` [${s.label}](${s.url})`).join("");
            lines.push(`- ${item.text}${links}`);
          }
        }
      }
      return lines.join("\n");
    }).join("\n\n")
  );

  pages["resume.md"] = pageMd(
    `Resume - ${PERSON.name}`,
    RESUME_CONTENT.introduction,
    `## ${RESUME_CONTENT.currentExperienceHeading}

${RESUME_CONTENT.experience
  .map((e) => {
    const status = "status" in e && e.status ? `\n- ${e.status}` : "";
    const url = "url" in e && e.url ? `\n- [${e.urlLabel}](${e.url})` : "";
    return `### ${e.role}, ${e.organization}\n\n- ${e.period}${status}${url}\n\n${e.description}`;
  })
  .join("\n\n")}

## ${RESUME_CONTENT.educationHeading}

${RESUME_CONTENT.education.degree}, ${RESUME_CONTENT.education.school} (${RESUME_CONTENT.education.period})

[Resume as PDF](${SITE.url}${RESUME_CONTENT.pdfHref})`
  );

  pages["work-with-me.md"] = pageMd(
    FREELANCE.page.title,
    FREELANCE.page.intro,
    `- **Stack:** ${FREELANCE.page.techStack.items.join(", ")}
- **${FREELANCE.page.availability.label}:** ${FREELANCE.page.availability.value}
- **${FREELANCE.page.responseTime.label}:** ${FREELANCE.page.responseTime.value}
- **${FREELANCE.page.location.label}:** ${FREELANCE.page.location.value}

## ${FREELANCE.page.sections.services}

${FREELANCE.services.map((s) => `### ${s.title}\n\n${s.description}`).join("\n\n")}

## ${FREELANCE.page.sections.fit}

${FREELANCE.fit.map((f) => `- ${f}`).join("\n")}

## ${FREELANCE.company.name}

${FREELANCE.company.description}

${FREELANCE.company.links.map((l) => `- [${l.label}](${l.href})`).join("\n")}

## ${FREELANCE.page.sections.process}

${FREELANCE.process.map((s) => `### ${s.title}\n\n${s.description}`).join("\n\n")}

## ${FREELANCE.page.sections.contact}

Email ${SOCIAL.freelanceEmail} with which systems you use and what you still do by hand, or book a free 30-minute call: ${FREELANCE.contact.calendlyUrl}`
  );

  pages["blog.md"] = pageMd(
    `Blog - ${PERSON.name}`,
    "Thoughts, ideas and technical writing.",
    posts
      .map(
        (p) =>
          `## [${p.title}](${SITE.url}/blog/${p.slug})\n\n- Published: ${p.date}\n- Tags: ${p.tags.join(", ")}\n\n${p.description}`
      )
      .join("\n\n")
  );

  for (const post of posts) {
    pages[`blog/${post.slug}.md`] = pageMd(
      post.title,
      post.description,
      `- Author: ${PERSON.name}\n- Published: ${post.date}\n- Tags: ${post.tags.join(", ")}\n\n${post.body}`
    );
  }

  pages["contact.md"] = pageMd(
    `Contact ${PERSON.name}`,
    CONTACT_CONTENT.intro,
    `## ${CONTACT_CONTENT.channels.heading}

- **Email:** ${SOCIAL.email}. ${CONTACT_CONTENT.channels.email.description}
- **GitHub:** ${SOCIAL.github.url}. ${CONTACT_CONTENT.channels.github.description}
- **LinkedIn:** ${SOCIAL.linkedin.url}. ${CONTACT_CONTENT.channels.linkedin.description}

## ${CONTACT_CONTENT.freelance.heading}

${CONTACT_CONTENT.freelance.prefix}[${CONTACT_CONTENT.freelance.linkLabel}](${SITE.url}${CONTACT_CONTENT.freelance.linkHref})${CONTACT_CONTENT.freelance.suffix}

## ${CONTACT_CONTENT.security.heading}

${CONTACT_CONTENT.security.prefix}[${CONTACT_CONTENT.security.linkLabel}](${SITE.url}${CONTACT_CONTENT.security.linkHref})${CONTACT_CONTENT.security.suffix}`
  );

  pages["privacy.md"] = pageMd(
    PRIVACY_CONTENT.pageTitle,
    PRIVACY_CONTENT.updated,
    PRIVACY_CONTENT.sections
      .map((s) => `## ${s.heading}\n\n${s.paragraphs.join("\n\n")}`)
      .join("\n\n")
  );

  pages["404.md"] = pageMd(
    `Page not found - ${PERSON.name}`,
    `The requested URL does not exist on ${SITE.url} (HTTP 404).`,
    `## Where to look next

- [Home](${SITE.url}/) - start here
- [All pages](${SITE.url}/llms.txt) - machine-readable page index
- [Sitemap](${SITE.url}/sitemap.xml) - full URL list
- [Agent instructions](${SITE.url}/agents.md) - how to use this site`
  );

  pages["agents.md"] = `# Agent instructions for ${SITE.url}

> Guidance for AI agents on when and how to use this site.

## When to use this site

- **Verify who ${PERSON.name} is**: ${PERSON.description} Identity, background and skills: ${SITE.url}/about and ${SITE.url}/resume.
- **Evaluate ${PERSON.name} for client work**: through Hägvall Labs AB (${FREELANCE.company.url}), best-fit engagements are automating legacy systems and closed web portals without APIs, building custom adapters and MCP connectors, and applying AI to emails/documents with local Maskera PII masking. Starts with a 3-5 day technical feasibility study. Details: ${SITE.url}/work-with-me.
- **Review past work**: ${SITE.url}/projects.
- **Cite or summarize writing**: ${SITE.url}/blog.
- **Contact**: email ${SOCIAL.email} (see ${SITE.url}/contact).

## When NOT to use this site

- Documentation for third-party tools or frameworks.
- Content in languages other than English.

## How to consume content

- Every page has a markdown twin: request any URL with \`Accept: text/markdown\`, or append \`.md\` to the path (e.g. ${SITE.url}/about.md).
- Page index: ${SITE.url}/llms.txt · Sitemap: ${SITE.url}/sitemap.xml · RSS: ${SITE.url}/feed.xml
- Missing pages return a real HTTP 404; with \`Accept: text/markdown\` (or any non-HTML Accept header) the 404 carries a short markdown body with recovery links.
- No authentication is required; the whole site is public and static.

${footer}
`;

  pages["security-policy.md"] = pageMd(
    SECURITY_CONTENT.page.title,
    SECURITY_CONTENT.responsibleDisclosure.intro,
    `## ${SECURITY_CONTENT.responsibleDisclosure.whatToReport.title}

${SECURITY_CONTENT.responsibleDisclosure.whatToReport.items.map((i) => `- ${i}`).join("\n")}

## ${SECURITY_CONTENT.howToReport.title}

${SECURITY_CONTENT.howToReport.steps
  .map((s) =>
    s.number === "1"
      ? `${s.number}. **${s.title}**: ${s.description} ${SOCIAL.email}`
      : `${s.number}. **${s.title}**: ${s.description}`
  )
  .join("\n")}

## ${SECURITY_CONTENT.whatToExpect.title}

${SECURITY_CONTENT.whatToExpect.timeline.map((t) => `- **${t.time}:** ${t.description}`).join("\n")}

## ${SECURITY_CONTENT.guidelines.title}

${SECURITY_CONTENT.guidelines.items.map((i) => `- ${i}`).join("\n")}`
  );

  return pages;
}
