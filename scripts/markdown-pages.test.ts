import fs from "fs";
import path from "path";
import { SITE } from "@/data/site";
import { buildPages } from "./markdown-pages";

describe("buildPages", () => {
  const pages = buildPages();
  const blogSlugs = fs
    .readdirSync(path.join(process.cwd(), "content/blog"))
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));

  it("emits a short markdown 404 page with recovery links", () => {
    const md = pages["404.md"];
    expect(md).toBeDefined();
    expect(md!.length).toBeLessThan(1200);
    expect(md).toMatch(/^# Page not found/);
    expect(md).toContain("(HTTP 404)");
    expect(md).toContain(`](${SITE.url}/)`);
    expect(md).toContain(`](${SITE.url}/llms.txt)`);
    expect(md).toContain(`](${SITE.url}/sitemap.xml)`);
    expect(md).toContain(`](${SITE.url}/agents.md)`);
  });

  it("tells agents how 404s, llms-full.txt, and headers behave in agents.md", () => {
    expect(pages["agents.md"]).toContain("Missing pages return a real HTTP 404");
    expect(pages["agents.md"]).toContain("Accept: text/markdown");
    expect(pages["agents.md"]).toContain(`${SITE.url}/llms-full.txt`);
    expect(pages["agents.md"]).toContain("Content-Signal");
  });

  it("emits all core page twins plus llms.txt and llms-full.txt", () => {
    for (const p of [
      "index.md",
      "about.md",
      "projects.md",
      "blog.md",
      "contact.md",
      "llms.txt",
      "llms-full.txt",
    ]) {
      expect(pages[p]).toMatch(/^# /);
    }
  });

  it("includes every blog post in llms.txt and llms-full.txt so the index never drifts", () => {
    expect(blogSlugs.length).toBeGreaterThan(0);
    for (const slug of blogSlugs) {
      expect(pages["llms.txt"]).toContain(`${SITE.url}/blog/${slug}`);
      expect(pages["llms-full.txt"]).toContain(`<!-- Source: ${SITE.url}/blog/${slug} -->`);
    }
  });

  it("links Maskera and Hägvall Labs AB cleanly without malformed URLs or em/en dashes", () => {
    expect(pages["index.md"]).toContain("https://maskera.dev/en");
    expect(pages["about.md"]).toContain("https://maskera.dev/en");
    expect(pages["about.md"]).toContain("https://hagvall-labs.com/en");
    expect(pages["about.md"]).toContain("https://rundvy.com/en/");
    expect(pages["about.md"]).toContain("https://github.com/joelhagvall/mac-use");
    expect(pages["projects.md"]).toContain("https://rundvy.com/en/");
    expect(pages["projects.md"]).toContain("https://github.com/joelhagvall/mac-use");
    expect(pages["resume.md"]).toContain("https://rundvy.com/en/");
    expect(pages["resume.md"]).toContain("https://github.com/joelhagvall/mac-use");
    expect(pages["llms.txt"]).toContain("https://rundvy.com/en/");
    expect(pages["llms.txt"]).toContain("https://github.com/joelhagvall/mac-use");
    expect(pages["projects.md"]).toContain("https://maskera.dev/en");
    expect(pages["projects.md"]).toContain("https://maskera.dev/en/services");
    expect(pages["projects.md"]).toContain(`${SITE.url}/blog/autonomous-ner-eval-loop`);
    expect(pages["projects.md"]).not.toContain("](/blog/");
    expect(pages["projects.md"]).toContain("https://hagvall-labs.com/en");
    expect(pages["resume.md"]).toContain("https://maskera.dev/en");
    expect(pages["resume.md"]).toContain("Hägvall Labs AB");
    expect(pages["work-with-me.md"]).toContain("https://hagvall-labs.com/en");
    expect(pages["work-with-me.md"]).toContain("https://hagvall-labs.com/en/systems-without-api");
    expect(pages["work-with-me.md"]).toContain("feasibility study");
    expect(pages["work-with-me.md"]).not.toContain("Under $500");

    for (const [name, content] of Object.entries(pages)) {
      expect(content).not.toContain(`${SITE.url}https://`);
      if (!name.startsWith("blog/") && name !== "llms-full.txt") {
        expect(content).not.toMatch(/[\u2013\u2014]/);
      }
    }
  });
});
