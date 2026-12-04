// HTTP routing, content negotiation, AI-agent signals, and security headers
// for joelhagvall.com. Pure Web APIs only so the same module runs in
// Cloudflare Workers (workerd) and in Jest tests under Node.

export interface AssetFetcher {
  fetch(_request: Request): Promise<Response>;
}

export const SITE_ORIGIN = "https://joelhagvall.com";
export const WWW_HOST = "www.joelhagvall.com";
export const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=yes";

export const GLOBAL_LINK_HEADER =
  `<${SITE_ORIGIN}/llms.txt>; rel="describedby"; type="text/plain", ` +
  `<${SITE_ORIGIN}/llms-full.txt>; rel="describedby"; type="text/markdown", ` +
  `<${SITE_ORIGIN}/agents.md>; rel="describedby"; type="text/markdown", ` +
  `<${SITE_ORIGIN}/feed.xml>; rel="alternate"; type="application/rss+xml"`;

export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://github-contributions-api.jogruber.de; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "cross-origin",
  Vary: "Accept",
  Link: GLOBAL_LINK_HEADER,
};

export const STRICT_NON_HTML_CSP =
  "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests";

const TEXT_ENCODER = new TextEncoder();

const MEDIA_OR_TECH_RE = /^\/(?:media|tech)\//;
const IMMUTABLE_STATIC_RE = /^\/_next\/static\//;
const CANONICAL_MD_RE = /^\/((?!(?:404|agents|index)\.md$).+)\.md$/;
const NOINDEX_TXT_RE = /^\/((?!(?:llms|llms-full|humans|robots)\.txt$).+)\.txt$/;
const CLEAN_PAGE_PATH_RE = /^\/([^.]+?)\/?$/;

export type PageRepresentation = "html" | "markdown";

interface MediaRange {
  type: string;
  subtype: string;
  q: number;
  index: number;
}

function parseAcceptRanges(accept: string | null): MediaRange[] {
  if (!accept || accept.trim() === "") return [];
  const ranges: MediaRange[] = [];
  const parts = accept.split(",");
  for (let index = 0; index < parts.length; index += 1) {
    const rawPart = parts[index];
    if (!rawPart) continue;
    const [rawMedia, ...params] = rawPart.trim().split(";");
    const media = rawMedia?.trim().toLowerCase() ?? "";
    if (!media) continue;
    const [type = "*", subtypeRaw = "*"] = media.split("/");
    const subtype = subtypeRaw === "" ? "*" : subtypeRaw;
    let q = 1;
    for (const param of params) {
      const [k, v] = param.split("=").map((s) => s.trim().toLowerCase());
      if (k === "q" && v !== undefined) {
        const parsed = Number(v);
        q = Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : 0;
      }
    }
    ranges.push({ type, subtype, q, index });
  }
  return ranges;
}

function matchMediaQuality(
  ranges: readonly MediaRange[],
  targetType: string,
  targetSubtype: string
): { q: number; specificity: number; index: number } | null {
  let best: { q: number; specificity: number; index: number } | null = null;
  for (const r of ranges) {
    let specificity: number;
    if (r.type === targetType && r.subtype === targetSubtype) specificity = 3;
    else if (r.type === targetType && r.subtype === "*") specificity = 2;
    else if (r.type === "*" && r.subtype === "*") specificity = 1;
    else continue;

    if (!best || specificity > best.specificity || (specificity === best.specificity && r.q > best.q)) {
      best = { q: r.q, specificity, index: r.index };
    }
  }
  return best;
}

export function negotiatePage(accept: string | null): PageRepresentation | null {
  const ranges = parseAcceptRanges(accept);
  if (ranges.length === 0) return "html";

  const html = matchMediaQuality(ranges, "text", "html");
  const md = matchMediaQuality(ranges, "text", "markdown");
  const htmlOk = html !== null && html.q > 0 ? html : null;
  const mdOk = md !== null && md.q > 0 ? md : null;

  if (!htmlOk && !mdOk) return null;
  if (mdOk && !htmlOk) return "markdown";
  if (htmlOk && !mdOk) return "html";

  // Both acceptable: pick highest quality, then highest specificity (explicit
  // text/markdown beats wildcard */*), defaulting to HTML on exact tie unless
  // markdown appeared first.
  if (mdOk!.q > htmlOk!.q) return "markdown";
  if (htmlOk!.q > mdOk!.q) return "html";
  if (mdOk!.specificity > htmlOk!.specificity) return "markdown";
  if (htmlOk!.specificity > mdOk!.specificity) return "html";
  return mdOk!.index < htmlOk!.index ? "markdown" : "html";
}

