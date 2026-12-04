// Submits every canonical URL in the live sitemap to IndexNow (Bing, ChatGPT
// Search, Copilot, DuckDuckGo, Yandex, Seznam, Naver).
// Usage: bun run indexnow [https://joelhagvall.com]
const INDEXNOW_KEY = "a8c4e91f7b2d4063a5f19e3c8d4b72e6";
const DEFAULT_SITE = "https://joelhagvall.com";
const FETCH_TIMEOUT_MS = 10_000;
const MAX_NESTED_SITEMAPS = 20;
const MAX_SUBMITTED_URLS = 10_000;

function extractLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1]?.trim() ?? "")
    .filter(Boolean);
}

function assertSameHttpsOrigin(rawUrl: string, expectedOrigin: string, label: string): string {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "https:" || parsed.origin !== expectedOrigin) {
    throw new Error(`Rejected ${label} outside ${expectedOrigin}: ${rawUrl}`);
  }
  return parsed.toString();
}

async function safeFetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }
  return res.text();
}

async function fetchSitemapUrls(siteOrigin: string): Promise<string[]> {
  const indexXml = await safeFetchText(`${siteOrigin}/sitemap.xml`);
  const locs = extractLocs(indexXml);

  let rawUrls: string[];
  if (indexXml.includes("<sitemapindex")) {
    if (locs.length > MAX_NESTED_SITEMAPS) {
      throw new Error(`Too many nested sitemaps (${locs.length} > ${MAX_NESTED_SITEMAPS})`);
    }
    const nested = await Promise.all(
      locs.map(async (sitemapUrl) => {
        const safeUrl = assertSameHttpsOrigin(sitemapUrl, siteOrigin, "nested sitemap URL");
        return extractLocs(await safeFetchText(safeUrl));
      })
    );
    rawUrls = nested.flat();
  } else {
    rawUrls = locs;
  }

  const validated = [...new Set(rawUrls.map((u) => assertSameHttpsOrigin(u, siteOrigin, "sitemap URL")))];
  if (validated.length > MAX_SUBMITTED_URLS) {
    throw new Error(`Too many URLs to submit (${validated.length} > ${MAX_SUBMITTED_URLS})`);
  }
  return validated;
}

async function main() {
  const rawSite = (process.argv[2] ?? DEFAULT_SITE).replace(/\/+$/, "");
  const parsedSite = new URL(rawSite);
  if (parsedSite.protocol !== "https:") {
    throw new Error(`Site URL must use https: (${rawSite})`);
  }
  const siteOrigin = parsedSite.origin;
  const host = parsedSite.hostname;
  const urlList = await fetchSitemapUrls(siteOrigin);

  if (urlList.length === 0) {
    throw new Error(`No URLs found in ${siteOrigin}/sitemap.xml`);
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `${siteOrigin}/${INDEXNOW_KEY}.txt`,
      urlList,
    }),
  });

  console.log(`IndexNow: ${urlList.length} URLs submitted -> HTTP ${res.status}`);
  if (res.status !== 200 && res.status !== 202) {
    const body = await res.text();
    throw new Error(`IndexNow rejected submission (${res.status}): ${body}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
