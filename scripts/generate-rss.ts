import fs from "fs";
import path from "path";
import matter from "gray-matter";

const SITE_URL = "https://joelhagvall.com";
const BLOG_DIR = path.join(process.cwd(), "content/blog");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const OUT_DIR = path.join(process.cwd(), "out");

interface PostMeta {
  slug: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  body: string;
}

const SAFE_MATTER_OPTIONS = {
  engines: {
    js: () => {
      throw new Error("JavaScript frontmatter engine is disabled");
    },
    javascript: () => {
      throw new Error("JavaScript frontmatter engine is disabled");
    },
  },
};

function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) {
    return [];
  }

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));

  const posts = files.map((filename) => {
    const slug = filename.replace(/\.mdx$/, "");
    const filePath = path.join(BLOG_DIR, filename);
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(fileContent, SAFE_MATTER_OPTIONS);

    return {
      slug,
      title: typeof data["title"] === "string" ? data["title"] : "Untitled",
      date: typeof data["date"] === "string" ? data["date"] : "",
      description: typeof data["description"] === "string" ? data["description"] : "",
      tags: Array.isArray(data["tags"])
        ? data["tags"].filter((t): t is string => typeof t === "string")
        : [],
      body: content.trim(),
    };
  });

  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

// Strip XML 1.0 forbidden C0 control characters (keeping TAB=9, LF=10, CR=13).
function stripInvalidXmlChars(str: string): string {
  let out = "";
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    const forbidden =
      (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d) ||
      code === 0x7f;
    if (!forbidden) out += str[i];
  }
  return out;
}

function escapeXml(str: string): string {
  return stripInvalidXmlChars(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeCdata(str: string): string {
  return stripInvalidXmlChars(str).replace(/]]>/g, "]]]]><![CDATA[>");
}

function generateRssFeed(): string {
  const posts = getAllPosts();
  const lastBuildDate = new Date().toUTCString();

  const items = posts
    .map((post) => {
      const safeSlug = escapeXml(encodeURIComponent(post.slug));
      const categories = post.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join("\n");
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${SITE_URL}/blog/${safeSlug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${safeSlug}</guid>
      <dc:creator>Joel Hägvall</dc:creator>
      <description>${escapeXml(post.description)}</description>
      <content:encoded><![CDATA[${escapeCdata(post.body)}]]></content:encoded>${categories ? `\n${categories}` : ""}
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Joel Hägvall - Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Posts by Joel Hägvall on automation, AI, firmware and building software.</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;
}

function main() {
  const feed = generateRssFeed();
  // public/ is committed; out/ is what this build deploys, since next build
  // has already copied public/ before postbuild runs
  const targets = [PUBLIC_DIR, ...(fs.existsSync(OUT_DIR) ? [OUT_DIR] : [])];

  for (const target of targets) {
    fs.writeFileSync(path.join(target, "feed.xml"), feed, "utf-8");
  }
  console.log(`✓ RSS feed generated → ${targets.join(", ")}`);
}

main();