export function wantsMarkdown(accept: string | null): boolean {
  return negotiatePage(accept) === "markdown";
}

export function acceptsHtml(accept: string | null): boolean {
  const ranges = parseAcceptRanges(accept);
  for (const r of ranges) {
    if (r.type === "text" && r.subtype === "html" && r.q > 0) {
      return true;
    }
  }
  return false;
}

export function estimateMarkdownTokens(markdown: string): number {
  const bytes = TEXT_ENCODER.encode(markdown).byteLength;
  return Math.max(1, Math.ceil(bytes / 4));
}

export function hasUnsafePath(pathname: string): boolean {
  let current = pathname;
  for (let pass = 0; pass <= 3; pass += 1) {
    if (current.includes("\0") || current.includes("\\")) return true;
    const segments = current.split("/");
    if (segments.some((s) => s === "." || s === "..")) return true;
    if (pass === 3) break;
    let next: string;
    try {
      next = decodeURIComponent(current);
    } catch {
      return true;
    }
    if (next === current) break;
    current = next;
  }
  return false;
}

export function safeCanonicalPath(pathname: string): string {
  let start = 0;
  while (start < pathname.length && pathname.charCodeAt(start) === 47) {
    start += 1;
  }
  let end = pathname.length;
  while (end > start && pathname.charCodeAt(end - 1) === 47) {
    end -= 1;
  }
  return start === end ? "/" : `/${pathname.slice(start, end)}`;
}

function htmlMarkdownAlternatePath(pathname: string): string | null {
  if (pathname === "/") return "/index.md";
  const cleanMatch = CLEAN_PAGE_PATH_RE.exec(pathname);
  if (cleanMatch?.[1]) return `/${cleanMatch[1]}.md`;
  return null;
}

function applyBaseSecurityHeaders(
  headers: Headers,
  hostname: string,
  isHtml = false
): Headers {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  if (!isHtml) {
    headers.set("Content-Security-Policy", STRICT_NON_HTML_CSP);
  }
  if (hostname.endsWith(".workers.dev")) {
    headers.set("X-Robots-Tag", "noindex");
  }
  return headers;
}

function applyResponseHeaders(
  headers: Headers,
  pathname: string,
  hostname: string,
  opts?: {
    forceMarkdown?: boolean;
    isHtmlPage?: boolean;
    isNotFound?: boolean;
    tokens?: number;
  }
): Headers {
  const isHtml = Boolean(
    opts?.isHtmlPage ||
      (!opts?.forceMarkdown &&
        !pathname.endsWith(".md") &&
        pathname !== "/llms.txt" &&
        pathname !== "/llms-full.txt" &&
        pathname !== "/.well-known/security.txt" &&
        pathname !== "/opengraph-image" &&
        headers.get("Content-Type")?.toLowerCase().startsWith("text/html"))
  );

  applyBaseSecurityHeaders(headers, hostname, isHtml);

  if (pathname === "/opengraph-image") {
    headers.set("Content-Type", "image/png");
  }

  if (opts?.isHtmlPage || opts?.forceMarkdown || opts?.isNotFound) {
    headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  } else if (IMMUTABLE_STATIC_RE.test(pathname)) {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  } else if (MEDIA_OR_TECH_RE.test(pathname)) {
    headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
  } else if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  }

  if (pathname === "/index.md") {
    headers.set("Link", `<${SITE_ORIGIN}/>; rel="canonical"`);
  } else {
    const mdMatch = CANONICAL_MD_RE.exec(pathname);
    if (mdMatch?.[1]) {
      headers.set("Link", `<${SITE_ORIGIN}/${mdMatch[1]}>; rel="canonical"`);
    } else if (opts?.isHtmlPage && !opts.isNotFound) {
      const mdAlt = htmlMarkdownAlternatePath(pathname);
      if (mdAlt) {
        headers.set(
          "Link",
          `<${SITE_ORIGIN}${mdAlt}>; rel="alternate"; type="text/markdown", ${GLOBAL_LINK_HEADER}`
        );
      }
    }
  }

  if (pathname === "/llms-full.txt") {
    headers.set("Content-Type", "text/markdown; charset=utf-8");
    headers.set("Content-Signal", CONTENT_SIGNAL);
    headers.set("Content-Language", "en");
    headers.set("X-Robots-Tag", "noindex, follow");
  } else if (pathname === "/llms.txt") {
    headers.set("Content-Type", "text/plain; charset=utf-8");
    headers.set("Content-Signal", CONTENT_SIGNAL);
    headers.set("Content-Language", "en");
  } else if (pathname === "/.well-known/security.txt") {
    headers.set("Content-Type", "text/plain; charset=utf-8");
    headers.set("Content-Signal", CONTENT_SIGNAL);
  } else if (opts?.forceMarkdown || pathname.endsWith(".md")) {
    headers.set("Content-Type", "text/markdown; charset=utf-8");
    headers.set("Content-Signal", CONTENT_SIGNAL);
    headers.set("Content-Language", "en");
  } else if (isHtml) {
    headers.set("Content-Type", "text/html; charset=utf-8");
    headers.set("Content-Signal", CONTENT_SIGNAL);
    headers.set("Content-Language", "en");
  }

  if (opts?.tokens !== undefined) {
    headers.set("x-markdown-tokens", String(opts.tokens));
  }

  if (NOINDEX_TXT_RE.test(pathname) || hostname.endsWith(".workers.dev")) {
    headers.set("X-Robots-Tag", "noindex");
  }

  return headers;
}

