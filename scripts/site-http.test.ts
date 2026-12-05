import { readFileSync } from "node:fs";
import path from "node:path";
import {
  acceptsHtml,
  CONTENT_SIGNAL,
  estimateMarkdownTokens,
  handleSiteRequest,
  hasUnsafePath,
  negotiatePage,
  safeCanonicalPath,
  SECURITY_HEADERS,
  SITE_ORIGIN,
  STRICT_NON_HTML_CSP,
  wantsMarkdown,
  type AssetFetcher,
} from "./site-http";

function createFakeAssets(files: Record<string, { body: string; contentType?: string }>): AssetFetcher {
  return {
    async fetch(request: Request): Promise<Response> {
      const url = new URL(request.url);
      const entry = files[url.pathname];
      if (!entry) {
        return new Response("Not Found", { status: 404 });
      }
      const headers = new Headers();
      if (entry.contentType) {
        headers.set("Content-Type", entry.contentType);
      }
      return new Response(entry.body, { status: 200, headers });
    },
  };
}

const TEST_ASSETS = createFakeAssets({
  "/index.html": { body: "<html>home</html>", contentType: "text/html" },
  "/index.md": { body: "# Home\n", contentType: "text/plain" },
  "/about.html": { body: "<html>about</html>", contentType: "text/html; charset=utf-8" },
  "/about.md": { body: "# About\n", contentType: "text/plain" },
  "/about.txt": { body: "rsc payload", contentType: "text/plain" },
  "/blog/noise.html": { body: "<html>noise</html>", contentType: "text/html; charset=utf-8" },
  "/blog/noise.md": { body: "# Noise\n", contentType: "text/plain" },
  "/blog/noise.txt": { body: "rsc payload", contentType: "text/plain" },
  "/agents.md": { body: "# Agents\n", contentType: "text/plain" },
  "/404.md": { body: "# 404\n", contentType: "text/plain" },
  "/404.html": { body: "<html>404</html>", contentType: "text/html; charset=utf-8" },
  "/llms.txt": { body: "# Joel Hägvall\n", contentType: "text/plain" },
  "/llms-full.txt": { body: "# Joel Hägvall - Complete Site Content\n", contentType: "text/plain" },
  "/robots.txt": { body: "robots", contentType: "text/plain" },
  "/humans.txt": { body: "humans", contentType: "text/plain" },
  "/.well-known/security.txt": { body: "Contact: mailto:work@joelhagvall.com\n", contentType: "text/plain" },
  "/opengraph-image": { body: "pngbytes", contentType: "application/octet-stream" },
  "/media/demo.mp4": { body: "mp4bytes", contentType: "video/mp4" },
  "/tech/react.svg": { body: "<svg/>", contentType: "image/svg+xml" },
  "/_next/static/chunks/app.js": { body: "console.log(1)", contentType: "application/javascript" },
});

