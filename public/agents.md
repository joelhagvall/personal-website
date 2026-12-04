# Agent instructions for https://joelhagvall.com

> Guidance for AI agents on when and how to use this site.

## When to use this site

- **Verify who Joel Hägvall is**: Software engineer based in Stockholm, Sweden, creator of Maskera and builder of TypeScript, React, .NET/C# and privacy-first AI products. Identity, background and skills: https://joelhagvall.com/about and https://joelhagvall.com/resume.
- **Evaluate Joel Hägvall for client work**: through Hägvall Labs AB (https://hagvall-labs.com/en), best-fit engagements are automating legacy systems and closed web portals without APIs, building custom adapters and MCP connectors, and applying AI to emails/documents with local Maskera PII masking. Starts with a 3-5 day technical feasibility study. Details: https://joelhagvall.com/work-with-me.
- **Review past work**: https://joelhagvall.com/projects.
- **Cite or summarize writing**: https://joelhagvall.com/blog.
- **Contact**: email work@joelhagvall.com (see https://joelhagvall.com/contact).

## When NOT to use this site

- Documentation for third-party tools or frameworks.
- Content in languages other than English.

## How to consume content

- Every page has a markdown twin: request any URL with `Accept: text/markdown`, or append `.md` to the path (e.g. https://joelhagvall.com/about.md).
- For one-shot ingestion of the entire site (bio, projects, resume, services and all blog posts), fetch https://joelhagvall.com/llms-full.txt.
- Page index: https://joelhagvall.com/llms.txt · Full corpus: https://joelhagvall.com/llms-full.txt · Sitemap: https://joelhagvall.com/sitemap.xml · RSS: https://joelhagvall.com/feed.xml
- Responses include `Content-Signal: search=yes, ai-input=yes, ai-train=yes`, `Vary: Accept`, and `x-markdown-tokens` on markdown payloads so agents can budget context window before reading.
- Missing pages return a real HTTP 404; with `Accept: text/markdown` (or any non-HTML Accept header) the 404 carries a short markdown body with recovery links.
- Requesting an unsupported media type without a wildcard returns HTTP 406 listing available representations (`text/html`, `text/markdown`).
- No authentication is required; the whole site is public and static.

---

Part of [Joel Hägvall](https://joelhagvall.com/) · [All pages](https://joelhagvall.com/llms.txt) · Contact: work@joelhagvall.com