async function finalizeResponse(
  res: Response,
  method: string,
  pathname: string,
  hostname: string,
  opts?: { forceMarkdown?: boolean; isHtmlPage?: boolean; status?: number; isNotFound?: boolean }
): Promise<Response> {
  const needsTokenCount =
    opts?.forceMarkdown ||
    pathname.endsWith(".md") ||
    pathname === "/llms.txt" ||
    pathname === "/llms-full.txt";

  const status = opts?.status ?? res.status;

  if (needsTokenCount) {
    const text = await res.text();
    const headers = new Headers(res.headers);
    headers.delete("content-length");
    applyResponseHeaders(headers, pathname, hostname, {
      ...opts,
      tokens: estimateMarkdownTokens(text),
    });
    return new Response(method === "HEAD" ? null : text, { status, headers });
  }

  const headers = applyResponseHeaders(new Headers(res.headers), pathname, hostname, opts);
  if (method === "HEAD") {
    void res.body?.cancel();
    return new Response(null, { status, headers });
  }
  return new Response(res.body, { status, headers });
}

function notAcceptableResponse(
  method: string,
  hostname: string
): Response {
  const body =
    "This resource is available as:\n" +
    "- text/html\n" +
    "- text/markdown\n";
  const headers = applyBaseSecurityHeaders(
    new Headers({
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    }),
    hostname,
    false
  );
  return new Response(method === "HEAD" ? null : body, { status: 406, headers });
}

async function fetchAsset(assets: AssetFetcher, originUrl: URL, assetPath: string): Promise<Response> {
  const target = new URL(assetPath, originUrl.origin);
  return assets.fetch(new Request(target.toString(), { method: "GET" }));
}

async function notFoundResponse(
  assets: AssetFetcher,
  url: URL,
  method: string,
  accept: string | null
): Promise<Response> {
  const ranges = parseAcceptRanges(accept);
  const htmlExplicit = ranges.some((r) => r.type === "text" && r.subtype === "html" && r.q > 0);
  const serveMarkdown = !htmlExplicit || negotiatePage(accept) === "markdown";
  if (serveMarkdown) {
    const md404 = await fetchAsset(assets, url, "/404.md");
    if (md404.ok) {
      return finalizeResponse(md404, method, "/404.md", url.hostname, {
        forceMarkdown: true,
        status: 404,
        isNotFound: true,
      });
    }
    const fallback = "# 404 Not Found\n";
    const headers = applyResponseHeaders(
      new Headers({ "Content-Type": "text/markdown; charset=utf-8" }),
      "/404.md",
      url.hostname,
      { forceMarkdown: true, isNotFound: true, tokens: estimateMarkdownTokens(fallback) }
    );
    return new Response(method === "HEAD" ? null : fallback, {
      status: 404,
      headers,
    });
  }

  const html404 = await fetchAsset(assets, url, "/404.html");
  if (html404.ok) {
    const headers = new Headers(html404.headers);
    headers.set("Content-Type", "text/html; charset=utf-8");
    const wrapped = new Response(html404.body, { status: 404, headers });
    return finalizeResponse(wrapped, method, "/404.html", url.hostname, {
      isHtmlPage: true,
      status: 404,
      isNotFound: true,
    });
  }

  const headers = applyResponseHeaders(
    new Headers({ "Content-Type": "text/html; charset=utf-8" }),
    "/404.html",
    url.hostname,
    { isHtmlPage: true, isNotFound: true }
  );
  return new Response(method === "HEAD" ? null : "Not Found", {
    status: 404,
    headers,
  });
}