function req(pathOrUrl: string, opts?: { method?: string; accept?: string }): Request {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${SITE_ORIGIN}${pathOrUrl}`;
  const headers = new Headers();
  if (opts?.accept !== undefined) {
    headers.set("Accept", opts.accept);
  }
  return new Request(url, { method: opts?.method ?? "GET", headers });
}

describe("Cloudflare Worker HTTP policy", () => {
  it("applies security, Content-Signal, and per-page Link discovery headers", async () => {
    for (const [path, expectedMdAlt] of [
      ["/", `${SITE_ORIGIN}/index.md`],
      ["/blog/noise", `${SITE_ORIGIN}/blog/noise.md`],
    ] as const) {
      const res = await handleSiteRequest(req(path, { accept: "text/html" }), TEST_ASSETS);
      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
      expect(res.headers.get("Content-Language")).toBe("en");
      expect(res.headers.get("Content-Signal")).toBe(CONTENT_SIGNAL);
      expect(res.headers.get("Strict-Transport-Security")).toBe(
        "max-age=63072000; includeSubDomains; preload"
      );
      expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(res.headers.get("X-Frame-Options")).toBe("DENY");
      expect(res.headers.get("Vary")).toBe("Accept");
      expect(res.headers.get("Link")).toContain(`<${expectedMdAlt}>; rel="alternate"; type="text/markdown"`);
      expect(res.headers.get("Link")).toContain("/llms.txt");
      expect(res.headers.get("Link")).toContain("/llms-full.txt");
      expect(res.headers.get("Link")).toContain("/agents.md");
      expect(res.headers.get("Link")).toContain("/feed.xml");
    }
  });

  it("sends a CSP that blocks framing, plugins and foreign scripts", () => {
    const csp = SECURITY_HEADERS["Content-Security-Policy"] ?? "";
    for (const directive of [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ]) {
      expect(csp).toContain(directive);
    }
    expect(csp).not.toContain("unsafe-eval");
  });

  it("redirects www.joelhagvall.com to the apex with 308 and HSTS preload", async () => {
    const res = await handleSiteRequest(
      req("https://www.joelhagvall.com/blog/noise?ref=x"),
      TEST_ASSETS
    );
    expect(res.status).toBe(308);
    expect(res.headers.get("Location")).toBe("https://joelhagvall.com/blog/noise?ref=x");
    expect(res.headers.get("Strict-Transport-Security")).toContain("preload");
  });

  it("rejects non-GET/HEAD methods with 405", async () => {
    const res = await handleSiteRequest(req("/", { method: "POST" }), TEST_ASSETS);
    expect(res.status).toBe(405);
    expect(res.headers.get("Allow")).toBe("GET, HEAD");
  });

  it("omits body on HEAD requests while preserving status, headers, and token count", async () => {
    const res = await handleSiteRequest(
      req("/about", { method: "HEAD", accept: "text/markdown" }),
      TEST_ASSETS
    );
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("");
    expect(res.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(res.headers.get("x-markdown-tokens")).toBe(String(estimateMarkdownTokens("# About\n")));
  });

  it("negotiates markdown with Content-Signal and x-markdown-tokens before filesystem", async () => {
    for (const [path, expectedBody] of [
      ["/", "# Home\n"],
      ["/about", "# About\n"],
      ["/about/", "# About\n"],
      ["/blog/noise", "# Noise\n"],
    ] as const) {
      const res = await handleSiteRequest(
        req(path, { accept: "text/markdown" }),
        TEST_ASSETS
      );
      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
      expect(res.headers.get("Content-Signal")).toBe(CONTENT_SIGNAL);
      expect(res.headers.get("x-markdown-tokens")).toBe(String(estimateMarkdownTokens(expectedBody)));
      expect(res.headers.get("Vary")).toBe("Accept");
      expect(await res.text()).toBe(expectedBody);
    }
  });

  it("serves llms.txt and llms-full.txt with Content-Signal, token counts, and noindex on llms-full.txt", async () => {
    const llms = await handleSiteRequest(req("/llms.txt"), TEST_ASSETS);
    expect(llms.status).toBe(200);
    expect(llms.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(llms.headers.get("Content-Signal")).toBe(CONTENT_SIGNAL);
    expect(llms.headers.get("x-markdown-tokens")).toBeTruthy();
    expect(llms.headers.get("X-Robots-Tag")).toBeNull();

    const full = await handleSiteRequest(req("/llms-full.txt"), TEST_ASSETS);
    expect(full.status).toBe(200);
    expect(full.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(full.headers.get("Content-Signal")).toBe(CONTENT_SIGNAL);
    expect(full.headers.get("x-markdown-tokens")).toBeTruthy();
    expect(full.headers.get("X-Robots-Tag")).toBe("noindex, follow");
  });

  it("returns 406 Not Acceptable on page URLs when Accept rules out HTML and Markdown", async () => {
    const res = await handleSiteRequest(
      req("/about", { accept: "application/pdf" }),
      TEST_ASSETS
    );
    expect(res.status).toBe(406);
    expect(res.headers.get("Vary")).toBe("Accept");
    const body = await res.text();
    expect(body).toContain("text/html");
    expect(body).toContain("text/markdown");

    // Static assets are not blocked by HTML/Markdown Accept negotiation.
    const og = await handleSiteRequest(
      req("/opengraph-image", { accept: "image/png" }),
      TEST_ASSETS
    );
    expect(og.status).toBe(200);
    expect(og.headers.get("Content-Type")).toBe("image/png");
  });

  it("serves HTML by default and redirects trailing slashes on HTML pages", async () => {
    const html = await handleSiteRequest(
      req("/about", { accept: "text/html,application/xhtml+xml,*/*;q=0.8" }),
      TEST_ASSETS
    );
    expect(html.status).toBe(200);
    expect(await html.text()).toBe("<html>about</html>");

    const trailing = await handleSiteRequest(
      req("/about/?a=1", { accept: "text/html" }),
      TEST_ASSETS
    );
    expect(trailing.status).toBe(308);
    expect(trailing.headers.get("Location")).toBe("/about?a=1");
  });

  it("points markdown twins at their HTML page as canonical", async () => {
    const indexMd = await handleSiteRequest(req("/index.md"), TEST_ASSETS);
    expect(indexMd.headers.get("Link")).toBe('<https://joelhagvall.com/>; rel="canonical"');
    expect(indexMd.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(indexMd.headers.get("x-markdown-tokens")).toBeTruthy();

    const aboutMd = await handleSiteRequest(req("/about.md"), TEST_ASSETS);
    expect(aboutMd.headers.get("Link")).toBe('<https://joelhagvall.com/about>; rel="canonical"');

    const blogMd = await handleSiteRequest(req("/blog/noise.md"), TEST_ASSETS);
    expect(blogMd.headers.get("Link")).toBe(
      '<https://joelhagvall.com/blog/noise>; rel="canonical"'
    );

    for (const special of ["/agents.md", "/404.md"]) {
      const res = await handleSiteRequest(req(special), TEST_ASSETS);
      expect(res.headers.get("Link")).not.toContain('rel="canonical"');
    }
  });

  it("keeps Next page data out of the index but not llms.txt, robots.txt, or humans.txt", async () => {
    for (const noindexPath of ["/about.txt", "/blog/noise.txt"]) {
      const res = await handleSiteRequest(req(noindexPath), TEST_ASSETS);
      expect(res.headers.get("X-Robots-Tag")).toBe("noindex");
    }
    for (const publicTxt of ["/llms.txt", "/robots.txt", "/humans.txt"]) {
      const res = await handleSiteRequest(req(publicTxt), TEST_ASSETS);
      expect(res.headers.get("X-Robots-Tag")).toBeNull();
    }
  });

  it("sets image/png on /opengraph-image and long cache headers on /media and /tech", async () => {
    const og = await handleSiteRequest(req("/opengraph-image"), TEST_ASSETS);
    expect(og.status).toBe(200);
    expect(og.headers.get("Content-Type")).toBe("image/png");

    for (const assetPath of ["/media/demo.mp4", "/tech/react.svg"]) {
      const res = await handleSiteRequest(req(assetPath), TEST_ASSETS);
      expect(res.headers.get("Cache-Control")).toBe(
        "public, max-age=86400, stale-while-revalidate=604800"
      );
    }
  });

  it("serves 404.md for markdown and non-HTML clients, and 404.html for browsers", async () => {
    for (const accept of ["text/markdown", "*/*", "application/json", undefined]) {
      const res = await handleSiteRequest(
        req("/does-not-exist", accept === undefined ? {} : { accept }),
        TEST_ASSETS
      );
      expect(res.status).toBe(404);
      expect(res.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
      expect(res.headers.get("x-markdown-tokens")).toBeTruthy();
      expect(res.headers.get("Vary")).toBe("Accept");
      expect(await res.text()).toBe("# 404\n");
    }

    const browser = await handleSiteRequest(
      req("/does-not-exist", { accept: "text/html,application/xhtml+xml,*/*;q=0.8" }),
      TEST_ASSETS
    );
    expect(browser.status).toBe(404);
    expect(browser.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    expect(await browser.text()).toBe("<html>404</html>");
  });

  it("marks *.workers.dev previews as noindex", async () => {
    const res = await handleSiteRequest(
      req("https://joelhagvall-com.joel-hagvall1.workers.dev/", { accept: "text/html" }),
      TEST_ASSETS
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex");
  });

  it("negotiates RFC 9110 Accept headers accurately", () => {
    expect(negotiatePage(null)).toBe("html");
    expect(negotiatePage("*/*")).toBe("html");
    expect(negotiatePage("text/markdown, */*;q=0.8")).toBe("markdown");
    expect(negotiatePage("text/markdown;q=0, text/html")).toBe("html");
    expect(negotiatePage("text/html;q=1, text/markdown;q=0.5")).toBe("html");
    expect(negotiatePage("text/markdown;q=1, text/html;q=0.5")).toBe("markdown");
    expect(negotiatePage("application/json")).toBeNull();
    expect(negotiatePage("text/html;q=0, text/markdown;q=0")).toBeNull();
    expect(wantsMarkdown("text/markdown;q=0, text/html")).toBe(false);
    expect(acceptsHtml("text/html;q=0, */*")).toBe(false);
    expect(acceptsHtml("text/html,application/xhtml+xml")).toBe(true);
  });
});

// Deterministic seeded PRNG (mulberry32) for security-surface fuzzing.
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("site-http security fuzz invariants", () => {
  it("never produces an open redirect, drops security headers, or serves traversal paths", async () => {
    const rand = mulberry32(0x20261204);
    const hosts = [
      "https://joelhagvall.com",
      "https://www.joelhagvall.com",
      "https://joelhagvall-com.joel-hagvall1.workers.dev",
    ];
    const methods = ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS"];
    const segments = [
      "",
      "about",
      "blog",
      "noise",
      "..",
      "%2e%2e",
      "evil.com",
      "https:",
      "@evil.com",
      "\\evil.com",
      "%00",
      "index.md",
      "about.txt",
      "llms.txt",
      "llms-full.txt",
      "opengraph-image",
      "media",
    ];
    const accepts: Array<string | undefined> = [
      undefined,
      "",
      "*/*",
      "text/html",
      "text/markdown",
      "text/markdown;q=0, text/html",
      "text/html;q=0, */*",
      "application/json",
      "application/pdf",
      "text/html, text/markdown;q=0.9",
      "text/markdown, text/html;q=0.1",
      ";;;q=NaN",
    ];

    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)]!;

    const explicitProbes = [
      "https://joelhagvall.com//evil.com/",
      "https://joelhagvall.com///evil.com/path/",
      "https://www.joelhagvall.com//evil.com/",
      "https://www.joelhagvall.com/%2e%2e/etc/passwd",
      "https://joelhagvall.com/about/%2e%2e/index.html",
      "https://joelhagvall.com/%5cevil.com/",
    ];

    const urls: string[] = [...explicitProbes];
    for (let i = 0; i < 200; i += 1) {
      const host = pick(hosts);
      const count = 1 + Math.floor(rand() * 4);
      const prefix = rand() < 0.25 ? "//" : "/";
      const suffix = rand() < 0.35 ? "/" : "";
      const parts = Array.from({ length: count }, () => pick(segments));
      const query = rand() < 0.3 ? "?next=https://evil.com" : "";
      urls.push(`${host}${prefix}${parts.join("/")}${suffix}${query}`);
    }

    for (const urlStr of urls) {
      const method = pick(methods);
      const accept = pick(accepts);
      const res = await handleSiteRequest(
        req(urlStr, accept === undefined ? { method } : { method, accept }),
        TEST_ASSETS
      );

      expect(res.headers.get("Strict-Transport-Security")).toBe(
        "max-age=63072000; includeSubDomains; preload"
      );
      expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(res.headers.get("X-Frame-Options")).toBe("DENY");
      expect(res.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");

      const location = res.headers.get("Location");
      if (location !== null) {
        const isSafeRelative = /^\/(?!\/|\\)/.test(location);
        const isSafeApex =
          location.startsWith(`${SITE_ORIGIN}/`) &&
          !location.startsWith(`${SITE_ORIGIN}//`) &&
          !location.startsWith(`${SITE_ORIGIN}/\\`);
        expect(isSafeRelative || isSafeApex).toBe(true);
      }

      const parsed = new URL(urlStr);
      if (hasUnsafePath(parsed.pathname)) {
        expect(res.status).not.toBe(200);
      }
    }

    expect(safeCanonicalPath("///evil.com///")).toBe("/evil.com");
    expect(safeCanonicalPath("///")).toBe("/");
  });

  it("handles slash-heavy paths linearly in safeCanonicalPath without regex backtracking", () => {
    const slashRun = "/".repeat(50_000);
    const input = `//a${slashRun}b///`;
    const start = performance.now();
    const result = safeCanonicalPath(input);
    const elapsedMs = performance.now() - start;
    expect(result).toBe(`/a${slashRun}b`);
    expect(elapsedMs).toBeLessThan(50);
  });

  it("keeps 405, 406, and 308 responses free of path-derived Link, Content-Type, or immutable Cache-Control", async () => {
    for (const badPath of [
      "/about.md",
      "/opengraph-image",
      "/media/nonexistent",
      "/_next/static/nonexistent",
      "//evil.com/x.md",
    ]) {
      const res405 = await handleSiteRequest(req(badPath, { method: "POST" }), TEST_ASSETS);
      expect(res405.status).toBe(405);
      expect(res405.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
      expect(res405.headers.get("Cache-Control")).toBe("no-store");
      expect(res405.headers.get("Link")).not.toContain('rel="canonical"');
      expect(res405.headers.get("Content-Security-Policy")).toBe(STRICT_NON_HTML_CSP);
    }

    for (const redirectPath of ["/about.md/", "/opengraph-image/", "/_next/static/nonexistent/"]) {
      const res308 = await handleSiteRequest(req(redirectPath, { accept: "text/html" }), TEST_ASSETS);
      expect(res308.status).toBe(308);
      expect(res308.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
      expect(res308.headers.get("Cache-Control")).toBe("public, max-age=0, must-revalidate");
      expect(res308.headers.get("Link")).not.toContain('rel="canonical"');
      expect(res308.headers.get("Content-Security-Policy")).toBe(STRICT_NON_HTML_CSP);
    }

    const probeAccept = "application/x-canary-reflect-test";
    const res406 = await handleSiteRequest(req("/about", { accept: probeAccept }), TEST_ASSETS);
    expect(res406.status).toBe(406);
    expect(await res406.text()).not.toContain(probeAccept);
    expect(res406.headers.get("Content-Security-Policy")).toBe(STRICT_NON_HTML_CSP);
  });

  it("enforces strict non-HTML CSP on SVG and non-HTML assets while keeping HTML CSP for pages", async () => {
    const svg = await handleSiteRequest(req("/tech/react.svg"), TEST_ASSETS);
    expect(svg.status).toBe(200);
    expect(svg.headers.get("Content-Security-Policy")).toBe(STRICT_NON_HTML_CSP);
    expect(svg.headers.get("Content-Security-Policy")).not.toContain("script-src");

    const html = await handleSiteRequest(req("/about", { accept: "text/html" }), TEST_ASSETS);
    expect(html.status).toBe(200);
    expect(html.headers.get("Content-Security-Policy")).toBe(
      SECURITY_HEADERS["Content-Security-Policy"]
    );
  });

  it("rejects multi-encoded traversal and single-dot segments while allowing .well-known", () => {
    expect(hasUnsafePath("/%252e%252e/etc/passwd")).toBe(true);
    expect(hasUnsafePath("/%255cevil.com")).toBe(true);
    expect(hasUnsafePath("/%2500")).toBe(true);
    expect(hasUnsafePath("/./about")).toBe(true);
    expect(hasUnsafePath("/%2e/about")).toBe(true);
    expect(hasUnsafePath("/.well-known/security.txt")).toBe(false);
  });

  it("keeps wrangler.jsonc on Workers Routes (never custom_domain) so Universal SSL Let's Encrypt YE2 stays active", () => {
    const raw = readFileSync(path.join(process.cwd(), "wrangler.jsonc"), "utf8");
    const json = raw.replace(/^\s*\/\/.*$/gm, "");
    const config = JSON.parse(json) as {
      routes?: Array<{ pattern?: string; zone_name?: string; custom_domain?: boolean }>;
    };
    const routes = config.routes ?? [];

    expect(routes).toHaveLength(2);
    expect(routes.every((route) => route.custom_domain !== true)).toBe(true);
    expect(routes).toEqual([
      { pattern: "joelhagvall.com/*", zone_name: "joelhagvall.com" },
      { pattern: "www.joelhagvall.com/*", zone_name: "joelhagvall.com" },
    ]);
  });
});