function redirectResponse(location: string, method: string, hostname: string): Response {
  const headers = applyBaseSecurityHeaders(
    new Headers({
      Location: location,
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    }),
    hostname,
    false
  );
  return new Response(method === "HEAD" ? null : `Redirecting to ${location}\n`, {
    status: 308,
    headers,
  });
}

export async function handleSiteRequest(
  request: Request,
  assets: AssetFetcher
): Promise<Response> {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if (url.hostname.toLowerCase() === WWW_HOST) {
    const canonicalPath = hasUnsafePath(url.pathname) ? "/" : safeCanonicalPath(url.pathname);
    return redirectResponse(`${SITE_ORIGIN}${canonicalPath}${url.search}`, method, url.hostname);
  }

  if (method !== "GET" && method !== "HEAD") {
    const headers = applyBaseSecurityHeaders(
      new Headers({
        Allow: "GET, HEAD",
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      }),
      url.hostname,
      false
    );
    return new Response(null, { status: 405, headers });
  }

  const accept = request.headers.get("accept");

  if (hasUnsafePath(url.pathname)) {
    return notFoundResponse(assets, url, method, accept);
  }

  // Collapse multiple leading slashes (e.g. //evil.com) before any redirect or lookup.
  if (url.pathname.startsWith("//")) {
    const canonicalPath = safeCanonicalPath(url.pathname);
    return redirectResponse(`${canonicalPath}${url.search}`, method, url.hostname);
  }

  const representation = negotiatePage(accept);

  // Markdown content negotiation before filesystem lookup.
  if (representation === "markdown") {
    if (url.pathname === "/") {
      const mdIndex = await fetchAsset(assets, url, "/index.md");
      if (mdIndex.ok) {
        return finalizeResponse(mdIndex, method, "/", url.hostname, {
          forceMarkdown: true,
        });
      }
    } else {
      const cleanMatch = CLEAN_PAGE_PATH_RE.exec(url.pathname);
      if (cleanMatch?.[1]) {
        const mdPath = `/${cleanMatch[1]}.md`;
        const mdRes = await fetchAsset(assets, url, mdPath);
        if (mdRes.ok) {
          return finalizeResponse(mdRes, method, url.pathname, url.hostname, {
            forceMarkdown: true,
          });
        }
      }
    }
  }

  // Normalize trailing slashes on non-root paths to match Next.js static export URLs.
  if (url.pathname !== "/" && url.pathname.endsWith("/")) {
    const canonicalPath = safeCanonicalPath(url.pathname);
    return redirectResponse(`${canonicalPath}${url.search}`, method, url.hostname);
  }

  // Filesystem lookup: root index.html, exact asset, or clean HTML page.
  if (url.pathname === "/") {
    if (representation === null) {
      return notAcceptableResponse(method, url.hostname);
    }
    const indexRes = await fetchAsset(assets, url, "/index.html");
    if (indexRes.ok) {
      return finalizeResponse(indexRes, method, "/", url.hostname, {
        isHtmlPage: true,
      });
    }
  } else {
    const exactRes = await fetchAsset(assets, url, url.pathname);
    if (exactRes.ok) {
      return finalizeResponse(exactRes, method, url.pathname, url.hostname);
    }

    if (!url.pathname.split("/").at(-1)?.includes(".")) {
      const htmlRes = await fetchAsset(assets, url, `${url.pathname}.html`);
      if (htmlRes.ok) {
        if (representation === null) {
          return notAcceptableResponse(method, url.hostname);
        }
        return finalizeResponse(htmlRes, method, url.pathname, url.hostname, {
          isHtmlPage: true,
        });
      }
    }
  }

  return notFoundResponse(assets, url, method, accept);
}
